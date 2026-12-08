# Patch posisi menu IceWM (Ughost)

## Perilaku baru

- **Menu utama / root menu** (start menu, menu taskbar, menu desktop):
  tidak bergeser saat wheel. Wheel hanya menggeser **highlight** satu item
  per notch (3 item dengan Shift).
- **Submenu**: tetap memakai perilaku wheel bawaan IceWM (boleh bergeser
  mengikuti pointer).

Pembedanya: submenu dipanggil dengan `forWindow = menu induk` (sebuah
`YMenu`), sedangkan start menu dari taskbar memakai `forWindow = tombol`
(`YButton`) dan menu root dari keyboard memakai `forWindow = nullptr`.
Patch menambahkan accessor `forWindow()` di `ypopup.h`, lalu di
`YMenu::handleButton` mengecek `dynamic_cast<YMenu*>(forWindow())`.
Kalau bukan submenu → posisi menu dikunci; kalau submenu → wheel bawaan.

## Kenapa build sebelumnya rusak

Build pertama mematikan `imlib2`, `nanosvg`, `session`, `xinerama`,
`fribidi`, dan `ao`. Akibatnya icon/theme/sound berubah dari binary stock.
Sekarang dependency disamakan dengan fitur `/usr/bin/icewm --configured`,
dan script **menolak memasang** binary bila fitur wajibnya kurang.

Fitur wajib: `ao fribidi imlib2 nanosvg session xinerama xrandr`.

## Pakai

```bash
sudo bash /home/ughost/.local/share/ughost/icewm-patch/build-icewm-patched.sh
icewm -r
```

Binary dipasang ke `/usr/local/bin/icewm` (PATH lebih awal dari
`/usr/bin/icewm`), jadi package asli tetap utuh. Dependency build
dipasang sementara lalu dihapus lagi.

## Rollback

```bash
sudo bash /home/ughost/.local/share/ughost/icewm-patch/rollback-icewm.sh
icewm -r
```

## Verifikasi

Buka start menu, arahkan pointer ke salah satu item, lalu scroll:
- highlight naik/turun,
- posisi menu tidak berubah.

Buka submenu (mis. Ughost Tools), lalu scroll di dalamnya: submenu masih
bisa bergeser seperti bawaan IceWM.
