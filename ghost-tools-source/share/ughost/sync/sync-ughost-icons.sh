#!/bin/bash
set -e
if [ "$(id -u)" -ne 0 ]; then
    echo "Run as root: sudo bash $0" >&2
    exit 1
fi

SRC_SVG=/home/ughost/.local/share/icons/hicolor/scalable/apps
SRC_PNG=/home/ughost/.icewm/icons
ICONS=(
    ughost-tools
    ughost-software-center
    ughost-control-center
    ughost-search-apps
    ughost-task-manager
    ughost-disk-manager
)

install -d -m 755 /usr/share/icons/hicolor/scalable/apps /usr/share/pixmaps \
    /etc/skel/.icewm/icons \
    /etc/skel/.local/share/icons/hicolor/scalable/apps

# Satu tema ikon labu hantu oranye transparan untuk semua tool Ughost.
for name in "${ICONS[@]}"; do
    install -m 644 "$SRC_SVG/$name.svg" \
        /usr/share/icons/hicolor/scalable/apps/$name.svg
    install -m 644 "$SRC_SVG/$name.svg" \
        /etc/skel/.local/share/icons/hicolor/scalable/apps/$name.svg
    install -m 644 "$SRC_PNG/$name.png" /usr/share/pixmaps/$name.png
    install -m 644 "$SRC_PNG/$name.png" /etc/skel/.icewm/icons/$name.png
    for size in 16 32 48; do
        install -m 644 "$SRC_PNG/${name}_${size}x${size}.png" \
            "/etc/skel/.icewm/icons/${name}_${size}x${size}.png"
    done
done

# Launcher sistem juga ikut bertema.
for desktop in /usr/share/applications/ughost-software-center.desktop \
               /usr/share/applications/ughost-search-apps.desktop; do
    [ -f "$desktop" ] || continue
    name=$(basename "$desktop" .desktop)
    sed -i -E "s|^Icon=.*|Icon=$name|" "$desktop"
done

# Ukuran ikon menu supaya setara dengan start menu lain.
SKEL_PREFS=/etc/skel/.icewm/preferences
if [ -f "$SKEL_PREFS" ]; then
    sed -i -E 's|^#?[[:space:]]*MenuIconSize=.*|MenuIconSize=24 # [8-128]|' "$SKEL_PREFS"
fi

echo "Ughost icon theme synced to /usr/share and /etc/skel."
