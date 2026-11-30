"""Creates small WebP previews in thumbs/ (two sizes) for the grids; the full photo opens in the viewer.
Run after adding photos: python3 make_thumbs.py"""
import json
import os
from PIL import Image, ImageOps

EXT = (".jpg", ".jpeg", ".png", ".webp")
SIZES = (600, 1200)
made = 0
dims = {}
for top in ("photos", "recaps", "posts", "journal", "press", "trips", "highlights"):
    for root, _, files in os.walk(top):
        for n in files:
            if not n.lower().endswith(EXT):
                continue
            src = os.path.join(root, n).replace(os.sep, "/")
            base = os.path.join("thumbs", os.path.splitext(src)[0])
            im = None
            for s in (SIZES[:1] if top == "highlights" else SIZES):   # stories: the player shows the original, one small preview is enough
                dst = f"{base}-{s}.webp"
                if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
                    continue
                if im is None:
                    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                t = im.copy(); t.thumbnail((s, s * 2), Image.LANCZOS)
                t.save(dst, "WEBP", quality=74, method=6)
                made += 1
            with Image.open(f"{base}-{SIZES[0]}.webp") as t:
                dims[src] = t.size
with open(os.path.join("thumbs", "sizes.json"), "w") as f:
    json.dump(dims, f, separators=(",", ":"))

# Story cards that are mostly one flat colour (a line of text on black): kept in the stories, left out of previews.
from PIL import ImageStat
plain = []
for src in dims:
    if (src.startswith("trips/") and "/stories/" in src) or src.startswith("highlights/"):
        with Image.open(f"thumbs/{os.path.splitext(src)[0]}-600.webp") as t:
            if max(ImageStat.Stat(t.convert("L")).stddev) < 14:
                plain.append(src)
with open(os.path.join("thumbs", "plain.json"), "w") as f:
    json.dump(plain, f, separators=(",", ":"))

# Clips in trips/ and recaps/: a still from the first second as the cover (needs ffmpeg; skipped without it).
import shutil, subprocess
if shutil.which("ffmpeg"):
  for top in ("trips", "recaps", "highlights", "posts"):
    for root, _, files in os.walk(top):
        for n in files:
            if not n.lower().endswith((".mp4", ".webm")):
                continue
            src = os.path.join(root, n).replace(os.sep, "/")
            # no music on the site: Instagram's music licence doesn't cover it, so every clip loses its sound
            has_sound = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_name",
                                        "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip()
            if has_sound:
                tmp = src + ".silent.mp4"
                if subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-map", "0:v", "-c", "copy", "-an",
                                   "-movflags", "+faststart", tmp]).returncode == 0:
                    os.replace(tmp, src)
            dst = os.path.join("thumbs", os.path.splitext(src)[0]) + "-poster.webp"
            if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
                continue
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            # many reels open on a black or white frame: take the first frame that actually shows something
            best = None
            for at in ("0.5", "1.5", "3", "5", "8"):
                tmp = dst + "." + at + ".webp"
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", at, "-i", src, "-frames:v", "1",
                                "-vf", "scale=600:-2", "-quality", "74", tmp], check=False)
                try:
                    sd = max(ImageStat.Stat(Image.open(tmp).convert("L")).stddev)
                except Exception:          # the clip is shorter than that
                    if os.path.exists(tmp): os.remove(tmp)
                    continue
                if best is None or sd > best[0]:
                    if best: os.remove(best[1])
                    best = (sd, tmp)
                else:
                    os.remove(tmp)
                if sd >= 20:
                    break
            if best:
                os.replace(best[1], dst)
            made += 1

# How much of each photo is in its chapter's colour (the screensaver shows the photos that match).
COLOURS = {"origin": "#000000", "white": "#FFFFFF", "baby-blue": "#91B2EB", "lavendel": "#BAB6DE", "navy-blue": "#343A4E",
           "grey": "#A9A9A9", "vanilla": "#FFF8BB", "vanilla-2": "#B8B05F", "ber": "#B8C98B", "ember": "#E9A283"}
