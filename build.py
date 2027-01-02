"""Builds photos.json from the chapter folders in photos/.

Runs automatically on GitHub every time something changes.
Optional captions/credits: put an info.txt in a chapter folder with lines like
    IMG_1234.jpg | Caption text | Photographer name
Use * for every photo, or a pattern like name* for some of them:
    * | | Daniel Breuer @alpindis
Videos (.mp4) in a chapter folder show as silent looping clips between the photos.
Website exclusives: photos that were never on instagram go into photos/<chapter>/exclusive/ (an info.txt works there too).
    They show in their chapter with a little star in the corner, and all together in the "exclusives." tab.
photos/digitals/   plain, unedited photos (front, side, waist-up, headshot) -> digitals page
photos/selected.txt  one photo per line (e.g. white/photo.jpg); the first is the big photo on the start page
"""
import re
import fnmatch
import json
import os

CHAPTERS = ["red", "ember", "ber", "vanilla-2", "vanilla", "grey",
            "navy-blue", "lavendel", "baby-blue", "white", "origin", "digitals"]
VIDEO = (".mp4", ".webm")
EXT = (".jpg", ".jpeg", ".png", ".webp", ".gif") + VIDEO

DATES = {}
if os.path.exists(os.path.join("photos", "dates.json")):
    with open(os.path.join("photos", "dates.json")) as f:
        DATES = json.load(f)

out = []
FOLDERS = []
for ch in CHAPTERS:
    FOLDERS.append((ch, os.path.join("photos", ch), False))
    FOLDERS.append((ch, os.path.join("photos", ch, "exclusive"), True))   # only on the website
for ch, folder, exclusive in FOLDERS:
    if not os.path.isdir(folder):
        continue
    info = {}
    info_path = os.path.join(folder, "info.txt")
    if os.path.exists(info_path):
        with open(info_path, encoding="utf-8") as f:
            for line in f:
                parts = [p.strip() for p in line.split("|")]
                if parts and parts[0]:
                    info[parts[0].lower()] = parts
    files = sorted(n for n in os.listdir(folder) if n.lower().endswith(EXT))
    patterns = [k for k in info if "*" in k]
    for name in files:
        meta = info.get(name.lower(), [])
        default = next((info[k] for k in patterns if fnmatch.fnmatch(name.lower(), k)), [])
        def pick(i):
            if len(meta) > i and meta[i]:
                return meta[i]
            return default[i] if len(default) > i else ""
        taken = ""
        if name.lower().endswith(VIDEO):
            pass
        else:
          try:
            from PIL import Image
            with Image.open(os.path.join(folder, name)) as im:
                ex = im.getexif()
                d = ex.get_ifd(0x8769).get(36867) or ""
                if not d and not re.match(r"20\d\d-\d\d-\d\d", name):
                    d = ex.get(306) or ""   # 306 can be the day of editing: a date in the file name counts first
                if d[:4].isdigit():
                    taken = f"{d[8:10]}.{d[5:7]}.{d[0:4]}"
          except Exception:
            pass
        if not taken:
            m = re.match(r"(20\d\d)-(\d\d)-(\d\d)", name)
            if m:
                taken = f"{m.group(3)}.{m.group(2)}.{m.group(1)}"
        rel = folder.replace(os.sep, "/") + "/" + name
        entry = {
            "date": taken or DATES.get(rel, ""),
            "src": rel,
            "chapter": ch,
            "caption": pick(1),
            "credit": pick(2),
        }
        if name.lower().endswith(VIDEO):
            entry["video"] = True
        if exclusive:
            entry["ex"] = True
        out.append(entry)

SIZES = {}
if os.path.exists(os.path.join("thumbs", "sizes.json")):
    with open(os.path.join("thumbs", "sizes.json")) as f:
        SIZES = json.load(f)


def thumb(path):
    base = "thumbs/" + os.path.splitext(path)[0]
    if path in SIZES and os.path.exists(base + "-600.webp"):
        r = {"thumb": base + "-600.webp", "w": SIZES[path][0], "h": SIZES[path][1]}
        if os.path.exists(base + "-1200.webp"):
            r["thumb2"] = base + "-1200.webp"
        return r
    if os.path.exists(base + "-poster.webp"):          # a video: its first frame
        return {"thumb": base + "-poster.webp"}
    return {"thumb": path}


for p in out:
    if not p.get("video"):
        p.update(thumb(p["src"]))

# colour match from make_thumbs.py: how much of the photo is in its chapter's colour
COLOUR = {}
if os.path.exists(os.path.join("thumbs", "colour.json")):
    with open(os.path.join("thumbs", "colour.json")) as f:
        COLOUR = json.load(f)
for p in out:
    if p["src"] in COLOUR:
        p["cm"] = COLOUR[p["src"]]

# photos/faces.json: where the face is in each photo -> "f": [x, y, size] (0-1), so crops never cut the face off.
# "nf": true = no clear face (back view, landscape, detail): fine in the galleries, left out of the games.
FACES = {}
if os.path.exists(os.path.join("photos", "faces.json")):
    with open(os.path.join("photos", "faces.json")) as f:
        FACES = json.load(f)
for p in out:
    fc = FACES.get(p["src"])
    if fc:
        if fc[2]:
            p["f"] = fc[:3]
        if not fc[3]:
            p["nf"] = True

