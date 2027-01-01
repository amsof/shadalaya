#!/usr/bin/env bash
# Lets .github/workflows/release.yml publish every public package without a
# token. Run it in a terminal: npm asks for two-factor. At the first two-factor
# page, choose to skip two-factor for 5 minutes. Safe to run again: a package
# that already has a publisher is skipped. Needs npm 11.15 or newer.
set -euo pipefail
cd "$(dirname "$0")/.."

repo=amsof/shadalaya
file=release.yml

npm whoami >/dev/null 2>&1 || npm login

for dir in packages/*/; do
  name=$(node -p "const p = require('./${dir}package.json'); p.private ? '' : p.name")
  [[ -n $name ]] || continue
  echo "== $name"
  current=$(npm trust list "$name")
  if [[ $current == *"$repo"* ]]; then
    echo "already set"
  else
    npm trust github "$name" --file "$file" --repo "$repo" --allow-publish -y
  fi
done
