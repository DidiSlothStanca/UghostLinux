#!/bin/bash
set -e
if [ "$(id -u)" -ne 0 ]; then
    echo "Run as root: sudo bash $0" >&2
    exit 1
fi

SRC=/home/ughost/.local/share/ughost
install -d -m 755 /etc/skel/.local/share/ughost
install -m 644 "$SRC/ughost_lang.py" /etc/skel/.local/share/ughost/ughost_lang.py

# Konfigurasi aktif (termasuk bahasa dan Session Manager) ikut ke user baru.
install -d -m 755 /etc/skel/.config/icewm-theme
if [ -f /home/ughost/.config/icewm-theme/config.json ]; then
    install -m 644 /home/ughost/.config/icewm-theme/config.json \
        /etc/skel/.config/icewm-theme/config.json
fi

echo "Ughost language source + active config synced to /etc/skel."
