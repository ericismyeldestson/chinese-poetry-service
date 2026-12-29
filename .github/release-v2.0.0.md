This is the first release produced by the standalone repository
`ericismyeldestson/chinese-poetry-service` (repository ID `1362108702`).
It does not replace, reissue, or inherit the identity of legacy Release ID
`370339519` or GHCR Package ID `14418148`. Historical v1.1.x artifacts and
attestations remain authoritative at their original locations.

- Go module: `github.com/ericismyeldestson/chinese-poetry-service/v2`.
- Data: the nine assets attached to this immutable Release. Two independent
  Linux builds matched byte for byte, and the raw SQLite database matches the
  reviewed digest. Use `checksums.txt` and the release provenance to verify it.
- Container: `ghcr.io/ericismyeldestson/chinese-poetry-service:v2.0.0`.
  The release pipeline verifies the immutable data before building the image;
  final image tags are added only after the image checks and signature pass.
- The major version marks the Go import and distribution boundary. It does not
  introduce a new REST/GraphQL or database schema.

See [the migration guide](https://github.com/ericismyeldestson/chinese-poetry-service/blob/v2.0.0/V2_MIGRATION.md)
before switching an existing deployment.
