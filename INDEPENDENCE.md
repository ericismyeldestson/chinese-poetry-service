# Independent maintenance policy

This standalone repository is independently maintained and has its own GitHub
identity. It builds and verifies its own v2 data and image artifacts. Historical
v1.1.x data, images and attestations remain authoritative in the legacy
ericismyeldestson/chinese-poetry-api repository; they were not transferred.
It is not affiliated with or endorsed by the upstream authors.

Independence does not erase provenance: inherited Git authorship, GPL-3.0-only
obligations, and source-data notices remain intact.

## Version policy

- The selected Go module is github.com/ericismyeldestson/chinese-poetry-service/v2.
  This distribution/module boundary does not imply a runtime API or data-schema
  change. v1.2.0 is excluded.
- The first standalone release is `v2.0.0`. The data job verifies the annotated
  tag and target repository, then validates and publishes an immutable data
  Release. The image job accepts the verified data Release ID from that job.
- Future patch releases must explicitly select the data Release they consume.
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
