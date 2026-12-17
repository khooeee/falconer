#!/usr/bin/env bash
# Install Isaac Sim, Isaac Lab and Inspect Robots into one Python environment.
#   install.sh <venv-dir>
# Isaac Sim is covered by the NVIDIA Omniverse license; running it means accepting that license.
set -euo pipefail
venv=${1:?usage: install.sh <venv-dir>}
here=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)

[[ -x $venv/bin/python ]] || uv venv --python 3.12 "$venv"
VIRTUAL_ENV=$venv uv pip install \
  "isaaclab[isaacsim]==3.0.0" "inspect-robots==1.0.0" "inspect-robots-agent==0.30.0" pytest \
  --overrides "$here/overrides.txt" \
  --index https://pypi.nvidia.com \
  --index-strategy unsafe-best-match \
  --prerelease allow \
  --torch-backend cu130
