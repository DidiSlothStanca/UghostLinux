#!/bin/bash
set -e
if [ "$(id -u)" -ne 0 ]; then
    echo "Run as root: sudo bash $0" >&2
    exit 1
fi

FSTAB=/etc/fstab

# Tambah x-gvfs-show pada entri data di /mnt supaya GVfs/PCManFM menampilkan
# drive internal tersebut di panel Places (Devices).
python3 - "$FSTAB" <<'PY'
import os
import sys
from pathlib import Path

p = Path(sys.argv[1])
lines = p.read_text().splitlines()
out, changed = [], 0
for line in lines:
    parts = line.split()
    if len(parts) >= 4 and parts[1].startswith("/mnt/"):
        opts = parts[3].split(",")
        if "x-gvfs-show" not in opts:
            name = os.path.basename(parts[1].rstrip("/")) or "Data"
            opts += ["x-gvfs-show", f"x-gvfs-name={name}"]
            parts[3] = ",".join(opts)
            line = "\t".join(parts)
            changed += 1
    out.append(line)

if changed:
    backup = Path(str(p) + ".bak-ughost-places")
    if not backup.exists():
        backup.write_text("\n".join(lines) + "\n")
    tmp = Path(str(p) + ".ughost.tmp")
    tmp.write_text("\n".join(out) + "\n")
    os.replace(tmp, p)
    os.chmod(p, 0o644)
print(f"FSTAB_GVFS_ADDED {changed}")
PY

# Mount point tidak perlu di-bookmark: drive sudah tampil lewat x-gvfs-show
# di fstab. Bersihkan bookmark lama yang menunjuk ke /mnt/... bila masih ada.
install -d -m 755 /etc/skel/.config/gtk-3.0
python3 - <<'PY'
from pathlib import Path

files = (
    Path("/home/ughost/.config/gtk-3.0/bookmarks"),
    Path("/home/ughost/.gtk-bookmarks"),
    Path("/etc/skel/.config/gtk-3.0/bookmarks"),
    Path("/etc/skel/.gtk-bookmarks"),
)
for path in files:
    if not path.is_file():
        continue
    try:
        lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
    except OSError:
        continue
    kept = [line for line in lines
            if line.strip() and not line.strip().split(" ", 1)[0].startswith("file:///mnt/")]
    if kept == lines:
        continue
    try:
        path.write_text(("\n".join(kept) + "\n") if kept else "", encoding="utf-8")
    except OSError:
        pass
PY

# Internal drive (misalnya /dev/sda1 yang ada di fstab) harus tampil di Places.
# Tanpa ini PCManFM menyembunyikan volume internal walaupun x-gvfs-show sudah
# benar di fstab.
install -d -m 755 /etc/skel/.config/libfm
python3 - <<'PY'
from pathlib import Path
import os
import pwd

USER = "ughost"
uid = pwd.getpwnam(USER).pw_uid
gid = pwd.getpwnam(USER).pw_gid

paths = (
    (Path("/home/ughost/.config/libfm/libfm.conf"), False),
    (Path("/etc/skel/.config/libfm/libfm.conf"), True),
)

def set_key(lines, section, key, value):
    header = f"[{section}]"
    try:
        start = lines.index(header) + 1
    except ValueError:
        lines.extend([header])
        start = len(lines)

    end = start
    while end < len(lines) and not lines[end].lstrip().startswith("["):
        end += 1

    found = False
    for i in range(start, end):
        stripped = lines[i].strip()
        if stripped.startswith(key + "="):
            lines[i] = f"{key}={value}"
            found = True
    if not found:
        lines.insert(start, f"{key}={value}")
        end += 1
    return end

for path, create in paths:
    if path.exists():
        text = path.read_text(encoding="utf-8", errors="replace")
    elif create:
        text = "[config]\n[places]\n"
    else:
        continue

    lines = text.splitlines()
    before = list(lines)
    set_key(lines, "config", "show_internal_volumes", "1")
    set_key(lines, "places", "places_unmounted", "1")

    if lines == before:
        print(f"LIBFM_PLACES_UNCHANGED {path}")
        continue

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    if str(path).startswith("/home/ughost/"):
        os.chown(path, uid, gid)
    print(f"LIBFM_PLACES_FIXED {path}")
PY

# Session bus jangan memakai socket /tmp yang bisa terhapus. Kalau socket hilang,
# PCManFM/GVfs tidak bisa melihat volume walaupun fstab sudah benar.
install -d -m 755 /etc/skel/.config
cp -f /home/ughost/.config/dbus-session.conf /etc/skel/.config/dbus-session.conf
python3 - <<'PY'
from pathlib import Path
import os
import pwd

uid = pwd.getpwnam("ughost").pw_uid
gid = pwd.getpwnam("ughost").pw_gid
line = 'exec dbus-launch --exit-with-session --config-file="$HOME/.config/dbus-session.conf" icewm-session'

for path in (Path("/home/ughost/.xinitrc"), Path("/etc/skel/.xinitrc")):
    if path.exists():
        lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
    else:
        lines = ["#!/bin/sh"]
    out, replaced = [], False
    for item in lines:
        if "dbus-launch" in item and "icewm-session" in item:
            if not replaced:
                out.append(line)
                replaced = True
            continue
        out.append(item)
    if not replaced:
        if out and out[0].startswith("#!"):
            out.insert(1, line)
        else:
            out.insert(0, "#!/bin/sh")
            out.insert(1, line)
    path.write_text("\n".join(out) + "\n", encoding="utf-8")
    path.chmod(0o755)
    if str(path).startswith("/home/ughost/"):
        os.chown(path, uid, gid)
    print(f"XINITRC_DBUS_FIXED {path}")
PY

echo "PCManFM Places synced (fstab x-gvfs-show + internal volumes + stable DBus + no folder bookmarks)."
