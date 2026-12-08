#!/bin/bash
set -e
if [ "$(id -u)" -ne 0 ]; then
    echo "Run as root: sudo bash $0" >&2
    exit 1
fi

install -d -m 755 /etc/skel/.local/bin /etc/skel/.icewm
install -m 755 /home/ughost/.local/bin/ughost-tools-menu \
    /etc/skel/.local/bin/ughost-tools-menu
install -m 644 /home/ughost/.icewm/menu /etc/skel/.icewm/menu

# Generator dipanggil lewat shell agar $HOME mengikuti user yang login.
# Tanpa ini, user baru akan memanggil /home/ughost/... (home 700) dan gagal.
sed -i 's|includeprog /home/ughost/\.local/bin/ughost-tools-menu|includeprog /bin/sh -c "$HOME/.local/bin/ughost-tools-menu"|' \
    /etc/skel/.icewm/menu

echo "Ughost Tools submenu synced to /etc/skel."
