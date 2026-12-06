#!/usr/bin/env bash
set -euo pipefail

# Publishing runs only after verifying the freshly built database and its attestation.
[[ $RELEASE_TAG == v2.0.0 && $GITHUB_REF == "refs/tags/$RELEASE_TAG" ]]
api="repos/$GITHUB_REPOSITORY/releases"
release_id=$(gh api --paginate "$api?per_page=100" | jq -ers --arg tag "$RELEASE_TAG" '
    [.[][] | select(.tag_name == $tag)] |
    if length == 0 then "new"
    elif length == 1 then .[0].id
    else error("ambiguous release tag") end
')
if [[ $release_id == new ]]; then
    release_id=$(gh api --method POST "$api" -f tag_name="$RELEASE_TAG" \
        -f target_commitish="$GITHUB_SHA" -f name="$RELEASE_TAG — first standalone release" \
        -F body=@.github/release-v2.0.0.md -F draft=true -f make_latest=false --jq .id)
fi
[[ $release_id =~ ^[1-9][0-9]*$ ]]
endpoint="$api/$release_id"

read_release() {
    gh api "$endpoint" > release-state.json
    jq -e --argjson id "$release_id" --arg tag "$RELEASE_TAG" --arg sha "$GITHUB_SHA" '
        .id == $id and .tag_name == $tag and .target_commitish == $sha and
        .prerelease == false and (.draft == true or (.draft == false and .immutable == true))
    ' release-state.json >/dev/null
}

read_release
if jq -e '.draft' release-state.json >/dev/null; then
    # Validate every existing asset before filling any gap. Never replace conflicting bytes.
    sh scripts/verify-release-assets.sh --list-missing release-assets release-state.json > missing-assets.txt
    while IFS= read -r asset; do
        gh release upload "$RELEASE_TAG" "release-assets/$asset" --repo "$GITHUB_REPOSITORY"
    done < missing-assets.txt
    read_release
    sh scripts/verify-release-assets.sh release-assets release-state.json
    if jq -e '.draft' release-state.json >/dev/null; then
        gh api --method PATCH "$endpoint" -F draft=false -f make_latest=false >/dev/null
        read_release
    fi
fi
jq -e '.draft == false and .immutable == true' release-state.json >/dev/null
sh scripts/verify-release-assets.sh release-assets release-state.json
echo "id=$release_id" >> "$GITHUB_OUTPUT"
