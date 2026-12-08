#!/bin/bash
set -e
if [ "$(id -u)" -ne 0 ]; then
    echo "Run as root: sudo bash $0" >&2
    exit 1
fi

SRC_PY=/home/ughost/.local/share/ughost/software-center/software-center.py
SRC_WRAP=/home/ughost/.local/bin/ughost-software-center

# Perbaiki juga aplikasi sistem supaya tetap responsif bila ~/.local/bin
# tidak ada di PATH (misalnya lewat launcher yang memanggil path absolut).
install -m 755 "$SRC_PY" /usr/share/ughost-software-center/software-center.py

DESKTOP_FILE=/home/ughost/.local/share/applications/ughost-software-center.desktop
if [ -f "$DESKTOP_FILE" ]; then
    install -d -m 755 /usr/share/applications
    install -m 644 "$DESKTOP_FILE" /usr/share/applications/ughost-software-center.desktop
fi

# User baru mendapat wrapper + salinan yang sama dari /etc/skel.
install -d -m 755 /etc/skel/.local/bin /etc/skel/.local/share/ughost/software-center
install -m 755 "$SRC_WRAP" /etc/skel/.local/bin/ughost-software-center
install -m 755 "$SRC_PY" /etc/skel/.local/share/ughost/software-center/software-center.py
if [ -f "$DESKTOP_FILE" ]; then
    install -d -m 755 /etc/skel/.local/share/applications
    install -m 644 "$DESKTOP_FILE" \
        /etc/skel/.local/share/applications/ughost-software-center.desktop
fi

echo "Ughost Software Center (responsive) synced to /usr/share and /etc/skel."
