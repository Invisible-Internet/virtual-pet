#!/usr/bin/env python
"""Build stacked direction sheets + hue-shifted placeholder states.

14b slice 3:
  - Converts each core state from 8 per-direction PNGs into ONE stacked
    sheet: 8 rows x N columns, rows in the standard sprite-sheet order
    (manifest direction order: Down, DownRight, Right, UpRight, Up,
    UpLeft, Left, DownLeft - i.e. South-first, clockwise).
  - Creates 5 placeholder states for the Bored micro-BT, copied from
    existing animations with a duotone tint each (luminance-preserving,
    so original shading survives but every sheet is visually distinct):
      Pace   <- Walk      (steel blue)
      Sleep  <- Roll      (purple)
      Fidget <- Walk      (orange)
      Sit    <- IdleReady (emerald)
      Stand  <- IdleReady (cyan)
  - The old per-direction files are removed (git holds history; the
    manifest now references only stacked sheets).

Usage:
  python scripts/build-stacked-sheets.py [--keep-old]
"""

import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAR_DIR = os.path.join(ROOT, "assets", "characters", "girl")
PREFIX = "Girl"

# Standard direction / row order (matches manifest.directions + sprite-sheet
# convention: South first, clockwise).
DIRECTIONS = ["Down", "DownRight", "Right", "UpRight", "Up", "UpLeft", "Left", "DownLeft"]

CORE_STATES = ["IdleReady", "Walk", "Run", "Jump", "RunningJump", "Roll", "Grabbed"]

# Placeholder states: new_name -> (source_state, hue_offset_deg, sat_factor, label)
# Hue rotate (RGB -> HSV -> hue+shift -> RGB) plus a saturation lift, so every
# placeholder keeps the source animation's shading but reads as a totally
# different character palette until bespoke art lands.
PLACEHOLDERS = {
    "Pace": ("Walk", 160, 1.25, "#Pace-cyan (hue +160)"),
    "Sleep": ("Roll", 250, 1.2, "#Sleep-purple (hue +250)"),
    "Fidget": ("Walk", 35, 1.3, "#Fidget-yellow (hue +35)"),
    "Sit": ("IdleReady", 100, 1.25, "#Sit-green (hue +100)"),
    "Stand": ("IdleReady", 190, 1.25, "#Stand-teal (hue +190)"),
}

# Per core state: (frameCount, fps, loops, next_state_or_None)
STATE_TIMING = {
    "IdleReady": (9, 8, True, None),
    "Walk": (9, 10, True, None),
    "Run": (5, 14, True, None),
    "Jump": (11, 12, False, "IdleReady"),
    "RunningJump": (8, 12, False, "Run"),
    "Roll": (10, 14, True, None),
    "Grabbed": (5, 7, True, None),
}

CELL = (256, 256)
COLUMNS = 4


