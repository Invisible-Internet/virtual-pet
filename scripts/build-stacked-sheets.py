#!/usr/bin/env python
"""Build stacked direction sheets + hue-shifted placeholder states.

14b slice 3/4:
  - Converts each core state from 8 per-direction PNGs into ONE stacked
    sheet: 8 rows x N cols, rows in the standard sprite-sheet order
    (manifest direction order: Down, DownRight, Right, UpRight, Up,
    UpLeft, Left, DownLeft - i.e. South-first, clockwise).
  - Builds placeholder states by copying existing animations with a
    hue-rotate + saturation lift (duotone tinting was rejected - the
    character's orange jacket swallows orange tints). Sources are read
    from the STACKED core sheets (slice-3+ layout), so re-running after
    the per-direction files are gone is supported.

Placeholder states:
  Pace    <- Walk      (hue +160, cyan)
  Sleep   <- Roll      (hue +250, purple; keeps sleepZ overlay in-app)
  Fidget  <- Walk      (hue +35, yellow)
  Sit     <- IdleReady (hue +100, green)
  Stand   <- IdleReady (hue +190, teal)
  SitAlt  <- IdleReady (hue +280, magenta)   [slice 4 - watch sit pose 2]
  GetUp   <- Run       (hue +300, coral; 13-frame transition loop) [slice 4]

Usage:
  python scripts/build-stacked-sheets.py            # full (core + placeholders + remove old)
  python scripts/build-stacked-sheets.py --keep-old # keep per-direction originals (if present)
  python scripts/build-stacked-sheets.py --placeholders-only  # rebuild placeholders only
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

# Per state: (frameCount, fps, loops, next_state_or_None)
STATE_TIMING = {
    "IdleReady": (9, 8, True, None),
    "Walk": (9, 10, True, None),
    "Run": (5, 14, True, None),
    "Jump": (11, 12, False, "IdleReady"),
    "RunningJump": (8, 12, False, "Run"),
    "Roll": (10, 14, True, None),
    "Grabbed": (5, 7, True, None),
    "Pace": (9, 10, True, None),
    "Sleep": (10, 14, True, None),
    "Fidget": (9, 10, True, None),
    "Sit": (9, 8, True, None),
    "Stand": (9, 8, True, None),
    "SitAlt": (9, 8, True, None),
    "GetUp": (9, 10, True, None),
    "SitDown": (9, 10, True, None),
}

# Placeholder states: name -> (source_state, hue_offset_deg, sat_factor, label)
PLACEHOLDERS = {
    "Pace": ("Walk", 160, 1.25, "#Pace-cyan (hue +160)"),
    "Sleep": ("Roll", 250, 1.2, "#Sleep-purple (hue +250)"),
    "Fidget": ("Walk", 35, 1.3, "#Fidget-yellow (hue +35)"),
    "Sit": ("IdleReady", 100, 1.25, "#Sit-green (hue +100)"),
    "Stand": ("IdleReady", 190, 1.25, "#Stand-teal (hue +190)"),
    "SitAlt": ("IdleReady", 280, 1.25, "#SitAlt-magenta (hue +280)"),
    "GetUp": ("Run", 300, 1.05, "#GetUp-coral (hue +300, 9-frame transition loop)"),
    "SitDown": ("Run", 300, 1.05, "#SitDown-coral (hue +300, reversed-phase transition)"),
}

CELL = (256, 256)
COLUMNS = 4  # legacy per-direction layout column count (pre-slice-3)


def slice_frames_from_perdirection(state, direction, frame_count, cell_size=CELL):
    """Legacy source read: one 4-col per-direction sheet."""
    path = os.path.join(CHAR_DIR, f"{PREFIX}_{state}_{direction}.png")
    if not os.path.exists(path):
        raise FileNotFoundError(f"missing {path}")
    src = Image.open(path).convert("RGBA")
    rows_needed = (frame_count + COLUMNS - 1) // COLUMNS
    expected_h = rows_needed * cell_size[1]
    if src.size[0] != COLUMNS * cell_size[0] or src.size[1] < expected_h:
        raise ValueError(f"{path} is {src.size}, expected >= ({COLUMNS * cell_size[0]}, {expected_h})")
    frames = []
    for idx in range(frame_count):
        x = (idx % COLUMNS) * cell_size[0]
        y = (idx // COLUMNS) * cell_size[1]
        frames.append(src.crop((x, y, x + cell_size[0], y + cell_size[1])))
    return frames


def slice_frames_from_stacked(state, frame_count, cell_size=CELL):
    """Slice-3+ source read: one stacked sheet (row = direction)."""
    path = os.path.join(CHAR_DIR, f"{PREFIX}_{state}.png")
    if not os.path.exists(path):
        raise FileNotFoundError(f"missing stacked sheet {path}")
    src = Image.open(path).convert("RGBA")
    per_direction = []
    for d_idx in range(len(DIRECTIONS)):
        row_y = d_idx * cell_size[1]
        frames = []
        for idx in range(frame_count):
            x = (idx % 16) * cell_size[0]
            y = row_y + (idx // 16) * cell_size[1]
            frames.append(src.crop((x, y, x + cell_size[0], y + cell_size[1])))
        per_direction.append(frames)
    return per_direction


def build_core(state, frame_count=None):
    frame_count = frame_count or STATE_TIMING[state][0]
    per_direction = []
    for direction in DIRECTIONS:
        per_direction.append(slice_frames_from_perdirection(state, direction, frame_count))
    for frames in per_direction:
        if len(frames) != frame_count:
            raise ValueError(f"{state}: inconsistent frame count")
    path, size = stack_sheet(per_direction, state)
    print(f"  {state}: {path}  {size[0]}x{size[1]}")
    return path


def transition_sequence(name, frames):
    """Palindromic 9-frame transition loops (seamless at the loop boundary).

    GetUp  = 0,1,2,3,4,3,2,1,0  (push up, settle, rest)
    SitDown= 4,3,2,1,0,1,2,3,4  (settle, push, rest - opposite phase)
    Both loop back onto themselves (first == last), so the sprite
    renderer's wraparound never hard-cuts.
    """
    n = len(frames)
    order = (
        [0, 1, 2, 3, 4, 3, 2, 1, 0]
        if name == "GetUp"
        else [4, 3, 2, 1, 0, 1, 2, 3, 4]
    )
    return [frames[i % n] for i in order]


def build_placeholder(name, source, hue_offset_deg, sat_factor, label, per_direction_frames=None):
    frame_count = STATE_TIMING[name][0]
    if per_direction_frames is None:
        per_direction_frames = slice_frames_from_stacked(source, STATE_TIMING[source][0])
    out = []
    for direction in DIRECTIONS:
        d_idx = DIRECTIONS.index(direction)
        frames = per_direction_frames[d_idx][:frame_count]
        if name in ("GetUp", "SitDown"):
            frames = transition_sequence(name, frames)
        frames = tint_frames(frames, hue_offset_deg, sat_factor)
        out.append(frames)
    path, size = stack_sheet(out, name)
    print(f"  {name} <- {source} {label}: {path}  {size[0]}x{size[1]}")
    return path


def _rgb_to_hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    delta = cmax - cmin
    h = np.zeros_like(cmax)
    nz = delta > 1e-6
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
    r[m], g[m], b[m] = t[m], p[m], q[m]
    m = i == 5
    r[m], g[m], b[m] = v[m], p[m], q[m]
    return np.stack([r, g, b], axis=-1)


def tint_frames(frames, hue_offset_deg, sat_factor=1.15):
    """Hue-rotate every frame (HSV hue += offset, saturation * factor)."""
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
    """Stack all 8 directions as rows into one sheet file; returns (path, size)."""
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
    placeholders_only = "--placeholders-only" in sys.argv

    if not placeholders_only:
        print("Building stacked direction sheets (rows = directions, standard S-first CW order)...")
        for state in CORE_STATES:
            build_core(state)

    print("Building hue-shifted placeholder states (sources read from stacked sheets)...")
    for name, (source, hue_offset, sat_factor, label) in PLACEHOLDERS.items():
        build_placeholder(name, source, hue_offset, sat_factor, label)

    if not placeholders_only and not keep_old:
        print("Removing per-direction files...")
        remove_old(CORE_STATES)
    else:
        print("Keeping per-direction files." if keep_old else "Placeholders-only run (no core rebuild).")
    print("done.")


if __name__ == "__main__":
    main()
