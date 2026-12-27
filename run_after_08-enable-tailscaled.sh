#!/usr/bin/env bash
# Start Tailscale at boot on machines that have it. Does nothing where the service is missing,
# masked, or already enabled. Not run_onchange: Tailscale may be installed after the first apply.
set -euo pipefail

command -v systemctl >/dev/null 2>&1 || exit 0
[ "$(systemctl is-enabled tailscaled.service 2>/dev/null || true)" = "disabled" ] || exit 0

echo "enable-tailscaled: enabling Tailscale at boot (needs sudo)"
sudo systemctl enable tailscaled.service ||
  echo "enable-tailscaled: failed; run: sudo systemctl enable tailscaled" >&2
