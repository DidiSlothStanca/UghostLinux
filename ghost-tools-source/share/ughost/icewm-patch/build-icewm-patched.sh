#!/bin/bash
# Patch IceWM 3.7.4: menu utama tetap di posisi (wheel hanya menggeser
# highlight), submenu tetap memakai perilaku wheel bawaan IceWM.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
    echo "Run as root: sudo bash $0" >&2
    exit 1
fi

BASE="$(cd "$(dirname "$0")" && pwd)"
WORK=/tmp/opencode/icewm-posfix-build
TARGET=/usr/local/bin/icewm
MARK=/var/lib/ughost-icewm-posfix-v2

if [ -f "$MARK" ] && [ -x "$TARGET" ]; then
    echo "IceWM position-fix already installed ($(cat "$MARK"))."
    echo "Nothing to do."
    exit 0
fi

for file in icewm-3.7.4.tar.gz menu-posfix.patch nanosvg.h nanosvgrast.h; do
    if [ ! -f "$BASE/$file" ]; then
        echo "Missing source file: $BASE/$file" >&2
        exit 1
    fi
done

# Sengaja disamakan dengan fitur binary stock (/usr/bin/icewm --configured)
# supaya tidak ada icon/theme/sound yang berubah.
DEPS=(
    build-essential autoconf automake libtool pkg-config gettext autopoint
    libfontconfig1-dev libx11-dev libxext-dev libxrender-dev
    libxcomposite-dev libxdamage-dev libxfixes-dev libxft-dev
    libxrandr-dev libxpm-dev libpng-dev libjpeg-dev
    libsm-dev libice-dev libxinerama-dev libfribidi-dev
    libimlib2-dev libglib2.0-dev libsndfile1-dev libao-dev
)

TO_INSTALL=()
for pkg in "${DEPS[@]}"; do
    if ! dpkg-query -W -f='${Status}' "$pkg" 2>/dev/null | grep -q 'install ok installed'; then
        TO_INSTALL+=("$pkg")
    fi
done

export DEBIAN_FRONTEND=noninteractive
if [ "${#TO_INSTALL[@]}" -gt 0 ]; then
    echo "==> Installing build dependencies (temporary)"
    apt-get update -qq
    apt-get install -y --no-install-recommends "${TO_INSTALL[@]}"
fi

if [ -x "$WORK/icewm-3.7.4/src/icewm" ]; then
    echo "==> Reusing existing build"
else
    echo "==> Building patched IceWM"
    rm -rf "$WORK"
    mkdir -p "$WORK"
    tar xzf "$BASE/icewm-3.7.4.tar.gz" -C "$WORK"
    cd "$WORK/icewm-3.7.4"
    cp "$BASE/nanosvg.h" "$BASE/nanosvgrast.h" src/
    patch -p1 < "$BASE/menu-posfix.patch"
    ./autogen.sh
    ./configure --prefix=/usr --enable-nanosvg --with-icesound=ao
    make -j"$(nproc)" -C src
fi
cd "$WORK/icewm-3.7.4"

# Jangan pasang kalau fiturnya tidak setara dengan package asli.
BUILT=$(src/icewm --configured | sed 's/.*configured options: //')
echo "Built features:   $BUILT"
echo "Stock features:   $(/usr/bin/icewm --configured | sed 's/.*configured options: //')"
for feature in ao fribidi imlib2 nanosvg session xinerama xrandr; do
    if ! echo "$BUILT" | grep -qw "$feature"; then
        echo "Refusing to install: missing feature '$feature'" >&2
        exit 1
    fi
done

install -m 755 src/icewm "$TARGET"
strip --strip-unneeded "$TARGET" 2>/dev/null || true
date -Iseconds > "$MARK"

echo "==> Cleaning build dependencies"
cd /
rm -rf "$WORK"
if [ "${#TO_INSTALL[@]}" -gt 0 ]; then
    apt-get purge -y "${TO_INSTALL[@]}" >/dev/null
    apt-get autoremove -y --purge >/dev/null
fi
apt-get clean

"$TARGET" --version
echo "Patched IceWM installed at $TARGET."
echo "Run: icewm -r  (or logout/login) to activate."
