# MN.

Photo site of Markus Nindl, sorted by colour chapter.

## Add photos

1. Open the chapter folder in `photos/` (e.g. `photos/ember`).
2. **Add file → Upload files**, drop your photos in, **Commit changes**.
3. The site updates by itself in about a minute.

Keep photos around 2–3 MB (long side about 2500 px) so the site loads fast.

## Captions and photographer (optional)

Create `info.txt` in the chapter folder, one line per photo:

```
IMG_1234.jpg | Caption text | Photographer
```

## Chapter folders

red · ember · ber · vanilla-2 · vanilla · grey · navy-blue · lavendel · baby-blue · white · origin

## Faces (photos/faces.json)

Where the face is in each photo: `"photo path": [x, y, size, ok]` (0–1, from the top left).
Crops on the site and in the games keep the face in view. `ok` = 0 means no clear face
(back view, landscape, detail): the photo stays in the galleries but not in the games.
New photos without a line still work, they are just cropped from the middle and left out of the games.

## Small pages

- `wardrobe.html` — the brands of every outfit in OUTFITS at the top. "brands i've worn" takes its colours from there: worn in two chapters = two colours.
  A brand worn in more chapters than the outfits show (the hidden hills watch) stands in `WORN`.
- `top.js` — the round button back to the top. A new page only needs `<script src="top.js"></script>` at the end, the look is in `hover.css` (`.topdot`).
- `ask.html` — your answers in ANSWERS at the top.
- `ask.html` switches on when the worker address is set in `extra.js` (API) — the same worker as the guestbook (`cloudflare/guestbook-worker.js`).

## Highlight stories (highlights/)

Every story from the Instagram highlights, one folder per chapter (`highlights/vanilla/`, `highlights/ember/` …), and nothing that isn't in a highlight.
File names are the moment the story went up (`2026-04-15_144121.jpg`), so they sort by time and "on this day" knows their date.
Updated on the 1st of every month from a fresh Instagram export; put the 1st of that month in `highlights/info.txt` (`updated: 01.01.27`), never the day of the export: posts. shows this date as "last updated".
Trips take their stories from here: `stories: vanilla 2026-04-15_144121 – 2026-04-23_173007` in the trip's info.txt.

## An address for every chapter (for Google and for links)

While publishing, `build.py` writes a copy of the start page for every chapter and for about, faq, sedcard, booking and posts:
`herrnindl.com/ember.html`, `herrnindl.com/about.html` … Each opens on its chapter, has its own title and description, and is in `sitemap.xml`.
Nothing to do by hand, the files are never in the repo. A chapter's link preview is `launch/og-<chapter>.jpg`; after a chapter's
name, dates, line or colour changed, run `python3 make_og.py` (see the top of that file).

## Videos on Cloudflare (media.py)

The clips are meant to live on Cloudflare (bucket `mn-media`, `media.herrnindl.com`), so they don't count towards GitHub's 1 GB.
Everything is ready and switched on; it starts by itself on the first publish after the two secrets `R2_ACCESS_KEY_ID` and
`R2_SECRET_ACCESS_KEY` are in GitHub (Settings → Secrets and variables → Actions). Until then the clips stay on GitHub, as before.

## ask me. (ask.html)

Answers are in `ANSWERS` at the top of the script in `ask.html`, newest first; the German text of an answer goes into `lang.js` ("english": "deutsch").

## Sedcard (sedcard/)

`sedcard/index.html` is the sedcard as an A4 page (numbers, photos, colours).
After a change, run `python3 make_sedcard.py`: it prints `sedcard-markus-nindl.pdf` (english),
`sedcard-markus-nindl-de.pdf` (german) and `sedcard-preview.jpg`. The age updates itself.

## Sentences (space.js)

Every page: one sentence, one line. A sentence never leaves a single word alone on its last line.
This works by itself for every new text (journal, faq, captions). Line breaks you type yourself stay.

## Every 1st of the month (and 1 January)

What changes by itself, no work needed:
- the current chapter everywhere ("now." in about, the "now" mark on the chapters line, the chapter that still grows), from the dates in `TL` in index.html. On 01.01.2027 that is red.
- the line "now ember | sundaze | post." on the start page and in about. (`nowLine` in index.html), "4 days to go." on red., and faq 07: from 01.01.2027 it says instagram *was* private
- days of MN., age on the sedcard, the year in every footer, which year MN. wrapped shows (December: this year, otherwise last year)
- photographer numbers in about: chapter photos + every credited photo in posts, each photo counted once

What to add, from a fresh Instagram export (Settings → Your activity → Download your information):
1. **Posts**: one folder per post in `posts/` named by the day it went up (`posts/2027-01-03/`). Two or three posts on one day: `-2`, `-3` in the order they went up (the later one gets the higher number).
   `info.txt`: `caption:`, `credit:` (or `📸 @handle` in the caption), `kind: reel` for reels.
   Reels: the clip as `01.mp4` and its Instagram cover as `cover.jpg` (only shown on the tile).
   A post with photos by different people: `credits: 01.jpg 02.jpg = Name @handle; 03.jpg = Name @handle`.
   Pinned on Instagram: `pinned: 1` (2, 3 for the next ones); remove the line when you unpin.
2. **Recaps**: `recaps/2026-12/` with `cover.png`, the photos/clips and `info.txt` with `title:`, `caption:` and `posted: 2027-01-05` (the day it went up). Without `posted:` it is placed on the 1st of the next month.
3. **Highlights**: the new stories into `highlights/<chapter>/` (file name = the moment it was posted), then `highlights/info.txt` → `updated: 01.01.27`. red. gets `highlights/red/`.
4. **New chapter photos**: into `photos/<chapter>/`, credit in that folder's `info.txt`.
5. Run `python3 make_thumbs.py` (previews, reel posters, which post photos are already in a chapter), then `python3 build.py`, then push.
6. One line in `changelog.txt` for anything visitors should notice.

The little MN. in the browser tab and on the home screen: `python3 make_icons.py` draws every size on its own (favicon.ico, icon-*.png, app-*.png). After a change raise the `?v=` of the icons in the `<link rel="icon">` lines of every page and in `manifest.webmanifest`, otherwise browsers keep the old one.

For red. on 01.01.2027 also: its song in `SONGS` (index.html; until then the page says "song of the year"), its photos in `photos/red/`, and remove `2026-10` – `2026-12` from `RECAP_SECRET` once those recaps are posted (posted recaps replace the "?" tiles by themselves).
