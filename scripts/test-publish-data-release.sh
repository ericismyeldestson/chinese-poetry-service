#!/usr/bin/env bash
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cd "$work"
mkdir release-assets
ln -s "$root/scripts" scripts
export RELEASE_TAG=v2.0.0 GITHUB_REF=refs/tags/v2.0.0 GITHUB_REPOSITORY=example/poetry
export GITHUB_SHA=0123456789012345678901234567890123456789 GITHUB_OUTPUT="$work/output"
names=(NOTICE checksums.txt chinese-poetry-MIT.txt data-source-manifest.json hanconv-MIT.txt
    opencc-dictionaries-Apache-2.0.txt opencc-dictionaries.SHA256 poetry.db.gz poetry.db.source-report.json)
for name in "${names[@]}"; do printf '%s\n' "$name" > "release-assets/$name"; done
jq -n --arg tag "$RELEASE_TAG" --arg sha "$GITHUB_SHA" \
    '{id:7, tag_name:$tag, target_commitish:$sha, draft:true, prerelease:false, immutable:false, assets:[]}' > blank

# Run the production script against an on-disk release, including interruption between writes.
gh() {
    case "$1 $2" in
        'api --paginate') jq -s '.' remote ;;
        'api --method')
            case "$3" in
                POST) [[ ! -s remote ]] && cp blank remote && echo 7 && echo create >> writes ;;
                PATCH) jq '.draft=false | .immutable=true' remote > next && mv next remote && echo publish >> writes ;;
                *) return 1 ;;
            esac ;;
        'api repos/example/poetry/releases/7') cat remote ;;
        'release upload')
            local name digest size
            name=${4##*/}
            [[ $name != "${interrupt_before:-}" ]] || return 1
            digest=$(sha256sum "$4" | cut -d' ' -f1)
            size=$(wc -c < "$4")
            jq --arg name "$name" --arg sha "sha256:$digest" --argjson size "$size" \
                '.assets += [{name:$name, state:"uploaded", id:(.assets|length+1), size:$size, digest:$sha}]' \
                remote > next && mv next remote && echo "$name" >> writes ;;
        *) return 1 ;;
    esac
}
export -f gh
run() { bash scripts/publish-data-release.sh; }
reject() {
    if run >/dev/null 2>&1; then echo "Accepted invalid release: $1" >&2; exit 1; fi
    [[ ! -s writes && ! -s $GITHUB_OUTPUT ]]
}

touch remote writes
if interrupt_before=hanconv-MIT.txt run; then echo "Expected interrupted upload" >&2; exit 1; fi
[[ ! -s $GITHUB_OUTPUT ]]
run
[[ $(cat "$GITHUB_OUTPUT") == id=7 ]]
[[ $(wc -l < writes) -eq 11 && $(sort -u writes | wc -l) -eq 11 ]]
cp remote published
: > writes
: > "$GITHUB_OUTPUT"
run
[[ ! -s writes && $(cat "$GITHUB_OUTPUT") == id=7 ]]

: > "$GITHUB_OUTPUT"
jq '.target_commitish="other"' published > remote
reject "wrong commit"
jq '.immutable=false' published > remote
reject "mutable published release"
jq '.assets |= .[1:]' published > remote
reject "incomplete published release"
jq '.draft=true | .immutable=false | .assets |= .[1:] | .assets[-1].digest=("sha256:" + ("0" * 64))' published > remote
reject "draft with a gap and conflicting digest"
jq '.draft=true | .assets += [.assets[0]]' published > remote
reject "duplicate asset"
jq '.draft=true | .assets[0].state="starter"' published > remote
reject "unfinished asset"
echo "Data release creation, interrupted upload, immutable reuse and conflict checks passed"
