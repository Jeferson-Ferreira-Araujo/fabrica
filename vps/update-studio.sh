#!/usr/bin/env bash
set -euo pipefail
umask 077
: "${STUDIO_REPOSITORY:?Configure STUDIO_REPOSITORY}"
root="${STUDIO_ROOT:-$HOME/.local/share/app-studio}"
mkdir -p "$root/releases"
exec 9>"$root/update.lock"
flock -n 9 || exit 0

tag="$(gh api "repos/$STUDIO_REPOSITORY/releases/latest" --jq '.tag_name')"
[[ "$tag" =~ ^studio-[0-9]{14}$ ]] || { echo "Versão estável inválida" >&2; exit 1; }
target="$root/releases/$tag"
previous="$(readlink "$root/current" || true)"
[[ "$previous" != "$target" ]] || exit 0

scratch="$(mktemp -d "$root/.update.XXXXXX")"
trap 'rm -rf "$scratch"' EXIT
gh release download "$tag" --repo "$STUDIO_REPOSITORY" --pattern studio.tar.gz --pattern studio.tar.gz.sha256 --dir "$scratch"
(
  cd "$scratch"
  read -r checksum filename extra < studio.tar.gz.sha256
  [[ "$checksum" =~ ^[[:xdigit:]]{64}$ && "$filename" == studio.tar.gz && -z "$extra" ]]
  printf '%s  studio.tar.gz\n' "$checksum" | sha256sum --strict -c -
)
if [[ ! -d "$target" ]]; then
  mkdir "$scratch/release"
  tar -xzf "$scratch/studio.tar.gz" --no-same-owner --no-same-permissions -C "$scratch/release"
  npm ci --omit=dev --prefix "$scratch/release/app-api-template"
  mv "$scratch/release" "$target"
fi

activate() {
  ln -s "$1" "$scratch/current"
  mv -Tf "$scratch/current" "$root/current"
}
activate "$target"
if systemctl --user restart app-studio.service &&
   curl -fsS --max-time 4 --retry 5 --retry-delay 1 --retry-connrefused \
     "http://127.0.0.1:${STUDIO_PORT:-3030}/studio/projects" -o /dev/null; then
  echo "Studio atualizado para $tag"
  exit 0
fi

echo "Falha ao iniciar $tag. Restaurando a versão anterior." >&2
if [[ -n "$previous" ]]; then
  activate "$previous"
  systemctl --user restart app-studio.service
else
  rm -f "$root/current"
  systemctl --user stop app-studio.service
fi
exit 1
