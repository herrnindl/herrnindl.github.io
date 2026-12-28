/* run, dot, run.: the jump and run on play. (28.12.2026)
   The dot of MN. grows legs, jumps off the logo and runs through the ten chapters, origin. to ember., and then red.
   "MN." is the whole run, all eleven in one go: that is what counts for the leaderboard. Every chapter can also be played on its own.
   In every chapter hang ten dots, always at the same place, and all ten can be caught in one go. There are two hearts. Dots that are caught stay.
   A chapter starts with its name, the dot runs away from it, and at the end it stands behind the name again.
   Every chapter breaks a different rule:
     origin. the first steps · white. a camera takes your picture and turns the page into its negative · baby blue. no ground, only clouds
     lavendel. the lavender throws you up · navy blue. lights out · grey. a tap turns the world over, and the scissors get the hair
     vanilla. the first edition: big pixels · vanilla. II in the mirror, everything runs the other way · ber. hold to glide
     ember. downhill on a sled · red. the fire: the dot can fly, one tap is one beat of the wings
   play.html loads this file only when the game is opened: mnRun.open(), mnRun.close().
   The best runs stay in the visitor's browser (localStorage "mn-run"). Only who puts two letters on the leaderboard sends something (board, cloudflare/guestbook-worker.js).
   A new chapter needs a line in CH and a world in WORLD. The little drawings come from stamps.js, red.'s flame stands here (FLAME). */
