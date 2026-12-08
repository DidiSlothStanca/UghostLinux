#!/usr/bin/env python3
"""Buat kumpulan ikon Ughost dengan satu tema: labu hantu oranye transparan.

Simbol memakai hitam pekat supaya mudah dibedakan. Untuk submenu "Ughost Tools",
labu hanya jadi badge kecil agar tidak mendominasi pilihan.
"""

from pathlib import Path

import gi
gi.require_version("GdkPixbuf", "2.0")
from gi.repository import GdkPixbuf  # noqa: E402

SVG_DIR = Path.home() / ".local/share/icons/hicolor/scalable/apps"
PNG_DIR = Path.home() / ".icewm/icons"

TEMPLATE = """<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="{{LABEL}}">
  <defs>
    <linearGradient id="pump" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffb13b"/>
      <stop offset="0.55" stop-color="#ff8a18"/>
      <stop offset="1" stop-color="#eb5d0c"/>
    </linearGradient>
  </defs>
{{BASE}}
  <g transform="translate(32 35) scale(1.08) translate(-32 -35)">
{{GLYPH}}
  </g>
</svg>
"""

# Labu diperkecil supaya simbol hitam yang jadi fokus.
BASE = """  <g transform="translate(32 35) scale(1.22) translate(-32 -35)">
    <path d="M32 15c-12.6 0-22 9.2-22 21.5 0 11.2 9.3 17.5 22 17.5s22-6.3 22-17.5C54 24.2 44.6 15 32 15z"
          fill="url(#pump)" stroke="#8f3b0b" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M32 16.5c-5.2 5.5-6 24.5 0 36M23.5 18c-4 6.5-4 24 0 34M40.5 18c4 6.5 4 24 0 34"
          fill="none" stroke="#c9540c" stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M30 18c-.6-4 1.5-7 5-8.5-1.6 2.8-1.9 5.7-1 8.5z"
          fill="#5d8a4a" stroke="#3a5c2e" stroke-width="1.2" stroke-linejoin="round"/>
  </g>"""

TOOLS = """  <ellipse cx="24.5" cy="32" rx="5" ry="6.2" fill="#000000"/>
  <ellipse cx="39.5" cy="32" rx="5" ry="6.2" fill="#000000"/>
  <path d="M21.5 42Q32 53 42.5 42" fill="none" stroke="#000000"
        stroke-width="4.4" stroke-linecap="round"/>"""

GLYPHS = {
    "ughost-tools": ("Ughost Tools", TOOLS, BASE),
    "ughost-software-center": ("Ughost Software Center", """  <path d="M20 27h24v18H20z M20 27l12-6 12 6 M32 21v24 M25 37h14"
        fill="none" stroke="#000000" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>""", BASE),
    "ughost-control-center": ("Ughost Control Center", """  <path d="M20 27h24 M20 36h24 M20 45h24"
        fill="none" stroke="#000000" stroke-width="3.6" stroke-linecap="round"/>
  <circle cx="27" cy="27" r="4" fill="#000000"/>
  <circle cx="39" cy="36" r="4" fill="#000000"/>
  <circle cx="25" cy="45" r="4" fill="#000000"/>""", BASE),
    "ughost-search-apps": ("Ughost Search Apps", """  <circle cx="28" cy="31" r="10" fill="none" stroke="#000000" stroke-width="4.6"/>
  <path d="M36 39L46 49" fill="none" stroke="#000000" stroke-width="5" stroke-linecap="round"/>""", BASE),
    "ughost-task-manager": ("Ughost Task Manager", """  <path d="M17 37h7l4-11 6 19 5-12 3 4h5"
        fill="none" stroke="#000000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>""", BASE),
    "ughost-disk-manager": ("Ughost Disk Manager", """  <rect x="19" y="27" width="26" height="18" rx="4"
        fill="none" stroke="#000000" stroke-width="3.6"/>
  <circle cx="40" cy="36" r="2.6" fill="#000000"/>
  <path d="M23 36h9" fill="none" stroke="#000000" stroke-width="3" stroke-linecap="round"/>""", BASE),
}


def main() -> None:
    SVG_DIR.mkdir(parents=True, exist_ok=True)
    PNG_DIR.mkdir(parents=True, exist_ok=True)
    for name, (label, glyph, base) in GLYPHS.items():
        svg = (TEMPLATE.replace("{{LABEL}}", label)
                       .replace("{{BASE}}", base)
                       .replace("{{GLYPH}}", glyph))
        svg_path = SVG_DIR / f"{name}.svg"
        svg_path.write_text(svg)
        for size in (16, 32, 48):
            pixbuf = GdkPixbuf.Pixbuf.new_from_file_at_size(str(svg_path), size, size)
            pixbuf.savev(str(PNG_DIR / f"{name}_{size}x{size}.png"), "png", [], [])
        pixbuf = GdkPixbuf.Pixbuf.new_from_file_at_size(str(svg_path), 48, 48)
        pixbuf.savev(str(PNG_DIR / f"{name}.png"), "png", [], [])
        print("ICON", name)


if __name__ == "__main__":
    main()
