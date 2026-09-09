# Independent maintenance policy

This standalone repository is independently maintained and has its own GitHub
identity. Its native CI and releases are not yet commissioned. Historical
v1.1.x data, images and attestations remain authoritative in the legacy
ericismyeldestson/chinese-poetry-api repository; they were not transferred.
It is not affiliated with or endorsed by the upstream authors.

Independence does not erase provenance: inherited Git authorship, GPL-3.0-only
obligations, and source-data notices remain intact.

## Version policy

- The selected Go module is github.com/ericismyeldestson/chinese-poetry-service/v2.
  This distribution/module boundary does not imply a runtime API or data-schema
  change. A native v2 release still requires separate approval; v1.2.0 is excluded.
- Legacy release workflows are not ready for standalone use and must remain
  disabled until data/image identities, immutability and release gates are reviewed.

- Program releases and data releases are versioned explicitly.
- `vMAJOR.MINOR.0` publishes an immutable data release and its matching image;
  later patch tags in that minor line publish image-only fixes and remain bound
  to the `vMAJOR.MINOR.0` data release.
- Containers and databases must not depend on mutable `latest` artifacts.
- Every database release identifies its schema, generator, and exact source
  commit in a machine-readable manifest.
- Every considered source file and accepted/rejected record is accounted for in
  a deterministic source report whose digest and totals are bound into that
  release manifest.
- Breaking Go module/distribution identity changes require a new module major
  and a migration map. Runtime API or data-schema majors change only when those
  contracts actually change; repository renaming alone is not such authority.

## Upstream policy

Upstream changes may be reviewed and ported deliberately. There is no automatic
sync, rebase, or release from upstream. Every imported change must retain its
authorship and pass local quality gates.

## Release gate

A release requires passing tests, race detection, static analysis, dependency
scanning, database integrity checks, provenance checks, reproducible-identity
tests, atomic-startup regression tests, container policy checks, and a manual
review of known data-quality exceptions. A successful build is not evidence
that poetry text is authoritative.
