package database

import (
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/require"
	"gorm.io/gorm"
)

func TestSnapshotIsolationAndSampling(t *testing.T) {
	path := filepath.Join(t.TempDir(), "snapshot.db")
	db, err := Open(path, 1, 1)
	require.NoError(t, err)
	_, err = NewSnapshotRepository(db)
	require.Error(t, err)
	for _, lang := range []Lang{LangHans, LangHant} {
		require.NoError(t, db.migrateTablesForLang(lang))
		require.NoError(t, db.Exec("INSERT INTO "+DynastiesTable(lang)+" (id,name) VALUES (6,'唐'),(7,'宋')").Error)
		require.NoError(t, db.Exec("INSERT INTO "+AuthorsTable(lang)+" (id,canonical_id,name,dynasty_id) VALUES (21,'a','甲',6),(22,'b','乙',6),(23,'c','丙',7)").Error)
		require.NoError(t, db.Exec("INSERT INTO "+PoetryTypesTable(lang)+" (id,name,category) VALUES (11,'五言','诗'),(12,'七言','诗')").Error)
	}
	for _, row := range []struct {
		lang                      Lang
		id, author, dynasty, kind int64
		title                     string
	}{
		{LangHans, 7, 21, 6, 11, "甲"},
		{LangHans, 8200000000000001, 21, 6, 12, "乙"},
		{LangHans, 99, 22, 6, 11, "丙"},
		{LangHans, 100, 22, 7, 12, "丁"},
		{LangHant, 7, 23, 7, 12, "繁"},
	} {
		p := Poem{ID: row.id, Title: row.title, AuthorID: &row.author, DynastyID: &row.dynasty, TypeID: &row.kind, Content: []byte("[]")}
		require.NoError(t, createTestPoem(NewRepositoryWithLang(db, row.lang), &p))
	}
	require.NoError(t, db.Close())
	frozen, err := OpenReadOnly(path, 2, 1)
	require.NoError(t, err)
	defer frozen.Close()
	fast, err := NewSnapshotRepository(frozen)
	require.NoError(t, err)
	slow := NewRepository(frozen)
	d, a, b := int64(6), int64(21), int64(999)
	for _, lang := range []Lang{LangHans, LangHant} {
		f, s := fast.WithLang(lang), slow.WithLang(lang)
		require.True(t, f.HasPoemIndex())
		for _, c := range []struct {
			d, a  *int64
			types []int64
		}{
			{}, {d: &d}, {a: &a}, {a: &b}, {types: []int64{11}}, {types: []int64{11, 12, 11}}, {d: &d, a: &a, types: []int64{11}},
		} {
			expected, total, e := s.ListPoemsWithFilter(10, 0, c.d, c.a, c.types)
			require.NoError(t, e)
			got, n, e := f.ListPoemsWithFilter(10, 0, c.d, c.a, c.types)
			require.NoError(t, e)
			require.Equal(t, total, n)
			require.Equal(t, expected, got)
			var allowed []int64
			for _, p := range expected {
				allowed = append(allowed, p.ID)
			}
			if ids, ok := f.candidates(c.d, c.a, c.types); ok {
				require.ElementsMatch(t, allowed, ids)
			}
			p, e := f.GetRandomPoem(c.d, c.a, c.types)
			if n == 0 {
				require.ErrorIs(t, e, gorm.ErrRecordNotFound)
			} else {
				require.NoError(t, e)
				require.Contains(t, allowed, p.ID)
			}
		}
		for _, id := range []int64{6, 7, 11, 12, 21, 22, 23, 999} {
			for i, fn := range []func(int64) (int, error){f.CountPoemsByType, f.CountPoemsByAuthor, f.CountPoemsByDynasty, f.CountAuthorsByDynasty} {
				check := []func(int64) (int, error){s.CountPoemsByType, s.CountPoemsByAuthor, s.CountPoemsByDynasty, s.CountAuthorsByDynasty}[i]
				v, e := fn(id)
				require.NoError(t, e)
				want, e := check(id)
				require.NoError(t, e)
				require.Equal(t, want, v)
			}
		}
	}
}
