#!/bin/bash
set -e
if [ "$(id -u)" -ne 0 ]; then echo "Run as root: sudo bash $0" >&2; exit 1; fi
install -d -m 755 /etc/skel/.local/bin /etc/skel/.local/share/applications /etc/skel/Desktop
install -m 755 /home/ughost/.local/bin/ughosttaskmanager /etc/skel/.local/bin/ughosttaskmanager
install -m 644 /home/ughost/.local/share/applications/ughosttaskmanager.desktop /etc/skel/.local/share/applications/ughosttaskmanager.desktop
DESKTOP_FILE=/home/ughost/Desktop/Ughost-Task-Manager.desktop
if [ ! -f "$DESKTOP_FILE" ]; then
    # Pintasan Desktop bisa dihapus user; pakai file kanonik sebagai fallback.
    DESKTOP_FILE=/home/ughost/.local/share/applications/ughosttaskmanager.desktop
fi
install -m 644 "$DESKTOP_FILE" /etc/skel/Desktop/Ughost-Task-Manager.desktop
echo "Ughost Task Manager synced to /etc/skel."
