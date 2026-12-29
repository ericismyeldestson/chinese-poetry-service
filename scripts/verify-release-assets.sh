#!/bin/sh
set -eu

allow_missing=false
if [ "${1:-}" = "--list-missing" ]; then
    allow_missing=true
    shift
fi
[ "$#" -eq 2 ] || {
    echo "usage: $0 [--list-missing] ASSET_DIR GITHUB_RELEASE_JSON" >&2
    exit 2
}
asset_dir=$1
release_json=$2
set -- NOTICE checksums.txt chinese-poetry-MIT.txt data-source-manifest.json \
    hanconv-MIT.txt opencc-dictionaries-Apache-2.0.txt opencc-dictionaries.SHA256 \
    poetry.db.gz poetry.db.source-report.json
expected_json=$(printf '%s\n' "$@" | jq -Rn '[inputs] | sort')
jq -e --argjson expected "$expected_json" --argjson partial "$allow_missing" '
    (.assets | map(.name)) as $names |
    (.assets | map(.id)) as $ids |
    (.assets | type) == "array" and
    ($names | length) == ($names | unique | length) and
    ($ids | length) == ($ids | unique | length) and
    ($names - $expected | length) == 0 and
    (if $partial then .draft == true else ($names | sort) == $expected end) and
    all(.assets[];
      (.id | type == "number" and . > 0 and . == floor) and
      ((.state == "uploaded" and .size > 0 and
        (.digest | type == "string" and test("^sha256:[0-9a-f]{64}$"))) or
       ($partial and .state == "starter" and .size == 0 and .digest == null)))
' "$release_json" >/dev/null

for asset do
    file=$asset_dir/$asset
    [ -s "$file" ]
    if [ "$allow_missing" = true ] && ! jq -e --arg name "$asset" \
        'any(.assets[]; .name == $name and .state == "uploaded")' "$release_json" >/dev/null; then
        printf '%s\n' "$asset"
        continue
    fi
    if command -v sha256sum >/dev/null 2>&1; then
        digest=$(sha256sum "$file" | awk '{print $1}')
    else
        digest=$(shasum -a 256 "$file" | awk '{print $1}')
    fi
    size=$(wc -c <"$file" | tr -d '[:space:]')
    jq -e --arg name "$asset" --arg digest "sha256:$digest" --argjson size "$size" '
        any(.assets[]; .name == $name and .digest == $digest and .size == $size)
    ' "$release_json" >/dev/null || {
        echo "Remote asset size/digest mismatch: $asset" >&2
        exit 1
    }
done
