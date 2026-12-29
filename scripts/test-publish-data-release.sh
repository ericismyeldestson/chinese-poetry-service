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
export GH_TOKEN=fixture-writer RELEASE_SETTINGS_READ_TOKEN=fixture-reader
names=(NOTICE checksums.txt chinese-poetry-MIT.txt data-source-manifest.json hanconv-MIT.txt
    opencc-dictionaries-Apache-2.0.txt opencc-dictionaries.SHA256 poetry.db.gz poetry.db.source-report.json)
for name in "${names[@]}"; do printf '%s\n' "$name" > "release-assets/$name"; done
jq -n --arg tag "$RELEASE_TAG" --arg sha "$GITHUB_SHA" \
    '{id:7, tag_name:$tag, target_commitish:$sha, draft:true, prerelease:false, immutable:false, assets:[]}' > blank

# Run the production script against an on-disk release, including interruption between writes.
gh() {
    [[ -z ${RELEASE_SETTINGS_READ_TOKEN:-} ]] || return 1
    if [[ $GH_TOKEN == fixture-reader && $1 == api ]]; then
        case "$2" in
            repos/example/poetry) echo '{"id":17,"full_name":"example/poetry","fork":false}'; return ;;
            repos/example/poetry/commits/main) jq -n --arg sha "$GITHUB_SHA" '{sha:$sha}'; return ;;
        esac
    fi
    if [[ $1 == api && $2 == repos/example/poetry/immutable-releases ]]; then
        [[ $GH_TOKEN == fixture-reader ]] || return 1
        case ${settings:-enabled} in
            disabled) echo '{"enabled":false}' ;;
            unreadable) return 1 ;;
            malformed) echo '{"enabled":"true"}' ;;
            flip)
                if [[ -f checked ]]; then echo '{"enabled":false}'
                else touch checked && echo '{"enabled":true}'; fi ;;
            enabled) echo '{"enabled":true}' ;;
        esac
        return
    fi
    [[ $GH_TOKEN == fixture-writer ]] || return 1
    case "$1 $2" in
        'api --paginate') jq -s '.' remote ;;
        'api --method')
            case "$3" in
                POST) [[ ! -s remote ]] && cp blank remote && echo 7 && echo create >> writes ;;
                PATCH) jq '.draft=false | .immutable=true' remote > next && mv next remote && echo publish >> writes ;;
                DELETE)
                    [[ $4 == repos/example/poetry/releases/assets/1 ]] || return 1
                    jq 'del(.assets[] | select(.id == 1))' remote > next && mv next remote && echo delete-1 >> writes ;;
                *) return 1 ;;
            esac ;;
        'api repos/example/poetry/releases/7') cat remote ;;
        'api repos/example/poetry/releases/assets/1')
            jq '.assets[] | select(.id == 1)' remote | jq "${live_asset_filter:-.}" ;;
        'release upload')
            local name digest size
            name=${4##*/}
            [[ $name != "${interrupt_before:-}" ]] || return 1
            digest=$(sha256sum "$4" | cut -d' ' -f1)
            size=$(wc -c < "$4")
            jq --arg name "$name" --arg sha "sha256:$digest" --argjson size "$size" \
                '.assets += [{name:$name, state:"uploaded", id:((.assets|map(.id)|max // 0)+1), size:$size, digest:$sha}]' \
                remote > next && mv next remote && echo "$name" >> writes ;;
        *) return 1 ;;
    esac
}
export -f gh

# Exercise the local tag gate with read-only fixtures and no git tag/push operations.
git() {
    case "$*" in
        'remote get-url --push --all origin') echo "${origin:-git@github.com:example/poetry.git}" ;;
        'rev-parse HEAD') echo "${head_sha:-$GITHUB_SHA}" ;;
        *) return 1 ;;
    esac
}
export -f git
(
    mkdir data
    echo '{"pipeline":{"repository":"https://github.com/example/poetry.git"},"distribution":{"repository_id":17}}' > data/source-manifest.json
    unset RELEASE_SETTINGS_READ_TOKEN
    export GH_TOKEN=fixture-reader
    preflight() { bash scripts/verify-release-settings.sh --before-tag; }
    preflight
    if origin=https://github.com/example/legacy.git preflight 2>/dev/null ||
        head_sha=other preflight 2>/dev/null || settings=disabled preflight 2>/dev/null; then
        echo "Unsafe release tag preflight accepted" >&2
        exit 1
    fi
)

run() { bash scripts/publish-data-release.sh; }
reject() {
    if run >/dev/null 2>&1; then echo "Accepted invalid release: $1" >&2; exit 1; fi
    [[ ! -s writes && ! -s $GITHUB_OUTPUT ]]
}

touch remote writes
settings=disabled reject "disabled immutability before create"
settings=unreadable reject "settings API failure"
settings=malformed reject "non-boolean enabled field"
RELEASE_SETTINGS_READ_TOKEN='' reject "missing settings credential"
if interrupt_before=hanconv-MIT.txt run; then echo "Expected interrupted upload" >&2; exit 1; fi
[[ ! -s $GITHUB_OUTPUT ]]
run
[[ $(cat "$GITHUB_OUTPUT") == id=7 ]]
[[ $(wc -l < writes) -eq 11 && $(sort -u writes | wc -l) -eq 11 ]]
cp remote published
: > writes
: > "$GITHUB_OUTPUT"
RELEASE_SETTINGS_READ_TOKEN='' run
[[ ! -s writes && $(cat "$GITHUB_OUTPUT") == id=7 ]]

: > "$GITHUB_OUTPUT"
jq '.draft=true | .immutable=false' published > complete
cp complete remote
settings=flip reject "immutability disabled immediately before publish"
jq '.assets[0] |= (.state="starter" | .size=0 | .digest=null)' complete > starter
cp starter remote
settings=disabled reject "disabled immutability before draft repair"
live_asset_filter='.state="uploaded"' reject "asset completed concurrently"
live_asset_filter='.id=42' reject "asset ID changed"
live_asset_filter='.size=1' reject "asset grew during recovery"
live_asset_filter='.name="other"' reject "asset renamed during recovery"
jq '.assets[0].name="unexpected"' starter > remote
reject "unknown starter"
jq '.assets[0].id=.assets[1].id' starter > remote
reject "shared asset ID"
jq '.assets[0].digest=.assets[1].digest' starter > remote
reject "starter with a digest"
jq '.assets[-1].size+=1' starter > remote
reject "starter with conflicting uploaded bytes"
jq '.assets[0].state="starter"' published > remote
reject "unfinished published asset"
cp starter remote
run
[[ $(cat writes) == $'delete-1\nNOTICE\npublish' && $(cat "$GITHUB_OUTPUT") == id=7 ]]
: > writes
: > "$GITHUB_OUTPUT"
jq '.target_commitish="other"' published > remote
reject "wrong commit"
jq '.immutable=false' published > remote
reject "mutable published release"
jq '.assets |= .[1:]' published > remote
reject "incomplete published release"
jq '.draft=true | .immutable=false | .assets |= .[1:] | .assets[-1].digest=("sha256:" + ("0" * 64))' published > remote
reject "draft with a gap and conflicting digest"
jq '.assets += [.assets[0]]' complete > remote
reject "duplicate asset"
jq '.assets[0].state="starter"' complete > remote
reject "unfinished asset"
echo "Release settings, interrupted upload, starter recovery, immutable reuse and conflict checks passed"
