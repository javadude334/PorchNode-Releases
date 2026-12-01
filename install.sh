#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")"
echo 'PorchNode development installer'
echo 'Fresh isolated installation only; existing installations are not modified.'
read -rp 'Installation directory [$HOME/porchnode-preview]: ' root
root="${root:-$HOME/porchnode-preview}"
case "$root" in /*) ;; *) root="$PWD/$root";; esac
if [[ -e "$root" ]]; then echo 'Choose a new directory.' >&2; exit 1; fi
read -rp 'Approved application archive (local path): ' archive
archive="$(cd "$(dirname "$archive")" && pwd)/$(basename "$archive")"
read -rp 'Approved SHA256 checksum: ' hash
[[ "$hash" =~ ^[a-fA-F0-9]{64}$ ]] || exit 1
if command -v sha256sum >/dev/null; then checksum=(sha256sum); else checksum=(shasum -a 256); fi
printf '%s  %s\n' "$hash" "$archive" | "${checksum[@]}" -c -
case "$(uname -s):$(uname -m)" in
 Linux:x86_64) target=linux-x64;;
 Linux:aarch64) target=linux-arm64;;
 Darwin:x86_64) target=darwin-x64;;
 Darwin:arm64) target=darwin-arm64;;
 *) echo 'Unsupported platform'; exit 1;;
esac
version=v24.22.1
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
file="node-$version-$target.tar.gz"
base="https://nodejs.org/dist/$version"
curl -fsSL "$base/$file" -o "$tmp/$file"
curl -fsSL "$base/SHASUMS256.txt" -o "$tmp/SHASUMS256.txt"
(cd "$tmp"; grep "  $file$" SHASUMS256.txt | "${checksum[@]}" -c -)
mkdir -p "$root"/{app,runtime,config,data}
tar -xzf "$tmp/$file" -C "$root/runtime" --strip-components=1
tar -xzf "$archive" -C "$root/app"
"$root/runtime/bin/node" --input-type=module -e 'import {writeFileSync} from "node:fs";const r=process.argv[1];writeFileSync(r+"/config/porchnode.json",JSON.stringify({dataDir:r+"/data",features:{web:true,telnet:true,scheduler:true},web:{host:"127.0.0.1",httpPort:8081},telnet:{host:"127.0.0.1",port:2324}},null,2),{flag:"wx"})' "$root"
cat > "$root/start.sh" <<'START'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export PORCHNODE_CONFIG="$PWD/config/porchnode.json"
exec "$PWD/runtime/bin/node" --experimental-transform-types "$PWD/app/apps/porchnode/src/main.ts"
START
chmod 700 "$root/start.sh"
echo "Installed. Start with: $root/start.sh"
