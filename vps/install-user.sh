#!/usr/bin/env bash
set -euo pipefail
umask 077
if [[ "$(id -u)" == 0 ]]; then
  echo "Execute como o usuário de serviço do Studio, sem sudo." >&2
  exit 1
fi
source_dir="$(cd "$(dirname "$0")" && pwd)"
for tool in node npm gh curl flock; do command -v "$tool" >/dev/null; done
[[ -s "$HOME/.config/app-studio/github.env" ]] || { echo "Configure ~/.config/app-studio/github.env" >&2; exit 1; }
install -d -m 700 "$HOME/.local/bin" "$HOME/.config/systemd/user"
install -m 700 "$source_dir/update-studio.sh" "$HOME/.local/bin/update-app-studio"
install -m 644 "$source_dir/"*.service "$source_dir/"*.timer "$HOME/.config/systemd/user/"
systemctl --user daemon-reload
systemctl --user start app-studio-update.service
systemctl --user enable app-studio.service
systemctl --user enable --now app-studio-update.timer
