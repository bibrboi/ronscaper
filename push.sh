#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

export GH_HOST=github.com
repo=bibrboi/ronscaper
gh auth status --hostname "$GH_HOST"
[[ -e .git ]] || git init -b main
if [[ $(git branch --show-current) != main ]]; then
  echo 'Switch to the main branch before running push.sh.' >&2
  exit 1
fi

if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "https://github.com/$repo.git"
fi
# Check every push URL so a configured origin cannot send files elsewhere.
push_urls=$(git remote get-url --push --all origin)
case "${push_urls%.git}" in
  "https://github.com/$repo"|"git@github.com:$repo"|"ssh://git@github.com/$repo") ;;
  *) echo "Set origin to github.com/$repo before running push.sh." >&2; exit 1 ;;
esac
git add --all
git add --chmod=+x push.sh
if ! git diff --cached --quiet; then
  git commit -m "Update ronscaper"
fi

gh repo view "$repo" >/dev/null 2>&1 || gh repo create "$repo" --public
# Use the existing gh login for HTTPS pushes without editing Git configuration.
git -c credential.https://github.com.helper= \
  -c 'credential.https://github.com.helper=!gh auth git-credential' push -u origin main