# hero.txt: the photos at the very top of the start page, in this order
hero_path = os.path.join("photos", "hero.txt")
if os.path.exists(hero_path):
    with open(hero_path, encoding="utf-8") as f:
        wanted = [l.strip().lstrip("/").lower() for l in f if l.strip() and not l.startswith("#")]
    by = {p["src"].lower()[len("photos/"):]: p for p in out}
    for i, w in enumerate(wanted):
        if w in by:
            by[w]["hero"] = i + 1

# selected.txt: the photos that open the start page, in this order
sel_path = os.path.join("photos", "selected.txt")
if os.path.exists(sel_path):
    with open(sel_path, encoding="utf-8") as f:
        wanted = [l.strip().lstrip("/").lower() for l in f if l.strip() and not l.startswith("#")]
    by = {p["src"].lower()[len("photos/"):]: p for p in out}
    for i, w in enumerate(wanted):
        if w in by:
            by[w]["sel"] = i + 1

# photos that only share a name with another shot (thumbs/notpair.json, from make_thumbs.py) never share a tile
if os.path.exists(os.path.join("thumbs", "notpair.json")):
    with open(os.path.join("thumbs", "notpair.json")) as f:
        _solo = set(json.load(f))
    for p in out:
        if p["src"] in _solo: p["solo"] = True

