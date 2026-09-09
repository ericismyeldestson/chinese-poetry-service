# Standalone v2 identity candidate
This is a local migration candidate based on bootstrap main
d2e8956a6102e2dc757dcbedd9a0a1002cce1709, not an authorized release.

## Selected identity
- Repository: ericismyeldestson/chinese-poetry-service, ID 1362108702.
- Go module: github.com/ericismyeldestson/chinese-poetry-service/v2.
- Native executable OCI source: https://github.com/ericismyeldestson/chinese-poetry-service.
- No new data schema, REST/GraphQL schema, canonical IDs or dependency versions.

## Preserved legacy identity
The immutable v1.1.0 data manifest, download default and validator still refer
to ericismyeldestson/chinese-poetry-api. Local validation consumes that legacy
data explicitly; this does not authorize a production v2 bridge release.
Existing compose/load-test image references remain the legacy 1.1.3 image.
Historical audit URLs and upstream notices must not be mechanically rewritten.
The internal /usr/share/licenses/chinese-poetry-api directory and temporary
chinese-poetry-api.oci.tar filename are retained for compatibility; they are
not the module path or container source identity.

## Release blocker
Neither Release Data nor Release Image is standalone-ready. Their existing
version-derived data lookup must be redesigned and tested against an approved
target-native tuple before use. Keep remote Actions and release workflows
disabled. The updated executable assertions in release-image.yml do not make
its data selection correct. No target tag, Draft Release, package or image is
authorized, and v1.2.0 remains prohibited.
Repository release immutability must be enabled and read back before future
release workflow enablement, target-native release tag, Draft or publication.

## Gates before remote CI
Review the local diff, regenerate GraphQL with gqlgen 0.17.94 and format,
verify module graph and license inventory, run tests/race/vet/lint and local
policy/startup/data contracts. Linux CI, two full database builds, amd64/arm64
OCI/SBOM/provenance, target Codecov and fresh Ruleset bindings remain later
gates. This candidate does not change remote settings or establish those gates.
Keep .github/dependabot.yml.disabled out of the recognized config paths.

The inherited Test workflow still contains an owner-PR GHCR upload-session
write probe. Before allowing that event in target CI, obtain authorization for
the exact target package permission/probe or separately review its quarantine.
Target Codecov access is likewise not granted by this local candidate.
