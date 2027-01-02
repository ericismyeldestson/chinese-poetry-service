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
- The annotated `v2.1.0` main tag only publishes an application image. It
  consumes immutable `v2.0.0` data Release ID `501984397`, including the
  verified database attestation. It does not trigger Release Data. The data
  manifest, data version, existing REST paths and discovery JSON stay stable.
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

Run `bash scripts/verify-release-settings.sh --before-tag` for a read-only
check. It uses the maintainer's GitHub CLI login to verify the repository ID,
the standalone main SHA and the [immutable release setting](https://docs.github.com/en/rest/repos/repos#check-if-immutable-releases-are-enabled-for-a-repository).
The only push URL for `origin` must point to the standalone repository. Once a
release is approved, `make release` repeats the check before creating and
pushing the tag.

For a new or resumed draft, Release Data needs the Actions secret
`RELEASE_SETTINGS_READ_TOKEN` scoped to this repository with **Administration
read**. Use a short-lived credential for the release window. Only the settings
lookup uses that credential. The job token handles uploads and publication.
The script requires an affirmative response before creating or repairing a
draft and again immediately before publishing. It then checks the published
release's immutable flag and all nine assets.

On retry, a matching immutable release can be verified without writing to it.
For a matching draft, every existing upload must match its expected size and
digest. Only a [failed upload placeholder](https://docs.github.com/en/rest/releases/assets#upload-a-release-asset)
with an expected name, unchanged ID, `starter` state, zero bytes and no digest
can be removed and uploaded again. Any conflict stops recovery.
