"""Puts the videos on Cloudflare (R2 bucket mn-media, https://media.herrnindl.com), so they don't count towards GitHub's 1 GB.
Runs on GitHub after shrink.py. The originals stay in the repo. Needs the secrets R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY.
Only when every video is there and plays through the public address does the published copy switch over:
index.html gets the address, and the videos are taken out of what GitHub publishes. If anything is wrong, all stays on GitHub.
SWITCH = False: only upload and check, change nothing on the site.
02.01.2027: the page is ready for it (const MEDIA and clipSrc in index.html) and SWITCH is on. Nothing happens until the two
secrets are in GitHub (Settings, Secrets and variables, Actions); from the first publish after that the clips move by themselves."""
import hashlib, os, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

SWITCH = True
ACCOUNT, BUCKET, HOST = "3996126240690d9ed632e7db1bcc07b6", "mn-media", "https://media.herrnindl.com/"
if os.environ.get("GITHUB_ACTIONS") != "true": sys.exit("only while publishing")
key, secret = (os.environ.get(k, "").strip() for k in ("R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"))
if not key or not secret: sys.exit("media: missing in GitHub: " + ", ".join(n for n, v in (("R2_ACCESS_KEY_ID", key), ("R2_SECRET_ACCESS_KEY", secret)) if not v))

import boto3
from boto3.s3.transfer import TransferConfig
from botocore.config import Config
s3 = have = None
for where in (".eu", ""):   # a bucket in the EU has its own address
    c = boto3.client("s3", endpoint_url=f"https://{ACCOUNT}{where}.r2.cloudflarestorage.com", aws_access_key_id=key, aws_secret_access_key=secret, region_name="auto",
                     config=Config(request_checksum_calculation="when_required", response_checksum_validation="when_required", max_pool_connections=16))
    try:
        have = {o["Key"]: o["ETag"].strip('"') for p in c.get_paginator("list_objects_v2").paginate(Bucket=BUCKET) for o in p.get("Contents", [])}
        s3 = c; print("media: bucket found,", "EU" if where else "no EU limit"); break
    except Exception as e:
        print("media:", where or "default", type(e).__name__, getattr(e, "response", {}).get("Error", {}).get("Code", ""))
if s3 is None: sys.exit("media: the bucket can't be opened with this key")

files = sorted(os.path.join(d, f)[2:] for t in ("photos", "posts", "recaps", "highlights", "trips") for d, _, fs in os.walk("./" + t) for f in fs if f.lower().endswith(".mp4"))
if len(files) < 100: sys.exit("media: too few videos, something is wrong")
def put(p):
    with open(p, "rb") as f: m = hashlib.md5(f.read()).hexdigest()
    if have.get(p) == m: return 0
    s3.upload_file(p, BUCKET, p, ExtraArgs={"ContentType": "video/mp4", "CacheControl": "public, max-age=3600"}, Config=TransferConfig(multipart_threshold=1 << 30))
    return 1
with ThreadPoolExecutor(8) as ex: n = sum(ex.map(put, files))
gone = [k for k in have if k not in set(files)]   # taken off the site: gone here too
for k in gone: s3.delete_object(Bucket=BUCKET, Key=k)
print(f"media: {len(files)} videos, {n} uploaded, {len(gone)} removed")

def plays(p):   # iPhones ask for a piece first, the answer has to be exactly that piece
    q = urllib.request.Request(HOST + urllib.parse.quote(p), headers={"Range": "bytes=0-1", "User-Agent": "Mozilla/5.0 (herrnindl.com publish check)", "Referer": "https://herrnindl.com/"})
    err = ""
    for i in range(3):
        try:
            with urllib.request.urlopen(q, timeout=30) as r:
                if r.status == 206 and r.headers["Content-Range"].endswith("/" + str(os.path.getsize(p))) and r.headers["Content-Type"] == "video/mp4": return ""
                err = f"{r.status} {r.headers.get('Content-Range')} {r.headers.get('Content-Type')}"
        except Exception as e: err = str(e)
        time.sleep(3)
    return err
bad = [(p, e) for p, e in zip(files[:3], map(plays, files[:3])) if e]
if not bad:
    with ThreadPoolExecutor(8) as ex: bad = [(p, e) for p, e in zip(files, ex.map(plays, files)) if e]
if bad: sys.exit(f"media: {len(bad)} videos don't answer at {HOST}, e.g. {bad[:3]}. The site keeps its own copies.")
print("media: every video plays from", HOST)

if SWITCH:
    import glob
    a = 'const MEDIA = "";'
    pages = [(p, open(p, encoding="utf-8").read()) for p in sorted(glob.glob("*.html"))]
    pages = [(p, s) for p, s in pages if a in s]   # index.html and its copies with an address of their own (ember.html, about.html …, from build.py)
    if not any(p == "index.html" for p, _ in pages) or any(s.count(a) != 1 for _, s in pages): sys.exit("media: no place for the address in index.html")
    for p, s in pages: open(p, "w", encoding="utf-8").write(s.replace(a, f'const MEDIA = "{HOST}";'))
    for p in files: os.remove(p)
    print("media: switched")