with open("photos.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
print(f"{len(out)} photos")


# ---- recaps/ and posts/ -> sets.json -------------------------------------
# recaps/2026-10/      one folder per month, images in the order they should show
# recaps/2027-q1/      from red. (2027) on: one recap per quarter, q1 to q4
# posts/2026-10-27/    one folder per Instagram post (add -2 etc. for two posts a day)
# Optional info.txt in each folder, one "key: value" per line:
#   title: ber.          (recaps: shown on the cover)
#   big: 01              (recaps: the big number on the cover)
#   caption: text        (the post or recap text; use \n for a new line)
#   credit: Daniel Breuer @alpindis
#   chapter: ber         (only if the automatic chapter by date is wrong)
#   posted: 2026-10-19   (recaps: the day it went up on instagram, so posts. shows it in the same place)
#   grid: 01.jpg         (recaps: the photo instagram shows on the grid, if not the cover)
#   pinned: 1            (posts pinned on instagram: 1, 2, 3 from the left; delete the line when you unpin it)
# A file called cover.jpg (or .png/.webp) is the cover and the first image inside, otherwise the first image is the cover.
# For a reel (kind: reel) cover.jpg is its instagram cover: shown on the tile only, the clip plays inside.
import datetime
import re

STARTS = [("origin", "2024-08-26"), ("white", "2025-03-03"), ("baby-blue", "2025-05-23"),
          ("lavendel", "2025-07-07"), ("navy-blue", "2025-10-21"), ("grey", "2026-01-01"),
          ("vanilla", "2026-04-01"), ("vanilla-2", "2026-06-23"), ("ber", "2026-09-01"),
          ("ember", "2026-11-01"), ("red", "2027-01-01")]


def chapter_for(day):
    found = None
    for ch, start in STARTS:
        if day >= datetime.date.fromisoformat(start):
            found = ch
    return found or "origin"


def read_info(folder):
    info = {}
    for name in ("info.txt", "info.txt.txt"):
        path = os.path.join(folder, name)
        if os.path.exists(path):
            with open(path, encoding="utf-8-sig") as f:
                for line in f:
                    if ":" in line:
                        k, v = line.split(":", 1)
                        info[k.strip().lower()] = v.strip().replace("\\n", "\n")
            break
    return info


def read_set(base, name, day):
    folder = os.path.join(base, name)
    imgs = sorted(n for n in os.listdir(folder) if n.lower().endswith(EXT))
    if not imgs:
        return None
    covers = [n for n in imgs if os.path.splitext(n)[0].lower() == "cover"]
    rest = [n for n in imgs if n not in covers]
    info = read_info(folder)
    url = lambda n: f"{base}/{name}/{n}"
    return {
        "id": name,
        "chapter": info.get("chapter") or chapter_for(day),
        "cover": url(covers[0] if covers else rest[0]),
        "images": [url(n) for n in (rest if info.get("kind") == "reel" and rest else covers[:1] + rest)],   # a reel's cover.jpg (its instagram cover) is only the tile
        "title": info.get("title", ""),
        "big": info.get("big", ""),
        "caption": info.get("caption", ""),
        "credit": info.get("credit", ""),
        "kind": info.get("kind", ""),
        "posted": info.get("posted", ""),   # the day it went up on instagram, when that isn't the folder's date (recaps)
        "pinned": info.get("pinned", ""),
        "grid": url(info["grid"]) if info.get("grid") else "",   # the tile in posts. when instagram shows another first photo than the cover (recaps)   # pinned on instagram: 1, 2, 3 = its place at the top of the grid
    }


sets = {"recaps": [], "posts": []}
if os.path.isdir("recaps"):
    for name in sorted(os.listdir("recaps"), reverse=True):
        m = re.match(r"^(\d{4})-(?:(\d{2})|[qQ]([1-4]))", name)
        if not m or not os.path.isdir(os.path.join("recaps", name)):
            continue
        month = int(m[2]) if m[2] else int(m[3]) * 3 - 1   # a quarter counts from its middle month
        s = read_set("recaps", name, datetime.date(int(m[1]), month, 15))
        if s:
            s["number"] = f"{m[2]}/{m[1][2:]}" if m[2] else f"Q{m[3]}/{m[1][2:]}"
            s["id"] = name.lower() if m[3] else s["id"]
            sets["recaps"].append(s)
if os.path.isdir("posts"):
    for name in sorted(os.listdir("posts"), reverse=True):
        m = re.match(r"^(\d{4})-(\d{2})-(\d{2})", name)
        if not m or not os.path.isdir(os.path.join("posts", name)):
            continue
        day = datetime.date(int(m[1]), int(m[2]), int(m[3]))
        s = read_set("posts", name, day)
        if s:
            s["date"] = day.strftime("%d.%m.%y")
            sets["posts"].append(s)

# press/2024-08-platzhirsch/ etc.: scans or photos of an article, shown when its press entry is tapped
sets["press"] = {}
if os.path.isdir("press"):
    for name in sorted(os.listdir("press")):
        folder = os.path.join("press", name)
        if os.path.isdir(folder):
            imgs = sorted(n for n in os.listdir(folder) if n.lower().endswith(EXT))
            if imgs:
                sets["press"][name] = [f"press/{name}/{n}" for n in imgs]

# journal/2026-11-20-title/ : post.txt (first line = title, rest = text) plus photos
sets["journal"] = []
if os.path.isdir("journal"):
    for name in sorted(os.listdir("journal"), reverse=True):
        m = re.match(r"^(\d{4})-(\d{2})-(\d{2})", name)
        folder = os.path.join("journal", name)
        if not m or not os.path.isdir(folder):
            continue
        text = ""
        for t in ("post.txt", "post.txt.txt", "post.md"):
            if os.path.exists(os.path.join(folder, t)):
                with open(os.path.join(folder, t), encoding="utf-8-sig") as f:
                    text = f.read().strip()
                break
        lines = text.splitlines()
        title = lines[0].strip() if lines else name[11:].replace("-", " ")
        body = "\n".join(lines[1:]).strip()
        imgs = sorted(n for n in os.listdir(folder) if n.lower().endswith(EXT))
        if not body and not imgs:
            continue
        day = datetime.date(int(m[1]), int(m[2]), int(m[3]))
        sets["journal"].append({
            "id": name, "chapter": chapter_for(day), "date": day.strftime("%d.%m.%y"),
            "title": title, "caption": body,
            "cover": f"journal/{name}/{imgs[0]}" if imgs else "",
            "images": [f"journal/{name}/{n}" for n in imgs],
            "credit": "", "big": "",
        })

# journal/journal.txt : all posts in one file.
#   20.11.2026 | title
#   text ...
#   ---
# Lines starting with # are ignored. Photos: optional folder journal/2026-11-20/
jfile = os.path.join("journal", "journal.txt")
# journal/journal.lock.json : the journal, encrypted with the journal password (see journal/lock.py).
# When it exists, a plain journal.txt is never read, and only dates and entry numbers go public.
jlock = os.path.join("journal", "journal.lock.json")
if os.path.exists(jlock):
    with open(jlock, encoding="utf-8") as f:
        _lock = json.load(f)
    sets["journal"] = [j for j in sets["journal"] if not re.match(r"^\d{4}-\d{2}-\d{2}$", j["id"])]
    for e in _lock.get("entries", []):
        day = datetime.date.fromisoformat(e["id"][:10])
        folder = os.path.join("journal", day.isoformat())
        imgs = sorted(n for n in os.listdir(folder) if n.lower().endswith(EXT)) if os.path.isdir(folder) else []
        sets["journal"].append({
            "id": e["id"], "n": e["n"], "chapter": chapter_for(day),
            "cover": f"journal/{day.isoformat()}/{imgs[0]}" if imgs else "",
            "images": [f"journal/{day.isoformat()}/{n}" for n in imgs],
        })
    sets["journal_lock"] = {k: _lock[k] for k in ("iter", "salt", "iv", "data")}
for cand in (() if os.path.exists(jlock) else (jfile, jfile + ".txt")):
    if os.path.exists(cand):
        with open(cand, encoding="utf-8-sig") as f:
            raw = "\n".join(l for l in f.read().splitlines() if not l.lstrip().startswith("#"))
        sets["journal"] = [j for j in sets["journal"] if not re.match(r"^\d{4}-\d{2}-\d{2}$", j["id"])]
        # hidden entries (header line starts with "# ") still count for the entry numbers
        hidden_days = []
        with open(cand, encoding="utf-8-sig") as f:
            flag = False   # only the entry right after a "# HIDDEN" line counts
            for l in f.read().splitlines():
                if "HIDDEN" in l:
                    flag = True; continue
                h = re.match(r"^\s*#\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*\|", l)
                if h and flag:
                    hidden_days.append(datetime.date(int(h[3]), int(h[2]), int(h[1])).isoformat()); flag = False
        for block in re.split(r"^\s*-{3,}\s*$", raw, flags=re.M):
            lines = [l.rstrip() for l in block.strip().splitlines()]
            if not lines:
                continue
            m = re.match(r"^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*\|?\s*(.*)$", lines[0])
            if not m:
                continue
            day = datetime.date(int(m[3]), int(m[2]), int(m[1]))
            head = [x.strip() for x in m[4].split("|")]
            moods = [x for x in re.split(r"\s*\+\s*", head[1]) if x in CHAPTERS] if len(head) > 1 else []   # date | title | mood (a chapter colour), two moods joined with +
            mood = moods[0] if moods else ""
            folder = os.path.join("journal", day.isoformat())
            imgs = sorted(n for n in os.listdir(folder) if n.lower().endswith(EXT)) if os.path.isdir(folder) else []
            sets["journal"].append({
                "id": day.isoformat(), "chapter": mood or chapter_for(day), "date": day.strftime("%d.%m.%y"),
                "title": head[0] or "journal.", "caption": "\n".join(lines[1:]).strip(),
                "cover": f"journal/{day.isoformat()}/{imgs[0]}" if imgs else "",
                "images": [f"journal/{day.isoformat()}/{n}" for n in imgs],
                "credit": "", "big": "",
            })
            if len(moods) > 1:
                sets["journal"][-1]["moods"] = moods[:2]
        break
sets["journal"].sort(key=lambda j: j["id"][:10], reverse=True)
# entry number: counted over all entries, hidden ones included (so hiding 02 keeps 03 as 03)
try:
    _all = sorted([j["id"][:10] for j in sets["journal"]] + hidden_days)
    for j in sets["journal"]:
        j["n"] = _all.index(j["id"][:10]) + 1
except NameError:
    pass

# Teasers: photos/<chapter>/teasers/ (sorted by file name), shown on the chapter page
sets["teasers"] = {}
for ch in CHAPTERS:
    folder = os.path.join("photos", ch, "teasers")
    if os.path.isdir(folder):
        names = sorted(n for n in os.listdir(folder) if n.lower().endswith(EXT))
        if names:
            sets["teasers"][ch] = []
            for n in names:
                word = re.sub(r"^\d+[-_ ]*", "", os.path.splitext(n)[0]).replace("-", " ").strip(". ")
                item = {"src": f"photos/{ch}/teasers/{n}", "word": word}
                item.update(thumb(item["src"]))
                sets["teasers"][ch].append(item)

# trips/2026-04-16-france/   one folder per trip, named after the day it started.
#   The photos (the ones that were posted, in the order they were posted) sit in the folder,
#   the highlight stories in stories/ (photos and .mp4 clips, in the order they were posted).
#   info.txt: title: france. · dates: 16.–19.04.26 · place: paris · caption: the story
#   The trip shows on its chapter's timeline; chapter: only if the date picks the wrong one.
PLAIN = set()
if os.path.exists(os.path.join("thumbs", "plain.json")):
    with open(os.path.join("thumbs", "plain.json")) as f:
        PLAIN = set(json.load(f))
# highlights/<chapter>/   every story of that chapter's instagram highlight, nothing else.
#   file names are the moment the story was posted (2026-04-15_144121.jpg), so they sort by time
#   and the site knows the day of each one. clips are .mp4 (silent). highlights/info.txt: updated: 27.11.26
sets["highlights"] = {}
if os.path.isdir("highlights"):
    for ch in CHAPTERS:
        folder = os.path.join("highlights", ch)
        if not os.path.isdir(folder):
            continue
        items = []
        for n in sorted(x for x in os.listdir(folder) if x.lower().endswith(EXT)):
            m = re.match(r"^(\d{4})-(\d{2})-(\d{2})_(\d{2})(\d{2})", n)
            src = f"highlights/{ch}/{n}"
            if n.lower().endswith(VIDEO):
                poster = "thumbs/" + os.path.splitext(src)[0] + "-poster.webp"
                it = {"src": src, "video": True, "poster": poster if os.path.exists(poster) else ""}
            else:
                it = dict({"src": src}, **thumb(src), **({"plain": True} if src in PLAIN else {}))
            if m:
                it["day"] = f"{m[1]}-{m[2]}-{m[3]}"; it["time"] = f"{m[4]}:{m[5]}"
            it["stem"] = os.path.splitext(n)[0]
            items.append(it)
        if items:
            sets["highlights"][ch] = items
    if os.path.exists(os.path.join("highlights", "info.txt")):
        sets["highlights_info"] = read_info("highlights")

sets["trips"] = []
if os.path.isdir("trips"):
    for name in sorted(os.listdir("trips"), reverse=True):
        m = re.match(r"^(\d{4})-(\d{2})-(\d{2})", name)
        folder = os.path.join("trips", name)
        if not m or not os.path.isdir(folder):
            continue
        day = datetime.date(int(m[1]), int(m[2]), int(m[3]))
        s = read_set("trips", name, day)
        info = read_info(folder)
        if not s:   # a trip with stories only (nothing posted): the first story photo is the cover
            sf = os.path.join(folder, "stories")
            first = [f"trips/{name}/stories/{n}" for n in sorted(n for n in os.listdir(sf) if n.lower().endswith(EXT) and not n.lower().endswith(VIDEO))] if os.path.isdir(sf) else []
            rng = re.match(r"^\s*(\S+)\s+(\S+)\s*[–-]\s*(\S+)\s*$", info.get("stories", ""))
            if rng:
                first = [x["src"] for x in sets["highlights"].get(rng[1], []) if rng[2] <= x["stem"] <= rng[3] and not x.get("video")]
            if not first:
                continue
            s = {"id": name, "chapter": info.get("chapter") or chapter_for(day), "cover": first[0],
                 "images": [], "title": info.get("title", ""), "big": "", "caption": info.get("caption", ""), "credit": info.get("credit", "")}
        s["date"] = day.strftime("%d.%m.%y")
        s["day"] = day.isoformat()
        s["dates"] = info.get("dates", s["date"])
        s["place"] = info.get("place", "")
        def clip(src):
            poster = "thumbs/" + os.path.splitext(src)[0] + "-poster.webp"
            return {"src": src, "video": True, "poster": poster if os.path.exists(poster) else ""}
        s["photos"] = [clip(p) if p.lower().endswith(VIDEO) else dict({"src": p}, **thumb(p)) for p in s["images"]]
        s["stories"] = []
        sfolder = os.path.join(folder, "stories")
        rng = re.match(r"^\s*(\S+)\s+(\S+)\s*[–-]\s*(\S+)\s*$", info.get("stories", ""))
        if rng:   # stories: vanilla 2026-04-15_144121 – 2026-04-23_173007  (taken from the chapter's highlight)
            s["stories"] = [{k: v for k, v in x.items() if k != "stem"} for x in sets["highlights"].get(rng[1], []) if rng[2] <= x["stem"] <= rng[3]]
        elif os.path.isdir(sfolder):
            for n in sorted(x for x in os.listdir(sfolder) if x.lower().endswith(EXT)):
                src = f"trips/{name}/stories/{n}"
                if n.lower().endswith(VIDEO):
                    poster = "thumbs/" + os.path.splitext(src)[0] + "-poster.webp"
                    s["stories"].append({"src": src, "video": True, "poster": poster if os.path.exists(poster) else ""})
                else:
                    s["stories"].append(dict({"src": src}, **thumb(src), **({"plain": True} if src in PLAIN else {})))
        sets["trips"].append(s)

for group in ("recaps", "posts", "journal", "trips"):
    for item in sets[group]:
        if item.get("cover"):
            item.update(thumb(item["cover"]))
            if item.get("grid"): item["gridthumb"] = thumb(item["grid"])["thumb"]

# ---- photos from instagram posts, for the photographer numbers in about ----
# Every photo in a post counts for its photographer, unless the same photo is already in a chapter
# (thumbs/same.json, made by make_thumbs.py). Who took it: "credits:" in the post's info.txt
# (01.jpg 02.jpg = Name @handle; 03.jpg = …), else "credit:", else the one 📸 @handle in the caption.
SAME = {}
if os.path.exists(os.path.join("thumbs", "same.json")):
    with open(os.path.join("thumbs", "same.json")) as f:
        SAME = json.load(f)
by_handle = {}
for p in out:
    m = re.search(r"@([\w.]+)\s*$", p.get("credit") or "")
    if m: by_handle[m.group(1).lower()] = p["credit"]
sets["postphotos"] = []
for s_ in sets["posts"]:
    if s_.get("kind") == "reel":
        continue
    info = read_info(os.path.join("posts", s_["id"]))
    per = {}
    for part in (info.get("credits") or "").split(";"):
        if "=" in part:
            files, who = part.split("=", 1)
            for fn in files.split(): per[fn.strip()] = who.strip()
    handles = sorted(set(h.lower() for h in re.findall(r"📸:?\s*@([\w.]+)", s_.get("caption") or "")))
    default = info.get("credit") or (by_handle.get(handles[0], "@" + handles[0]) if len(handles) == 1 else "")
    for src in s_["images"]:
        if src.lower().endswith(VIDEO) or src.endswith("/cover.jpg") or src in SAME:
            continue
        who = per.get(src.split("/")[-1], default)
        if who and who != "same":   # "= same": the photo is already in a chapter, cropped so differently that make_thumbs.py missed it
            sets["postphotos"].append(dict({"src": src, "chapter": s_["chapter"], "credit": by_handle.get(who.lstrip("@").lower(), who), "date": s_.get("date", ""), "post": s_["id"]}, **thumb(src)))

# Who took each photo of a post, shown under the photo and when you tap it ("photo: Name @handle"):
# "credits:" / "credit:" in the post's info.txt, else the same photo in a chapter, else the one 📸/📷 @handle in the caption.
NOCREDIT = {"arrnii", "20_verena_03"}   # left out on purpose, no credit line for these
_byp = {p["src"]: p for p in out}
def _who(w):
    return by_handle.get(w.lstrip("@").lower(), w)
for s_ in sets["posts"]:
    info = read_info(os.path.join("posts", s_["id"]))
    per = {}
    for part in (info.get("credits") or "").split(";"):
        if "=" in part:
            files, who = part.split("=", 1)
            for fn in files.split(): per[fn.strip()] = who.strip()
    hs = sorted(set(h.lower().rstrip(".") for h in re.findall(r"[📸📷]\ufe0f?:?\s*@([\w.]+)", s_.get("caption") or "")))
    default = info.get("credit") or (_who("@" + hs[0]) if len(hs) == 1 else "")
    s_["by"], s_["shot"] = {}, {}
    for src in s_["images"]:
        if src.lower().endswith(VIDEO): continue
        twin = _byp.get(SAME.get(src) if isinstance(SAME.get(src), str) else None) or {}
        who = per.get(src.split("/")[-1], "")
        who = _who(who) if who and who != "same" else (twin.get("credit") or default)
        m = re.search(r"@([\w.]+)\s*$", who)
        if who and not (m and m.group(1).lower() in NOCREDIT): s_["by"][src] = who
        if twin.get("date"): s_["shot"][src] = twin["date"]

_exr = re.search(r"const EX_RECAPS = new Set\(\[([^\]]*)\]\)", open("index.html", encoding="utf-8").read())   # exclusive recaps count too
sets["exclusives"] = sum(1 for p in out if p.get("ex")) + (len(re.findall(r'"[^"]+"', _exr.group(1))) if _exr else 0)   # the small pages show "exclusives." under more. only once there is one

with open("sets.json", "w", encoding="utf-8") as f:
    json.dump(sets, f, ensure_ascii=False, separators=(",", ":"))
print(f"{len(sets['recaps'])} recaps, {len(sets['posts'])} posts, {len(sets['journal'])} journal, {len(sets['postphotos'])} photos from posts")


# ---- stats.json: how often the site has been updated, and what it holds (stats.html) ----
# Every push to main is one update. The history comes from git (the workflow checks out the full history).
# changelog.txt: what changed after launch, one line per change (date | added/changed/removed/fixed | text | german text).
import subprocess, glob as _glob, datetime as _dt
def _git(*a):
    try: return subprocess.run(["git", *a], capture_output=True, text=True, check=True).stdout
    except Exception: return ""
log = [l.split("|", 1) for l in _git("log", "-F", "--invert-grep", "--grep=[not counted in stats]", "--grep=play.: run, dot, run., a jump and run through", "--grep=play.: big games on top, small games below", "--format=%aI|%s").splitlines() if "|" in l]
# the first 11 days (10.–21.11.2026) were folded into one commit; their updates come from history/
for fn in sorted(_glob.glob("history/updates-*.tsv")):
    for line in open(fn, encoding="utf-8"):
        if line.startswith("#") or "\t" not in line: continue
        t, m = line.rstrip("\n").split("\t", 1)
        log.append([t.replace("Z", "+00:00"), m])
updates = sorted(((_dt.datetime.fromisoformat(t).astimezone(_dt.timezone(_dt.timedelta(hours=1))), m) for t, m in log), key=lambda x: x[0])
per_day = {}
for t, _ in updates:
    per_day[t.date().isoformat()] = per_day.get(t.date().isoformat(), 0) + 1
launch_day = _dt.date(2026, 12, 1)
changes = []
if os.path.exists("changelog.txt"):
    for line in open("changelog.txt", encoding="utf-8"):
        line = line.strip()
        if not line or line.startswith("#"): continue
        p = [x.strip() for x in line.split("|")]
        if len(p) < 3: continue
        try: d = _dt.datetime.strptime(p[0], "%d.%m.%Y").date()
        except ValueError: continue
        changes.append({"date": d.isoformat(), "kind": p[1].lower(), "en": p[2], "de": p[3] if len(p) > 3 else p[2]})
changes = [c for _, c in sorted(enumerate(changes), key=lambda x: (x[1]["date"], x[0]), reverse=True)]   # newest day first, and on one day the line written last comes first
try: _photos = json.load(open("photos.json", encoding="utf-8"))
except Exception: _photos = []
_photos = [p for p in _photos if p.get("chapter") != "digitals"] + sets.get("postphotos", [])   # like about: chapter photos + photos only in posts
_cred = {p.get("credit", "").strip().lower() for p in _photos if p.get("credit")}
_brands = re.findall(r'^\s*"([^"]+)": "https?://', open("wardrobe.html", encoding="utf-8").read().split("const BRANDS = {", 1)[-1].split("};", 1)[0], re.M)
_code = 0
for ext in ("*.html", "*.js", "*.py", "*.css"):
    for fn in _glob.glob(ext):
        try: _code += sum(1 for _ in open(fn, encoding="utf-8", errors="ignore"))
        except Exception: pass
_posts = sets["posts"]
# the site itself (stats.html is about the website, the content numbers live in about.)
_pages = [f for f in _glob.glob("*.html") if f not in ("404.html", "web.html", "lebenslauf.html")]
_scripts = _glob.glob("*.js")
_kb = sum(os.path.getsize(f) for ext in ("*.html", "*.js", "*.css") for f in _glob.glob(ext)) // 1024
# how small the start page is: index.html, its scripts and styles (sent compressed, like the server does) and its fonts, without photos
import gzip as _gz
_ih = open("index.html", encoding="utf-8").read()
_refs = set(re.findall(r'(?:src|href)="([\w./-]+\.(?:js|css))(?:\?[^"]*)?"', _ih))
_fonts = set(re.findall(r'url\("?([\w./-]+\.woff2?)"?\)', _ih))
for _c in [r for r in _refs if r.endswith(".css") and os.path.exists(r)]:
    _fonts |= set(re.findall(r'url\("?([\w./-]+\.woff2?)"?\)', open(_c, encoding="utf-8").read()))
_start_kb = (len(_gz.compress(_ih.encode("utf-8"))) + sum(len(_gz.compress(open(r, "rb").read())) for r in _refs if os.path.exists(r))
             + sum(os.path.getsize(f) for f in _fonts if os.path.exists(f))) // 1024
_games = len(re.findall(r'class="card" data-go=', open("play.html", encoding="utf-8").read()))
# ---- views since opening day (stats.html), from Cloudflare Web Analytics ----
# Cloudflare only keeps the days for a while, so the sum of all finished days is carried on: from views.json (the start)
# or from the stats.json that is online now, whichever is newer. Without the secret CF_ANALYTICS_TOKEN the last number stays.
def _views():
    import urllib.request as _u
    def get(url, data=None, head=None):
        r = _u.Request(url, data=data, headers={"User-Agent": "mn-build", **(head or {})})
        with _u.urlopen(r, timeout=20) as f: return json.load(f)
    v = json.load(open("views.json", encoding="utf-8"))
    v.setdefault("n", v["closed"])
    token = os.environ.get("CF_ANALYTICS_TOKEN", "").strip()
    if not token: print("views: no CF_ANALYTICS_TOKEN, last number stays")
    if os.environ.get("GITHUB_ACTIONS"):
        try:
            old = get("https://herrnindl.com/stats.json").get("views") or {}
            if (old.get("through", ""), old.get("n", 0)) > (v["through"], v["n"]): v = {k: old[k] for k in ("closed", "through", "n")}
        except Exception as e: print("views: online number not read:", e)
    if token:
        try:
            today = _dt.datetime.now(_dt.timezone.utc).date().isoformat()   # Cloudflare counts days in UTC
            q = """query($a: string!, $s: string!, $from: Date!, $to: Date!) { viewer { accounts(filter: {accountTag: $a}) {
              rumPageloadEventsAdaptiveGroups(limit: 1000, filter: {siteTag: $s, date_gt: $from, date_leq: $to}) { count dimensions { date } } } } }"""
            r = get("https://api.cloudflare.com/client/v4/graphql", json.dumps({"query": q, "variables": {
                "a": "3996126240690d9ed632e7db1bcc07b6", "s": "22668430486b4eba8af84c4e3ce99b6c", "from": v["through"], "to": today}}).encode(),
                {"Authorization": "Bearer " + token, "Content-Type": "application/json"})
            if r.get("errors"): raise RuntimeError(r["errors"][0].get("message"))
            days = {g["dimensions"]["date"]: g["count"] for g in r["data"]["viewer"]["accounts"][0]["rumPageloadEventsAdaptiveGroups"]}
            closed = v["closed"] + sum(n for d, n in days.items() if d < today)
            yesterday = (_dt.date.fromisoformat(today) - _dt.timedelta(days=1)).isoformat()
            v = {"closed": closed, "through": max(v["through"], yesterday), "n": max(v["n"], closed + days.get(today, 0))}
        except Exception as e: print("views: Cloudflare not read, last number stays:", e)
    return v
try: views = _views()
except Exception as e: views = None; print("views:", e)
stats = {
    "views": views,
    "updates": len(updates),
    "updates_since_launch": sum(1 for t, _ in updates if t.date() >= launch_day),
    "first_update": updates[0][0].isoformat() if updates else "",
    "last_update": updates[-1][0].isoformat() if updates else "",
    "days": [{"day": d, "n": n, "chapter": chapter_for(_dt.date.fromisoformat(d))} for d, n in sorted(per_day.items())],
    "changes": changes,
    "counts": {
        "photos": len(_photos), "posts": sum(1 for p in _posts if p.get("kind") != "reel"),
        "reels": sum(1 for p in _posts if p.get("kind") == "reel"), "recaps": len(sets["recaps"]),
        "journal": len(sets.get("journal", [])), "photographers": len(_cred), "brands": len(_brands),
        "chapters": len([c for c in CHAPTERS if c != "digitals"]), "lines_of_code": _code,
    },
    "site": {"start_kb": _start_kb, "pages": len(_pages), "scripts": len(_scripts), "kb_of_code": _kb, "lines_of_code": _code, "languages": 2, "games": _games, "chapters": len([c for c in CHAPTERS if c != "digitals"])},
}
with open("stats.json", "w", encoding="utf-8") as f:
    json.dump(stats, f, ensure_ascii=False, indent=1)
print(f"stats: {stats['updates']} updates, {len(changes)} changes, views {views}")


# ---- launch day: from 01.12.2026 Google may list the site ----
# The pages carry <meta name="robots" content="noindex"> until then. From launch on, the build
# removes it from the public pages (only in what gets published, the files in the repo stay as they are)
# and writes robots.txt + sitemap.xml. The Lebenslauf and the 404 page stay hidden from Google.
import datetime, glob
LAUNCH = datetime.datetime(2026, 12, 1, tzinfo=datetime.timezone(datetime.timedelta(hours=1)))   # opened by Markus on 01.12.2026
HIDDEN = {"lebenslauf.html", "404.html"}
# only on GitHub: run locally, this part would rewrite the page files in the repo itself
if os.environ.get("GITHUB_ACTIONS") == "true" and datetime.datetime.now(datetime.timezone.utc) >= LAUNCH:
    # the CV stays on the site but out of Google: its text moves to cv.html (blocked in robots.txt)
    # and the Lebenslauf tab loads it when someone opens it
    with open("index.html", encoding="utf-8") as f:
        idx = f.read()
    tag = '<section class="cv panel" id="lebenslauf" lang="de" hidden>'
    if tag in idx:
        a = idx.index(tag) + len(tag); z = idx.index("</section>", a)
        with open("cv.html", "w", encoding="utf-8") as f:
            f.write(idx[a:z])
        idx = idx[:a - len(tag)] + tag.replace(" hidden>", ' hidden data-src="cv.html">') + "\n  " + idx[z:]
        with open("index.html", "w", encoding="utf-8") as f:
            f.write(idx)
    # every chapter and the main pages get an address of their own (ember.html, about.html …), so Google can list them
    # one by one and a link to one of them shows its own title. Each is the start page itself, it only opens on that
    # chapter (window.MN_START, read by curHash() in index.html). Only in what gets published, never in the repo.
    with open("index.html", encoding="utf-8") as f:
        idx = f.read()
    OWN = {}
    for m in re.finditer(r'\{ id: "([\w-]+)",\s+name: "([^"]+)",\s+(?:suffix: "([^"]*)",\s+)?bg: [^}]*?dates: "([^"]+)", line: "([^"]+)"(?:, place: "([^"]+)")?', idx):
        cid, name, suffix, dates, line, place = m.groups()
        label = name + "." + (suffix or "")
        OWN[cid] = (label, f"{label} — {line}" + ("" if line[-1] in ".?!" else ".") + f" {dates}" + (f", {place}" if place else "") + ". A chapter of MN., the life of Markus Nindl in colours: photos, posts and stories.")
    OWN.update({
        "about": ("about.", "Who Markus Nindl is: a model from Pinzgau, Austria. The photographers, the brands he wore, the press and the places so far."),
        "faq": ("faq.", "Questions and answers about MN.: the colour chapters, “i mog di”, modeling next to a full-time job, and why Pinzgau."),
        "sedcard": ("sedcard.", "The sedcard of Markus Nindl: height, measurements, hair and eyes, with the PDF in English and German."),
        "booking": ("booking.", "Get in touch with Markus Nindl for shootings, campaigns, fashion shows and collaborations."),
        "posts": ("posts.", "Every Instagram post of Markus Nindl, straight from the grid and sorted into its colour chapter."),
    })
    _esc = lambda t: t.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")
    made = 0
    if len(OWN) >= 16 and not any(os.path.exists(k + ".html") for k in OWN):
        for key, (label, desc) in OWN.items():
            h, url = idx, f"https://herrnindl.com/{key}.html"
            swaps = [('<title>MN. — Markus Nindl</title>', f'<title>MN. — {_esc(label)}</title>'),
                     ('<meta name="description" content="Markus Nindl. Model from Pinzgau, Austria. MN.: my life in colours.">', f'<meta name="description" content="{_esc(desc)}">'),
                     ('<meta property="og:title" content="MN.">', f'<meta property="og:title" content="MN. — {_esc(label)}">'),
                     ('<meta property="og:description" content="Markus Nindl. Model from Pinzgau, Austria. MN.: my life in colours.">', f'<meta property="og:description" content="{_esc(desc)}">'),
                     ('<meta property="og:url" content="https://herrnindl.com/">', f'<meta property="og:url" content="{url}">'),
                     ('<link rel="canonical" href="https://herrnindl.com/">', f'<link rel="canonical" href="{url}">'),
                     ('<meta charset="utf-8">', f'<meta charset="utf-8">\n<script>window.MN_START = "{key}";</script>')]
            if os.path.exists(f"launch/og-{key}.jpg"):   # a chapter: its link preview in its own colour (make_og.py)
                swaps.append(('<meta property="og:image" content="https://herrnindl.com/launch/og-image-v2.jpg">', f'<meta property="og:image" content="https://herrnindl.com/launch/og-{key}.jpg">'))
            if any(h.count(a) != 1 for a, _ in swaps):
                print("own pages: index.html changed, not written:", [a[:40] for a, _ in swaps if h.count(a) != 1]); made = 0; break
            for a, b in swaps: h = h.replace(a, b)
            with open(key + ".html", "w", encoding="utf-8") as f:
                f.write(h)
            made += 1
    print("own pages:", made)
    public = []
    for page in sorted(glob.glob("*.html")):
        if page == "cv.html":
            continue
        if page in HIDDEN:
            continue
        with open(page, encoding="utf-8") as f:
            html = f.read()
        html = html.replace('<meta name="robots" content="noindex">\n', "").replace('<meta name="robots" content="noindex">', "")
        # link preview (image + description) only from launch day; before that the old preview stays
        html = re.sub(r"<!--LAUNCH-PREVIEW[^\n]*\n", "", html).replace("\nLAUNCH-PREVIEW-->", "")
        with open(page, "w", encoding="utf-8") as f:
            f.write(html)
        public.append("https://herrnindl.com/" + ("" if page == "index.html" else page))
    with open("robots.txt", "w") as f:
        # lebenslauf.html is NOT blocked here on purpose: Google has to be able to read its noindex tag,
        # a blocked page can still show up in Google as a bare link. cv.html (the CV text) stays blocked.
        # also kept out of Google: the journal text (sets.json holds it too), the build scripts and the worker code
        f.write("User-agent: *\nDisallow: /cv.html\n"
                "Disallow: /README.md\nDisallow: /build.py\nDisallow: /make_thumbs.py\nDisallow: /cloudflare/\n\nSitemap: https://herrnindl.com/sitemap.xml\n")
    with open("sitemap.xml", "w") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                + "".join("  <url><loc>%s</loc></url>\n" % u for u in public) + "</urlset>\n")
    print("launch: %d pages open for Google" % len(public))


# ---- every publish: a fresh version on every script and style link ----
# Browsers keep old copies of scripts; with a new ?v= after every change they always load the newest one.
# Only on GitHub (the files in the repo stay as they are).
if os.environ.get("GITHUB_ACTIONS") == "true":
    _v = (os.environ.get("GITHUB_SHA") or "")[:8] or datetime.datetime.now().strftime("%Y%m%d%H%M")
    for page in glob.glob("*.html"):
        with open(page, encoding="utf-8") as f:
            html = f.read()
        new = re.sub(r'((?:src|href)="(?!https?:|//)[\w./-]+\.(?:js|css))(?:\?v=[^"]*)?"', lambda m: m.group(1) + "?v=" + _v + '"', html)
        if new != html:
            with open(page, "w", encoding="utf-8") as f:
                f.write(new)
    print("version:", _v)
