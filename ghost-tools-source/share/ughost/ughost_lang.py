"""Sumber bahasa tunggal untuk seluruh aplikasi Ughost.

Control Center menyimpan pilihan bahasa di ~/.config/icewm-theme/config.json.
Modul ini dibaca setiap kali aplikasi Ughost dimulai, jadi perubahan bahasa
langsung diikuti tanpa perlu restart sesi penuh.

Fallback: config.json -> UCC_LANG -> LANGUAGE/LC_MESSAGES/LANG -> "id".
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path

CONFIG = Path.home() / ".config/icewm-theme/config.json"
MARK = Path.home() / ".local/share/ughost/.language"


def get_language() -> str:
    """Kode bahasa aktif: 'id' atau 'en'."""
    value = None
    try:
        value = json.loads(CONFIG.read_text()).get("language")
    except (OSError, ValueError, AttributeError):
        pass
    if value in ("id", "en"):
        return value
    # Penanda cepat yang ikut ditulis Control Center (cadangan bila config rusak).
    try:
        value = MARK.read_text().strip().lower()
    except OSError:
        value = None
    if value in ("id", "en"):
        return value
    for key in ("UCC_LANG", "LANGUAGE", "LC_MESSAGES", "LANG"):
        raw = os.environ.get(key, "").strip().lower()
        if raw.startswith("id"):
            return "id"
        if raw.startswith("en"):
            return "en"
    return "id"


# Terjemahan Inggris -> Indonesia. Dipakai aplikasi yang sumber string-nya
# memang Inggris (Disk Manager, Task Manager). Software Center punya peta
# sendiri; cukup memaksa S["lang"] mengikuti get_language().
ID = {
    # Nama aplikasi / menu
    "Ughost Control Center": "Pusat Kontrol Ughost",
    "Ughost Disk Manager": "Manajer Disk Ughost",
    "Ughost Task Manager": "Manajer Tugas Ughost",
    "Ughost Software Center": "Pusat Perangkat Lunak Ughost",
    "Ughost Search Apps": "Pencarian Aplikasi Ughost",
    "Ughost Tools": "Alat Ughost",
    # Navigasi / tab
    "Processes": "Proses", "Performance": "Kinerja", "App history": "Riwayat Aplikasi",
    "Startup": "Mulai Otomatis", "Users": "Pengguna", "Details": "Detail",
    "Services": "Layanan", "About": "Tentang", "Settings": "Pengaturan",
    "General": "Umum", "Language": "Bahasa",
    # Disk Manager
    "Manage drives, partitions, and mount points":
        "Kelola drive, partisi, dan mount point",
    "Ughost Disk Manager Settings": "Pengaturan Manajer Disk Ughost",
    "Drives": "Drive", "Partitions": "Partisi", "Select a drive": "Pilih drive",
    "Internal": "Internal", "External": "Eksternal",
    "Refresh": "Muat ulang", "Mount All": "Pasang Semua", "Open GParted": "Buka GParted",
    "Unmount Disk": "Lepas Disk", "Eject": "Keluarkan",
    "Apply / Mount": "Terapkan / Pasang", "Unmount": "Lepas",
    "Open Folder": "Buka Folder", "Open Trash": "Buka Tempat Sampah",
    "Fix Permissions": "Perbaiki Izin",
    "Device": "Perangkat", "UUID": "UUID", "Label": "Label",
    "Mount point": "Titik mount", "File system": "Sistem berkas",
    "Mount type": "Jenis mount", "Used": "Terpakai", "Free": "Kosong",
    "Total": "Total", "Type": "Jenis", "Size": "Ukuran",
    "No drives detected.": "Tidak ada drive terdeteksi.",
    "No partitions.": "Tidak ada partisi.",
    "Drive list refreshed.": "Daftar drive dimuat ulang.",
    "Settings saved.": "Pengaturan disimpan.",
    "Auto folder prefix": "Awalan folder otomatis",
    "Mount root folder": "Folder mount utama",
    "chmod mode (e.g. 775)": "Mode chmod (mis. 775)",
    "chown -R to user when mounting": "chown -R ke user saat memasang",
    "Also apply chmod recursively (-R)": "Terapkan chmod rekursif juga (-R)",
    "Create a Trash folder per drive": "Buat folder Tempat Sampah per drive",
    "Default mount type: permanent": "Jenis mount bawaan: permanen",
    # Task Manager
    "End task": "Akhiri tugas", "Refresh now": "Muat ulang sekarang",
    "Enable": "Aktifkan", "Disable": "Nonaktifkan",
    "Name": "Nama", "Status": "Status", "CPU": "CPU", "Memory": "Memori",
    "Disk": "Disk", "Network": "Jaringan", "GPU": "GPU", "PID": "PID",
    "User name": "Nama pengguna", "Description": "Deskripsi",
    "Sessions": "Sesi", "Memory (MB)": "Memori (MB)", "CPU time": "Waktu CPU",
    "Metered network": "Jaringan terukur",
    "Live hardware counters": "Penghitung perangkat keras langsung",
    "Update speed": "Kecepatan pembaruan",
    "High (0.25 s)": "Tinggi (0,25 d)", "Normal (1 s)": "Normal (1 d)",
    "Low (2 s)": "Rendah (2 d)",
    "Above normal": "Di atas normal", "Normal": "Normal",
    "Below normal": "Di bawah normal", "Set priority": "Atur prioritas",
    "Select a process first.": "Pilih proses terlebih dahulu.",
    "No process selected": "Tidak ada proses dipilih",
    "Select a service first.": "Pilih layanan terlebih dahulu.",
    "App history": "Riwayat Aplikasi",
    "Windows-style process, performance and service monitor":
        "Pemantau proses, kinerja, dan layanan bergaya Windows",
    # About
    "Apps": "Aplikasi", "Developer": "Pengembang", "Version": "Versi",
    "Maintainer": "Pemelihara", "License": "Lisensi",
    # Umum
    "Restore default": "Pulihkan bawaan", "Restore Default": "Pulihkan Bawaan",
    "Search": "Cari", "Apply": "Terapkan", "Cancel": "Batal", "Close": "Tutup",
    "Open": "Buka", "Remove": "Hapus", "Install": "Pasang", "Done": "Selesai",
}

# Pola dinamis yang sering muncul pada status bar / pesan.
_PATTERNS = [
    (re.compile(r"^Processes: "), "Proses: "),
    (re.compile(r"^CPU: "), "CPU: "),
    (re.compile(r"^Memory: "), "Memori: "),
    (re.compile(r"^Used "), "Terpakai "),
    (re.compile(r"^Free "), "Kosong "),
    (re.compile(r"^Total "), "Total "),
]


def T(text, lang: str | None = None):
    """Terjemahkan satu string ke bahasa aktif (Inggris -> Indonesia)."""
    if not isinstance(text, str) or not text:
        return text
    if (lang or get_language()) != "id":
        return text
    hit = ID.get(text)
    if hit is not None:
        return hit
    for pattern, repl in _PATTERNS:
        if pattern.search(text):
            return pattern.sub(repl, text, count=1)
    # Teks dengan markup (mis. <b>Drives</b>) diterjemahkan isinya saja.
    if "<" in text and ">" in text:
        return re.sub(r">([^<>]+)<",
                      lambda m: ">" + ID.get(m.group(1), m.group(1)) + "<", text)
    return text


def install_gtk_translations() -> None:
    """Pasang terjemahan otomatis ke widget GTK ( sekali per proses )."""
    try:
        from gi.repository import Gtk
    except (ImportError, ValueError):
        return
    if getattr(Gtk, "_ughost_i18n", False):
        return
    Gtk._ughost_i18n = True

    def wrap_setter(cls, method):
        original = getattr(cls, method, None)
        if original is None:
            return

        def patched(self, text, *args, **kwargs):
            if isinstance(text, str):
                text = T(text)
            return original(self, text, *args, **kwargs)

        setattr(cls, method, patched)

    def wrap_ctor(cls, prop):
        original = cls.__init__

        def patched(self, *args, **kwargs):
            value = kwargs.get(prop)
            if isinstance(value, str):
                kwargs[prop] = T(value)
            return original(self, *args, **kwargs)

        cls.__init__ = patched

    for cls, prop in ((Gtk.Label, "label"), (Gtk.Button, "label"),
                      (Gtk.Frame, "label"), (Gtk.CheckButton, "label"),
                      (Gtk.RadioButton, "label"), (Gtk.MenuItem, "label"),
                      (Gtk.Window, "title"), (Gtk.MessageDialog, "text")):
        wrap_ctor(cls, prop)
    for cls, method in ((Gtk.Label, "set_text"), (Gtk.Label, "set_label"),
                        (Gtk.Button, "set_label"), (Gtk.Frame, "set_label"),
                        (Gtk.MenuItem, "set_label"),
                        (Gtk.Widget, "set_tooltip_text"),
                        (Gtk.Window, "set_title"),
                        (Gtk.Entry, "set_placeholder_text"),
                        (Gtk.TreeViewColumn, "set_title")):
        wrap_setter(cls, method)