try:
    import numpy as np
    def lab(rgb):
        c=rgb/255.0; c=np.where(c>0.04045,((c+0.055)/1.055)**2.4,c/12.92)
        M=np.array([[0.4124,0.3576,0.1805],[0.2126,0.7152,0.0722],[0.0193,0.1192,0.9505]])
        xyz=c@M.T/np.array([0.95047,1,1.08883]); f=np.where(xyz>0.008856,np.cbrt(xyz),7.787*xyz+16/116)
        return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
    def score(path, hexcol):
        im=Image.open(path).convert('RGB'); im.thumbnail((160,160)); L=lab(np.asarray(im,dtype=float).reshape(-1,3))
        t=lab(np.array([[int(hexcol[i:i+2],16) for i in (1,3,5)]],dtype=float))[0]
        tc=np.hypot(t[1],t[2]); c=np.hypot(L[:,1],L[:,2])
        if tc<6:   # white / black / grey: match by lightness, little colour
            return float(((abs(L[:,0]-t[0])<10)&(c<8)).mean())
        th=np.degrees(np.arctan2(t[2],t[1])); h=np.degrees(np.arctan2(L[:,2],L[:,1])); dh=np.abs((h-th+180)%360-180)
        return float(((dh<22)&(c>tc*0.35)&(abs(L[:,0]-t[0])<32)).mean())

    match = {}
    for src in dims:
        parts = src.split("/")
        if len(parts) == 3 and parts[0] == "photos" and parts[1] in COLOURS:
            match[src] = round(score("thumbs/" + os.path.splitext(src)[0] + "-600.webp", COLOURS[parts[1]]), 3)
    with open(os.path.join("thumbs", "colour.json"), "w") as f:
        json.dump(match, f, separators=(",", ":"))
    print(len(match), "colour scores")
except ImportError:
    print("numpy missing: colour scores skipped")
# Posts that show a photo which is also in a chapter folder (often cropped tighter for instagram):
# thumbs/same.json lists them, so "about" counts every photo once. Compares small greyscale crops.
try:
    import numpy as np
    def _crops(p, n):   # n = 1: the post itself; n > 1: 4:5 windows of a chapter photo, also zoomed in (posts are often cropped tighter)
        im = ImageOps.exif_transpose(Image.open(p)).convert("L"); im.thumbnail((400, 400)); w, h = im.size; out = []
        tw0, th0 = (w, w * 5 / 4) if h >= w * 5 / 4 else (h * 4 / 5, h)
        for z in ((1,) if n == 1 else (1, .85, .72)):
            tw, th = tw0 * z, th0 * z
            for i in range(n):
                for j in range(n if z < 1 else 1) if n > 1 else [0]:
                    tx = i / (n - 1) if n > 1 else .5; ty = (j / (n - 1) if n > 1 else .5) if z < 1 else tx
                    x = (w - tw) * tx; y = (h - th) * ty
                    a = np.asarray(im.crop((int(x), int(y), int(x + tw), int(y + th))).resize((24, 30), Image.BOX), float).ravel()
                    a -= a.mean(); out.append(a / (np.linalg.norm(a) + 1e-9))
        return out
    _ph = {s: _crops(s, 5) for s in dims if s.startswith("photos/")}   # 5 positions, 3 zooms
    same = {}; _sc = {}
    for s in dims:
        if not s.startswith("posts/") or s.endswith("/cover.jpg"):
            continue
        q = _crops(s, 1)[0]
        best = max(((max(float(q @ c) for c in cs), k) for k, cs in _ph.items()), default=(0, ""))
        if best[0] >= 0.84:
            same[s] = best[1]
        _sc[s] = best
    with open(os.path.join("thumbs", "same.json"), "w") as f:
        json.dump(same, f, separators=(",", ":"), sort_keys=True)
    print(len(same), "post photos that are also in a chapter")
    if os.environ.get("SAME_DEBUG"): [print(round(v[0], 3), k, v[1]) for k, v in sorted(_sc.items()) if .7 < v[0] < .95]
except ImportError:
    print("numpy missing: same.json skipped")
# Two versions of one shot share a tile on the start page (colour / black and white), found by file name.
# Only real versions of the same frame: thumbs/notpair.json lists photos whose "twin" by name is another shot.
try:
    import numpy as np, re as _re
    def _base(s): b = _re.sub(r"\.[a-z0-9]+$", "", s.split("/")[-1], flags=_re.I); return s.split("/")[1] + "/" + _re.sub(r"(swe?|_farbe|[abc]|x|_1|-bearbeitet)+$", "", b, flags=_re.I).lower()
    def _vec(s):
        a = np.asarray(ImageOps.exif_transpose(Image.open(s)).convert("L").resize((32, 40), Image.BOX), float).ravel(); a -= a.mean(); return a / (np.linalg.norm(a) + 1e-9)
    groups = {}
    for s in dims:
        if s.startswith("photos/") and not s.lower().endswith((".mp4", ".mov", ".webm")):
            groups.setdefault(_base(s), []).append(s)
    notpair = sorted(x for g in groups.values() if len(g) > 1 for x in g if float(_vec(g[0]) @ _vec(g[1])) < .95)
    with open(os.path.join("thumbs", "notpair.json"), "w") as f:
        json.dump(notpair, f)
    print(len(notpair), "photos that only share a name with another (not paired)")
except ImportError:
    print("numpy missing: notpair.json skipped")
print(made, "previews,", len(dims), "images")
