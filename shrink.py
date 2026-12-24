"""Makes the published copy of the site smaller. Runs on GitHub after build.py, never on the originals in the repo.
File names stay the same, so nothing on the pages changes.
Photos: at most 2400 px on the long side, saved with mozjpeg at a quality where the eye sees no difference
(SSIMULACRA2 above 80), colour profile kept, camera and location data left out.
Videos: only the very heavy ones. Instagram's own clips are already as small as they get, they stay untouched.
A file is only replaced when that saves at least 8 %. Finished files are kept by content, so the next run is quick.
python3 shrink.py [folder]"""
import hashlib, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
CACHE = os.path.expanduser(os.environ.get("SHRINK_CACHE", "~/shrink-cache"))   # outside the site, or it would be published too
VERSION = "2"
TOPS = ("photos", "posts", "recaps", "highlights", "trips")
SIDE, QUALITY = 2400, 87


def photo(src, out):
    import pyvips
    im = pyvips.Image.new_from_file(src)
    if im.bands not in (1, 3):
        return False
    im = pyvips.Image.thumbnail(src, SIDE, height=SIDE, size="down").copy_memory()   # also turns it the right way up
    im.jpegsave(out, Q=QUALITY, interlace=True, optimize_coding=True, trellis_quant=True, overshoot_deringing=True, quant_table=3, keep="icc")
    return True


def video(src, out):
    q = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=bit_rate", "-of", "default=nw=1", src], capture_output=True, text=True).stdout
    i = dict(l.split("=", 1) for l in q.split() if "=" in l)
    top = 8000 if int(i["width"]) * int(i["height"]) > 1_000_000 else 3500   # kbit/s, high enough that leaves and hair stay sharp
    if int(i["bit_rate"]) < top * 900:
        return False
    return subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-map", "0:v:0", "-an", "-map_metadata", "-1", "-c:v", "libx264", "-preset", "slow", "-crf", "20",
                           "-maxrate", f"{top}k", "-bufsize", f"{2 * top}k", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]).returncode == 0


def one(p):
    a = os.path.getsize(p); ext = p.rsplit(".", 1)[-1].lower()
    with open(p, "rb") as f:
        k = hashlib.sha256(VERSION.encode() + f.read()).hexdigest()[:40]
    done, keep, tmp = (os.path.join(CACHE, n) for n in (f"{k}.{ext}", f"{k}.keep", f"{k}.{os.urandom(4).hex()}.tmp.{ext}"))
    if not os.path.exists(done) and not os.path.exists(keep):
        try:
            ok = (video if ext == "mp4" else photo)(p, tmp)
        except Exception as e:
            print("left as it is:", p, str(e)[:200]); return a, a, {k}   # try again next time
        if ok and 0 < os.path.getsize(tmp) < a * .92:
            os.replace(tmp, done)
        else:
            open(keep, "w").close()
        if os.path.exists(tmp):
            os.remove(tmp)
    if os.path.exists(done):
        shutil.copyfile(done, p + ".new"); os.replace(p + ".new", p)
    return a, os.path.getsize(p), {k}


if __name__ == "__main__":
    if ROOT == "." and os.environ.get("GITHUB_ACTIONS") != "true":
        sys.exit("only while publishing: here it would overwrite the originals. For a test: python3 shrink.py /path/to/a/copy")
    os.makedirs(CACHE, exist_ok=True)
    files = [os.path.join(d, f) for t in TOPS for d, _, fs in os.walk(os.path.join(ROOT, t)) for f in fs if f.lower().endswith((".jpg", ".jpeg", ".mp4"))]
    with ThreadPoolExecutor(os.cpu_count()) as ex:
        R = list(ex.map(one, files))
    used = set().union(*(r[2] for r in R)) if R else set()
    for f in os.listdir(CACHE):   # forget files that are no longer on the site
        if f.split(".")[0] not in used:
            os.remove(os.path.join(CACHE, f))
    print(f"shrink: {len(files)} files, {sum(r[0] for r in R) / 1e6:.0f} MB -> {sum(r[1] for r in R) / 1e6:.0f} MB")