def slice_frames(state, direction, frame_count, cell_size=CELL):
    """Return list of RGBA frame Images for one state/direction."""
    path = os.path.join(CHAR_DIR, f"{PREFIX}_{state}_{direction}.png")
    if not os.path.exists(path):
        raise FileNotFoundError(f"missing {path}")
    src = Image.open(path).convert("RGBA")
    cw = cell_size[0]
    cols = [c for c in range(COLUMNS)]
    rows_needed = (frame_count + COLUMNS - 1) // COLUMNS
    expected_h = rows_needed * cell_size[1]
    if src.size[0] != COLUMNS * cw or src.size[1] < expected_h:
        raise ValueError(
            f"{path} is {src.size}, expected at least ({COLUMNS * cw}, {expected_h})"
        )
    frames = []
    for idx in range(frame_count):
        x = (idx % COLUMNS) * cw
        y = (idx // COLUMNS) * cell_size[1]
        frames.append(src.crop((x, y, x + cw, y + cell_size[1])))
    return frames


def _rgb_to_hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    delta = cmax - cmin
    h = np.zeros_like(cmax)
    nz = delta > 1e-6
    # Standard RGB->H piecewise (h in [0, 1)).
    m = nz & (cmax == r)
    h[m] = ((g[m] - b[m]) / delta[m]) % 6.0
    m = nz & (cmax == g) & ~m
    h[m] = ((b[m] - r[m]) / delta[m] + 2.0)
    m = nz & (cmax == b) & ~m
    h[m] = ((r[m] - g[m]) / delta[m] + 4.0)
    h = (h / 6.0) % 1.0
    s = np.where(cmax > 1e-6, delta / np.where(cmax > 1e-6, cmax, 1.0), 0.0)
    v = cmax
    return h, s, v


def _hsv_to_rgb(h, s, v):
    h = h % 1.0
    i = np.floor(h * 6.0).astype(int) % 6
    f = h * 6.0 - np.floor(h * 6.0)
    p = v * (1.0 - s)
    q = v * (1.0 - f * s)
    t = v * (1.0 - (1.0 - f) * s)
    r = np.empty_like(v)
    g = np.empty_like(v)
    b = np.empty_like(v)
    m = i == 0
    r[m], g[m], b[m] = v[m], t[m], p[m]
    m = i == 1
    r[m], g[m], b[m] = q[m], v[m], p[m]
    m = i == 2
    r[m], g[m], b[m] = p[m], v[m], t[m]
    m = i == 3
    r[m], g[m], b[m] = p[m], q[m], v[m]
    m = i == 4
    r[m], g[m], b[m] = t[m], p[m], v[m]
    m = i == 5
    r[m], g[m], b[m] = v[m], p[m], q[m]
    return np.stack([r, g, b], axis=-1)


def tint_frames(frames, hue_offset_deg, sat_factor=1.15):
    """Hue-rotate every frame (HSV hue += offset, saturation * factor).

    Preserves the source animation's luminance/shading structure while
    rotating every hue in the palette, so each placeholder state reads as
    a different color identity at a glance.
    """
    offset = (hue_offset_deg % 360.0) / 360.0
    out = []
    for frame in frames:
        arr = np.asarray(frame, dtype=np.float64) / 255.0
        rgb = arr[:, :, :3]
        alpha = arr[:, :, 3:4]
        h, s, v = _rgb_to_hsv(rgb)
        h = (h + offset) % 1.0
        s = np.clip(s * sat_factor, 0.0, 1.0)
        rgb = _hsv_to_rgb(h, s, v)
        result = np.concatenate([rgb, alpha], axis=2)
        out.append(Image.fromarray((np.clip(result, 0.0, 1.0) * 255.0).astype(np.uint8), "RGBA"))
    return out


def stack_sheet(frames, suffix):
    """Stack all 8 directions as rows into one sheet file; returns path.

    Row-major layout (the sprite-sheet convention we adopted): row =
    direction (manifest order, South-first clockwise), cells within a row =
    frames left-to-right. One row per direction, N columns.
    """
    rows = len(DIRECTIONS)
    cw, ch = CELL
    total_cols = max(len(direction_frames) for direction_frames in frames)
    sheet = Image.new("RGBA", (total_cols * cw, rows * ch), (0, 0, 0, 0))
    for d_idx, direction in enumerate(DIRECTIONS):
        for f_idx, frame in enumerate(frames[d_idx]):
            sheet.paste(frame, (f_idx * cw, d_idx * ch))
    path = os.path.join(CHAR_DIR, f"{PREFIX}_{suffix}.png")
    sheet.save(path, optimize=True)
    return path, sheet.size


def build_core(state):
    frame_count = STATE_TIMING[state][0]
    per_direction = []
    for direction in DIRECTIONS:
        per_direction.append(slice_frames(state, direction, frame_count))
    for frames in per_direction:
        if len(frames) != frame_count:
            raise ValueError(f"{state}: inconsistent frame count")
    path, size = stack_sheet(per_direction, state)
    print(f"  {state}: {path}  {size[0]}x{size[1]}")
    return path


def build_placeholder(name, source, hue_offset_deg, sat_factor, label):
    frame_count = STATE_TIMING[source][0]
    per_direction = []
    for direction in DIRECTIONS:
        frames = slice_frames(source, direction, frame_count)
        frames = tint_frames(frames, hue_offset_deg, sat_factor)
        per_direction.append(frames)
    path, size = stack_sheet(per_direction, name)
    print(f"  {name} <- {source} {label}: {path}  {size[0]}x{size[1]}")
    return path


def remove_old(state_list):
    count = 0
    for state in state_list:
        for direction in DIRECTIONS:
            path = os.path.join(CHAR_DIR, f"{PREFIX}_{state}_{direction}.png")
            if os.path.exists(path):
                os.remove(path)
                count += 1
    print(f"  removed {count} per-direction files")


def main():
    keep_old = "--keep-old" in sys.argv
    print("Building stacked direction sheets (rows = directions, standard S-first CW order)...")
    for state in CORE_STATES:
        build_core(state)
    print("Building hue-shifted placeholder states...")
    for name, (source, hue_offset, sat_factor, label) in PLACEHOLDERS.items():
        build_placeholder(name, source, hue_offset, sat_factor, label)
    if not keep_old:
        print("Removing per-direction files...")
        remove_old(CORE_STATES)
    else:
        print("Keeping per-direction files (--keep-old).")
    print("done.")


if __name__ == "__main__":
    main()
