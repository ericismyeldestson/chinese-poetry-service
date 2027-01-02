package database

import (
	"database/sql"
	"errors"
	"fmt"
)

// poemIndex belongs to one immutable database and language. Never key this by
// language alone across releases. Each row appears exactly once per dimension.
// No poem texts, query strings or per-client entries are retained.
type poemIndex struct {
	ids                         []int64
	byAuthor, byDynasty, byType map[int64][]int64
	authorsByDynasty            map[int64]int
}

// NewSnapshotRepository builds the read-only server's indexes before it accepts
// traffic. Mutable repositories and tools inspecting a release still use SQL.
func NewSnapshotRepository(db *DB) (*Repository, error) {
	if !db.immutable {
		return nil, errors.New("snapshot indexes require OpenReadOnly")
	}
	r := NewRepository(db)
	r.indexes = make(map[Lang]*poemIndex, 2)
	for _, lang := range []Lang{LangHans, LangHant} {
		if !db.Migrator().HasTable(PoemsTable(lang)) {
			continue
		}
		index, err := indexPoems(db, lang)
		if err != nil {
			return nil, fmt.Errorf("index %s poems: %w", lang, err)
		}
		r.indexes[lang] = index
	}
	return r, nil
}

func indexPoems(db *DB, lang Lang) (idx *poemIndex, err error) {
	rows, err := db.Table(PoemsTable(lang)).Select("id, author_id, dynasty_id, type_id").Rows()
	if err != nil {
		return nil, err
	}
	defer func() { err = errors.Join(err, rows.Close()) }()
	idx = &poemIndex{
		byAuthor: make(map[int64][]int64), byDynasty: make(map[int64][]int64),
		byType: make(map[int64][]int64), authorsByDynasty: make(map[int64]int),
	}
	// COUNT(DISTINCT author_id) ignores NULL. An author can span dynasties.
	seen := make(map[[2]int64]bool)
	var id int64
	var author, dynasty, kind sql.NullInt64
	for rows.Next() {
		if err := rows.Scan(&id, &author, &dynasty, &kind); err != nil {
			return nil, err
		}
		idx.ids = append(idx.ids, id)
		if author.Valid {
			idx.byAuthor[author.Int64] = append(idx.byAuthor[author.Int64], id)
		}
		if kind.Valid {
			idx.byType[kind.Int64] = append(idx.byType[kind.Int64], id)
		}
		if dynasty.Valid {
			idx.byDynasty[dynasty.Int64] = append(idx.byDynasty[dynasty.Int64], id)
			key := [2]int64{dynasty.Int64, author.Int64}
			if author.Valid && !seen[key] {
				seen[key] = true
				idx.authorsByDynasty[dynasty.Int64]++
			}
		}
	}
	return idx, rows.Err()
}

func (r *Repository) index() *poemIndex { return r.indexes[r.lang.Default()] }

// HasPoemIndex indicates that relation counts can be resolved without SQL.
func (r *Repository) HasPoemIndex() bool { return r.index() != nil }

// candidates covers single-dimension filters. Combined filters and OR lists
// (including repeated types) retain SQL semantics and uniform random offsets.
func (r *Repository) candidates(dynasty, author *int64, types []int64) ([]int64, bool) {
	idx := r.index()
	if idx == nil {
		return nil, false
	}
	switch {
	case dynasty == nil && author == nil && len(types) == 0:
		return idx.ids, true
	case dynasty != nil && author == nil && len(types) == 0:
		return idx.byDynasty[*dynasty], true
	case dynasty == nil && author != nil && len(types) == 0:
		return idx.byAuthor[*author], true
	case dynasty == nil && author == nil && len(types) == 1:
		return idx.byType[types[0]], true
	}
	return nil, false
}
