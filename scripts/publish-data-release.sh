#!/usr/bin/env bash
set -euo pipefail

# Publishing runs only after verifying the freshly built database and its attestation.
[[ $RELEASE_TAG == v2.0.0 && $GITHUB_REF == "refs/tags/$RELEASE_TAG" ]]
settings_read=${RELEASE_SETTINGS_READ_TOKEN:-}
unset RELEASE_SETTINGS_READ_TOKEN
check_settings() {
    GH_TOKEN=${settings_read:?Missing release settings read credential} bash scripts/verify-release-settings.sh
}

api="repos/$GITHUB_REPOSITORY/releases"
release_id=$(gh api --paginate "$api?per_page=100" | jq -ers --arg tag "$RELEASE_TAG" '
    [.[][] | select(.tag_name == $tag)] |
    if length == 0 then "new"
    elif length == 1 then .[0].id
    else error("ambiguous release tag") end
')
if [[ $release_id == new ]]; then
    check_settings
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
        .prerelease == false and ((.draft == true and .immutable == false) or
                                  (.draft == false and .immutable == true))
    ' release-state.json >/dev/null
}

plan_uploads() {
    # Validate the entire draft, including all completed uploads, before any repair.
    sh scripts/verify-release-assets.sh --list-missing release-assets release-state.json > missing-assets.txt
}

read_release
if jq -e '.draft' release-state.json >/dev/null; then
    check_settings
    plan_uploads
    # A failed upload can leave an empty starter. Recheck membership and live
    # state by asset ID before removing only that placeholder. Never use --clobber.
    jq -r '.assets[] | select(.state == "starter") | [.id, .name] | @tsv' release-state.json > starters.tsv
    while IFS=$'\t' read -r asset_id asset_name; do
        read_release
        plan_uploads
        jq -e --argjson id "$asset_id" --arg name "$asset_name" \
            'any(.assets[]; .id == $id and .name == $name and .state == "starter")' release-state.json >/dev/null
        gh api "$api/assets/$asset_id" | jq -e --argjson id "$asset_id" --arg name "$asset_name" '
            .id == $id and .name == $name and .state == "starter" and .size == 0 and .digest == null
        ' >/dev/null
        gh api --method DELETE "$api/assets/$asset_id" >/dev/null
    done < starters.tsv
    if [[ -s starters.tsv ]]; then
        read_release
        plan_uploads
        jq -e 'all(.assets[]; .state == "uploaded")' release-state.json >/dev/null
    fi
    while IFS= read -r asset; do
        gh release upload "$RELEASE_TAG" "release-assets/$asset" --repo "$GITHUB_REPOSITORY"
    done < missing-assets.txt
    read_release
    sh scripts/verify-release-assets.sh release-assets release-state.json
    if jq -e '.draft' release-state.json >/dev/null; then
        check_settings
        gh api --method PATCH "$endpoint" -F draft=false -f make_latest=false >/dev/null
        read_release
    fi
fi
jq -e '.draft == false and .immutable == true' release-state.json >/dev/null
sh scripts/verify-release-assets.sh release-assets release-state.json
echo "id=$release_id" >> "$GITHUB_OUTPUT"