(function () {
  "use strict";
  if (window.mnRun) return;

  /* ---------- the chapters: colours as everywhere on the site, v = speed, hair = how long it is there, cut = 1: the haircut from the first photo of the start page ---------- */
  const CH = [
    { id: "origin",    name: "origin.",     bg: "#000000", fg: "#FFFFFF", v: 290, hair: .9,  cut: 0, place: "pinzgau" },
    { id: "white",     name: "white.",      bg: "#FFFFFF", fg: "#1A1A1A", v: 305, hair: 1,   cut: 0, place: "neukirchen" },
    { id: "baby-blue", name: "baby blue.",  bg: "#91B2EB", fg: "#1D2547", v: 300, hair: 1,   cut: 0, place: "graz" },
    { id: "lavendel",  name: "lavendel.",   bg: "#BAB6DE", fg: "#2A2342", v: 320, hair: 1,   cut: 0, place: "italia" },
    { id: "navy-blue", name: "navy blue.",  bg: "#343A4E", fg: "#E8EAF0", v: 310, hair: 1,   cut: 0, place: "dublin" },
    { id: "grey",      name: "grey.",       bg: "#A9A9A9", fg: "#262626", v: 330, hair: 1,   cut: 0, place: "munich" },
    { id: "vanilla",   name: "vanilla.",    bg: "#FFF8BB", fg: "#1C1C14", v: 340, hair: .56, cut: 1, place: "france" },
    { id: "vanilla-2", name: "vanilla. II", bg: "#B8B05F", fg: "#24220F", v: 330, hair: .56, cut: 1, place: "königsleiten" },
    { id: "ber",       name: "ber.",        bg: "#B8C98B", fg: "#234C3D", v: 350, hair: .58, cut: 1, place: "oberpinzgau" },
    { id: "ember",     name: "ember.",      bg: "#E9A283", fg: "#3A1E14", v: 420, hair: .6,  cut: 1, place: "wildkogel" },
    { id: "red",       name: "red.",        bg: "#B3202A", fg: "#FFF8BB", v: 222, hair: 1,   cut: 0, place: "" }
  ];
  const RED = CH.length - 1, TEN = 10, ALL = CH.length * TEN;

  /* ---------- words: english, german. One sentence, one line, like on the whole site ---------- */
  const TX = {
    title: ["run, dot, run.", "lauf, punkt, lauf."],
    lead: [["ten chapters and red.", "ten dots in each.", "two hearts."], ["zehn kapitel und red.", "in jedem zehn punkte.", "zwei herzen."]],
    fresh: [["ten dots.", "two hearts."], ["zehn punkte.", "zwei herzen."]],
    start: ["start", "los"], again: ["again", "nochmal"], next: ["next: {}", "weiter: {}"], on: ["go on", "weiter"], paused: ["paused.", "pause."],
    pause: ["pause", "pause"], close: ["close", "schließen"], sound: ["sound", "ton"], dots: ["dots.", "punkte."], dot: ["dot.", "punkt."],
    best: ["your best: {} dots.", "dein rekord: {} punkte."], best1: ["your best: {} dot.", "dein rekord: {} punkt."], record: ["new best.", "neuer rekord."],
    made: ["you made it to {}", "du hast es bis {} geschafft."], inside: ["still in {}", "noch immer in {}"], whole: ["all eleven in one go.", "alle elf in einem lauf."],
    ten: ["all ten.", "alle zehn."], one: ["one is missing.", "einer fehlt."], some: ["{} are missing.", "{} fehlen."], fire: ["the fire is yours.", "das feuer gehört dir."],
    board: ["leaderboard", "bestenliste"], letters: ["two letters for the leaderboard.", "zwei buchstaben für die bestenliste."], send: ["send", "senden"], back: ["back", "zurück"], del: ["delete", "löschen"],
    other: ["please take two other letters.", "nimm bitte zwei andere buchstaben."], place: ["place {}", "platz {}"], empty: [["nobody yet.", "be the first."], ["noch niemand.", "sei die erste person."]],
    rest: [["the list is resting.", "try again later."], ["die liste ruht gerade.", "versuch es später nochmal."]], here: ["here you only see your own runs.", "hier siehst du nur deine eigenen läufe."],
    wait: ["one moment.", "einen moment."], enough: ["enough for today. come back tomorrow.", "genug für heute. komm morgen wieder."],
    saved: ["\"send\" puts your two letters, your dots and your chapter on the list. more about that in the ", "mit \"senden\" kommen deine zwei buchstaben, deine punkte und dein kapitel auf die liste. mehr dazu im "]
  };
  const KEYS = [["space to jump.", "hold to jump higher.", "again in the air."], ["leertaste zum springen.", "halten für höher.", "in der luft nochmal."]];   /* with a mouse there is a keyboard too */
  const mouse = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
  const de = () => { try { return localStorage.getItem("mn-lang") === "de"; } catch (e) { return false; } };
  const tx = (k, v) => { const t = TX[k][de() ? 1 : 0]; return v == null ? t : t.replace("{}", v); };
  /* what got you */
  const WHY = {
    candle: ["a candle got you.", "eine kerze war schneller."], n22: ["22 was too much.", "22 war zu viel."], cake: ["you ran into the cake.", "du bist in die torte gelaufen."],
    cam: ["the photographer was faster.", "der fotograf war schneller."], case: ["the case was heavier than you.", "der koffer war schwerer als du."], soft: ["there was a lamp in the way.", "da war eine lampe im weg."],
    fall: ["you looked down.", "du hast nach unten geschaut."], storm: ["a cloud with a bad day.", "eine wolke mit schlechter laune."],
    bee: ["the bee fell in love with you.", "die biene hat sich in dich verliebt."],
    crate: ["you didn't see that coming.", "das hast du nicht kommen sehen."], barrel: ["you didn't see that coming.", "das hast du nicht kommen sehen."], post: ["you didn't see that coming.", "das hast du nicht kommen sehen."],
    comb: ["combed.", "gekämmt."], scis: ["snip.", "schnipp."],
    bag: ["beaten by a baguette.", "von einem baguette besiegt."], crois: ["a croissant, really?", "ein croissant, wirklich?"], tower: ["the eiffel tower didn't move.", "der eiffelturm ist stehen geblieben."], pigeon: ["you didn't have to jump there.", "da hättest du nicht springen müssen."],
    mirror: ["too busy with the mirror.", "zu lang in den spiegel geschaut."], choc: ["too much chocolate.", "zu viel schokolade."],
    pump: ["it's pumpkin season.", "es ist kürbiszeit."], fence: ["the cows know how it's done.", "die kühe können das besser."], cow: ["the cow was there first.", "die kuh war zuerst da."],
    snowman: ["snowman 1, dot 0.", "schneemann 1, punkt 0."], fir: ["hello, tree.", "hallo, baum."], rock: ["a rock under the snow.", "ein stein unterm schnee."],
    garnet: ["garnet is harder than you.", "granat ist härter als du."], fire: ["too close to the fire.", "zu nah am feuer."]
  };

  /* ---------- small helpers ---------- */
  const TAU = Math.PI * 2, STEP = 1 / 120, R = 17, LEG = 15, CEIL = 250, SKY = 560, CATCH = 36;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const mod = (a, n) => ((a % n) + n) % n;
  const nz = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };   /* the same "random" number for the same i: stars, trees, windows */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), MIX = {};
  const mix = (a, b, t) => { const k = a + b + t; if (!MIX[k]) { const p = hex(a), q = hex(b); MIX[k] = "#" + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join(""); } return MIX[k]; };
  let seed = (Date.now() ^ 0x5bd1e995) >>> 0;
  const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const some = (a, b) => a + rnd() * (b - a);
  const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif", LOGO = "'Bodoni Moda', Didot, Georgia, serif";
  let still = false;   /* less motion: no shaking, no flashing, no tilting */

  /* ---------- the screen ---------- */
  let root = null, box0, cv, x, W = 0, H = 0, D = 1, S = 1, VW = 500, VH = 800, PX = 110, GY = 560, SAFE = 0, M = 0;
  const $ = q => root.querySelector(q);
  const circ = (X, Y, r) => { x.beginPath(); x.arc(X, Y, Math.max(0, r), 0, TAU); x.fill(); };
  const ell = (X, Y, a, b, r) => { x.beginPath(); x.ellipse(X, Y, Math.max(0, a), Math.max(0, b), r || 0, 0, TAU); x.fill(); };
  const path = q => { x.beginPath(); x.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) x.lineTo(q[i], q[i + 1]); };
  const line = (...q) => { path(q); x.stroke(); }, poly = (...q) => { path(q); x.closePath(); x.fill(); };
  const rect = (X, Y, w, h, r) => { if (!r) { x.fillRect(X, Y, w, h); return; } r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); x.fill(); };
  const fill = c => { x.fillStyle = c; }, ink = (c, w) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = "round"; };
  const put = (X, Y, fn, rot, sx, sy) => { x.save(); x.translate(X, Y); if (rot) x.rotate(rot); if (sx != null) x.scale(sx, sy == null ? sx : sy); fn(); x.restore(); };
  const fade = (a, fn) => { const o = x.globalAlpha; x.globalAlpha = o * a; fn(); x.globalAlpha = o; };

  /* ---------- what is in the world right now ---------- */
  let floors, hurts, pads, dots, letters, zones, segs, parts, pops;
  let gx = 0, gi = 0, gs = null;                         /* the builder: where it is, which chapter, its piece of the way */
  let p, cur = null, camX = 0, camY = 0, homeK = 1;
  let state = "", paused = false, T = 0, acc = 0, last = 0, raf = 0, slowT = 0, slowF = 1, tempo = 1, freeze = 0, shake = 0;
  let press = false, hold = false, flip = 1, tilt = 0, hint = null, iris = null, bolt = 9, combo = 0, comboT = 0, why = "", hudK = 0, heartK = 0;
  let one = false, sel = 0, guard = 0, endT = 0, idle = 0, result = null, got = [];   /* one: a single chapter, otherwise the whole run. sel: whose colours the start screen has */
  let strands = [], cutHair = [];
  const at = X => { for (let i = segs.length - 1; i > 0; i--) if (X >= segs[i].x0) return segs[i]; return segs[0]; };

  /* ---------- kept in this browser: the best whole run, the best of every chapter. and only for who is on the leaderboard: the letters, a random id, the dots and the time of the own line ---------- */
  const save = { best: 0, lv: {}, me: "", id: "", d: 0, t: 0 };
  try { const o = JSON.parse(localStorage.getItem("mn-run") || "{}"); save.best = clamp(o.dots | 0, 0, ALL); CH.forEach(c => { const n = o.lv && o.lv[c.id]; if (n >= 0) save.lv[c.id] = clamp(n | 0, 0, TEN); }); if (/^[A-Z]{2}$/.test(o.me)) save.me = o.me; if (/^[a-z0-9]{12}$/.test(o.id)) { save.id = o.id; save.d = o.d | 0; save.t = +o.t || 0; } } catch (e) {}
  const keep = () => { try { localStorage.setItem("mn-run", JSON.stringify(Object.assign({ dots: save.best, lv: save.lv }, save.id ? { me: save.me, id: save.id, d: save.d, t: save.t } : null))); } catch (e) {} };
  const full = i => save.lv[CH[i].id] === TEN, allFull = () => CH.every((c, i) => full(i));

  /* ==================== building the way ==================== */
  const sec = s => s * CH[gi].v;   /* a distance in running time, so a stretch feels the same at every speed */
  const go2 = (w, y) => { const f = floors[floors.length - 1]; y = y || 0; if (f && !f.t && f.y === y && Math.abs(f.x + f.w - gx) < .5) f.w += w; else floors.push({ x: gx, w, y }); gx += w; };
  const run = s => go2(sec(s)), hole = s => { gx += sec(s); };
  const dot = (X, h, o) => dots.push(Object.assign({ x: X, y: -h, i: gi, k: gs.k++, s: gs }, o));
  const gap = (s, h) => { const a = gx; hole(s); if (h) dot((a + gx) / 2, h); };                     /* a gap with a dot over it */
  /* width and height of everything that hurts (r: round things) */
  const SIZE = { candle: [15, 48], n22: [60, 50], cam: [34, 74], soft: [76, 700], storm: [84, 40], bee: [0, 0, 13], crate: [38, 38], barrel: [0, 0, 20], post: [16, 70], comb: [96, 30], scis: [24, 104], bag: [20, 62], crois: [42, 24], tower: [46, 84], pigeon: [30, 16],
    mirror: [28, 78], choc: [0, 0, 19], pump: [42, 32], fence: [34, 44], cow: [70, 42], snowman: [36, 60], fir: [34, 74], rock: [44, 24], garnet: [58, 900] };
  const hz = (t, X, o) => { const q = SIZE[t], h = Object.assign({ t, x: X, y: 0, w: q[0], h: q[1], r: q[2] || 0 }, o); if (h.r) h.w = h.h = h.r * 2; hurts.push(h); return h; };
  const it = (t, h, o) => { hz(t, gx, o); if (h) dot(gx, h); };                                       /* something in the way, and a dot over (or under) it */
  const block = (t, w, h, o) => { floors.push(Object.assign({ x: gx, w, y: -h, h, t, side: true }, o)); go2(w); };
  const pad = (t, X, w, h, v) => { const q = { t, x: X, w, y: -h, v, k: 0, kv: 0 }; pads.push(q); return q; };
  const lav = () => pad("lav", gx, 66, 34, 1240);
  const cloud = (s, y, o) => { const w = sec(s); floors.push(Object.assign({ x: gx, w, y, t: "cloud", id: gx }, o)); gx += w; };
  const cow = () => { pad("cow", gx, 84, 56, 1060).run = true; hz("cow", gx + 4, { w: 66, h: 38 }); };
  const ramp = () => { floors.push({ t: "ramp", x: gx, w: 96, y: 0, h: 38, v: 880 }); gx += 96; };
  const column = (h, g, o) => { hz("garnet", gx, Object.assign({ y: g / 2 - h + 900 }, o)); hz("garnet", gx, Object.assign({ y: -g / 2 - h - 900, up: 1 }, o)); dot(gx, h, o); };   /* red.: two garnets, a dot between them */

  let gauge = null;
  const pen = f => { gauge = gauge || document.createElement("canvas").getContext("2d"); gauge.font = f; return gauge; };
  /* in the whole run the name of the chapter stands in the way as big letters. run them over */
  function word(s, X, Y, size) {
    const g = pen("800 " + size + "px " + FONT), l = [...s.c.name].map(ch => { const m = g.measureText(ch); return { ch, adv: m.width - size * .015, l: -m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent }; });
    if (s.w.mirror) l.reverse();
    let q = X, k = 0;
    l.forEach(g2 => { if (g2.ch !== " ") letters.push(Object.assign(g2, { x: q, y: Y, size, st: 0, k: k++, mir: !!s.w.mirror })); q += g2.adv; });
    return q - X;
  }
  /* the poster at the start and at the end: a word on the ground, and the dot is its dot. X: where the dot stands.
     two capital letters: the logo. "baby blue." stands in two lines, "vanilla. II" goes on behind the dot */
  function poster(text, X) {
    const logo = /^[A-Z?]{2}$/.test(text), f = logo ? "500 100px " + LOGO : "800 100px " + FONT, g = pen(f), ls = logo ? 6 : -3.4, out = [], part2 = logo ? [text, ""] : text.split("."), L = part2[0].split(" ");
    let wide = 0, d = 0; const set = (str, q, y) => { [...str].forEach(ch => { if (ch !== " ") out.push([ch, q, y]); q += ch === " " ? 24 : g.measureText(ch).width + ls; }); return q; };
    L.forEach((t, i) => { const q = set(t, 0, (L.length - 1 - i) * -86); if (i === L.length - 1) { d = q + (logo ? 11 : 16.5); wide = Math.max(wide, d + 12, part2[1] ? set(part2[1], d + 13, 0) : 0); } else wide = Math.max(wide, q); });
    const high = 76 + 86 * (L.length - 1), k = Math.min(logo ? 2.42 : L.length > 1 ? 1.36 : 1.72, 456 / wide, ROOM / high); return { font: f.replace("100px", (100 * k).toFixed(1) + "px"), l: out.map(o => [o[0], X + (o[1] - d) * k, o[2] * k]), r: (logo ? 7 : 10) * k, w: d * k, h: high * k, x: X, low: /[gy]\./.test(text) || /[gy][a-z]*\.?$/.test(text) };
  }
  function begin(i) {
    const c = CH[i], w = WORLD[c.id]; if (w.mode === 2 && !one) { run(.5); ramp(); }   /* out of ember. it goes over a ramp, into the fire */
    const s = { i, c, w, x0: gx, x1: Infinity, k: 0, row: [] }; if (gs) gs.x1 = gx;
    segs.push(s); gs = s; gi = i;
    if (one) { if (w.air) cloud(1, 0); else if (w.mode !== 2) run(.3); }
    else if (w.air) { const W2 = word(s, gx + sec(.45), 0, 150); cloud(W2 / c.v + 1, 0); }
    else if (w.mode === 2) { gx += sec(1.1); gx += word(s, gx, -250, 150); }
    else { run(.4); go2(word(s, gx, 0, 150)); run(.4); }
    w.level(s);
  }
  /* the end: the word stands there again, and the dot jumps back to its place behind it */
  function ending(text) {
    gs.x1 = gx; const s = { i: gi, c: CH[gi], w: PLAIN, x0: gx, x1: Infinity, home: true, end: true }, P = poster(text, 0), X = gx + Math.max(sec(gi === RED ? 1.7 : 1) + P.w, HX(P) + 70);
    s.post = poster(text, X); segs.push(s); floors.push({ x: gx, w: 4000, y: 0 }); gs = s;
  }

  /* ==================== how things move ==================== */
  const hx = (h, X) => h.k ? h.x + Math.max(-500, h.x - X) * h.k : h.x;                       /* rolling things come closer while you come closer */
  const hy = (h, X) => h.a ? h.y + Math.sin(X * (h.f || .02) + h.x) * h.a : h.y;
  const sunk = d => d > 0 ? d * .2 + d * d * .0023 : 0;                                       /* a tired cloud: sinks from the moment somebody stands on it */
  const top = (f, X, q) => (f.t === "ramp" ? -f.h * Math.pow(clamp((X - f.x) / f.w, 0, 1), 1.7) : f.y + (f.a ? Math.sin(X * .011 + f.x) * f.a : 0)) + (f.sink && q && q.sf === f ? sunk(X - q.sx) : 0);
  const dy = (d, X) => d.a ? d.y + Math.sin(X * d.f + d.x) * d.a : d.y;                      /* the dots between the last gates of red. go up and down with them */
  const E = { jump: 1, twice: 2, land: 4, pad: 8, turn: 16, flap: 32, fall: 64, burn: 128, ramp: 256, idle: 512 };
  /* one small step of the dot. y is where the feet are, dir = -1 when the world is turned over.
     Only movement in here, nothing to see or hear: so a run can also be calculated ahead */
  function move(q, dt, tap, down) {
    const s = at(q.x), w = s.w; q.ev = 0; q.by = null;
    q.v += (s.c.v - q.v) * Math.min(1, dt * 2.8); q.x += q.v * dt;
    q.buf = tap ? .13 : q.buf - dt;
    if (w.mode === 2) { fly(q, dt, w, s); return; }
    if (w.mode === 1) { turn(q, dt, w); return; }
    if (q.dir < 0) { q.dir = 1; q.y += 64; }
    const was = q.on; q.on = null; q.coy = was ? .1 : q.coy - dt;
    if (q.buf > 0) {
      if (was || q.coy > 0) { q.vy = -w.j; q.jumps = 1; q.up = true; q.buf = q.coy = 0; q.ev |= E.jump; }
      else if (q.jumps < 2) { q.vy = -w.d; q.jumps = 2; q.up = true; q.buf = 0; q.ev |= E.twice; }
    }
    if (q.up && !down) { if (q.vy < -w.j * .42) q.vy *= .55; q.up = false; }   /* let go early: a small jump */
    if (q.vy >= 0) q.up = false;
    const wind = !!w.glide && zones.some(z => q.x > z.x && q.x < z.x + z.w); q.glide = !!w.glide && down && !was && (q.vy > -40 || q.glide && wind);
    q.vy = Math.min(1250, q.vy + w.g * dt);
    if (q.glide) q.vy = wind ? q.vy + (-560 - q.vy) * Math.min(1, dt * 9) : Math.min(q.vy, 95);   /* the leaf sinks slowly, and where the wind blows it goes up */
    const y0 = q.y; q.y += q.vy * dt;
    if (q.vy >= 0) {
      for (const b of pads) if (q.y >= b.y && (b.run ? q.x > b.x - b.w / 2 - 6 && y0 <= b.y + 12 : q.x > b.x - 14) && q.x < b.x + b.w / 2 + 6) { q.vy = -b.v; q.y = Math.min(q.y, b.y); q.jumps = 1; q.up = false; q.ev |= E.pad; q.by = b; return; }
      let best = null, by = 1e9;
      for (const f of floors) {
        if (q.x < f.x - 9 || q.x > f.x + f.w + 9) continue;
        const t = top(f, q.x, q);
        if (y0 <= t + 14 && q.y >= t - (was ? 14 : 0) && t < by) { best = f; by = t; }
      }
      if (best) { if (!was) { q.ev |= E.land; if (best.sink && q.sf !== best) { q.sf = best; q.sx = q.x; } } q.on = best; q.y = by; q.vy = 0; q.jumps = 0; }
      if (was && was.t === "ramp" && q.x > was.x + was.w) { q.on = null; q.vy = -was.v; q.jumps = 1; q.ev |= E.ramp; }
    }
    if (q.y > 330) q.ev |= E.fall;
    else if (q.y > 34 && q.vy > 0) for (const f of floors) if (!f.t && q.x + 8 > f.x && q.x < f.x + f.w) q.ev |= E.fall;   /* against the wall on the other side of the gap */
  }
  function turn(q, dt, w) {   /* grey.: floor and ceiling, a tap changes sides */
    q.lock = (q.lock || 0) - dt;
    if (q.buf > 0 && q.lock <= 0) { q.y -= 64 * q.dir; q.dir = -q.dir; q.vy = 150 * q.dir; q.buf = 0; q.lock = .09; q.on = null; q.ev |= E.turn; }
    q.vy = clamp(q.vy + w.g * q.dir * dt, -1250, 1250); q.y += q.vy * dt;
    if (q.dir > 0 ? q.y >= 0 : q.y <= -CEIL) { if (!q.on) q.ev |= E.land; q.y = q.dir > 0 ? 0 : -CEIL; q.vy = 0; q.on = floors[0] || {}; q.jumps = 0; } else q.on = null;
  }
  function fly(q, dt, w, s) {   /* red.: one tap is one beat of the wings. before the first one the dot hangs in the air and waits */
    if (q.dir < 0) { q.dir = 1; q.y += 64; } q.on = null; q.jumps = 0; q.flap = Math.min(9, (q.flap == null ? 9 : q.flap) + dt); if (q.sky !== s) { q.sky = s; q.hov = 2.6; }
    if (q.buf > 0) { q.vy = -430; q.buf = q.flap = q.hov = 0; q.ev |= E.flap; }
    if (q.hov > 0) { q.hov -= dt; q.vy += ((-262 - q.y) * 5 - q.vy) * Math.min(1, dt * 6); if (q.flap > .42) { q.flap = 0; q.ev |= E.idle; } }
    else q.vy = Math.min(620, q.vy + w.g * dt);
    q.y += q.vy * dt;
    if (q.y < -SKY + 50) { q.y = -SKY + 50; q.vy = Math.max(0, q.vy); }
    if (q.y > -8 && q.x > s.x0 + 90) { q.y = -8; q.vy = -640; q.ev |= E.burn; }
  }
  /* what the dot touches right now */
  const near = (X, Y, r, a, b, c, d) => { const u = X - clamp(X, a, c), v = Y - clamp(Y, b, d); return u * u + v * v < r * r; };
  function touch(q) {
    const c = q.y - (LEG + R) * q.dir, f = q.y - 9 * q.dir;
    for (const h of hurts) {
      const X = hx(h, q.x); if (h.off || Math.abs(X - q.x) > h.w / 2 + 40) continue;
      const Y = hy(h, q.x);
      if (h.r) { const Z = h.fly ? Y : Y - h.r; if (Math.hypot(X - q.x, Z - c) < h.r + 12 || Math.hypot(X - q.x, Z - f) < h.r + 4) return h; continue; }
      const a = X - h.w / 2, b = X + h.w / 2, t = h.up ? Y : Y - h.h, u = h.up ? Y + h.h : Y;
      if (near(q.x, c, 13, a, t, b, u) || near(q.x, f, 5, a, t, b, u)) return h;
    }
    if (q.dir > 0) for (const f2 of floors) if (f2.side && q.x + 9 > f2.x && q.x - 9 < f2.x + f2.w && q.y > f2.y + 17 && q.y < f2.y + f2.h + 40) return f2;
    return null;
  }

  /* ==================== the worlds ==================== */
  /* backgrounds: numbers here are the screen (0 … VW, 0 … VH), they move slower than the ground */
  function ridge(par, base, amp, stp, col, sd, cap) {   /* mountains */
    const o = camX * par, a = Math.floor((o - M) / stp) - 1, b = Math.ceil((o + VW + M) / stp) + 1, Y = k => base - amp * (k % 2 ? .3 + .25 * nz(k + sd) : .62 + .38 * nz(k * 3 + sd));
    fill(col); x.beginPath(); x.moveTo(a * stp - o, VH + M); for (let k = a; k <= b; k++) x.lineTo(k * stp - o, Y(k)); x.lineTo(b * stp - o, VH + M); x.fill();
    if (cap) { fill(cap); for (let k = a; k <= b; k++) if (k % 2 === 0) { const X = k * stp - o, y = Y(k), l = Y(k - 1) - y, r = Y(k + 1) - y; poly(X, y, X + stp * .3, y + r * .3, X + stp * .13, y + r * .24, X + stp * .04, y + r * .4, X - stp * .1, y + l * .22, X - stp * .3, y + l * .3); } }
  }
  function hills(par, base, amp, len, col, sd) {
    const o = camX * par; fill(col); x.beginPath(); x.moveTo(-M - 10, VH + M);
    for (let X = -M - 10; X <= VW + M + 20; X += 14) { const q = (X + o) / len + sd; x.lineTo(X, base - amp * (.5 + .32 * Math.sin(q) + .18 * Math.sin(q * 2.3 + sd))); }
    x.lineTo(VW + M + 20, VH + M); x.fill();
  }
  /* n things side by side, repeated for ever: fn(X, number) */
  function many(par, gap, fn, pre) { const o = camX * par, a = Math.floor((o - M - (pre || 120)) / gap), b = Math.ceil((o + VW + M + (pre || 120)) / gap); for (let k = a; k <= b; k++) fn(k * gap - o, k); }
  const G0 = () => GY - camY;                                    /* the ground on the screen */
  function stars(n, c) { fill(c); for (let i = 0; i < n; i++) fade(.25 + .75 * Math.abs(Math.sin(T * (.6 + nz(i + 5)) + i)), () => circ(mod(nz(i) * VW * 1.6 - camX * .03, VW + 20) - 10, nz(i + 300) * GY * .95 - camY * .08, .8 + nz(i + 90) * 1.7)); }
  const puff = (X, Y, w, sd, h) => {   /* a cloud, all in one shape: Y is where the feet stand, the bumps come up a little higher */
    h = h || 40; const n = Math.max(3, Math.round(w / (h * .82))), base = Y + h, q = h * .34; x.beginPath();
    for (let i = 0; i < n; i++) { const u = i / (n - 1), r = h * (.44 + .16 * Math.sin(u * Math.PI) + .09 * nz(sd + i * 1.7)), cx = X + r + (w - r * 2) * u; x.moveTo(cx + r, base - r); x.arc(cx, base - r, r, 0, TAU); }
    x.moveTo(X + q, base - q * 2); x.lineTo(X + w - q, base - q * 2); x.arc(X + w - q, base - q, q, -Math.PI / 2, Math.PI / 2); x.lineTo(X + q, base); x.arc(X + q, base - q, q, Math.PI / 2, Math.PI * 1.5); x.closePath(); x.fill();
  };
  function stalk(X, Y, h, sway, k) {   /* lavender */
    const e = sway * h * .16; ink("#5E7A55", 2); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X, Y - h * .5, X + e, Y - h); x.stroke();
    for (let i = 0; i < 6; i++) { const q = 1 - i * .075, yy = Y - h * q, xx = X + e * q * q, s = 2.6 + i * .5; fill(["#7A6CC4", "#8F82D6", "#6353AE"][(i + k) % 3 < 0 ? 0 : (i + k) % 3]); ell(xx - s * .8, yy, s, s * 1.3, -.4); ell(xx + s * .8, yy, s, s * 1.3, .4); }
  }
  function flame(X, Y, s, c, sd) {
    const a = Math.sin(T * 11 + sd) * 2.4 * s, b = s * (1 + Math.sin(T * 17 + sd) * .1);
    fill(c); fade(.15, () => circ(X, Y - 9 * s, 17 * b));
    x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + 9 * s, Y - 5 * s, X + a, Y - 21 * b); x.quadraticCurveTo(X - 9 * s, Y - 5 * s, X, Y); x.fill();
  }

  /* the drawings. 0,0 is on the ground in the middle (floors: top left corner) */
  const ART = {
    candle(h, c) {
      const t = 14 - h.h; fill(c.fg); rect(-7, t, 14, -t, 2); ink(c.bg, 2.6); for (let y = t + 9; y < -3; y += 11) line(-6, y + 3, 6, y - 3);
      ink(c.fg, 2); line(0, t, 0, t - 5); if (!h.out) flame(0, t - 3, 1, c.fg, h.x);
    },
    n22(h, c) { fill(c.fg); x.font = "800 56px " + FONT; x.textAlign = "center"; x.fillText("22", 0, 0); x.textAlign = "left"; if (!h.out) { flame(-15, -44, .8, c.fg, 1); flame(17, -44, .8, c.fg, 2); } },
    cake(f, c) {
      fill(c.fg); rect(0, 0, f.w, f.h + 4, 7); ink(c.bg, 3); x.beginPath(); for (let X = 5; X <= f.w - 5; X += 3) x.lineTo(X, 14 + Math.sin(X * .21) * 5); x.stroke();
      fill(c.bg); for (let X = 22; X < f.w - 10; X += 30) circ(X, 33, 2.6);
    },
    cam(h, c) {
      ink(c.fg, 4); line(0, -44, -15, -2); line(0, -44, 15, -2); line(0, -44, 1, -2); fill(c.fg); rect(-17, -72, 37, 28, 5); rect(-6, -79, 17, 10, 3); rect(-30, -66, 15, 16, 2);
      fill(c.bg); circ(2, -58, 8); fill(c.fg); circ(2, -58, 4); if (h.flash > 0) fade(h.flash, () => { fill(c.fg); for (let i = 0; i < 8; i++) put(-34, -58, () => poly(10, -2, 10, 2, 40 + (i % 2) * 14, 0), i / 8 * TAU); });
    },
    soft(h, c) {   /* a softbox that hangs from above. drawn upside down, like everything that hangs */
      ink(c.fg, 3); line(0, 0, 0, -650); fill(c.fg); poly(-15, -632, 15, -632, 40, -682, -40, -682); rect(-42, -690, 84, 9, 2); fill(mix(c.bg, c.fg, .1)); rect(-38, -701, 76, 11, 3); ink(c.fg, 2.4); x.strokeRect(-38, -700, 76, 10);
    },
    case(f, c) { fill(c.fg); rect(0, 0, f.w, f.h + 2, 4); ink(c.bg, 2); x.strokeRect(7, 7, f.w - 14, f.h - 13); line(f.w * .5 - 13, 7, f.w * .5 - 13, 15, f.w * .5 + 13, 15, f.w * .5 + 13, 7); fill(c.bg); circ(f.w * .22, f.h * .56, 3); circ(f.w * .78, f.h * .56, 3); },
    storm(h, c) {
      fill(c.fg); puff(-46, -38, 92, 7, 38); const z = Math.sin(T * 9 + h.x) > .1; fill("#FFF8BB"); if (z) poly(-2, 8, 12, 8, 4, 22, 14, 22, -8, 46, -1, 28, -10, 28);
    },
    bee(h, c) {
      const f = Math.sin(T * 60); fill("rgba(255,255,255,.75)"); ell(2, -13, 7, 12 * Math.abs(f) + 3, .5); ell(-5, -12, 6, 10 * Math.abs(f) + 3, -.3);
      fill("#FFF8BB"); ell(0, 0, 15, 11.5); fill(c.fg); [[-6, 4.6], [2, 4.6]].forEach(k => { x.save(); x.beginPath(); x.ellipse(0, 0, 15, 11.5, 0, 0, TAU); x.clip(); x.fillRect(k[0], -12, k[1], 24); x.restore(); }); circ(-11, -2, 6); poly(14, -2, 21, 0, 14, 3); fill("#FFF8BB"); circ(-13, -3, 1.6);
    },
    crate(h, c) { fill(c.fg); rect(-20, -40, 40, 40, 3); ink(c.bg, 3); x.strokeRect(-14, -34, 28, 28); line(-14, -34, 14, -6); },
    cratebox(f, c) { fill(c.fg); rect(0, 0, f.w, f.h + 2, 3); ink(c.bg, 3); for (let X = 0; X + 40 <= f.w; X += 42) { x.strokeRect(X + 6, 6, 29, f.h - 12); line(X + 6, f.h - 6, X + 35, 6); } },
    barrel(h, c, X) { put(0, -20, () => { fill(c.fg); circ(0, 0, 21); ink(c.bg, 2.6); circ0(0, 0, 14); line(-13, -5, 13, -5); line(-13, 5, 13, 5); fill(c.bg); circ(6, 0, 3); }, X / 20); },
    post(h, c) { fill(c.fg); rect(-8, -70, 16, 72, 4); fill(c.bg); rect(-8, -58, 16, 5); rect(-8, -46, 16, 5); },
    comb(h, c) { fill(c.fg); rect(-h.w / 2, -9, h.w, 11, 3); const n = Math.round(h.w / 9.6); for (let i = 0; i < n; i++) rect(-h.w / 2 + 2 + i * (h.w - 4) / n, -33, 5.4, 28, 2.6); },
    scis(h, c) {
      const a = .1 + .3 * Math.abs(Math.sin(T * 5 + h.x));
      [1, -1].forEach(k => put(0, -36, () => { ink(c.fg, 5); x.beginPath(); x.arc(-k * 9, 22, 9, 0, TAU); x.stroke(); line(-k * 5, 14, 0, 0); fill("#F6F6F6"); ink(c.fg, 2.4); path([-4, 4, 4, 4, 5, -30, k * -1, -70, -5, -30]); x.closePath(); x.fill(); x.stroke(); }, k * a)); fill(c.fg); circ(0, -36, 4);
    },
    bag() { put(0, 0, () => { fill("#1C1C14"); rect(-11, -65, 22, 67, 11); fill("#E9A283"); rect(-7.6, -61.6, 15.2, 60, 7.6); ink("#1C1C14", 3.2); line(-5, -47, 5, -53); line(-5, -33, 5, -39); line(-5, -19, 5, -25); }, .07); },
    crois() { fill("#E9A283"); ink("#1C1C14", 3.4); x.beginPath(); x.moveTo(-25, -1); x.bezierCurveTo(-28, -20, -16, -31, 0, -31); x.bezierCurveTo(16, -31, 28, -20, 25, -1); x.bezierCurveTo(19, -4, 15, -12, 0, -12); x.bezierCurveTo(-15, -12, -19, -4, -25, -1); x.fill(); x.stroke(); line(-6, -30, -5, -13); line(6, -30, 5, -13); line(-18, -23, -13, -10); line(18, -23, 13, -10); },
    tower(h, c) { fill(c.fg); x.beginPath(); x.moveTo(-26, 0); x.quadraticCurveTo(-7, -30, -3, -78); x.lineTo(-1.6, -92); x.lineTo(1.6, -92); x.lineTo(3, -78); x.quadraticCurveTo(7, -30, 26, 0); x.lineTo(13, 0); x.quadraticCurveTo(0, -26, -13, 0); x.fill(); fill(c.bg); rect(-9, -34, 18, 4); rect(-6, -58, 12, 3.6); },
    pigeon(h, c) { const f = Math.sin(T * 22 + h.x); fill(c.fg); ell(0, -8, 15, 8); circ(-13, -15, 6); poly(-18, -16, -25, -13, -18, -12); poly(12, -10, 26, -14, 24, -6); poly(-6, -10, 9, -10, 6, -10 - 22 * f, 0, -10 - 16 * f); },
    mirror(h, c) { fill(c.fg); rect(-5, -36, 10, 38, 4); ell(0, -58, 19, 25); fill("#F3EDB4"); ell(0, -58, 13.5, 19); ink("#FFFFFF", 3); line(-6, -52, 3, -68); line(-1, -47, 7, -61); },
    choc(h, c, X) { put(0, -19, () => { fill("#3B2414"); circ(0, 0, 20); fill("#C79A62"); circ(0, 0, 14); fill("#8DA35A"); circ(0, 0, 8); fill("#3B2414"); circ(0, 13, 2.4); circ(11, -6, 2); circ(-11, -6, 2); }, X / 19); },
    pump() { fill("#234C3D"); rect(-3, -42, 7, 12, 2); fill("#C9782F"); ell(-13, -16, 11, 16); ell(13, -16, 11, 16); fill("#DE8B3D"); ell(0, -16, 12, 17); ink("#A85F20", 1.8); [-7, 7].forEach(k => { x.beginPath(); x.ellipse(k, -16, 4, 15, 0, 0, TAU); x.stroke(); }); },
    fence(h, c) { fill(c.fg); rect(-17, -46, 8, 48, 3); rect(9, -46, 8, 48, 3); rect(-24, -38, 48, 7, 2); rect(-24, -21, 48, 7, 2); },
    snowman(h, c) { fill("#FFFFFF"); circ(0, -15, 19); circ(0, -42, 13); fill("#D04A25"); poly(-2, -43, -17, -40, -2, -38); rect(-12, -33, 24, 6, 3); rect(4, -31, 6, 14, 3); fill(c.fg); circ(-5, -47, 1.9); circ(3, -47, 1.9); rect(-13, -57, 26, 4, 1); rect(-8, -69, 16, 14, 2); circ(0, -18, 1.8); circ(0, -10, 1.8); },
    fir(h, c) { fill(c.fg); rect(-4, -12, 8, 14); [[26, -8, 30], [21, -28, 28], [15, -48, 30]].forEach(k => { fill(c.fg); poly(-k[0], k[1], 0, k[1] - k[2], k[0], k[1]); fill("#FFFFFF"); poly(-k[0] * .5, k[1] - k[2] * .5, 0, k[1] - k[2], k[0] * .5, k[1] - k[2] * .5, k[0] * .2, k[1] - k[2] * .42, 0, k[1] - k[2] * .56, -k[0] * .24, k[1] - k[2] * .4); }); },
    rock(h, c) { fill(c.fg); poly(-25, 2, -18, -18, -4, -27, 12, -22, 25, 2); fill("#FFFFFF"); poly(-18, -18, -4, -27, 12, -22, 15, -15, 4, -19, -6, -13); },
    ramp(f, c) { fill("#FFFFFF"); x.beginPath(); x.moveTo(0, 2); for (let i = 0; i <= 10; i++) x.lineTo(f.w * i / 10, -f.h * Math.pow(i / 10, 1.7)); x.lineTo(f.w, 2); x.fill(); fill("#F0CDBB"); poly(f.w, -f.h, f.w, 2, f.w - 14, 2); ink("#D04A25", 4); line(f.w - 20, -f.h * .74, f.w, -f.h); },
    cloud(f, c) { fill("#FFFFFF"); puff(0, 0, f.w, f.id % 97 | 0); },
    garnet(h) {
      const w = h.w / 2 + 6, u = h.up ? 1 : -1, l = h.h * u, k = nz(h.x) * 14 - 7;   /* the tip points into the gap */
      fill("#5A0A14"); poly(-w, 0, w, 0, w, l - 24 * u, k, l, -w, l - 28 * u); fill("#7E1220"); poly(-w, 0, -w * .25, 0, -w * .15, l - 40 * u, k, l, -w, l - 28 * u); fill("#A52A38"); poly(-w * .25, 0, w * .5, 0, w * .42, l - 62 * u, k, l, -w * .15, l - 40 * u);
    }
  };
  const circ0 = (X, Y, r) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.stroke(); };

  const WORLD = {
    /* the first steps, on his 22nd birthday */
    "origin": { g: 2300, j: 800, d: 690, ground: c => c.fg, rule: ["jump.", "spring."], hint: [["tap to jump.", "hold to jump higher.", "tap again in the air."], ["tippen zum springen.", "halten für höher.", "in der luft nochmal."]],
      back(c) { stars(80, c.fg); const g = G0(); ridge(.08, g + 6 - camY * -.6, 250, 74, "#161616", 4, "#3A3A3A"); ridge(.18, g + 6 - camY * -.8, 130, 56, "#232323", 9); },
      level() {
        run(.7); dot(gx, 32); run(.95); it("candle", 140); run(1);
        hz("candle", gx - 13); hz("candle", gx + 13, { h: 57 }); dot(gx, 150); run(.95);
        gap(.42, 150); run(1); dot(gx, 238); run(1.05);
        hz("candle", gx); run(.95); it("candle", 146, { h: 57 }); run(.9);
        dot(gx + 85, 80); block("cake", 170, 46); run(1.05); it("n22", 165); run(.95);
        gap(.4); run(.62); gap(.42, 150); run(.9); block("cake", 130, 46); dot(gx + sec(.24), 200); run(1.3);
      } },
    /* the first photoshoot */
    "white": { g: 2300, j: 800, d: 690, ground: c => c.fg, rule: ["smile.", "lächeln."],
      back(c, s) {
        const g = G0(), a = mix(c.bg, c.fg, .06), b = mix(c.bg, c.fg, .12);
        many(.25, 330, (X, k) => { ink(b, 5); line(X, g, X, g - 250 - nz(k) * 60); const Y = g - 250 - nz(k) * 60; line(X, Y, X + 60, Y - 26); fill(a); put(X + 78, Y - 26, () => { rect(-42, -34, 84, 68, 6); fill(b); rect(-42, -34, 10, 68, 3); }, .5); });
        many(.45, 610, (X, k) => { fill(b); x.beginPath(); x.arc(X, g - 190, 62, Math.PI * 1.1, Math.PI * 2.1); x.fill(); ink(b, 4); line(X, g - 190, X + 8, g); });
        for (const q of s.shots || []) { const X = q.o - camX * .25, u = Math.min(1, (T - q.t) * 5), k = u < 1 ? u * (1.7 - .7 * u) : 1 + .08 * Math.max(0, 1 - (T - q.t - .2) * 8); if (X > -120) put(X, g - q.y, () => { fill("#FFFFFF"); rect(-52, -54, 104, 120, 2); ink("rgba(0,0,0,.2)", 1.2); x.strokeRect(-52, -54, 104, 120); x.drawImage(q.c, -45, -47, 90, 90); }, q.r, k); }   /* the pictures the cameras took */
      },
      front(c) {   /* the viewfinder */
        const a = 20, l = 26, t = 152 + SAFE, b = G0() - 18, w = VW - a; ink(c.fg, 2.2); fade(.55, () => { line(a, t + l, a, t, a + l, t); line(w - l, t, w, t, w, t + l); line(a, b - l, a, b, a + l, b); line(w - l, b, w, b, w, b - l); });
      },
      level() {
        run(.85); it("cam", 168); run(1.1); hz("cam", gx); run(.56); dot(gx, 32); run(.56); hz("cam", gx); run(1);
        dot(gx + sec(.25), 78); block("case", sec(.5), 44); run(1.05); block("case", 120, 44); run(.78); it("cam", 168); run(.95);
        gap(.46, 155); run(.95); block("case", sec(.6), 44); dot(gx + 65, 122); block("case", 130, 88); run(1.2);
        it("soft", 32, { y: -782, up: 1 }); run(1.05); it("cam", 240); run(1.05);
        gap(.42); run(.76); it("cam", 168); run(1.05); hz("cam", gx); run(.95); it("cam", 168); run(1.2);
      } },
    /* no ground, only clouds. everything is lighter here */
    "baby-blue": { g: 1180, j: 640, d: 560, air: true, ground: c => c.fg, rule: ["no ground.", "kein boden."],
      back(c) {
        const g = G0(); hills(.03, VH - 60 - camY * .1, 50, 150, mix(c.bg, c.fg, .1), 2); ridge(.05, VH - 30 - camY * .1, 70, 46, mix(c.bg, c.fg, .17), 3);
        fill("#FFFFFF"); many(.12, 260, (X, k) => fade(.28, () => puff(X + nz(k) * 90, g - 470 + nz(k + 3) * 380, 110 + nz(k + 1) * 70, k, 34)), 260);
        many(.32, 390, (X, k) => fade(.4, () => puff(X + nz(k + 7) * 120, g - 420 + nz(k + 9) * 560, 150 + nz(k + 2) * 100, k + 40, 48)), 300);
      },
      level() {
        gap(.66, 192); cloud(1, -30); gap(.68, 218); cloud(.9, 10); gap(.66, 180);
        cloud(.72, -20, { sink: 1 }); gap(.62, 208); cloud(.72, 0, { sink: 1 }); gap(.62, 184); cloud(1.1, -10, { a: 40 });
        { const a = gx; hole(1); hz("storm", (a + gx) / 2, { y: 44 }); dot((a + gx) / 2, 252); } cloud(1.1, -15);
        hole(.74); dot(gx + sec(.85), -43); cloud(1.2, 75); gap(.6, 116); cloud(1, 0); gap(1.12, 288); cloud(1.1, -40); gap(.66, 224); cloud(.95, -10); hole(.5);
      } },
    /* love, and italy. the lavender throws you */
    "lavendel": { g: 2300, j: 800, d: 690, ground: c => c.fg, rule: ["the lavender throws you.", "der lavendel wirft dich."],
      back(c) {
        const g = G0(), q = camY * .5; fill("#FFF8BB"); fade(.9, () => circ(VW * .74, g - 330 + q * .3, 44));
        hills(.06, g - 40 + q, 120, 190, mix(c.bg, c.fg, .1), 1); hills(.14, g - 10 + q * .7, 90, 130, mix(c.bg, c.fg, .2), 4);
        many(.14, 118, (X, k) => { if (nz(k) < .4) return; const h = 60 + nz(k + 1) * 50; fill(mix(c.bg, c.fg, .34)); ell(X + nz(k + 2) * 50, g - 30 + q * .7 - h * .55, 9, h * .6); }, 160);
      },
      deco(a, b) { for (let k = Math.ceil(a / 16); k * 16 < b; k++) stalk(k * 16 + nz(k) * 8, 5, 24 + nz(k + 4) * 26, Math.sin(T * 1.6 + k * .3), k + 900); },
      level() {
        const low = { y: -34, a: 9, fly: 1 }, high = { y: -106, a: 8, fly: 1 };
        run(.85); it("bee", 142, low); run(1.05); lav(); dot(gx + sec(.54), 366); run(1.9); it("bee", 32, high); run(1);
        lav(); hz("bee", gx + sec(.86), { y: -250, a: 6, fly: 1 }); dot(gx + sec(.95), 454); run(2.25); gap(.44, 150); run(.95);
        for (let i = 0; i < 2; i++) { lav(); dot(gx + sec(.54), 370); go2(52); hole(1.08 - 104 / 320); go2(52); } run(.85); it("bee", 142, low); run(1.1);
        lav(); dot(gx + sec(.95), 454); run(.16); hole(1.2); run(1.2); hz("bee", gx, low); run(.6); dot(gx, 32); run(.6); hz("bee", gx, low); run(1.1);
      } },
    /* the longest night. only the lamp on the head */
    "navy-blue": { g: 2300, j: 800, d: 690, dark: true, ground: c => "#1A1F2E", rule: ["lights out.", "licht aus."],
      back(c) {
        const g = G0(); fill(c.fg); circ(VW * .76, g - 400 - camY * .2, 34); fill(c.bg); circ(VW * .76 + 13, g - 408 - camY * .2, 29);
        many(.2, 64, (X, k) => { const h = 90 + nz(k) * 90; fill("#262B3B"); rect(X, g - h, 66, h + 6); poly(X, g - h, X + 33, g - h - 22, X + 66, g - h); rect(X + 46, g - h - 26, 10, 18); for (let i = 0; i < 6; i++) if (nz(k * 9 + i) > .62) { fill("#FFF8BB"); fade(.8, () => rect(X + 12 + (i % 2) * 26, g - h + 16 + (i >> 1) * 28, 11, 15, 2)); } });
      },
      front(c) { ink("rgba(232,234,240,.34)", 1.6); x.beginPath(); for (let i = 0; i < 46; i++) { const X = mod(nz(i) * VW * 1.3 - camX * .9 - T * 120, VW + 60) - 30, Y = mod(nz(i + 50) * VH + T * (900 + nz(i) * 300), VH + 60) - 30; x.moveTo(X, Y); x.lineTo(X - 6, Y + 22); } x.stroke(); },
      level() {
        run(.85); it("crate", 142); run(1.05); it("barrel", 146, { k: .4 }); run(1); gap(.42, 150); run(1); it("post", 168); run(1.15);
        hz("barrel", gx, { k: .4 }); run(.6); dot(gx, 32); run(.6); hz("barrel", gx, { k: .4 }); run(1);
        dot(gx + 63, 74); block("cratebox", 126, 40); run(1.05); hz("crate", gx); run(.95); it("crate", 146); run(.95);
        gap(.42); run(.76); it("crate", 146); run(1.05); dot(gx, 238); run(1.1); hz("barrel", gx, { k: .4 }); run(1.1); it("post", 168); run(1.2);
      } },
    /* searching. a tap turns the world over */
    "grey": { g: 2700, mode: 1, ground: c => c.fg, rule: ["upside down.", "kopfüber."], hint: [["tap turns the world over."], ["tippen dreht die welt um."]],
      back(c) {
        const g = G0(), a = mix(c.bg, c.fg, .1); many(.3, 420, (X, k) => { fill(a); [0, 62].forEach(d => { rect(X + d, g - 170, 40, 172); x.beginPath(); x.arc(X + d + 20, g - 170, 22, Math.PI, 0); x.fill(); rect(X + d + 17, g - 206, 6, 20); }); rect(X - 60, g - 90, 60, 92); poly(X - 60, g - 90, X - 30, g - 126, X, g - 90); });
        many(.6, 300, (X, k) => { x.save(); x.beginPath(); x.rect(X, g - CEIL, 22, CEIL); x.clip(); fill(mix(c.bg, "#FFFFFF", .4)); x.fillRect(X, g - CEIL, 22, CEIL); fill(mix(c.bg, c.fg, .3)); for (let y = -40; y < CEIL + 40; y += 36) { const Y = g - CEIL + y + (T * 30) % 36; poly(X, Y + 18, X + 22, Y, X + 22, Y + 16, X, Y + 34); } x.restore(); });
      },
      level(s) {
        const over = { y: -CEIL, up: 1 };
        run(.85); it("comb", 218); run(.92); it("comb", 32, over); run(.85); dot(gx, 125); run(.85); it("scis", 218); run(1.1);
        s.cut = gx; run(1.25);
        hz("comb", gx, { w: 74 }); run(.74); hz("comb", gx, { w: 74, y: -CEIL, up: 1 }); run(.74); it("comb", 218, { w: 74 }); run(.9);
        it("scis", 32, over); run(.95); hz("comb", gx); run(.5); dot(gx, 125); run(.85); hz("scis", gx); run(.82); it("scis", 32, over); run(.95);
        it("comb", 218, { w: 170 }); run(.95); hz("comb", gx, over); run(.5); dot(gx, 125); run(1);
      } },
    /* the first edition: big pixels */
    "vanilla": { g: 2300, j: 800, d: 690, pixel: true, ground: c => c.fg, rule: ["the first edition.", "die erste ausgabe."],
      back(c) {
        const g = G0(); fill("#E9A283"); circ(VW * .68, g - 250 + camY * .4, 64); fill(c.bg); [0, 1, 2, 3].forEach(i => rect(VW * .68 - 70, g - 252 + camY * .4 + i * 17, 140, 3.4 + i * 1.6));
        const m = mix(c.bg, c.fg, .2); many(.12, 620, X => { put(X + 330, g + 4, () => { fill(m); x.beginPath(); x.moveTo(-84, 0); x.quadraticCurveTo(-22, -100, -9, -250); x.lineTo(-3, -300); x.lineTo(3, -300); x.lineTo(9, -250); x.quadraticCurveTo(22, -100, 84, 0); x.lineTo(46, 0); x.quadraticCurveTo(0, -84, -46, 0); x.fill(); fill(c.bg); rect(-30, -112, 60, 7); rect(-18, -190, 36, 6); }); }, 420);
        many(.2, 210, (X, k) => { fill(m); const Y = g - 330 - nz(k) * 150; rect(X, Y, 62, 10); rect(X + 12, Y - 10, 32, 10); });
        many(.3, 58, (X, k) => { fill(m); rect(X, g - 26 - nz(k) * 34, 48, 90); });
      },
      level() {
        const bird = { y: -84, a: 5 };
        run(.85); it("crois", 138); run(1); it("bag", 152); run(1); it("pigeon", 32, bird); run(1); hz("bag", gx - 12); hz("bag", gx + 13); dot(gx, 158); run(1.05);
        it("tower", 182); run(1); gap(.45, 150); run(1); hz("crois", gx); run(.95); it("pigeon", 32, bird); run(1); dot(gx, 240); run(1.05);
        hz("crois", gx - 48); hz("crois", gx + 48); it("crois", 168); run(1.1); hz("tower", gx); run(1.05); it("crois", 142); run(1.2);
      } },
    /* the mirror says i mog di. everything runs the other way */
    "vanilla-2": { g: 2300, j: 800, d: 690, mirror: true, ground: c => mix(c.bg, c.fg, .1), rule: ["in the mirror.", "im spiegel."],
      back(c) {
        const g = G0(); ridge(.06, g + 4, 230, 80, mix(c.bg, c.fg, .1), 21, mix(c.bg, "#FFFFFF", .55)); ridge(.15, g + 4, 110, 60, mix(c.bg, c.fg, .19), 33);
        many(.1, 150, (X, k) => { const s = .7 + nz(k) * .9, Y = g - 260 - nz(k + 4) * 260 - Math.sin(T + k) * 9; fill("#FFF8BB"); fade(.7, () => put(X, Y, () => love(9), Math.sin(T * .8 + k) * .2, s)); });
      },
      level() {
        const roll = { k: .3 };
        run(.9); it("mirror", 168); run(1.1); it("choc", 144, roll); run(1); gap(.44, 150); run(1); dot(gx, 238); run(1.05);
        hz("mirror", gx); run(.56); dot(gx, 32); run(.56); hz("mirror", gx); run(1.1); hz("choc", gx, roll); run(1.1); it("choc", 144, roll); run(1);
        gap(.4); run(.62); gap(.42, 150); run(1); it("mirror", 245); run(1.15); hz("choc", gx, roll); run(1.1); it("mirror", 168); run(1); gap(.42); run(.78); it("choc", 144, roll); run(1.2);
      } },
    /* september to december. hold to glide, and the cows help */
    "ber": { g: 2300, j: 800, d: 690, glide: true, ground: c => c.fg, rule: ["hold to glide.", "halten zum gleiten."],
      back(c) {
        const g = G0(); ridge(.05, g - 30, 250, 96, mix(c.bg, c.fg, .09), 41, mix(c.bg, "#FFFFFF", .5)); hills(.12, g - 6, 130, 170, mix(c.bg, c.fg, .17), 2);
        many(.12, 74, (X, k) => { if (nz(k + 8) < .3) return; const h = 34 + nz(k) * 30, Y = g - 50 - nz(k + 1) * 30; fill(mix(c.bg, c.fg, .3)); poly(X - 13, Y, X, Y - h, X + 13, Y); });
        many(.4, 190, (X, k) => { const Y = g + 4; ink("#6B4A2B", 6); line(X, Y, X, Y - 76); fill(["#C9782F", "#DE8B3D", "#B8B05F", "#A85F20"][mod(k, 4)]); fade(.75, () => { circ(X, Y - 104, 34); circ(X - 24, Y - 86, 24); circ(X + 24, Y - 88, 25); }); });
      },
      front(c) { for (let i = 0; i < 16; i++) { const X = mod(nz(i) * VW * 1.4 - camX * .5 - T * 60, VW + 60) - 30, Y = mod(nz(i + 9) * VH + T * (46 + nz(i + 3) * 50), VH + 40) - 20; fill(["#C9782F", "#DE8B3D", "#234C3D", "#E9A283"][i % 4]); put(X + Math.sin(T * 1.6 + i) * 20, Y, () => leaf(7 + nz(i + 2) * 5), Math.sin(T * 1.5 + i) + i); } },
      level() {
        const wind = (a, b) => zones.push({ x: a, w: b });
        run(.85); it("pump", 140); run(1); { const a = gx; hole(1.12); dot(a + sec(.95), 104); } run(1.05);
        cow(); dot(gx + sec(.46), 318); run(1.75); it("fence", 144); run(1);
        { const a = gx; hole(1.75); wind(a + sec(.72), sec(.5)); dot(a + sec(1.12), 262); } run(1.1); hz("pump", gx); run(.98); it("fence", 144); run(1.1);
        cow(); dot(gx + sec(.46), 318); run(.24); hole(.8); run(1.1); { const a = gx; hole(1.2); dot(a + sec(.72), 160); } run(1.05); dot(gx, 238); run(1);
        { const a = gx; hole(2.4); wind(a + sec(.6), sec(.45)); wind(a + sec(1.5), sec(.4)); dot(a + sec(1.9), 306); } run(1.3);
      } },
    /* the spark: down the wildkogel on a sled */
    "ember": { g: 2300, j: 800, d: 690, sled: true, tilt: .15, ground: c => "#FFF6EE", rule: ["downhill.", "bergab."],
      back(c) {
        const g = G0(); fill("#FFF8BB"); fade(.5, () => circ(VW * .72, g - 330, 58)); fill("#FFF3D0"); circ(VW * .72, g - 330, 42);
        ridge(.05, g - 60, 300, 104, "#F4C4AA", 61, "#FFE9DC"); ridge(.12, g - 10, 190, 78, "#D88E70", 74, "#F4C4AA"); ridge(.22, g + 30, 110, 52, "#B8694D", 80);
        many(.34, 50, (X, k) => { const h = 50 + nz(k) * 60, Y = g + 40; fill("#7E3F2B"); poly(X - 17, Y, X, Y - h - 40, X + 17, Y); fill("#F6D3C1"); poly(X - 6, Y - h - 14, X, Y - h - 40, X + 6, Y - h - 14); });
      },
      front(c) { fill("#FFFFFF"); for (let i = 0; i < 44; i++) { const z = .5 + nz(i + 7), X = mod(nz(i) * VW * 1.4 - camX * .55 * z - T * 40, VW + 40 + M * 2) - 20 - M, Y = mod(nz(i + 11) * VH + T * 80 * z, VH + 40) - 20; fade(.85, () => circ(X, Y, 1.4 + 2.2 * nz(i + 5) * z)); } },
      level() {
        run(.75); it("rock", 137); run(.9); it("snowman", 158); run(.9); ramp(); dot(gx + sec(.37), 236); run(1.4);
        gap(.42, 152); run(.9); it("fir", 168); run(.9); ramp(); dot(gx + sec(.37), 236); hole(.62); run(1.1);
        hz("rock", gx); run(.92); it("snowman", 158); run(.9); dot(gx, 236); run(.95); ramp(); dot(gx + sec(.6), 316); run(1.55); hz("fir", gx); run(.95); it("rock", 137); run(1.1);
      } },
    /* the fire. ten gates of garnet */
    "red": { g: 1450, mode: 2, ground: c => c.fg, rule: ["fly.", "flieg."], hint: [["fly.", "tap, tap, tap."], ["flieg.", "tipp, tipp, tipp."]],
      back(c) {
        const g = G0(); fill("#A41B25"); x.beginPath(); x.moveTo(-9, VH + 9); for (let X = -9; X <= VW + 12; X += 12) { const q = X + camX * .1; x.lineTo(X, g - 90 - 90 * Math.abs(Math.sin(q * .0085 + Math.sin(T * .7) * .25)) - 30 * Math.abs(Math.sin(q * .031 + T))); } x.lineTo(VW + 12, VH + 9); x.fill();
        fill("#8F1620"); x.beginPath(); x.moveTo(-9, VH + 9); for (let X = -9; X <= VW + 12; X += 12) { const q = X + camX * .22; x.lineTo(X, g - 30 - 70 * Math.abs(Math.sin(q * .014 + 2 + Math.sin(T) * .25)) - 24 * Math.abs(Math.sin(q * .045 - T * 1.4))); } x.lineTo(VW + 12, VH + 9); x.fill();
        for (let i = 0; i < 30; i++) { const X = mod(nz(i) * VW * 1.3 - camX * .3, VW + 20) - 10, k = mod(nz(i + 60) + T * (.09 + nz(i + 2) * .12), 1), Y = g - k * (g + 40); fill(i % 3 ? "#E9A283" : "#FFF8BB"); fade((1 - k) * .9, () => circ(X + Math.sin(T * 2 + i) * 9, Y, 1.4 + nz(i + 4) * 2)); }
      },
      front(c) {   /* the fire at the bottom: three layers of tongues, every one with its own rhythm */
        const g = G0() + 16; [["#D04A25", 62, 58, 1.5, 20], ["#E9A283", 47, 40, 2.1, 9], ["#FFF8BB", 39, 24, 2.7, 0]].forEach((l, i) => {
          fill(l[0]); x.beginPath(); x.moveTo(-M - 60, VH + M); const o = camX * (.92 + i * .08), a = Math.floor((o - M) / l[1]) - 1, b = Math.ceil((o + VW + M) / l[1]) + 1;
          for (let k = a; k <= b; k++) { const X = k * l[1] - o, h = l[2] * (.55 + .45 * nz(k * 3 + i)) * (.72 + .28 * Math.sin(T * l[3] * 3 + k * 2.4)), s = Math.sin(T * l[3] * 2 + k * 1.7) * 9, y = g - l[4]; x.lineTo(X, y); x.bezierCurveTo(X + l[1] * .12, y - h * .5, X + l[1] * .42 + s, y - h * .45, X + l[1] * .56 + s, y - h); x.bezierCurveTo(X + l[1] * .6 + s * .5, y - h * .5, X + l[1] * .9, y - h * .4, X + l[1], y); }
          x.lineTo(VW + M + 60, VH + M); x.fill();
        });
        const q = x.createLinearGradient(0, g + 6, 0, VH); q.addColorStop(0, "#FFF8BB"); q.addColorStop(.45, "#E9A283"); q.addColorStop(1, "#D04A25"); fill(q); x.fillRect(-M, g + 2, VW + M * 2, VH + M);
      },
      level() {
        gx += sec(one ? 1.9 : .4); [300, 372, 262, 330, 214, 356, 270, 330, 236, 300].forEach((h, i) => { gx += sec(1.38); column(h, lerp(188, 162, i / 9), i > 6 ? { a: 26, f: .0095 } : null); }); gx += sec(.75);
      } }
  };
  Object.keys(WORLD).forEach(k => { WORLD[k].id = k; });
  const love = s => { heart(s); x.fill(); };
  function heart(s) { x.beginPath(); x.moveTo(0, s * .9); x.bezierCurveTo(-s * 1.5, -s * .1, -s * .8, -s * 1.15, 0, -s * .35); x.bezierCurveTo(s * .8, -s * 1.15, s * 1.5, -s * .1, 0, s * .9); }
  function leaf(s) { x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * .95, s, 0); x.quadraticCurveTo(0, s * .95, -s, 0); x.fill(); }


  /* ==================== sound: made here, note by note, no files ==================== */
  const SCALE = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], phr: [0, 1, 3, 5, 7, 8, 10] };
  /* one character = a sixteenth. bass and arp: which note of the chord. k kick, s snare, h hat, b bell. lp: how muffled */
  const SONG = {
    "origin":    { bpm: 132, f: 110,    m: "min", ch: [0, 0, 5, 6], bass: "0..0..0.0..0..0.", arp: "....2.......3...", k: "x.......x.......", h: "..x...x...x...x.", w: "triangle" },
    "white":     { bpm: 138, f: 65.41,  m: "maj", ch: [0, 4, 5, 3], bass: "0..0.0..0..0.0..", arp: "0.2.3.2.1.2.3.2.", k: "x...x...x...x...", s: "....x.......x...", h: "..x...x...x...x.", w: "triangle" },
    "baby-blue": { bpm: 118, f: 73.42,  m: "maj", ch: [0, 3, 0, 4], bass: "0.......0.......", arp: "0.1.2.3.4.3.2.1.", h: "....x.......x...", w: "sine", d: .8 },
    "lavendel":  { bpm: 126, f: 87.31,  m: "maj", ch: [0, 5, 3, 4], bass: "0.....2.0.....2.", arp: "0..2..3..2..1.2.", k: "x.....x.x.....x.", s: "....x.......x...", h: "..x...x...x...x.", w: "triangle", d: .35 },
    "navy-blue": { bpm: 104, f: 73.42,  m: "min", ch: [0, 5, 3, 4], bass: "0.......0..0....", arp: "......3.......2.", k: "x.........x.....", h: "x.x.x.x.x.x.x.x.", w: "sine", d: 1.1, lp: 850 },
    "grey":      { bpm: 140, f: 82.41,  m: "phr", ch: [0, 1, 0, 6], bass: "0.0.0.0.0.0.0.0.", arp: "0.1.2.3.0.1.2.3.", k: "x...x...x...x...", s: "....x.......x..x", h: "..x...x...x...x.", w: "triangle" },
    "vanilla":   { bpm: 150, f: 98,     m: "maj", ch: [0, 3, 4, 0], bass: "0...0...0...0...", arp: "0.2.4.2.3.1.0.1.", k: "x...x...x...x...", h: "..x...x...x...x.", w: "square", bw: "square", v: .45 },
    "vanilla-2": { bpm: 138, f: 98,     m: "maj", ch: [0, 4, 3, 0], bass: "0...0...0...0...", arp: "0123321001233210", k: "x...x...x...x...", s: "....x.......x...", w: "triangle", v: .7 },
    "ber":       { bpm: 132, f: 110,    m: "dor", ch: [0, 3, 0, 4], bass: "0...2...0...2...", arp: "0.2.3.2.0.2.4.2.", k: "x...x...x...x...", b: "....x.......x.x.", h: "..x...x...x...x.", w: "triangle", d: .3 },
    "ember":     { bpm: 152, f: 82.41,  m: "min", ch: [0, 5, 2, 6], bass: "0.0.0.0.0.0.0.0.", arp: "0.2.3.2.4.2.3.2.", k: "x...x...x...x...", s: "....x.......x...", b: "x.x.x.x.x.x.x.x.", w: "triangle" },
    "red":       { bpm: 160, f: 65.41,  m: "min", ch: [0, 5, 2, 6], bass: "0.00.0.00.0.00.0", arp: "0231023102310231", k: "x...x...x...x...", s: "....x.......x...", h: "..x...x...x...x.", w: "sawtooth", bw: "sawtooth", v: .3 }
  };
  const snd = (() => {
    let ac = null, out, mus, fx, low, buf, next = 0, st = 0, song = null, on = true;
    try { on = localStorage.getItem("mn-run-sound") !== "0"; } catch (e) {}
    const init = () => {
      const A = window.AudioContext || window.webkitAudioContext; if (ac || !A) return;
      try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) {}   /* iphones: follows the mute switch and leaves the visitor's own music running */
      ac = new A(); const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; c.connect(ac.destination);
      out = ac.createGain(); out.gain.value = on ? 1 : 0; out.connect(c); fx = ac.createGain(); fx.gain.value = .8; fx.connect(out);
      low = ac.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 9000; low.connect(out); mus = ac.createGain(); mus.gain.value = .6; mus.connect(low);
      buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    };
    const tone = (t, f, d, type, v, to, bend) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(to || fx); o.start(t); o.stop(t + d + .03);
    };
    const hiss = (t, d, v, f, to, type, bend) => {
      const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; b.type = type || "highpass"; b.frequency.setValueAtTime(f, t); if (bend) b.frequency.exponentialRampToValueAtTime(bend, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(to || fx); s.start(t, Math.random() * .5); s.stop(t + d + .03);
    };
    const deg = (n, oct) => { const s = SCALE[song.m]; return song.f * Math.pow(2, (s[mod(n, 7)] + 12 * Math.floor(n / 7)) / 12 + oct); };
    const TONE = [0, 2, 4, 7, 9];
    const beat = (t, i) => {
      const q = 60 / song.bpm / 4, ch = song.ch[(i >> 4) % 4], k = i & 15, at2 = s => s && s[k] !== "." ? s[k] : null; let n;
      if ((n = at2(song.bass)) != null) tone(t, deg(ch + TONE[+n], song.f > 90 ? 0 : 0), q * 1.9, song.bw || "triangle", song.bw ? .1 : .34, mus);
      if ((n = at2(song.arp)) != null) { const u = p && p.dir < 0 ? 3 - n : +n; tone(t, deg(ch + TONE[mod(u, 5)], song.f < 80 ? 3 : 2), song.d || q * 1.7, song.w, .15 * (song.v || 1), mus); }
      if (at2(song.k)) tone(t, 150, .15, "sine", .55, mus, 44);
      if (at2(song.s)) { hiss(t, .11, .2, 1500, mus, "bandpass"); tone(t, 210, .07, "triangle", .14, mus, 130); }
      if (at2(song.h)) hiss(t, .035, .07, 7500, mus);
      if (at2(song.b)) { tone(t, 2093, .09, "square", .022, mus); tone(t, 3136, .07, "square", .016, mus); }
    };
    const go = f => (...a) => { if (ac && on && ac.state === "running") f(ac.currentTime + .001, ...a); };
    const pent = n => { const s = song && song.m === "maj" ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10], f = song ? song.f : 110; return f * Math.pow(2, Math.round(Math.log2(600 / f)) + (s[n % 5] + 12 * Math.floor(n / 5)) / 12); };
    return {
      get on() { return on; }, get ac() { return ac; },
      wake() { init(); if (ac && ac.state !== "running") ac.resume(); },
      sleep() { if (ac && ac.state === "running") ac.suspend(); },
      set(v) { on = v; try { localStorage.setItem("mn-run-sound", v ? "1" : "0"); } catch (e) {} if (v) this.wake(); if (ac) out.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, .03); },
      song(id) { song = id ? SONG[id] : null; st = 0; if (ac) { next = Math.max(next, ac.currentTime + .02); if (next > ac.currentTime + .2) next = ac.currentTime + .02; low.frequency.setTargetAtTime(song && song.lp || 9000, ac.currentTime, .15); } },
      tick() { if (!ac || !song || !on || ac.state !== "running") return; const now = ac.currentTime; if (next < now) next = now + .02; while (next < now + .14) { beat(next, st++); next += 60 / song.bpm / 4; } },
      jump: go(t => tone(t, 260, .13, "triangle", .3, fx, 520)), twice: go(t => { tone(t, 390, .14, "triangle", .3, fx, 860); }), land: go(t => hiss(t, .06, .2, 500, fx, "lowpass")),
      get: go((t, n) => { tone(t, pent(n), .16, "triangle", .26); tone(t + .045, pent(n) * 2, .12, "sine", .12); }),
      smash: go((t, n) => { hiss(t, .09, .3, 900, fx, "bandpass"); tone(t, pent(n) / 2, .22, "square", .1); }),
      hit: go(t => { hiss(t, .2, .45, 700, fx, "lowpass"); tone(t, 300, .28, "sawtooth", .22, fx, 70); }),
      die: go(t => { [523, 440, 349, 262, 175].forEach((f, i) => tone(t + i * .1, f, .2, "triangle", .3)); }),
      boing: go(t => { tone(t, 150, .3, "sine", .5, fx, 620); tone(t + .02, 300, .22, "triangle", .14, fx, 1100); }),
      moo: go(t => { const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(178, t + .12); o.frequency.linearRampToValueAtTime(116, t + .62); b.type = "lowpass"; b.frequency.setValueAtTime(300, t); b.frequency.linearRampToValueAtTime(900, t + .16); b.frequency.linearRampToValueAtTime(280, t + .6); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.5, t + .07); g.gain.exponentialRampToValueAtTime(.0001, t + .66); o.connect(b); b.connect(g); g.connect(fx); o.start(t); o.stop(t + .7); }),
      click: go(t => { hiss(t, .03, .5, 2600); hiss(t + .07, .05, .4, 1800); tone(t + .02, 1900, .5, "sine", .03, fx, 5200); }),
      turn: go((t, d) => tone(t, d > 0 ? 560 : 280, .16, "triangle", .26, fx, d > 0 ? 280 : 560)), flap: go(t => hiss(t, .15, .4, 1100, fx, "lowpass", 260)), snip: go(t => { hiss(t, .05, .4, 4200); hiss(t + .1, .06, .5, 5200); }),
      stamp: go(t => { tone(t, 120, .12, "sine", .6, fx, 60); hiss(t, .06, .3, 1200, fx, "lowpass"); [0, 2, 4, 5].forEach((n, i) => tone(t + .1 + i * .06, pent(n), .2, "triangle", .2)); }),
      whoosh: go(t => hiss(t, .5, .6, 300, fx, "bandpass", 3200)), record: go(t => { [0, 2, 4, 5, 7].forEach((n, i) => tone(t + i * .08, pent(n), .26, "triangle", .24)); })
    };
  })();

  /* ==================== the dot: how it looks ==================== */
  const HP = 8;
  function newDot(i) { return { x: 0, y: 0, vy: 0, v: 0, dir: 1, on: null, jumps: 0, buf: 0, coy: 0, up: false, glide: false, n: 0, hp: 2, inv: 0, wake: 0, r: R, sq: 0, sqv: 0, spin: 0, lean: 0, hair: CH[i].hair, cut: CH[i].cut, ph: 0, sled: 0, wing: 0, lamp: 0, leaf: 0, flap: 9, hov: 0, lvy: 0 }; }
  const legH = q => LEG * q.wake * (1 - .4 * q.sled), mid = q => q.y - (legH(q) + q.r) * q.dir;
  /* the long hair: seven locks of eight points, every point pulls the next one, the running makes the wind.
     the haircut (from grey. on): the first photo of the start page, seen from the side. combed back from the forehead, a wave on top, longer at the neck.
     CUT: where the four locks lie when nothing moves, PART: the fine lines between them */
  const CUT = [
    [[8.6, -12], [10.4, -19.2], [5, -24.4], [-3, -23.8], [-11, -20], [-18, -17.8], [-24.5, -15], [-31, -15.8]],
    [[4.5, -13.5], [.4, -18.8], [-7, -18.4], [-13.5, -14.6], [-19, -9.8], [-24, -5.6], [-29, -3.5], [-34, -5]],
    [[-2, -13], [-8.5, -14], [-14.5, -10], [-18.5, -4.5], [-22, .5], [-25.8, 4], [-29.8, 5.6], [-34, 4]],
    [[-8, -11], [-13.5, -7], [-16.8, -1], [-18.8, 5], [-21.4, 9.6], [-24.6, 12.6], [-28.4, 13.6], [-32.4, 11.8]]];
  const PART = [[[7.9, -15.4], [4.3, -20], [-3, -19.7], [-10.5, -15.8], [-17, -13], [-23, -10.6]], [[1.5, -14.6], [-5.5, -14.4], [-12, -10.6], [-17.4, -5.8], [-22, -2]], [[-6.5, -10.5], [-12.5, -6], [-16.4, 0], [-20, 5], [-24, 8]]];
  let hairY = 0;
  function hairNew() { const m = hairY = mid(p); strands = []; for (let k = 0; k < (p.cut ? 4 : 7); k++) { strands.push([]); for (let j = 0; j < HP; j++) { const X = p.cut ? CUT[k][j][0] * .4 * p.wake : 0, Y = m + (p.cut ? CUT[k][j][1] * .4 * p.wake * p.dir : 0); strands[k].push({ x: X, y: Y, u: X, w: Y }); } } }
  function hairStep(dt) {
    if (strands.length !== (p.cut ? 4 : 7)) hairNew();
    const m = mid(p), len = p.hair * p.wake, wind = 500 + p.v * 14, up = m - hairY, rr = R * .97; hairY = m;
    if (p.cut) for (let k = 0; k < 4; k++) for (let j = 0; j < HP; j++) {
      const q = strands[k][j], u = j / 7, z = p.wake * p.r / R, X = (CUT[k][j][0] - u * u * p.v * .006) * z, Y = (CUT[k][j][1] + u * u * Math.sin(T * 15 - j * .7 + k * .9) * (.5 + p.v * .0052)) * z * p.dir;
      if (!j) { q.x = q.u = X; q.y = q.w = m + Y; continue; }
      const vx = (q.x - q.u) * .8, vy = (q.y - q.w) * .8, go = up * (1 - u * .16); q.u = q.x; q.w = q.y + go; q.x += vx + (X - q.x) * .14; q.y += go + vy + (m + Y - q.y - go) * .14;
    } else for (let k = 0; k < 7; k++) {
      const s = strands[k], a = lerp(-3.35, -1.75, k / 6), seg = Math.max(.01, len * (8 - Math.abs(k - 3.4) * .7) * (.86 + nz(k + 3) * .28)), to = lerp(.5, -.42, k / 6) + Math.sin(T * 5.3) * .1;
      s[0].x = Math.cos(a) * p.r * .8; s[0].y = m + Math.sin(a) * p.r * .8 * p.dir;
      for (let j = 1; j < HP; j++) {
        const q = s[j], b = s[j - 1], vx = (q.x - q.u) * .92, vy = (q.y - q.w) * .92, go = up * .8 * (1 - j * .03); q.u = q.x; q.w = q.y + go;
        q.x += vx - wind * Math.cos(to) * dt * dt; q.y += vy + go + (420 + wind * Math.sin(to) + Math.sin(T * 14 - j * .8 + k * .55) * (160 + p.v * 4.4)) * p.dir * dt * dt;
        let dx = q.x, dy = q.y - m, l = Math.hypot(dx, dy) || 1; if (l < rr) { q.x = dx / l * rr; q.y = m + dy / l * rr; }   /* it falls around the head, not through it */
        dx = q.x - b.x; dy = q.y - b.y; l = Math.hypot(dx, dy) || 1; q.x = b.x + dx / l * seg; q.y = b.y + dy / l * seg;
      }
    }
    for (const s of cutHair) { s.t += dt; s.vy += 900 * dt * s.d; s.x -= p.v * dt * .55; s.y += s.vy * dt; s.r += s.vr * dt; }
    cutHair = cutHair.filter(s => s.t < 2);
  }
  const fire = () => cur && !cur.home && cur.i === RED || allFull();
  /* one lock: a soft shape that gets thinner towards the end */
  function lock(q, X, w0, pow) {
    const n = q.length, A = [], B = []; for (let j = 0; j < n; j++) { const a = q[Math.max(0, j - 1)], b = q[Math.min(n - 1, j + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, w = w0 * Math.pow(1 - j / (n - 1), pow || .72) + .35; A.push([X + q[j].x - dy / l * w, q[j].y + dx / l * w]); B.push([X + q[j].x + dy / l * w, q[j].y - dx / l * w]); }
    const o = A.concat(B.reverse()), m = o.length; x.beginPath(); x.moveTo((o[m - 1][0] + o[0][0]) / 2, (o[m - 1][1] + o[0][1]) / 2); for (let i = 0; i < m; i++) { const c = o[i], d = o[(i + 1) % m]; x.quadraticCurveTo(c[0], c[1], (c[0] + d[0]) / 2, (c[1] + d[1]) / 2); } x.fill();
  }
  function drawHair(col) {
    const z = p.wake * p.r / R; if (z < .04) return;
    if (p.cut) { const all = (c, w, n) => { fill(c); strands.forEach((s, k) => lock(n ? s.slice(0, n) : s, p.x, [4.4, 4.6, 4.6, 4.4][k] * w * z, .62)); }; if (fire()) { all("#D04A25", 1.25); all("#E9A283", 1, 7); all("#FFD98F", .8, 6); } else all(col, 1); return; }
    const w = lerp(3.2, 5, clamp(p.hair * 1.4, 0, 1)) * z; if (fire()) { fill("#D04A25"); strands.forEach(s => lock(s, p.x, w * 1.15)); fill("#E9A283"); strands.forEach(s => lock(s.slice(0, 6), p.x, w)); fill("#FFD98F"); strands.forEach(s => lock(s.slice(0, 5), p.x, w * .8)); } fill(col); strands.forEach(s => lock(fire() ? s.slice(0, 4) : s, p.x, fire() ? w * .7 : w));
  }
  function partHair(col) {   /* the lines between the locks lie over the head */
    const z = p.wake * p.r / R; if (!p.cut || z < .3 || fire()) return; ink(col, 1.15 * z);
    PART.forEach((l, k) => { const q = l.map((o, j) => [p.x + strands[k][j].x + (o[0] - CUT[k][j][0]) * z, strands[k][j].y + (o[1] - CUT[k][j][1]) * z * p.dir]); x.beginPath(); x.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length - 1; i++) x.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); x.lineTo(q[q.length - 1][0], q[q.length - 1][1]); x.stroke(); });
  }
  function leg(X, Y, fx, fy, col, d) {   /* hip, knee, foot. the knee always bends to the front */
    const l = 11.8, dx = fx - X, dy = fy - Y, q = Math.min(Math.hypot(dx, dy) || .01, l * 2 - .2), h = Math.sqrt(l * l - q * q / 4), u = dx / (Math.hypot(dx, dy) || .01), v = dy / (Math.hypot(dx, dy) || .01);
    const kx = X + u * q / 2 + v * h * d, ky = Y + v * q / 2 - u * h * d, ex = X + u * q, ey = Y + v * q;
    ink(col, 4.4); line(X, Y, kx, ky, ex, ey); x.lineWidth = 5; line(ex, ey, ex + 6.5, ey - .5 * d);
  }
  function legs(m, col, back) {
    const d = p.dir, hx2 = back ? -3 : 3, w = p.wake; if (w < .05) return; let fx, fy;
    if (p.sled > .5) { fx = 20 + hx2; fy = p.y - m - 11; }
    else if (p.wing > .5) { fx = -13 + hx2 * 1.4 + Math.sin(T * 7 + (back ? 0 : 2)) * 3; fy = 24; }
    else if (p.on && p.v > 25) { const a = p.ph + (back ? Math.PI : 0); fx = 1 + Math.cos(a) * 15; fy = (p.y - m) * d - 1.5 - Math.max(0, -Math.sin(a)) * 12; }
    else if (p.on || state === "home") { fx = hx2 * 1.6; fy = (p.y - m) * d - 1.5; }
    else { const k = clamp(p.vy * d / 700, -1, 1); fx = back ? lerp(-15, -9, (k + 1) / 2) : lerp(13, 10, (k + 1) / 2); fy = p.r * .8 + ((back ? lerp(23, 31, (k + 1) / 2) : lerp(17, 31, (k + 1) / 2)) - p.r * .8) * w; }
    put(p.x, m, () => leg(hx2, p.r * .8 * d, fx * w, fy * d, col, d), p.spin * d);
  }
  function feather(l, w, a, c) { put(0, 0, () => { fill(c); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, -w, l, 0); x.quadraticCurveTo(l * .5, w * .7, 0, 0); x.fill(); }, a); }
  function wing(m, back) {
    const f = p.flap, u = f < .13 ? lerp(.55, -.95, f / .13) : lerp(-.95, .55, ease((f - .13) / .36));
    put(p.x - 3, m - 5, () => { for (let i = 0; i < 6; i++) feather((50 - i * 4.5) * p.wing, 8.5, -Math.PI + .1 + i * .23 + u + (back ? .3 : 0), ["#D04A25", "#E9A283", "#FFF8BB"][back ? 0 : i % 2 ? 1 : 2]); });
  }
  function drawDot(c, ghost) {
    const col = c.fg, m = mid(p), d = p.dir; x.save(); if (p.inv > 0 && state === "run" && Math.sin(T * 40) > 0) x.globalAlpha *= .35;
    if (Math.abs(p.lean) > .01) { x.translate(p.x, m); x.rotate(p.lean); x.translate(-p.x, -m); }
    if (p.wing > .02) wing(m, true);
    if (p.sled > .02) put(p.x + (1 - p.sled) * -90, p.y, () => { ink("#D04A25", 5); x.beginPath(); x.moveTo(-27, -3); x.lineTo(17, -3); x.quadraticCurveTo(31, -3, 32, -17); x.stroke(); ink(col, 4); line(-15, -4, -13, -13); line(10, -4, 12, -13); x.lineWidth = 5.5; line(-26, -13, 22, -13); }, p.on ? 0 : clamp(p.vy / 2600, -.24, .2), p.sled);
    legs(m, col, true); drawHair(col); fill(col);
    ell(p.x, m + (p.sq * p.r * .5) * d, p.r * (1 + p.sq * .8), p.r * (1 - p.sq), 0); partHair(c.bg);
    if (p.wing > .02) wing(m, false); legs(m, col, false);
    if (p.lamp > .02) { fill("#FFF8BB"); circ(p.x + p.r * .8, m - 6, 5 * p.lamp); }
    if (p.leaf > .02) put(p.x + 3, m - 40, () => { ink("#234C3D", 3); line(-2, 22, 0, 0); fill("#C9782F"); x.beginPath(); x.moveTo(-40, 7); x.quadraticCurveTo(0, -34, 40, 7); x.quadraticCurveTo(0, -4, -40, 7); x.fill(); ink("#A85F20", 2); x.beginPath(); x.moveTo(-36, 5); x.quadraticCurveTo(0, -19, 36, 5); x.stroke(); }, Math.sin(T * 5) * .08, p.leaf);
    if (ghost) { fill("#FFF8BB"); put(p.x - 1, m - p.r - 5, () => poly(-12, 0, -14, -15, -6, -8, 0, -18, 6, -8, 14, -15, 12, 0)); }   /* in the mirror it wears a crown */
    x.restore();
  }

  /* ==================== little things that fly ==================== */
  const part = o => { if (parts.length < 240) parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 900, r: 3, t: 0, life: .7, c: null }, o)); };
  const dust = (X, Y, n, c) => { for (let i = 0; i < n; i++) part({ x: X + some(-6, 6), y: Y - 2, vx: some(-150, 30), vy: some(-130, -20) * p.dir, g: 260 * p.dir, r: some(1.5, 4.5), life: some(.25, .5), c }); };
  const burst = (X, Y, n, o) => { for (let i = 0; i < n; i++) { const a = some(0, TAU), v = some(80, 420); part(Object.assign({ x: X, y: Y, vx: Math.cos(a) * v + p.v * .5, vy: Math.sin(a) * v - 120, r: some(2, 6), life: some(.4, .9) }, o)); } };
  const pop = (t, X, Y) => pops.push({ s: t[de() ? 1 : 0] || t[0], x: X, y: Y, t: 0 });

  /* ==================== playing ==================== */
  function flyLetter(l) {
    if (l.st) return; const X = l.x + (l.l + l.r) / 2, Y = l.y - (l.a - l.d) / 2;
    l.st = 1; l.X = X; l.Y = Y; l.ox = X - l.x; l.oy = Y - l.y; l.vx = p.v * some(1.05, 1.75); l.vy = -some(260, 780); l.rot = 0; l.vr = some(-7, 9); l.t = 0; l.b = 0;
    shake = Math.max(shake, .16); burst(X, Y, 5, { r: some(2, 4), life: .4 }); snd.smash(l.k);
  }
  function hurt() { p.hp--; heartK = 1; shake = .9; snd.hit(); try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {} return p.hp > 0; }
  function ouch(t) {
    if (p.inv > 0 || state !== "run") return; why = t; freeze = .07; if (!hurt()) { die(); return; }
    p.inv = 1.8; pop(["ouch.", "aua."], p.x + 24, mid(p) - 34); burst(p.x, mid(p), 7);
  }
  function fallen() {   /* thrown up again, onto the next piece of ground */
    if (p.inv <= 0) { why = "fall"; if (!hurt()) { die(); return; } snd.boing(); } p.inv = Math.max(p.inv, 2.3);
    const X0 = p.x + p.v * .95, f = floors.filter(k => k.x + k.w > X0 + 24 && k.t !== "ramp").sort((a, b) => a.x - b.x)[0], X = Math.max(X0, f.x + 34), t = (X - p.x) / Math.max(200, p.v), Y = top(f, X, p) - 16, g = cur.w.g;
    p.y = Math.min(p.y, 325); p.vy = (Y - p.y - g * t * t / 2) / t; p.jumps = 1; p.up = false; p.on = null; burst(p.x, 300, 10);
  }
  /* how many of the ten dots of a chapter were caught in this run */
  const caught = i => got[i] || 0;
  function book() { let ch = false; got.forEach((n, i) => { const id = CH[i].id; if (n != null && !(save.lv[id] >= n)) { save.lv[id] = n; ch = true; } }); if (!one && p.n > save.best) { save.best = p.n; ch = true; } if (ch) keep(); }
  let was = 0;   /* the best before this run */
  function score(done) {   /* the run is over: what is there to say about it */
    result = { n: p.n, i: cur.i, done, why, rec: p.n > 0 && p.n > (was || 0), old: was, hp: Math.max(0, p.hp), s: Math.round(clock), sent: false }; book(); if (!one) board.fresh();
  }
  function die() {
    score(false); state = "dying"; endT = 0; snd.song(null); snd.die(); freeze = .1; shake = 1; p.vy = -820; p.on = null; p.glide = false; p.dir = 1; p.sled = 0; p.lean = 0; hold = false; burst(p.x, mid(p), 16); show("");
  }
  /* the end of the way: the dot jumps over the word and is its dot again */
  function finish(s) { score(true); state = "end"; endT = 0; p.leap = null; p.glide = false; hold = press = false; p.inv = 0; snd.song(null); show(""); HOMEX = HX(s.post); }
  function leap(P) {
    const D = Math.max(60, P.x - p.x), t = clamp(D / Math.max(p.v, 340), 1, 1.75), h = -p.y, H2 = Math.max(P.h + 92, h + 60), g = 2 * Math.pow(Math.sqrt(H2 - h) + Math.sqrt(H2), 2) / (t * t);
    p.leap = { t: 0, T: t, g }; p.vy = -Math.sqrt(2 * g * (H2 - h)); p.v = D / t; p.on = null; p.sqv = -7; snd.twice(); dust(p.x, p.y, 8);
  }
  function snap(h) {   /* white.: the camera takes a picture of the dot */
    h.flash = 1; snd.click(); pop(["click.", "klick."], h.x - 30, -112);
    const u = 128, m = mid(p) - camY + GY, X = clamp(p.x - camX - u / 2, 4, VW - u), Y = clamp(m - u / 2, 4, VH - u), c = document.createElement("canvas"); c.width = c.height = Math.round(u * S * D);
    try { c.getContext("2d").drawImage(cv, X * S * D, Y * S * D, u * S * D, u * S * D, 0, 0, c.width, c.height); } catch (e) { return; }
    cur.shots = cur.shots || []; cur.shots.push({ c, o: camX * .25 + PX + 190 + some(-20, 40), y: some(292, 372), r: some(-.12, .12), t: T }); if (!still) cur.neg = !cur.neg; paint();
  }
  function snip() {   /* grey.: the haircut */
    snd.snip(); pop(["snip.", "schnipp."], p.x + 26, mid(p) - 30 * p.dir); shake = .3;
    strands.forEach(s => cutHair.push({ pts: s.slice(2).map(q => ({ x: q.x - s[2].x, y: q.y - s[2].y })), x: p.x + s[2].x, y: s[2].y, vy: some(-160, 40), vr: some(-3, 3), r: 0, t: 0, d: p.dir })); p.cut = 1; hairNew();
  }
  const hints = w => { const l = de() ? 1 : 0; return w.id === "origin" && mouse() ? KEYS[l] : w.hint ? w.hint[l] : [w.rule[l]]; };
  let mirrored = false;
  const mirror = v => { if (v === mirrored) return; mirrored = v; if (still) flip = v ? -1 : 1; else { slowT = .5; slowF = .2; } snd.whoosh(); };
  function enter(s) {
    book(); cur = s; if (s.home && !s.end) return; mirror(!!s.w.mirror); if (s.end) { finish(s); return; }
    tell(s.w); rowNow = s.row; if (s.w.mode === 1) { p.y = Math.max(p.y, -CEIL + 66); p.jumps = 0; } if (s.i === RED) p.cut = 0; snd.song(s.c.id); paint();
  }
  function take(d, X, Y) {
    d.got = true; p.n++; hudK = 1; const n = got[d.i] = caught(d.i) + 1; d.s.row[d.k] = T; snd.get(combo++); comboT = 1.1;
    for (let i = 0; i < 5; i++) part({ x: X, y: Y, vx: some(-120, 120) + p.v * .6, vy: some(-140, 70), g: 100, r: some(1.2, 2.8), life: .38 });
    if (n === TEN) { snd.record(); pop(TX.ten, X + 10, Y - 40); burst(X, Y, 14); }
  }

  function step(dt) {
    T += dt; const lit = Math.min(1, dt * 7);
    if (state === "home") {   /* the dot of the logo can't stand still */
      idle -= dt; if (idle < 0 && p.on) { idle = some(2.2, 4); p.vy = -some(260, 420); p.on = null; p.sqv = -5; }
      p.vy += 2300 * dt; p.y += p.vy * dt; if (p.y >= 0) { if (!p.on) p.sqv += clamp(p.vy / 90, 0, 9); if (p.vy > 420) { p.vy *= -.42; p.y = -1; } else { p.y = 0; p.vy = 0; p.on = floors[0]; } }
      p.r += (cur.post.r - p.r) * Math.min(1, dt * 9); spring(dt); hairStep(dt); rest(dt); return;
    }
    if (state === "dying") {
      endT += dt; p.v *= 1 - Math.min(1, dt * 5); p.x += p.v * dt * .35; p.vy += 2300 * dt; p.y += p.vy * dt; p.spin -= 9 * dt; hairStep(dt); rest(dt);
      if (endT > .95 && !iris) closeIris(() => home(sel, "fall")); return;
    }
    if (state === "end") {
      const P = cur.post, q = p.leap; endT += dt; [["sled", 0], ["leaf", 0], ["lamp", 0], ["lean", 0]].forEach(k => { p[k[0]] += (k[1] - p[k[0]]) * lit; });
      if (!q) {
        if (p.dir < 0) { p.dir = 1; p.y += 64; } p.v += (Math.max(cur.c.v, 300) - p.v) * Math.min(1, dt * 3); p.x += p.v * dt; p.vy = Math.min(1250, p.vy + 2300 * dt); p.y += p.vy * dt;
        const low2 = p.y > 30;   /* fell into the very last gap: up again from there */
        if (p.y >= 0 && !low2) { if (!p.on) { p.sqv = 5; dust(p.x, 0, 5); snd.land(); } p.y = 0; p.vy = 0; p.on = floors[floors.length - 1]; } else p.on = null;
        p.ph += p.v * dt * TAU / 62; if (p.wing > .5 || low2 || p.on && p.x > P.x - P.w - 46) leap(P);
      } else {
        q.t += dt; const u = q.t / q.T; p.x += p.v * dt; p.vy += q.g * dt; p.y += p.vy * dt; p.flap = Math.min(9, p.flap + dt); if (p.wing > .5 && p.flap > .42 && u < .5) { p.flap = 0; snd.flap(); }
        p.spin = ease(u * 1.25) * TAU; p.wake = 1 - ease((u - .62) / .36); p.r = lerp(R, P.r, ease((u - .4) / .55)); if (u > .5) p.wing += (0 - p.wing) * lit;
        if (u >= 1) { snd.stamp(); if (result.rec || result.n === (one ? TEN : ALL)) setTimeout(() => { if (root) snd.record(); }, 260); home(sel, "land"); return; }
      }
      spring(dt); hairStep(dt); rest(dt); return;
    }
    if (state !== "run") return;
    const tap = press; press = false; clock += dt;
    p.wake = Math.min(1, p.wake + dt * 4); p.r += (R - p.r) * Math.min(1, dt * 9); p.lvy = p.vy; move(p, dt, tap, hold);
    const s = at(p.x), e = p.ev, w = s.w; if (s !== cur) { enter(s); if (state !== "run") return; }
    if (p.on) p.ph += p.v * dt * TAU / 62;
    if (e & E.jump) { snd.jump(); p.sqv = -6; dust(p.x - 6, p.y, 5); }
    if (e & E.twice) { snd.twice(); p.sqv = -4; p.spin = .001; }
    if (e & E.land) { p.sqv = clamp(Math.abs(p.lvy) / 110, 1, 9); p.spin = 0; if (Math.abs(p.lvy) > 300) { dust(p.x, p.y, 6); snd.land(); } if (p.on && p.on.t === "cloud") { if (p.on.sink && p.on.hx == null) p.on.hx = p.x; burst(p.x, p.y, 4, { c: "#FFFFFF", g: 100, vy: 30 }); } }
    if (e & E.pad) { const b = p.by; b.kv = 14; p.sqv = -8; p.spin = 0; if (b.t === "cow") { snd.moo(); pop(["moo.", "muh."], b.x + 44, -96); } else { snd.boing(); for (let i = 0; i < 12; i++) part({ x: b.x + some(-26, 26), y: b.y, vx: some(-160, 160) + p.v * .3, vy: some(-420, -80), g: 700, r: some(2, 4), life: .8, c: ["#7A6CC4", "#8F82D6", "#6353AE"][i % 3] }); } }
    if (e & E.ramp) { snd.twice(); p.sqv = -6; slowT = still ? 0 : .32; slowF = .45; dust(p.x, p.y, 12, "#FFFFFF"); }
    if (e & E.turn) { snd.turn(p.dir); p.sqv = -5; dust(p.x, p.y, 4); }
    if (e & E.flap) { snd.flap(); p.sqv = 4; for (let i = 0; i < 3; i++) part({ x: p.x - 10, y: mid(p) + 8, vx: some(-120, 0), vy: some(20, 180), g: 200, r: some(2, 4), life: .5, c: i % 2 ? "#E9A283" : "#FFF8BB" }); }
    if (e & E.burn) ouch("fire");
    if (e & E.fall) fallen(); if (state !== "run") return;
    const h = touch(p); if (h) ouch(h.t === "cratebox" ? "crate" : h.t); if (state !== "run") return;
    if (p.inv > 0) p.inv -= dt; if (p.spin > 0) { p.spin += dt * 17; if (p.spin > TAU) p.spin = 0; }
    /* what this chapter does to the dot */
    p.sled += ((w.sled ? 1 : 0) - p.sled) * lit; p.wing += ((w.mode === 2 ? 1 : 0) - p.wing) * lit; p.lamp += ((w.dark ? 1 : 0) - p.lamp) * lit; p.leaf += ((p.glide ? 1 : 0) - p.leaf) * Math.min(1, dt * 16);
    p.lean += ((w.mode === 2 ? clamp(p.vy / 620, -.55, 1) * .62 : 0) - p.lean) * Math.min(1, dt * (p.vy < 0 ? 16 : 7)); if (!s.home) p.hair += (s.c.hair - p.hair) * Math.min(1, dt * .8);
    if (s.cut && !p.cut) { if (p.x > s.cut - 40 && !s.pre) { s.pre = true; slowT = still ? 0 : .75; slowF = .3; } if (p.x > s.cut + 40) snip(); }
    if (w.sled && p.on && rnd() < .5) part({ x: p.x - 24, y: p.y - 3, vx: some(-60, 90), vy: some(-190, -40), g: 700, r: some(1.5, 4), life: .5, c: "#FFFFFF" });
    if (w.dark) { bolt -= dt; if (bolt < -.5) bolt = some(3.4, 6); }
    for (const l of letters) if (!l.st && p.x + 15 > l.x + l.l && p.x - 12 < l.x + l.r) { const m = mid(p); if (m + 17 > l.y - l.a && m - 17 < l.y + l.d) flyLetter(l); }
    /* the dots on the way */
    const m = mid(p); comboT -= dt; if (comboT < 0) combo = 0;
    for (const d of dots) if (!d.got && Math.abs(d.x - p.x) < 38) { const Y = dy(d, p.x), a = d.x - p.x, b = Y - m; if (a * a + b * b < CATCH * CATCH) take(d, d.x, Y); }
    for (const k of hurts) {
      const X = hx(k, p.x); if (k.t === "cam" && !k.shot && p.x > X - 26) { k.shot = true; snap(k); } if (k.flash > 0) k.flash -= dt * 3;
      if ((k.t === "candle" || k.t === "n22") && !k.out && p.x > X + 4) { k.out = true; for (let i = 0; i < 4; i++) part({ x: X, y: -k.h - 4 - i * 5, vx: some(-20, 40), vy: some(-70, -30), g: -30, r: some(2, 4), life: some(.5, 1), soft: 1 }); }
    }
    spring(dt); hairStep(dt); rest(dt);
  }
  function spring(dt) { p.sqv += (-p.sq * 460 - p.sqv * 21) * dt; p.sq = clamp(p.sq + p.sqv * dt, -.34, .34); }
  function rest(dt) {   /* everything that moves without the dot */
    for (const q of parts) { q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; } parts = parts.filter(q => q.t < q.life);
    for (const l of letters) if (l.st) { l.t += dt; l.vy += 1900 * dt; l.X += l.vx * dt; l.Y += l.vy * dt; l.rot += l.vr * dt; if (l.Y > -20 && l.vy > 0 && l.b < 2 && !cur.w.air && !cur.w.mode) { l.b++; l.Y = -20; l.vy *= -.5; l.vr *= -.7; } }
    for (const b of pads) if (b.kv || b.k) { b.kv += (-b.k * 520 - b.kv * 16) * dt; b.k += b.kv * dt; if (Math.abs(b.k) + Math.abs(b.kv) < .01) b.k = b.kv = 0; }
    for (const q of pops) q.t += dt; pops = pops.filter(q => q.t < .9);
  }

  /* ==================== the picture ==================== */
  const PALS = {};
  function pal(s) {
    const k = s.i + (s.neg ? "n" : "") + (s.home ? "h" : ""); if (PALS[k]) return PALS[k];
    const c = { bg: s.neg ? s.c.fg : s.c.bg, fg: s.neg ? s.c.bg : s.c.fg }; c.soil = s.home ? c.fg : s.w.ground(c);
    c.word = s.w.sled ? mix(c.soil, "#E9A283", .3) : s.w.dark ? mix(c.soil, "#343A4E", .3) : s.w.mirror ? mix(c.soil, c.fg, .1) : mix(c.soil, c.bg, s.w.pixel ? .13 : .09); return PALS[k] = c;
  }
  function glyph(l, c) {
    fill(c.fg); x.font = "800 " + l.size + "px " + FONT; const t = () => { if (l.mir) { x.scale(-1, 1); x.fillText(l.ch, -l.adv, 0); } else x.fillText(l.ch, 0, 0); };
    if (!l.st) put(l.x, l.y, t); else put(l.X, l.Y, () => { x.translate(-l.ox, -l.oy); t(); }, l.rot);
  }
  const PAD = {
    lav(b) { put(0, 0, () => { for (let i = -5; i <= 5; i++) put(i * 3.2, 0, () => stalk(0, 0, 50 - Math.abs(i) * 2.4, Math.sin(T * 2 + i) * .25, i + 9), i * .105); fill("#FFF8BB"); rect(-20, -17, 40, 7, 3.5); poly(12, -14, 27, -24, 25, -14); poly(12, -13, 27, -4, 24, -12); }, 0, 1.12 + b.k * .5, 1.12 - b.k * .9); },
    cow(b) {   /* a pinzgauer: brown, with the white line over the back, dressed up for the way down from the alm */
      const n = Math.sin(T * 3 + b.x) * 2, B = "#7A3B22", Wt = "#FFFDF2"; put(0, 0, () => {
        fill(B); [[-34, 0], [-22, 1], [20, 1], [32, 0]].forEach(k => { fill(k[1] ? "#5E2C18" : B); rect(k[0] - 4, -24, 9, 25, 3); }); fill(B); rect(-44, -58, 86, 38, 15); fill(Wt); rect(-46, -59, 80, 9, 4.5); rect(-47, -58, 9, 26, 4); rect(-30, -27, 56, 8, 4);
        ink(Wt, 3); x.beginPath(); x.moveTo(-44, -52); x.quadraticCurveTo(-58, -40, -54 + n, -22); x.stroke();
        put(44, -58 + n * .6, () => { fill(B); rect(-8, -14, 30, 25, 9); fill("#E6B79C"); rect(12, -4, 14, 14, 6); fill("#1C1C14"); circ(8, -5, 2); circ(21, 1, 1.4); ink(Wt, 3.4); line(0, -13, -4, -22); line(9, -14, 13, -22); ["#FFF8BB", "#BAB6DE", "#E9A283", "#91B2EB", "#FFFFFF"].forEach((k, i) => { fill(k); circ(-5 + i * 5, -16 - Math.sin(i / 4 * Math.PI) * 4, 4); }); });
        fill("#FFF8BB"); put(36, -34, () => { poly(-5, 0, 5, 0, 7, 12, -7, 12); circ(0, 13, 2.4); }, n * .07);
      }, 0, 1 + b.k * .25, 1 - b.k * .5);
    }
  };
  function things(s, c, L, Q, ghost) {
    for (const z of zones) if (z.x + z.w > L && z.x < Q && s.w.glide) { for (let i = 0; i < 26; i++) { const k = mod(nz(i + 3) + T * (.32 + nz(i) * .2), 1), a = T * 3 + i * 1.7; fill(["#C9782F", "#DE8B3D", "#234C3D", "#E9A283"][i % 4]); fade(Math.sin(k * Math.PI), () => put(z.x + z.w / 2 + Math.cos(a) * z.w * .42, 120 - k * 520, () => leaf(8), a)); } }
    for (const f of floors) if (f.t && f.x + f.w > L && f.x < Q) put(f.x, f.t === "ramp" ? 0 : top(f, p.x) + (f.hx != null ? sunk(p.x - f.hx) : 0), () => ART[f.t](f, c));
    for (const b of pads) if (Math.abs(b.x - (L + Q) / 2) < (Q - L) / 2 + 90) put(b.x, 0, () => PAD[b.t](b, c));
    for (const h of hurts) { if (h.t === "cow") continue; const X = hx(h, p.x); if (X + 100 < L || X - 100 > Q) continue; put(X, hy(h, p.x), () => ART[h.t](h, c, X), 0, 1, h.up && h.t !== "garnet" ? -1 : 1); }
    for (const d of dots) if (!d.got && d.x > L - 40 && d.x < Q + 40) { const Y = dy(d, p.x) + Math.sin(T * 4 + d.x * .02) * 2.5, k = mod(T * .9 + d.x * .003, 1); fill(c.fg); circ(d.x, Y, 9); ink(c.fg, 1.6); fade(1 - k, () => circ0(d.x, Y, 9 + k * 13)); }
    fill(c.fg); for (const q of parts) { fill(q.c || c.fg); fade(clamp((1 - q.t / q.life) * 1.6, 0, q.soft ? .45 : 1), () => circ(q.x, q.y, q.r * (q.soft ? 1 + q.t * 2 : 1))); }
    if (cutHair.length) { fill(c.fg); for (const h of cutHair) put(h.x, h.y, () => lock(h.pts, 0, 5.4), h.r); }
    drawDot(c, ghost);
    for (const l of letters) if (l.st && l.Y < 900) glyph(l, c);
    if (!ghost) for (const q of pops) { fill(c.fg); fade(clamp((.9 - q.t) * 4, 0, 1), () => put(q.x, q.y - 40 * ease(q.t * 1.4), () => { x.font = "800 30px " + FONT; if (mirrored) x.scale(-1, 1); x.fillText(q.s, mirrored ? -x.measureText(q.s).width : 0, 0); }, -.09, lerp(.5, 1, ease(q.t * 7)))); }
  }
  function scissors() {   /* the big pair that comes for the hair, in grey. */
    const s = cur; if (!s.cut || s.home || p.x < s.cut - 240 || p.x > s.cut + 260) return; const u = (p.x - s.cut) / 40, k = u < 1 ? ease((u + 6) / 6.6) : 1 - ease((u - 1.6) / 3.4), m = mid(p), open2 = u < .2 ? .5 : u < 1 ? lerp(.5, .02, (u - .2) / .8) : .02 + Math.min(.3, (u - 1) * .2);
    const X = p.x - 34, Y = p.dir > 0 ? lerp(-CEIL - 160, m - 6, k) : lerp(160, m + 6, k);
    put(X, Y, () => { [1, -1].forEach(q => put(0, -10, () => { ink("#262626", 9); x.beginPath(); x.arc(q * 17, -58, 17, 0, TAU); x.stroke(); line(q * 8, -44, 0, 0); fill("#F6F6F6"); ink("#262626", 3); path([-8, -8, 8, -8, 9, 30, -q * 3, 84, -9, 30]); x.closePath(); x.fill(); x.stroke(); }, q * open2)); fill("#262626"); circ(0, -10, 6); }, 0, 1, p.dir);
  }
  let dim = null;
  function night() {   /* navy blue.: everything dark, but for the lamp, the windows and a bolt of lightning now and then */
    dim = dim || document.createElement("canvas"); const k = .25, w = Math.ceil((VW + M * 2) * k), h = Math.ceil((VH + M * 2) * k); if (dim.width !== w || dim.height !== h) { dim.width = w; dim.height = h; }
    const g = dim.getContext("2d"), flash = bolt < 0 && !still ? Math.max(0, 1 + bolt * 2) : 0, a = lerp(.95, .25, flash) * clamp((p.x - cur.x0) / 160 + (cur.w.dark ? 0 : 1), 0, 1);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h); g.fillStyle = "rgba(8,10,19," + a.toFixed(3) + ")"; g.fillRect(0, 0, w, h);
    g.setTransform(k, 0, 0, k, M * k, M * k); g.globalCompositeOperation = "destination-out"; const X = p.x - camX, Y = mid(p) - camY + GY;
    const spot = (cx, cy2, r, v) => { const q = g.createRadialGradient(cx, cy2, 0, cx, cy2, r); q.addColorStop(0, "rgba(0,0,0," + v + ")"); q.addColorStop(.55, "rgba(0,0,0," + v * .75 + ")"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.beginPath(); g.arc(cx, cy2, r, 0, TAU); g.fill(); };
    spot(X, Y, 96, .95); const n = clamp(p.vy / 2600, -.2, .24), q = g.createRadialGradient(X, Y, 10, X, Y, 400); q.addColorStop(0, "rgba(0,0,0,.95)"); q.addColorStop(.7, "rgba(0,0,0,.8)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q;
    [[.34, .16], [.31, .2], [.28, .24], [.25, .3], [.22, .36], [.19, .45], [.16, .6]].forEach(e => { g.globalAlpha = e[1]; g.beginPath(); g.moveTo(X, Y - 6); g.lineTo(X + 420, Y - 6 + 420 * Math.tan(n - e[0])); g.lineTo(X + 420, Y - 6 + 420 * Math.tan(n + e[0])); g.fill(); }); g.globalAlpha = 1;
    spot(VW * .76, G0() - 400 - camY * .2, 90, .8); for (const d of dots) if (!d.got && Math.abs(d.x - p.x) < VW) spot(d.x - camX, d.y - camY + GY, 34, .9);
    x.drawImage(dim, -M, -M, VW + M * 2, VH + M * 2);
  }
  function mist(c, w) {   /* in a gap the landscape fades into the sky: there is nothing down there */
    const g = G0(); if (w.pixel) { fill(c.bg); x.fillRect(-M, g + 8, VW + M * 2, VH + M); return; }
    const q = x.createLinearGradient(0, g - 20, 0, g + 150); q.addColorStop(0, rgba(c.bg, 0)); q.addColorStop(1, c.bg); fill(q); x.fillRect(-M, g - 20, VW + M * 2, VH + M * 2);
  }
  function type(P, col) { fill(col); x.font = P.font; for (const l of P.l) x.fillText(l[0], l[1], l[2]); }
  function scene(s, c) {
    const w = s.w, home1 = s.home; fill(c.bg); x.fillRect(-M, -M, VW + M * 2, VH + M * 2); if (!home1) { w.back(c, s); if (!w.air && !w.mode) mist(c, w); }
    x.save(); x.translate(-camX, GY - camY); const L = camX - M - 60, Q = camX + VW + M + 60, low = VH - GY + camY + M + 6;
    if (s.post) type(s.post, c.fg);
    for (const l of letters) if (!l.st && l.x + l.adv > L && l.x < Q) glyph(l, c);
    if (w.deco && !home1) for (const f of floors) if (!f.t && f.x + f.w > L && f.x < Q) w.deco(Math.max(L, f.x + 6), Math.min(Q, f.x + f.w - 12));
    x.save(); x.beginPath(); for (const f of floors) if (!f.t && f.x + f.w > L && f.x < Q) x.rect(f.x, f.y, f.w, low); fill(c.soil); x.fill(); x.clip();
    if (s.post && s.post.low) type(s.post, c.bg); for (const l of letters) if (!l.st && l.d > 5 && l.x + l.adv > L && l.x < Q) glyph(l, { fg: c.bg });   /* what hangs down from g and y goes on in the ground, in the other colour */
    if (s.c.place && !home1) { fill(c.word); x.font = "800 132px " + FONT; const u = Math.max(900, s.c.place.length * 78), a = s.x0 + 60; for (let k = Math.max(0, Math.floor((L - a) / u)); a + k * u < Q; k++) put(a + k * u, 150, () => { if (w.mirror) { x.scale(-1, 1); x.fillText(s.c.place, -x.measureText(s.c.place).width, 0); } else x.fillText(s.c.place, 0, 0); }); }
    if (w.mirror && !home1) { fade(.3, () => put(0, 0, () => things(s, c, L, Q, true), 0, 1, -1)); }
    x.restore();
    if (w.mode === 1 && !home1) { fill(c.soil); x.fillRect(L, -CEIL - VH, Q - L, VH); }
    if (w.dark && !home1) { fill("rgba(232,234,240,.4)"); for (const f of floors) if (!f.t && f.x + f.w > L && f.x < Q) x.fillRect(f.x, 0, f.w, 2.4); }
    if (w.mirror && !home1) { fill(c.fg); for (const f of floors) if (!f.t && f.x + f.w > L && f.x < Q) x.fillRect(f.x, 0, f.w, 3); }
    things(s, c, L, Q); if (s.cut) { x.beginPath(); x.rect(L, -CEIL, Q - L, CEIL); x.clip(); scissors(); } x.restore();
    if (!home1 && w.front) w.front(c); if (!home1 && w.dark) night();
  }
  /* vanilla.: the same picture, but tiny, in four colours, and then blown up */
  let tiny = null, tx2 = null, near4 = null;
  function pixels(s, c) {
    const k = Math.max(2, Math.round(S * D * 3.5)), u = k / (S * D), w = Math.ceil((VW + M * 2) / u) + 1, h = Math.ceil((VH + M * 2) / u) + 1;
    if (!tiny) { tiny = document.createElement("canvas"); tx2 = tiny.getContext("2d", { willReadFrequently: true }); } if (tiny.width !== w || tiny.height !== h) { tiny.width = w; tiny.height = h; }
    const main = x, cx = camX, cy2 = camY; camX = Math.round(camX / u) * u; camY = Math.round(camY / u) * u; x = tx2; x.setTransform(1 / u, 0, 0, 1 / u, M / u, M / u); scene(s, c); x = main; camX = cx; camY = cy2;
    const four = [c.bg, c.fg, "#E9A283", mix(c.bg, c.fg, .2), mix(c.fg, c.bg, .13)].map(hex); if (!near4) { near4 = new Uint8Array(4096); for (let i = 0; i < 4096; i++) { const r = (i >> 8) * 17, g = (i >> 4 & 15) * 17, b = (i & 15) * 17; let m = 1e9; four.forEach((q, j) => { const d = (q[0] - r) ** 2 + (q[1] - g) ** 2 + (q[2] - b) ** 2 + (j === 2 && r - g < 34 ? 1e6 : 0); if (d < m) { m = d; near4[i] = j; } }); } }
    const im = tx2.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const q = four[near4[(d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4]]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } tx2.putImageData(im, 0, 0);
    x.imageSmoothingEnabled = false; x.drawImage(tiny, -M, -M, w * u, h * u); x.imageSmoothingEnabled = true;
  }
  const inkOn = (s, c) => s.w.mode === 1 && !s.home ? c.bg : c.fg;   /* in grey. the top of the screen is the ceiling */
  /* at the top: how many dots, which of the ten of this chapter, and the two hearts */
  function hud(c) {
    const Y = SAFE + 50, a = 1 - ease(homeK * 1.6), t = String(p.n), k = hudK, row = rowNow; x.save(); x.globalAlpha = a; fill(c);
    x.font = "800 46px " + FONT; x.fillText(t, 21, Y); circ(21 + x.measureText(t).width + 9, Y - 6.6, 6.8 + k * 3.4);
    for (let i = 0; i < TEN; i++) { const X = 27 + i * 16, y = Y + 22, g = row && row[i]; if (g) circ(X, y, 4.8 + Math.max(0, 1 - (T - g) * 4) * 4); else if (g === 0) { ink(c, 1.8); fade(.75, () => line(X - 3, y, X + 3, y)); } else { ink(c, 1.5); fade(.75, () => circ0(X, y, 4)); } }
    const e = VW - (EDGE + 70) / S - 12, h = SAFE + 36 / S; for (let i = 0; i < 2; i++) { const X = e - (1 - i) * 29, full2 = i >= 2 - p.hp; put(X, h, () => { if (full2) { fill(c); love(11); } else { if (i === 1 - p.hp && heartK > .02) { fill(c); fade(heartK, () => put(0, 0, () => { love(11); }, 0, 1 + (1 - heartK) * 1.6)); } ink(c, 1.8); heart(10); fade(.6, () => x.stroke()); } }, 0, full2 && p.hp === 1 ? 1 + .09 * Math.max(0, Math.sin(T * 6)) : 1); }
    x.restore();
  }
  /* where the picture starts. at the end it slows down together with the dot and stops when the dot lands */
  const cam = () => {
    if (state !== "end") return p.x - lerp(PX, HOMEX, ease(homeK)); const P = cur.post, w = P.x - cur.x0, d = w - HOMEX + PX, k = clamp((p.x - cur.x0) / w, 0, 1); return cur.x0 - PX + w * k * (1 - k) * (1 - k) + d * k * k * (3 - 2 * k);
  };
  function draw() {
    const oy = p.y, ox = p.x; if (state === "run") { p.x += p.v * acc; if (!p.on) p.y += p.vy * acc; }   /* between two small steps, so it scrolls smoothly on every screen */
    if (state !== "dying") camX = cam();
    M = Math.abs(tilt) > .002 ? 24 + Math.max(VW, VH) * .17 : 14; const c = pal(cur), sh = still ? 0 : shake * 9;
    x.setTransform(S * D, 0, 0, S * D, 0, 0); fill(c.fg); x.fillRect(0, 0, VW, VH); x.save();
    if (sh > .05 || flip !== 1) { x.translate(VW / 2 + Math.sin(T * 91) * sh, VH / 2 + Math.cos(T * 77) * sh); x.scale(Math.abs(Math.sin(flip * Math.PI / 2)) < .02 ? .02 : Math.sin(flip * Math.PI / 2), 1); x.translate(-VW / 2, -VH / 2); }
    if (tilt) { x.translate(PX, GY); x.rotate(tilt); x.translate(-PX, -GY); }
    const bands = [];
    for (const s of segs) {
      const e = v => Math.round(v * S * D) / (S * D), a = Math.max(-M, e(s.x0 - camX)), b = Math.min(VW + M, e(s.x1 - camX)); if (b <= a) continue; bands.push([a, b, inkOn(s, pal(s))]); x.save(); x.beginPath(); x.rect(a, -M, b - a, VH + M * 2); x.clip(); if (s.w.pixel && !s.home) pixels(s, pal(s)); else scene(s, pal(s)); x.restore();
    }
    x.restore();
    const over = col => {
      if (hint && state === "run") { const a = clamp(hint.t * 4, 0, 1) * clamp((3.6 - hint.t) * 2, 0, 1); fill(col); fade(a, () => { x.font = "500 25px " + FONT; hint.l.forEach((l, i) => x.fillText(l, 22, SAFE + 118 + i * 33)); }); }
      hud(col);
    };
    if (state === "run" || state === "dying" || state === "end") {
      if (bands.length < 2 || Math.abs(flip) < 1 || Math.abs(tilt) > .02) over(inkOn(cur, c));
      else bands.forEach(q => { const a = flip < 0 ? VW - q[1] : q[0]; x.save(); x.beginPath(); x.rect(a, 0, q[1] - q[0], 260 + SAFE); x.clip(); over(q[2]); x.restore(); });
    }
    if (wipe) { x.save(); x.beginPath(); x.rect(0, 0, VW, VH); x.arc(wipe.x, wipe.y, Math.hypot(VW, VH) * ease(wipe.k), 0, TAU, true); x.clip("evenodd"); x.drawImage(wipe.c, 0, 0, VW, VH); x.restore(); }
    if (iris) { fill(iris.c); x.beginPath(); x.rect(-1, -1, VW + 2, VH + 2); x.arc(iris.x, iris.y, Math.max(0, Math.hypot(VW, VH) * iris.k * iris.k), 0, TAU, true); x.fill("evenodd"); }
    p.y = oy; p.x = ox;
  }
  let wipe = null, HOMEX = 461, EDGE = 0;
  function closeIris(then) { iris = { k: 1, d: -1, then, c: pal(cur).fg, x: clamp(p.x - camX, 20, VW - 20), y: GY - 40 }; }
  function frame(now) {
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (paused || !dt) return; advance(dt); draw(); snd.tick();
  }
  function advance(dt) {
    let q = dt; if (freeze > 0) { freeze -= dt; q = 0; } if (slowT > 0) slowT -= dt; tempo += ((slowT > 0 ? slowF : 1) - tempo) * (1 - Math.exp(-dt * 13));
    acc += q * tempo; while (acc >= STEP) { acc -= STEP; step(STEP); }
    if (guard > 0) guard -= dt; shake *= Math.exp(-dt * 7); hudK *= Math.exp(-dt * 9); heartK *= Math.exp(-dt * 3); if (hint) { hint.t += dt; if (hint.t > 3.6) hint = null; }
    homeK = state === "home" ? 1 : state === "end" ? clamp((p.x - cur.x0) / (cur.post.x - cur.x0), 0, 1) : clamp(homeK - dt / .95, 0, 1); flip = clamp(flip + (mirrored ? -1 : 1) * dt * 3.6, -1, 1); tilt += ((state === "home" || still || cur.home || !cur.w.tilt ? 0 : cur.w.tilt) - tilt) * (1 - Math.exp(-dt * 2.4)); if (Math.abs(tilt) < .001) tilt = 0;
    if (state !== "dying") { const w = cur.w, on = state === "home" || state === "end", to = on ? GY - GH : cur.home ? 0 : w.mode === 1 ? GY - CEIL / 2 - VH * .5 : w.mode === 2 ? GY - VH + Math.max(52, (VH - SKY) * .24) : Math.min(0, mid(p) + GY - 150 - SAFE); camY += (to - camY) * (1 - Math.exp(-dt * (on ? 5 : w.mode ? 3.4 : 7))); }
    if (wipe) { wipe.k += dt * 2.6; if (wipe.k >= 1) wipe = null; }
    if (iris) { iris.k += iris.d * dt * 2.7; if (iris.k <= 0 && iris.d < 0) { iris.k = 0; const f = iris.then; f(); iris.d = 1; iris.x = HOMEX; iris.y = GH - R; } else if (iris.k >= 1) iris = null; }
    if (state === "run") { camX = cam(); if (rnd() < .02) tidy(); for (const d of dots) if (!d.got && d.x < p.x - 40 && d.s.row[d.k] == null) d.s.row[d.k] = 0; }
  }
  function tidy() { const a = camX - 500, f = l => l.filter(o => o.x + (o.w || 0) > a); hurts = hurts.filter(h => hx(h, p.x) + h.w > a); floors = f(floors); pads = f(pads); dots = dots.filter(d => !d.got && d.x > a); zones = f(zones); letters = letters.filter(l => l.st ? l.t < 2.5 && l.Y < 1200 : l.x + l.adv > a); while (segs.length > 2 && segs[1].x1 < a) segs.splice(1, 1); }

  /* ==================== the leaderboard ==================== */
  /* only the whole run counts. two letters and a dot, like the logo. Nothing is sent before somebody presses "send".
     The server is the same little worker as for "leave a dot." (cloudflare/guestbook-worker.js, path /run). window.mnRunHere: a preview without a server, the list stays in this browser */
  const API = "https://mn-dots.herrnindl.workers.dev/run";
  const board = (() => {
    const sort = l => l.sort((a, b) => b.d - a.d || b.h - a.h || a.t - b.t).slice(0, 100), mine = () => { try { return JSON.parse(localStorage.getItem("mn-run-board") || "[]"); } catch (e) { return []; } };
    const clean = o => { if (!o || !Array.isArray(o.run)) throw new Error("resting"); return sort(o.run.filter(e => e && /^[A-Z]{2}$/.test(e.n) && e.d >= 0)); };
    const ask = async o => { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(API, Object.assign({ signal: c.signal, cache: "no-store" }, o)), j = await r.json().catch(() => null); if (!r.ok) throw Object.assign(new Error("no"), { why: j && j.error }); return j; } finally { clearTimeout(t); } };
    return {
      list: null, get here() { return !!window.mnRunHere; }, fresh() { this.list = null; },
      async load() { return this.list = this.here ? sort(mine()) : clean(await ask()); },
      async send(n, r) {
        if (!save.id) { const a = new Uint8Array(12); crypto.getRandomValues(a); save.id = [...a].map(v => "abcdefghijklmnopqrstuvwxyz0123456789"[v % 36]).join(""); }
        if (this.here) { const e = { n, d: r.n, c: r.i, h: r.hp, t: Date.now() }, l = sort(mine().concat(e)); try { localStorage.setItem("mn-run-board", JSON.stringify(l)); } catch (x2) {} this.list = l; return e.t; }
        const o = await ask({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ n, d: r.n, c: r.i, h: r.hp, s: r.s, p: save.id }) }); this.list = clean(o); return o.t;
      },
      place(r) { return this.list ? this.list.filter(e => e.d > r.n || e.d === r.n && e.h >= r.hp).length + 1 : 0; }
    };
  })();

  /* ==================== the screens around it ==================== */
  const PLAIN = { g: 2300, j: 800, d: 690, ground: c => c.fg };   /* where the word stands: no special rules yet */
  let GH = 560, ROOM = 400, MX = 22, me2 = "", busy = false, base = [560, 400];   /* GH: where the ground is on the start screens, ROOM: how high the big word may be */
  const LOW = () => Math.max(0, 41 * S - 8), low = () => one && /^(origin|grey)$/.test(CH[sel].id) ? LOW() : 0;   /* the g of origin. and the g and y of grey. hang into the ground, so the buttons there start a little lower */
  const ground = (g, h) => { GH = g; ROOM = h; root.style.setProperty("--gy", g * S + "px"); root.style.setProperty("--low", low() + "px"); };
  const HX = P => MX + P.w;
  function home(i, how) {
    if (how !== "fall" && how !== "land" && how !== "size") result = null;
    state = "home"; sel = i; one = i >= 0; floors = []; hurts = []; pads = []; dots = []; letters = []; zones = []; segs = []; parts = []; pops = []; cutHair = []; gs = null; hint = null; gx = 0;
    const col = one ? i : result ? result.i : 0, P = poster(one ? CH[i].name : "MN", 0); p = newDot(one ? i : 0); p.r = P.r; mirrored = false; flip = 1; tilt = 0; HOMEX = HX(P); camX = -HOMEX; camY = GY - GH; homeK = 1; tempo = 1; slowT = 0; freeze = 0; acc = 0; idle = how ? 2.4 : 1.1; press = hold = false;
    if (how === "fall") { p.y = -GH - 60; guard = .5; } if (how === "land") { p.sqv = 9; guard = .5; shake = .25; burst(0, -P.r, 12, { vy: -some(80, 300) }); }
    gx = Math.max(380, VW - HOMEX + 40); segs.push({ i: col, c: CH[col], w: PLAIN, x0: -1e9, x1: gx, home: true, post: P, row: [] }); floors.push({ x: -3000, w: 3000 + gx, y: 0 }); cur = segs[0];
    if (one) begin(i); else CH.forEach((c, k) => begin(k)); ending(one ? CH[i].name : "MN"); hairNew(); paint(); show("home", how === "fall" ? 620 : how === "land" ? 160 : 0);
  }
  function choose(i) {
    if (state !== "home" || i === sel || iris || root.dataset.view !== "home") return; const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; c.getContext("2d").drawImage(cv, 0, 0);
    home(i); wipe = { c, k: 0, x: HOMEX, y: GH - R }; idle = .05; snd.wake(); snd.song(CH[Math.max(0, i)].id); snd.get(mod(i, 6)); snd.song(null);
  }
  function go() {
    if (state !== "home" || iris || guard > 0) return; snd.wake(); state = "run"; clock = 0; got = []; was = one ? save.lv[CH[sel].id] : save.best; combo = 0; p.y = Math.min(0, p.y); p.on = p.y === 0 ? floors[0] : null; p.vy = 0; p.v = 40; p.sqv = -8; p.n = 0; p.hp = 2; why = ""; result = null; press = hold = false; rowNow = segs[1].row;
    tell(segs[1].w); snd.song(segs[1].c.id); snd.boing(); show("run"); box0.focus({ preventScroll: true });
  }
  const tell = w => { const l = hints(w), k = l.join(); if (!hint || hint.k !== k) hint = { t: 0, l, k }; };
  function rest2(v) {   /* pause */
    if (state !== "run" || paused === v) return; paused = v; if (v) snd.sleep(); else { snd.wake(); last = performance.now(); press = hold = false; slowT = .45; tempo = slowF = .15; }   /* back in slowly */ show(v ? "pause" : "run"); if (v) $(".rdon").focus({ preventScroll: true }); else box0.focus({ preventScroll: true });
  }
  function giveUp() { if (!paused) return; book(); paused = false; snd.song(null); snd.wake(); iris = null; home(sel); }

  const CSS = `
.rdr { position: fixed; left: 0; right: 0; top: -30vh; bottom: -30vh; z-index: 60; background: linear-gradient(var(--sky) 50%, var(--soil) 50%); touch-action: none; overscroll-behavior: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; animation: rdin .28s ease; }
@keyframes rdin { from { opacity: 0; } }
.rdin { position: fixed; inset: 0; overflow: hidden; outline: none; font: 500 17px/1.42 Inter, 'Helvetica Neue', Arial, sans-serif; letter-spacing: -.01em; }
.rdin canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.rdsafe { position: absolute; padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) 0 0; visibility: hidden; }
.rdin h2 { font: 800 clamp(48px, 14.4vw, 104px)/.92 Inter, sans-serif; letter-spacing: -.055em; margin: 0 0 12px; text-wrap: balance; }
.rdin .rule h2 { font-size: clamp(38px, 10.6vw, 84px); line-height: .96; letter-spacing: -.05em; }
.rdin p { margin: 0; }
.rdtop { position: absolute; z-index: 5; top: calc(16px + env(safe-area-inset-top, 0px)); right: calc(16px + env(safe-area-inset-right, 0px)); display: flex; gap: 10px; color: var(--ink); }
.rdb { box-sizing: border-box; width: 40px; height: 40px; border-radius: 50%; border: 1.5px solid currentColor; background: none; color: inherit; padding: 0; display: grid; place-items: center; cursor: pointer; position: relative; transition: background-color .2s ease, color .2s ease, scale .18s ease; }
.rdb::before { content: ""; position: absolute; inset: -6px; }
.rdb svg { width: 20px; height: 20px; display: block; }
.rdb[aria-pressed="false"] .wv { display: none; } .rdb[aria-pressed="true"] .no { display: none; }
.rdhead { position: absolute; z-index: 2; left: var(--mx); right: var(--mx); top: calc(68px + env(safe-area-inset-top, 0px)); color: var(--ink); pointer-events: none; }
.rdfoot, .rdname { position: absolute; z-index: 2; left: 0; right: 0; top: calc(var(--gy) + 20px + var(--low, 0px)); padding: 0 var(--mx) calc(14px + env(safe-area-inset-bottom, 0px)); color: var(--sky); flex-direction: column; align-items: flex-start; gap: 16px; }
.rdbtns { display: flex; flex-wrap: wrap; gap: 10px; }
.rdgo { border: 0; border-radius: 999px; background: var(--sky); color: var(--soil); font: 800 18px/1.1 Inter, sans-serif; letter-spacing: -.02em; padding: 14px 24px 15px; cursor: pointer; white-space: nowrap; transition: box-shadow .22s cubic-bezier(.2,.7,.2,1), background-color .2s ease, color .2s ease, opacity .2s ease, scale .18s ease; }
.rdgo.alt { background: none; color: var(--sky); box-shadow: inset 0 0 0 1.5px currentColor; }
.rdgo:disabled { opacity: .35; cursor: default; }
.rdway { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px 0; width: 100%; max-width: 460px; }
.rdway button { background: none; border: 0; padding: 0; color: inherit; font: inherit; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 8px; transition: scale .18s ease; }
.rdway button:first-child { grid-column: 1; }
.rdway b { box-sizing: border-box; position: relative; width: 44px; height: 44px; border-radius: 50%; background: var(--c); color: var(--t); display: grid; place-items: center; box-shadow: 0 0 0 1px var(--ring); transition: box-shadow .2s ease; }
.rdway b svg { width: 25px; height: 25px; display: block; position: relative; }
.rdway b em { font: 500 17px/1 'Bodoni Moda', Didot, Georgia, serif; letter-spacing: 0; position: relative; }
.rdway .ten b { background: none; box-shadow: none; } .rdway b .sc { position: absolute; inset: -3px; width: 50px; height: 50px; fill: var(--c); stroke: var(--ring); stroke-width: 1; }
.rdway button[aria-pressed="true"] b { box-shadow: 0 0 0 3px var(--soil), 0 0 0 5px var(--sky); } .rdway .ten[aria-pressed="true"] b { box-shadow: 0 0 0 5px var(--soil), 0 0 0 7px var(--sky); }
.rdway i { font: 500 13px/1 Inter, sans-serif; font-style: normal; height: 13px; font-variant-numeric: tabular-nums; }
.rdkeys { display: grid; grid-template-columns: repeat(9, 1fr); gap: 5px; width: 100%; max-width: 480px; }
.rdkeys button { border: 0; border-radius: 9px; background: var(--key); color: inherit; height: 40px; padding: 0; font: 500 19px/1 Inter, sans-serif; cursor: pointer; display: grid; place-items: center; transition: scale .12s ease, background-color .15s ease; }
.rdkeys svg { width: 22px; height: 22px; }
.rdsmall { font-size: 13px; line-height: 1.4; max-width: 440px; } .rdsmall a { color: inherit; }
.rdstop, .rdlist { position: absolute; z-index: 3; inset: 0; flex-direction: column; background: var(--veil); color: var(--ink); }
.rdstop { justify-content: center; align-items: flex-start; gap: 20px; padding: 0 var(--mx); }
.rdlist { box-sizing: border-box; padding: calc(68px + env(safe-area-inset-top, 0px)) var(--mx) calc(18px + env(safe-area-inset-bottom, 0px)); align-items: flex-start; gap: 14px; background: var(--sky); }
.rdlist h2 { font-size: clamp(42px, 12.4vw, 84px); margin: 0; }
.rdrows { flex: 1 1 auto; min-height: 0; width: 100%; max-width: 480px; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; -webkit-overflow-scrolling: touch; margin: 0; padding: 0; list-style: none; }
.rdrows li { display: grid; grid-template-columns: 40px 1fr auto; align-items: center; height: 50px; padding: 0 14px 0 6px; border-top: 1.5px solid var(--rule); font-variant-numeric: tabular-nums; }
.rdrows li:last-child { border-bottom: 1.5px solid var(--rule); }
.rdrows .nr { text-align: center; opacity: .7; font-size: 15px; } .rdrows .nm { font: 500 31px/1 'Bodoni Moda', Didot, Georgia, serif; display: flex; align-items: baseline; gap: 3px; } .rdrows .nm i { width: 8px; height: 8px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 1px var(--rule); }
.rdrows .dn { font: 800 22px/1 Inter, sans-serif; letter-spacing: -.03em; }
.rdrows li.me { background: var(--ink); color: var(--sky); border-color: var(--ink); border-radius: 12px; } .rdrows li.me + li { border-color: transparent; } .rdrows li.me .nr { opacity: 1; }
.rdrows li.say { display: block; height: auto; border: 0; padding: 0; } .rdrows li:not(.say) + .say { padding-top: 12px; font-size: 15px; }
:is(.rdstop, .rdlist) .rdgo { background: var(--ink); color: var(--sky); } :is(.rdstop, .rdlist) .rdgo.alt { background: none; color: var(--ink); }
.rdin :is(.rdhead, .rdfoot, .rdname, .rdstop, .rdlist, .rdpause, .rdsnd, .rdx) { display: none; }
.rdr[data-view="home"] .rdhead, .rdr[data-view="name"] .rdhead { display: block; }
.rdr[data-view="home"] .rdfoot, .rdr[data-view="name"] .rdname, .rdr[data-view="pause"] .rdstop, .rdr[data-view="list"] .rdlist { display: flex; }
.rdr:not([data-view="run"], [data-view=""]) :is(.rdsnd, .rdx), .rdr[data-view="run"] .rdpause { display: grid; }
.rdr:is([data-view="home"], [data-view="name"]) :is(.rdhead, .rdfoot, .rdname) { animation: rdup .45s cubic-bezier(.2,.7,.2,1) both; } .rdr.wait :is(.rdhead, .rdfoot) { visibility: hidden; animation: none !important; }
.rdr[data-view="list"] .rdlist { animation: rdin .2s ease; }
@keyframes rdup { from { opacity: 0; transform: translateY(10px); } }
.rdin :is(button, a, .rdrows):focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
@media (hover: hover) { .rdb:hover { background: var(--ink); color: var(--sky); } .rdgo:not(.alt):not(:disabled):hover { box-shadow: 0 0 0 4px var(--sky); } .rdgo.alt:hover { background: var(--sky); color: var(--soil); } :is(.rdstop, .rdlist) .rdgo:not(.alt):hover { box-shadow: 0 0 0 4px var(--ink); } :is(.rdstop, .rdlist) .rdgo.alt:hover { background: var(--ink); color: var(--sky); } .rdway button:hover { scale: 1.1; } .rdkeys button:hover { background: var(--sky); color: var(--soil); } }
.rdin button:not(:disabled):active { scale: .94; }
@media (max-height: 600px) and (max-width: 699px) { .rdhead { top: calc(58px + env(safe-area-inset-top, 0px)); font-size: 15px; } .rdin h2 { font-size: 44px; margin-bottom: 6px; } .rdin .rule h2 { font-size: 34px; } .rdfoot, .rdname { top: calc(var(--gy) + 14px + var(--low, 0px)); gap: 12px; } .rdgo { padding: 11px 20px 12px; font-size: 17px; } .rdway { gap: 5px 0; } .rdway b { width: 38px; height: 38px; } .rdway b .sc { width: 44px; height: 44px; } .rdkeys button { height: 34px; } }
@media (min-width: 700px) { .rdhead { top: calc(40px + env(safe-area-inset-top, 0px)); font-size: 20px; } .rdway { grid-template-columns: repeat(12, 1fr); max-width: 720px; } .rdlist { padding-top: 40px; } .rdkeys { grid-template-columns: repeat(14, 1fr); max-width: 760px; } }
@media (min-width: 1000px) and (min-height: 521px) { .rdfoot { flex-direction: row; align-items: center; justify-content: space-between; gap: 34px; } .rdway { flex: 1 1 640px; max-width: 760px; } .rdbtns { flex-wrap: nowrap; } }
@media (max-height: 520px) and (min-width: 560px) { .rdin h2, .rdin .rule h2 { font-size: 38px; margin-bottom: 6px; } .rdhead { left: calc(var(--dot) + 46px); right: 130px; top: calc(16px + env(safe-area-inset-top, 0px)); font-size: 15px; line-height: 1.34; } .rdfoot, .rdname { top: calc(var(--gy) + 12px + var(--low, 0px)); gap: 10px; padding-bottom: calc(8px + env(safe-area-inset-bottom, 0px)); } .rdgo { padding: 9px 20px 10px; font-size: 16px; } .rdway { grid-template-columns: repeat(12, 1fr); max-width: 660px; } .rdway button { gap: 6px; } .rdway b { width: 36px; height: 36px; } .rdway b .sc { width: 42px; height: 42px; } .rdway b svg { width: 21px; height: 21px; } .rdkeys { grid-template-columns: repeat(14, 1fr); } .rdkeys button { height: 32px; } .rdlist { padding: 14px calc(var(--mx) + 40px) 10px var(--mx); gap: 8px; } .rdlist h2 { font-size: 34px; } .rdrows li { height: 38px; } .rdrows .nm { font-size: 25px; } }
@media (prefers-reduced-motion: reduce) { .rdr, .rdr * { animation: none !important; transition: none !important; } }`;
  const SVG = q => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + q + "</svg>";
  const FLAME = '<path d="M12 21.200c-4 0-6.900-2.800-6.900-6.600 0-2.700 1.400-4.400 2.600-6 .5 1.300 1.100 2.100 2.100 2.600-.3-3.600.9-6.700 4-8.700-.1 2.500 1 3.900 2.500 5.500 1.500 1.600 2.600 3.500 2.600 6.200 0 4.100-2.900 7-6.900 7z"/><path d="M12 21.200c-1.700 0-2.800-1.200-2.800-2.800 0-1.700 1.300-2.600 2.300-4.300 1.900 1.200 3.300 2.600 3.300 4.300 0 1.600-1.100 2.800-2.800 2.800z"/>';   /* the flame from red. */
  const SCALLOP = (() => { const n = 16, r = 21.4, b = r * Math.sin(Math.PI / n) * 1.02, q = i => (25 + r * Math.cos(i / n * TAU)).toFixed(2) + " " + (25 + r * Math.sin(i / n * TAU)).toFixed(2); let d = "M" + q(0); for (let i = 1; i <= n; i++) d += "A" + b.toFixed(2) + " " + b.toFixed(2) + " 0 0 1 " + q(i); return '<svg class="sc" viewBox="0 0 50 50" aria-hidden="true"><path d="' + d + 'z"/></svg>'; })();
  const rgba = (h, a) => "rgba(" + hex(h).join(",") + "," + a + ")";
  const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  const btn = (s, fn, alt) => { const b = el("button", "rdgo" + (alt ? " alt" : ""), s); b.type = "button"; b.onclick = fn; return b; };
  let meta = null, metaWas = "", back = null, waited = 0, rowNow = null, clock = 0;

  function paint() {   /* the colours of the page around the picture */
    if (!root || !cur) return; const c = pal(cur), h = cur.home, w = cur.w, sky = !h && w.mode === 1 ? c.soil : !h && w.dark ? "#11141F" : c.bg, st = root.style;
    st.setProperty("--sky", sky); st.setProperty("--soil", !h && (w.air || w.mode === 2) ? (w.air ? c.bg : "#FFF8BB") : c.soil); st.setProperty("--ink", inkOn(cur, c)); st.setProperty("--ring", rgba(c.bg, .55)); st.setProperty("--key", rgba(c.bg, .16)); st.setProperty("--rule", rgba(inkOn(cur, c), .22)); st.setProperty("--veil", rgba(sky, .9)); if (meta) meta.content = sky;
  }
  function show(v, wait) {
    if (!root) return; clearTimeout(waited); root.dataset.view = v; root.classList.toggle("wait", !!wait); if (wait) waited = setTimeout(() => { if (root) { root.classList.remove("wait"); aim(); } }, wait);
    if (v === "home" || v === "list") ground(...base); if (v === "home") texts(); paint(); if (v === "home" && !wait) aim();
  }
  const aim = () => { const b = root && root.dataset.view === "home" && $(".rdbtns .rdgo"); if (b && !root.contains(document.activeElement && document.activeElement.closest(".rdway"))) b.focus({ preventScroll: true }); };   /* so that the space bar and enter work */
  const say = (q, l) => { q.textContent = ""; l.forEach(t => { if (t) q.append(el("p", "", t)); }); };
  function texts() {
    const r = result, l = de() ? 1 : 0, w = one ? WORLD[CH[sel].id] : null, n = one ? (sel + 1 < CH.length ? sel + 1 : -1) : null, b = $(".rdbtns"), mine = one && save.lv[CH[sel].id];
    $(".rdhead").classList.toggle("rule", !r && one); $(".rdhead h2").textContent = r ? r.n + " " + tx(r.n === 1 ? "dot" : "dots") : one ? w.rule[l] : tx("title");
    const best = v => v > 0 ? tx(v === 1 ? "best1" : "best", v) : "", miss = r ? TEN - r.n : 0;
    say($(".rdlines"), !r ? one ? tx("fresh").concat(best(mine)) : allFull() ? [tx("fire")].concat(tx("lead").slice(1)) : tx("lead")
      : one ? [r.done ? miss === 0 ? tx("ten") : miss === 1 ? tx("one") : tx("some", miss) : (WHY[r.why] || WHY.fall)[l], r.rec && r.old != null ? tx("record") : r.old > r.n ? best(r.old) : ""]
      : [r.done ? tx("whole") : tx(r.i ? "made" : "inside", CH[r.i].name), r.done ? "" : (WHY[r.why] || WHY.fall)[l], r.rec ? tx("record") : best(save.best)]);
    const next = () => { choose(n); if (n >= 0) { guard = 0; go(); } }, nx = () => tx("next", n < 0 ? "MN." : CH[n].name); b.textContent = "";
    if (one) { if (r && r.done) b.append(btn(nx(), next), btn(tx("again"), go, true)); else if (r) b.append(btn(tx("again"), go), btn(nx(), next, true)); else b.append(btn(tx("start"), go)); }
    else b.append(btn(tx(r ? "again" : "start"), go), btn(tx("board"), () => r && !r.sent && r.n > save.d ? name() : list(), true));
    way();
  }
  function way() {   /* all levels: MN. is the whole run */
    const w = $(".rdway"), st = window.mnStamps, had = w.contains(document.activeElement); w.textContent = "";
    for (let i = -1; i < CH.length; i++) {
      const c = CH[Math.max(0, i)], b = el("button", i >= 0 && full(i) || i < 0 && save.best === ALL ? "ten" : ""), q = el("b"), n = i < 0 ? save.best : save.lv[c.id], k = st && st.chapters.filter(z => z[0] === c.id)[0], label = i < 0 ? "MN." : c.name; b.type = "button"; b.style.setProperty("--c", c.bg); b.style.setProperty("--t", c.fg);
      q.innerHTML = (b.className ? SCALLOP : "") + (i < 0 ? "<em>MN.</em>" : i === RED ? SVG(FLAME) : k ? SVG(st.icon[k[6]]) : ""); b.append(q, el("i", "", n > 0 ? n : "")); b.title = label; b.setAttribute("aria-label", label + (n > 0 ? " " + n + " / " + (i < 0 ? ALL : TEN) : "")); b.setAttribute("aria-pressed", String(i === sel)); b.onclick = () => choose(i); w.append(b);
    }
    if (had) w.children[sel + 1].focus({ preventScroll: true });
  }
  /* two letters: the big M and N become the letters of whoever played */
  function name() {
    if (state !== "home" || !result) return; me2 = save.me; busy = false; const k = $(".rdkeys"); k.textContent = ""; [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].forEach(c => { const b = el("button", "", c); b.type = "button"; b.onclick = () => letter(c); k.append(b); });
    const d = el("button"); d.type = "button"; d.innerHTML = SVG('<path d="M9 6h11v12H9l-5.500-6z"/><path d="M12.500 9.800l4.400 4.400M16.900 9.800l-4.400 4.400"/>'); d.setAttribute("aria-label", tx("del")); d.title = tx("del"); d.onclick = () => letter(""); k.append(d);
    const b = $(".rdname .rdbtn2"), s = $(".rdname .rdsmall"); b.textContent = ""; b.append(btn(tx("send"), send), btn(tx("back"), () => { show("home"); stand("MN"); }, true)); s.textContent = "";
    if (board.here) s.textContent = tx("here"); else { s.append(tx("saved")); const a = el("a", "", "datenschutz"); a.href = "datenschutz.html"; a.target = "_blank"; s.append(a, "."); }
    $(".rdhead").classList.remove("rule"); say($(".rdlines"), ["", tx("letters")].map(t => t || "\u00a0")); show("name"); ground(...room(".rdname")); letter(null); const r = result; board.load().then(() => { if (root && root.dataset.view === "name" && r === result) say($(".rdlines"), [tx("place", board.place(r)) + ".", tx("letters")]); }).catch(() => {});
  }
  const stand = t => { const P = poster(t, 0); cur.post = P; };
  function letter(c) { if (busy) return; if (c === "") me2 = me2.slice(0, -1); else if (c) { me2 = me2.length === 2 ? c : me2 + c; snd.wake(); snd.get(me2.length * 2); idle = .02; } stand((me2 + "??").slice(0, 2)); $(".rdname .rdgo").disabled = me2.length < 2; }
  function send() {
    if (me2.length < 2 || busy || !result) return; busy = true; const r = result, b = $(".rdname .rdgo"); b.disabled = true; save.me = me2;
    board.send(me2, r).then(t => { busy = false; r.sent = t; save.t = t; save.d = Math.max(save.d, r.n); keep(); snd.stamp(); if (root) { list(t); stand("MN"); } }).catch(e => { busy = false; if (!root) return; b.disabled = false; say($(".rdlines"), e && e.why === "letters" ? [tx("other")] : e && e.why === "enough" ? [tx("enough")] : tx("rest")); });
  }
  function list(t) {
    if (state !== "home") return; const u = $(".rdrows"), b = $(".rdlist .rdbtn2"), mark = t || save.t, r0 = result; $(".rdlist h2").textContent = tx("board") + "."; b.textContent = "";
    b.append(btn(tx(result ? "again" : "start"), () => { show("home"); go(); }), btn(tx("back"), () => show("home"), true));
    const talk = l => { u.textContent = ""; l.forEach(s => u.append(el("li", "say", s))); }, fillIn = () => {
      const l = board.list; if (!l.length) { talk(tx("empty")); return; } u.textContent = "";
      l.forEach((e, i) => { const q = el("li", e.t === mark ? "me" : ""), m = el("span", "nm", e.n), o = el("i"); o.style.setProperty("--c", (CH[e.c] || CH[0]).bg); m.append(o); q.append(el("span", "nr", i + 1), m, el("span", "dn", e.d)); q.title = (CH[e.c] || CH[0]).name; u.append(q); });
      if (board.here) u.append(el("li", "say", tx("here"))); const y = u.querySelector(".me"); if (y) u.scrollTop = y.offsetTop - u.offsetTop - u.clientHeight / 2 + 25;
    };
    show("list"); b.firstChild.focus({ preventScroll: true }); if (t) fillIn(); else { talk([tx("wait")]); board.load().then(() => { if (root && r0 === result) fillIn(); }).catch(() => { if (root) talk(tx("rest")); }); }
  }
  function sounds() { const b = $(".rdsnd"); b.setAttribute("aria-pressed", String(snd.on)); b.setAttribute("aria-label", tx("sound")); b.title = tx("sound"); }
  /* how much room the words above and the buttons below need: the height of the ground and the size of the big word follow from that */
  function measure() {
    const v = root.dataset.view, h = $(".rdhead"), rule = h.classList.contains("rule"); h.classList.remove("rule"); root.dataset.view = "home"; $(".rdhead h2").textContent = "10"; say($(".rdlines"), ["a", "b", "c"]); $(".rdbtns").textContent = ""; $(".rdbtns").append(btn("a", null)); way();
    base = room(".rdfoot"); ground(...base); root.dataset.view = v; h.classList.toggle("rule", rule);
  }
  function room(q) { const wide = W > 560 && H <= 520, h = $(".rdhead"), g = Math.round(Math.min(GY, VH - ($(q).offsetHeight + LOW() + (wide ? 12 : H < 600 ? 14 : 20)) / S)); return [g, wide ? g - 26 : g - (h.offsetTop + h.offsetHeight) / S - 22]; }
  function size() {
    if (!root) return; W = box0.clientWidth || innerWidth; H = box0.clientHeight || innerHeight; D = Math.min(2, window.devicePixelRatio || 1); S = Math.min(W / 500, H / 600, 1.6); VW = W / S; VH = H / S; const e = getComputedStyle($(".rdsafe"));
    PX = VW < 700 ? VW * .22 : Math.min(VW * .24, 320); GY = Math.round(VH * (VH > VW ? .68 : .73)); SAFE = (parseFloat(e.paddingTop) || 0) / S; EDGE = parseFloat(e.paddingRight) || 0; MX = VW < 700 ? 22 : 56;
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); root.style.setProperty("--mx", MX * S + "px"); measure(); root.style.setProperty("--dot", (MX + 456) * S + "px");
    const e2 = segs && segs[segs.length - 1]; if (state !== "home" && e2 && e2.end) e2.post = poster(one ? CH[sel].name : "MN", e2.post.x);   /* turned over while playing */
    if (state === "home") { const v = root.dataset.view; home(sel, "size"); if (v === "name") name(); else if (v === "list") list(); }
  }
  const fingers = new Set();
  const onBtn = e => e.target && e.target.closest && e.target.closest("button, a, .rdrows");
  const can = () => state === "home" && root.dataset.view === "home" && !root.classList.contains("wait") && guard <= 0;
  function down(e) { if (e.button > 0 || onBtn(e)) return; e.preventDefault(); fingers.add(e.pointerId); if (paused) return; if (state === "run") press = hold = true; else if (can() && e.clientY < GH * S) go(); }
  function up(e) { fingers.delete(e.pointerId); if (!fingers.size) hold = false; }
  function touch0(e) { if (!onBtn(e) && e.cancelable) e.preventDefault(); }
  function key(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key, v = root.dataset.view;
    if (k === "Escape") { e.preventDefault(); if (state === "run" && !paused) rest2(true); else if (v === "name" || v === "list") { show("home"); if (!one) stand("MN"); } else leave(); return; }
    if (k === "Tab") { const l = [...root.querySelectorAll("button:not(:disabled), a")].filter(b => b.offsetParent); if (!l.length) return; e.preventDefault(); const i = l.indexOf(document.activeElement); l[mod(i + (e.shiftKey ? -1 : 1), l.length)].focus(); return; }
    if (v === "name") { if (/^[a-z]$/i.test(k)) letter(k.toUpperCase()); else if (k === "Backspace") letter(""); else if (k === "Enter" && !(e.target.closest && e.target.closest(".rdname a, .alt"))) { e.preventDefault(); send(); } return; }
    if (v === "list") return;
    if ((k === "ArrowLeft" || k === "ArrowRight") && can()) { e.preventDefault(); choose(mod(sel + 1 + (k === "ArrowLeft" ? -1 : 1), CH.length + 1) - 1); return; }
    if (k === "p" || k === "P") { rest2(!paused); return; }
    if (![" ", "ArrowUp", "ArrowDown", "w", "W", "Enter"].includes(k)) return; if ((k === " " || k === "Enter") && onBtn(e)) { if (e.repeat) e.preventDefault(); return; }
    e.preventDefault(); if (e.repeat) return; if (paused) rest2(false); else if (state === "run") press = hold = true; else if (can()) go();
  }
  function keyup(e) { if ([" ", "ArrowUp", "ArrowDown", "w", "W", "Enter"].includes(e.key)) hold = false; }
  const away = () => { if (document.hidden) rest2(true); }, blur = () => rest2(true);
  let onleave = null;
  function leave() { const f = onleave; close(); if (f) f(); }

  function open(o) {
    if (root) return; onleave = o && o.onclose || null; back = document.activeElement; still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.getElementById("rdcss")) { const s = document.createElement("style"); s.id = "rdcss"; s.textContent = CSS; document.head.append(s); }
    if (!window.mnStamps && !document.getElementById("rdst")) { const s = document.createElement("script"); s.id = "rdst"; s.src = "stamps.js?v=20261223b"; s.onload = () => { if (root && state === "home") way(); }; document.head.append(s); }
    root = document.createElement("div"); root.className = "rdr"; root.dataset.notr = root.dataset.nosp = root.dataset.nolink = ""; root.dataset.view = ""; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", tx("title"));
    root.innerHTML = '<div class="rdin" tabindex="-1"><i class="rdsafe"></i><canvas></canvas><div class="rdhead" aria-live="polite"><h2></h2><div class="rdlines"></div></div><div class="rdfoot"><div class="rdbtns"></div><div class="rdway" role="group"></div></div>' +
      '<div class="rdname"><div class="rdkeys"></div><div class="rdbtns rdbtn2"></div><p class="rdsmall"></p></div><div class="rdlist"><h2></h2><ol class="rdrows" tabindex="0"></ol><div class="rdbtns rdbtn2"></div></div><div class="rdstop"><h2></h2><div class="rdbtns rdbtn2"></div></div>' +
      '<div class="rdtop"><button type="button" class="rdb rdsnd">' + SVG('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="wv" d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.500a7.800 7.800 0 0 1 0 11"/><path class="no" d="M16 9.500l5 5M21 9.500l-5 5"/>') + '</button><button type="button" class="rdb rdpause">' + SVG('<path d="M9 6.500v11M15 6.500v11"/>') + '</button><button type="button" class="rdb rdx">' + SVG('<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>') + "</button></div></div>";
    box0 = $(".rdin"); cv = $("canvas"); x = cv.getContext("2d", { alpha: false }); cv.setAttribute("aria-hidden", "true"); $(".rdstop h2").textContent = tx("paused"); const on = btn(tx("on"), () => rest2(false)); on.classList.add("rdon"); $(".rdstop .rdbtn2").append(on, btn(tx("back"), giveUp, true)); $(".rdx").setAttribute("aria-label", tx("close")); $(".rdx").title = tx("close"); $(".rdpause").setAttribute("aria-label", tx("pause"));
    root.style.setProperty("--sky", CH[0].bg); root.style.setProperty("--soil", CH[0].bg); document.body.append(root); Object.assign(document.documentElement.style, { overflow: "hidden", scrollbarGutter: "auto" });
    meta = document.querySelector('meta[name="theme-color"]'); metaWas = meta ? meta.content : ""; if (meta) { meta.dataset.chapter = "1"; meta.content = CH[0].bg; }
    $(".rdx").onclick = leave; $(".rdpause").onclick = () => rest2(true); $(".rdsnd").onclick = () => { snd.set(!snd.on); sounds(); if (snd.on && !paused) setTimeout(() => snd.get(2), 60); }; sounds();
    box0.addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("pointercancel", up); box0.addEventListener("touchstart", touch0, { passive: false }); box0.addEventListener("touchmove", touch0, { passive: false }); box0.addEventListener("contextmenu", noMenu);
    addEventListener("keydown", key); addEventListener("keyup", keyup); addEventListener("resize", size); document.addEventListener("visibilitychange", away); addEventListener("blur", blur);
    const f = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("800 150px Inter", "origin."), document.fonts.load("500 25px Inter", "tap"), document.fonts.load("500 242px 'Bodoni Moda'", "MN")]) : Promise.resolve();
    const me = root, begin2 = () => { if (root !== me || state) return; state = "home"; result = null; sel = -1; size(); last = performance.now(); raf = requestAnimationFrame(frame); };
    f.catch(() => {}).then(begin2); setTimeout(begin2, 1500);   /* a slow connection: start with the fonts that are there */
  }
  const noMenu = e => e.preventDefault();
  function close() {
    if (!root) return; if (state === "run") book(); cancelAnimationFrame(raf); clearTimeout(waited); snd.song(null); snd.sleep(); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("keydown", key); removeEventListener("keyup", keyup); removeEventListener("resize", size); document.removeEventListener("visibilitychange", away); removeEventListener("blur", blur);
    root.remove(); root = null; state = ""; paused = false; iris = wipe = null; cur = null; fingers.clear(); Object.assign(document.documentElement.style, { overflow: "", scrollbarGutter: "" }); if (meta) { delete meta.dataset.chapter; meta.content = metaWas; } if (back && back.focus) try { back.focus({ preventScroll: true }); } catch (e) {}
  }
  window.mnRun = { open, close, get playing() { return !!root; } };
})();
