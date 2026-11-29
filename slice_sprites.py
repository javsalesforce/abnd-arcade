import os
import numpy as np
from PIL import Image

RAW_DIR = "raw_sheets"
OUT_DIR = os.path.join("assets", "managers")
MANAGERS = ["matt", "mike", "bryan", "kal", "danny", "manny", "kevin", "seth", "jason", "tony"]
QUADRANTS = [("idle", 0, 0), ("action", 1, 0), ("hit", 0, 1), ("win", 1, 1)]
OUT_SIZE = 512

def remove_magenta(img):
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.float32)
    h, w, _ = arr.shape
    corners = np.array([arr[2, 2, :3], arr[2, w - 3, :3], arr[h - 3, 2, :3], arr[h - 3, w - 3, :3]])
    bg = np.median(corners, axis=0)
    dist = np.linalg.norm(arr[:, :, :3] - bg, axis=2)
    alpha = np.clip((dist - 54.0) / 22.0, 0.0, 1.0) * 255.0
    arr[:, :, 3] = np.minimum(arr[:, :, 3], alpha)
    fringe = (alpha > 0) & (alpha < 245)
    if np.any(fringe):
        r, g, b = arr[fringe, 0], arr[fringe, 1], arr[fringe, 2]
        spill = np.maximum(0.0, np.minimum(r, b) - g)
        arr[fringe, 0] = np.clip(r - spill * 0.5, 0, 255)
        arr[fringe, 2] = np.clip(b - spill * 0.5, 0, 255)
    return Image.fromarray(arr.astype(np.uint8), "RGBA")

def trim_and_pad(img, target=OUT_SIZE):
    bbox = img.getbbox()
    if not bbox:
        return Image.new("RGBA", (target, target), (0, 0, 0, 0))
    cropped = img.crop(bbox)
    cw, ch = cropped.size
    scale = (target * 0.92) / max(cw, ch)
    nw, nh = max(1, int(cw * scale)), max(1, int(ch * scale))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (target, target), (0, 0, 0, 0))
    canvas.paste(resized, ((target - nw) // 2, int((target - nh) * 0.65)), resized)
    return canvas

def find_sheet(manager_id):
    for ext in (".jpg", ".jpeg", ".png", ".webp"):
        path = os.path.join(RAW_DIR, f"{manager_id}{ext}")
        if os.path.exists(path):
            return path
    return None

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for m in MANAGERS:
        path = find_sheet(m)
        if not path:
            print(f"[SKIP] Missing {RAW_DIR}/{m}.(jpg/png)")
            continue
        sheet = Image.open(path)
        w, h = sheet.size
        hw, hh = w // 2, h // 2
        for state, cx, cy in QUADRANTS:
            quad = sheet.crop((cx * hw, cy * hh, (cx + 1) * hw, (cy + 1) * hh))
            trim_and_pad(remove_magenta(quad)).save(os.path.join(OUT_DIR, f"{m}_{state}.png"), "PNG")
        print(f"[OK] Sliced {m} -> 4 sprites")

if __name__ == "__main__":
    main()
