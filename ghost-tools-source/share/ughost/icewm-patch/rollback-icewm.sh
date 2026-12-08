#!/bin/bash
# Kembalikan IceWM ke kondisi sebelum patch wheel menu.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
    echo "Run as root: sudo bash $0" >&2
    exit 1
fi

TARGET=/usr/local/bin/icewm
MARK=/var/lib/ughost-icewm-posfix-v2
OLD_MARK=(/var/lib/ughost-icewm-posfix /var/lib/ughost-icewm-wheel-patched)
SHIM=/home/ughost/.local/bin/icewm
WORK=/tmp/opencode/icewm-wheel-build

# Kembalikan dulu WM yang sedang jalan ke binary stock lewat shim PATH,
# supaya tidak perlu logout saat file patch dihapus.
if [ ! -L "$SHIM" ]; then
    ln -sfn /usr/bin/icewm "$SHIM"
    chown ughost:ughost "$SHIM" 2>/dev/null || true
fi

rm -f "$MARK" "${OLD_MARK[@]}"
rm -f "$TARGET"
rm -rf "$WORK" /tmp/opencode/icewm-posfix-build /tmp/opencode/icewm-wheel-build

DEPS=(
    build-essential autoconf automake libtool pkg-config autopoint
    libfontconfig1-dev libx11-dev libxext-dev libxrender-dev
    libxcomposite-dev libxdamage-dev libxfixes-dev libxft-dev
    libxrandr-dev libxpm-dev libpng-dev libjpeg-dev
)

TO_PURGE=()
for pkg in "${DEPS[@]}"; do
    if dpkg-query -W -f='${Status}' "$pkg" 2>/dev/null | grep -q 'install ok installed'; then
        TO_PURGE+=("$pkg")
    fi
done

export DEBIAN_FRONTEND=noninteractive
if [ "${#TO_PURGE[@]}" -gt 0 ]; then
    apt-get purge -y "${TO_PURGE[@]}" >/dev/null
    apt-get autoremove -y --purge >/dev/null
fi
apt-get clean

# Shim hanya dipakai saat transisi; setelah patch hilang, /usr/bin/icewm
# langsung ketemu lewat PATH normal.
rm -f "$SHIM"

echo "IceWM restored to the stock package binary."
echo "Run: icewm -r   (or logout/login) to complete the switch."
/usr/bin/icewm --version
