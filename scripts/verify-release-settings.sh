#!/usr/bin/env bash
set -euo pipefail

# Use the maintainer's gh login locally and an isolated read credential in CI.
export GH_HOST=github.com
if [[ ${1:-} == --before-tag ]]; then
    manifest=data/source-manifest.json
    url=$(jq -er '.pipeline.repository' "$manifest")
    id=$(jq -er '.distribution.repository_id' "$manifest")
    repo=${url#https://github.com/}
    repo=${repo%.git}
    remote=$(git remote get-url --push --all origin)
    case "$remote" in
        "$url"|"https://github.com/$repo"|"git@github.com:$repo.git"|"git@github.com:$repo"|"ssh://git@github.com/$repo.git") ;;
        *) echo "Release origin must point only to the standalone repository" >&2; exit 1 ;;
    esac
    gh api "repos/$repo" | jq -e --argjson id "$id" --arg repo "$repo" \
        '.id == $id and .full_name == $repo and .fork == false' >/dev/null
    head=$(git rev-parse HEAD)
    gh api "repos/$repo/commits/main" | jq -e --arg sha "$head" '.sha == $sha' >/dev/null || {
        echo "Release HEAD must match standalone main" >&2
        exit 1
    }
else
    repo=${GITHUB_REPOSITORY:?}
fi

# A 404, an unreadable response or HTTP 200 with enabled=false must all stop publication.
if ! gh api "repos/$repo/immutable-releases" | jq -es 'length == 1 and .[0].enabled == true' >/dev/null; then
    echo "Cannot confirm that immutable releases are enabled for $repo" >&2
    exit 1
fi
