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
- `run.js` — run, dot, run., the jump and run on `play.html`. `play.html#run` opens it right away. It is only loaded when someone wants to play.
  On `play.html` it stands under "big games.". A new big game gets its card there (`<div class="bigs">`), a new small one goes under "small games.".
  "MN." is the whole run, all eleven chapters in one go, and every chapter can also be played on its own. Two hearts, ten dots in every chapter.
  Every chapter is one line in `CH` (colours, speed, hair) and one world in `WORLD`: its rule, its background and `level`, the way with its ten dots.
  Distances there are seconds of running. All ten dots can be caught in one go, so play a level once after changing it.
  All words, english and german, stand at the top (`TX`, `WHY`), the music is written down in `SONG` (notes, no files).
  The best results stay in the visitor's browser. Only the leaderboard sends something, and only after "send": two letters, dots, chapter, hearts, seconds and a random id.
  It lives in the same worker as the guestbook (`cloudflare/guestbook-worker.js`, path `/run`). After a change there: Cloudflare → Workers & Pages → mn-dots → Edit code → paste the file → Deploy.
  To delete a line: Cloudflare → Workers & Pages → KV → DOTS → key `run`. Without the worker the game still works, the list just says that it is resting.
- `top.js` — the round button back to the top. A new page only needs `<script src="top.js"></script>` at the end, the look is in `hover.css` (`.topdot`).
- `ask.html` — your answers in ANSWERS at the top.
- `ask.html` switches on when the worker address is set in `extra.js` (API) — the same worker as the guestbook (`cloudflare/guestbook-worker.js`).

## Highlight stories (highlights/)

Every story from the Instagram highlights, one folder per chapter (`highlights/vanilla/`, `highlights/ember/` …), and nothing that isn't in a highlight.
File names are the moment the story went up (`2026-04-15_144121.jpg`), so they sort by time and "on this day" knows their date.
Updated on the 1st of every month from a fresh Instagram export; put the date in `highlights/info.txt` (`updated: 01.12.26`).
Trips take their stories from here: `stories: vanilla 2026-04-15_144121 – 2026-04-23_173007` in the trip's info.txt.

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
