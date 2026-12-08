#!/bin/bash
set -e
if [ "$(id -u)" -ne 0 ]; then
    echo "Run as root: sudo bash $0" >&2
    exit 1
fi

install -d -m 755 /etc/skel/.local/bin /etc/skel/.local/share/applications
install -m 755 /home/ughost/.local/bin/ughostcontrolcenter \
    /etc/skel/.local/bin/ughostcontrolcenter

DESKTOP_FILE=/home/ughost/.local/share/applications/ughostcontrolcenter.desktop
if [ -f "$DESKTOP_FILE" ]; then
    install -m 644 "$DESKTOP_FILE" \
        /etc/skel/.local/share/applications/ughostcontrolcenter.desktop
fi

echo "Ughost Control Center synced to /etc/skel."
