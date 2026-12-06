# Standalone v2 migration

`v2.0.0` is the first planned release built natively in
`ericismyeldestson/chinese-poetry-service` (repository ID 1362108702).
It marks a new Go module and distribution identity. REST and GraphQL interfaces,
SQLite schema v2, canonical IDs and source inputs are unchanged.

| | Legacy | Standalone v2 |
| --- | --- | --- |
| Clone | `https://github.com/ericismyeldestson/chinese-poetry-api.git` | `https://github.com/ericismyeldestson/chinese-poetry-service.git` |
| Go module | `github.com/ericismyeldestson/chinese-poetry-api` | `github.com/ericismyeldestson/chinese-poetry-service/v2` |
| Container | `ghcr.io/ericismyeldestson/chinese-poetry-api:1.1.3` | `ghcr.io/ericismyeldestson/chinese-poetry-service:v2.0.0` |
| Data | [v1.1.0](https://github.com/ericismyeldestson/chinese-poetry-api/releases/tag/v1.1.0) | [v2.0.0](https://github.com/ericismyeldestson/chinese-poetry-service/releases/tag/v2.0.0) |

Wait until the new Release and image are available. Back up the old data volume,
then start v2 with a fresh volume to verify a download from the new Release.
If upgrading a deployment with custom asset URLs, update the overrides to the
new repository. Keep the old deployment and volume available for rollback.

The raw database must match the reviewed SHA-256
`47ab189c42af4e598726a7fa4fdc62a6a02f304d9ce19d6be954e5670f59e001`.
Matching bytes are a reproducible rebuild, not a transfer of the old Release.
The new manifest, asset IDs and attestations identify the new repository and
tagged commit. The old releases, images, lineage and notices remain at their
original locations. See [INDEPENDENCE.md](INDEPENDENCE.md) and [NOTICE](NOTICE).
