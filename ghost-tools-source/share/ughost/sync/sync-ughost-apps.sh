#!/bin/bash
# Jalankan tiap script sync terpisah: satu kegagalan tidak membatalkan sisinya.
if [ "$(id -u)" -ne 0 ]; then
    echo "Run as root: sudo bash $0" >&2
    exit 1
fi

DIR=/home/ughost/.local/share/ughost/sync
SCRIPTS=(
    sync-disk-manager.sh
    sync-task-manager.sh
    sync-control-center.sh
    sync-ughost-lang.sh
    sync-ughost-menu.sh
    sync-ughost-icons.sh
    sync-software-center.sh
    sync-pcmanfm-places.sh
)

fail=0
failed=()
for name in "${SCRIPTS[@]}"; do
    echo "==> $name"
    if bash "$DIR/$name"; then
        echo "<== $name OK"
    else
        rc=$?
        echo "<== $name FAILED (rc=$rc)" >&2
        failed+=("$name (rc=$rc)")
        fail=1
    fi
done

if [ "$fail" -ne 0 ]; then
    echo "SYNC COMPLETED WITH ERRORS: ${failed[*]}" >&2
    exit 1
fi
echo "Ughost apps + menu + software center + PCManFM Places synced."
