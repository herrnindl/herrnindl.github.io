/* Tap the MN. logo five times (on every page): dots burst out of the logo and gather into one big "MN.".
   The letters carry the ten chapters, origin. on the left to ember. on the right; the dot is red.
   It stays as long as you like: an ✕ at the top right (or Escape) lets the dots fall away.
   The logo is sampled on one fixed grid, so it looks exactly the same on a phone and on a computer, only bigger or smaller.
   On the small pages one tap still goes to the start page, after a short wait, so quick taps can be counted.
   The start page calls window.mnEgg() itself (it also listens for the word "bananaleclerc").
   Also adds the small hint line at the bottom of the page. */
(function () {
  if (window.mnEgg) return;
  var de = false; try { de = localStorage.getItem("mn-lang") === "de"; } catch (e) {}
  var st = document.createElement("style");
  st.textContent = ".egg{position:fixed;left:0;right:0;top:-30vh;bottom:-30vh;z-index:70;touch-action:none;overscroll-behavior:none}" +   /* past the phone's bars, like the red. burn */
    ".egg .eggin{position:fixed;inset:0;overflow:hidden}" +
    ".egg i{position:absolute;border-radius:50%;will-change:transform,opacity}" +
    ".egg .eggx{position:absolute;top:calc(14px + env(safe-area-inset-top,0px));right:calc(14px + env(safe-area-inset-right,0px));width:46px;height:46px;border-radius:50%;border:0;padding:0;display:grid;place-items:center;background:var(--fg,#1C1C14);color:var(--bg,#FFF8BB);font:500 18px/1 Inter,'Helvetica Neue',Arial,sans-serif;cursor:pointer;opacity:0;-webkit-tap-highlight-color:transparent}" +
    ".egg .eggx:focus-visible{outline:2px solid var(--fg,#1C1C14);outline-offset:3px}" +
    ".eggnote{display:block;flex-basis:100%;margin-top:6px;font-size:11px;letter-spacing:.14em;opacity:.6}";
  document.head.appendChild(st);
  /* the ten chapters, oldest to newest, left to right: origin. white. baby blue. lavendel. navy blue. grey. vanilla. vanilla. II ber. ember. · the dot: red. */
  var COLS = ["#000000", "#FFFFFF", "#91B2EB", "#BAB6DE", "#343A4E", "#A9A9A9", "#FFF8BB", "#B8B05F", "#B8C98B", "#E9A283"], RED = /\/web(\.html)?$/.test(location.pathname) ? getComputedStyle(document.body).color : "#B3202A";   /* made by MN.: no red. at all, the dot keeps the text colour */
  var calm = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };
  var FONT = "'Bodoni Moda', 'Didot', 'Bodoni 72', Georgia, serif";

  /* the dots of the logo, on a fixed grid of 60 columns: the same picture on every screen.
     Each letter is drawn on its own with the logo's letter spacing (.06em), then every grid cell
     that is at least about a quarter ink becomes a dot. */
  var GRID = null;
  function grid() {
    if (GRID) return GRID;
    var fs = 400, sp = fs * .06, c = document.createElement("canvas"), g = c.getContext("2d");
    g.font = "500 " + fs + "px " + FONT;
    var ws = ["M", "N", "."].map(function (ch) { return g.measureText(ch).width; });
    var pad = fs * .08, W = Math.ceil(ws[0] + ws[1] + ws[2] + sp * 2 + pad * 2), H = Math.ceil(fs * 1.05);
    c.width = W; c.height = H; g = c.getContext("2d");
    g.font = "500 " + fs + "px " + FONT; g.textBaseline = "alphabetic"; g.fillStyle = "#000"; g.strokeStyle = "#000"; g.lineJoin = "round";
    var base = H * .86, x = pad, xs = [];
    ["M", "N", "."].forEach(function (ch, k) { xs.push(x); g.fillText(ch, x, base); x += ws[k] + sp; });
    /* the ink box */
    var d = g.getImageData(0, 0, W, H).data, x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) if (d[(yy * W + xx) * 4 + 3] > 100) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    var cols = 60, cell = (x1 - x0 + 1) / cols;
    /* thin bodoni hairlines get a little body, so they still catch dots */
    g.lineWidth = cell * .55; x = pad; ["M", "N", "."].forEach(function (ch, k) { g.strokeText(ch, x, base); x += ws[k] + sp; });
    d = g.getImageData(0, 0, W, H).data;
    var rows = Math.ceil((y1 - y0 + 1) / cell), pts = [], dotX = xs[2] - sp * .5;
    for (var r = 0; r < rows; r++) for (var q = 0; q < cols; q++) {
      var hit = 0, n = 0;
      for (var sy = 0; sy < 5; sy++) for (var sx = 0; sx < 5; sx++) {
        var px = Math.floor(x0 + (q + (sx + .5) / 5) * cell), py = Math.floor(y0 + (r + (sy + .5) / 5) * cell);
        if (px < W && py < H) { n++; if (d[(py * W + px) * 4 + 3] > 110) hit++; }
      }
      if (n && hit / n >= .26) pts.push({ q: q, r: r, red: x0 + (q + .5) * cell > dotX });
    }
    /* the dot: a perfectly round, symmetric circle of red dots, as big as the logo's dot (sampling the glyph left it lopsided) */
    pts = pts.filter(function (p) { return !p.red; });
    var bx0 = W, bx1 = 0, by0 = H, by1 = 0, dd = g.getImageData(0, 0, W, H).data;
    for (var yy2 = 0; yy2 < H; yy2++) for (var xx2 = Math.ceil(dotX); xx2 < W; xx2++) if (dd[(yy2 * W + xx2) * 4 + 3] > 110) { if (xx2 < bx0) bx0 = xx2; if (xx2 > bx1) bx1 = xx2; if (yy2 < by0) by0 = yy2; if (yy2 > by1) by1 = yy2; }
    if (bx1 > bx0) {
      var n = Math.max(3, Math.round(((bx1 - bx0) + (by1 - by0)) / 2 / cell)), half = n % 2 ? .5 : 0;
      var ccx = Math.round((bx0 + bx1) / 2 / cell - x0 / cell - half) + half, ccy = Math.round((by0 + by1) / 2 / cell - y0 / cell - half) + half, R = n / 2 - .2;
      for (var r2 = Math.floor(ccy - n / 2); r2 <= Math.ceil(ccy + n / 2); r2++) for (var q2 = Math.floor(ccx - n / 2); q2 <= Math.ceil(ccx + n / 2); q2++)
        if (Math.hypot(q2 + .5 - ccx, r2 + .5 - ccy) <= R) pts.push({ q: q2, r: r2, red: true });
      rows = Math.max(rows, Math.ceil(ccy + n / 2));
    }
    /* the letters: ten equal bands of colour from the left edge of M to the right edge of N */
    var lx = pts.filter(function (p) { return !p.red; }), qa = Infinity, qb = -Infinity;
    lx.forEach(function (p) { qa = Math.min(qa, p.q); qb = Math.max(qb, p.q); });
    pts.forEach(function (p) { p.c = p.red ? RED : COLS[Math.min(COLS.length - 1, Math.floor((p.q - qa) / (qb - qa + 1) * COLS.length))]; });
    GRID = { pts: pts, cols: cols, rows: rows };
    return GRID;
  }

  function egg() {
    if (document.querySelector(".egg")) return;
    var ready = document.fonts && document.fonts.load ? document.fonts.load("500 100px 'Bodoni Moda'").catch(function () {}) : Promise.resolve();
    ready.then(show);
  }
  function show() {
    if (document.querySelector(".egg")) return;
    var G = grid(), W = innerWidth, H = innerHeight;
    var size = Math.min(W * .84, 680), step = size / G.cols, hgt = G.rows * step;
    var ox = (W - size) / 2, oy = (H - hgt) / 2;
    var logo = document.querySelector("a.mark, #home, .mark"), r = logo ? logo.getBoundingClientRect() : { left: W / 2, top: 20, width: 0, height: 0 };
    var sx = r.left + r.width / 2, sy = r.top + r.height / 2;
    var w = document.createElement("div"); w.className = "egg"; w.setAttribute("role", "dialog"); w.setAttribute("aria-label", de ? "das MN.-logo aus punkten" : "the MN. logo in dots");
    var dot = step * .84, still = calm(), dots = [], inner = document.createElement("div"); inner.className = "eggin"; w.appendChild(inner);
    w.style.background = "color-mix(in srgb, var(--bg, #FFF8BB) 92%, transparent)";
    G.pts.forEach(function (p) {
      var i = document.createElement("i"), x = ox + (p.q + .5) * step, y = oy + (p.r + .5) * step;
      i.style.cssText = "left:" + (x - dot / 2).toFixed(2) + "px;top:" + (y - dot / 2).toFixed(2) + "px;width:" + dot.toFixed(2) + "px;height:" + dot.toFixed(2) + "px;background:" + p.c + ";box-shadow:inset 0 0 0 1px rgba(0,0,0," + (p.c === "#FFFFFF" || p.c === "#FFF8BB" ? ".28" : ".12") + ")";
      inner.appendChild(i); dots.push([i, x, y]);
    });
    var x = document.createElement("button"); x.type = "button"; x.className = "eggx"; x.setAttribute("aria-label", de ? "schließen" : "close"); x.textContent = "✕";
    inner.appendChild(x);
    document.body.appendChild(w);
    var closing = false;
    function close() {
      if (closing) return; closing = true; removeEventListener("keydown", key);
      if (still || !w.animate) { w.remove(); return; }
      x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
      dots.forEach(function (d) {
        d[0].animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + ((Math.random() - .5) * 140) + "px," + (H - d[2] + 60) + "px) rotate(" + (Math.random() * 90) + "deg)", opacity: .9 }],
          { duration: 900 + Math.random() * 700, delay: Math.random() * 250, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" });
      });
      w.animate([{ backgroundColor: w.style.background }, { backgroundColor: "transparent" }], { duration: 900, delay: 400, fill: "forwards" });
      setTimeout(function () { w.remove(); }, 1900);
    }
    function key(e) { if (e.key === "Escape") { e.preventDefault(); close(); } }
    x.onclick = close; addEventListener("keydown", key);
    var showX = function () { x.style.opacity = 1; if (x.animate && !still) x.animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)" }); try { x.focus({ preventScroll: true }); } catch (e) {} };
    if (still || !w.animate) { showX(); return; }
    w.animate([{ backgroundColor: "transparent" }, { backgroundColor: w.style.background }], { duration: 400 });
    /* out of the logo into the letters; once every dot has landed, the ✕ shows */
    var last = 0;
    dots.forEach(function (d, k) {
      var dx = sx - d[1], dy = sy - d[2], dur = 1000 + Math.random() * 300, del = k % 40 * 9;
      last = Math.max(last, dur + del);
      d[0].animate([{ transform: "translate(" + dx + "px," + dy + "px) scale(.2)", opacity: 0 },
                    { transform: "translate(" + (dx * .35 + (Math.random() - .5) * 160) + "px," + (dy * .35 + (Math.random() - .5) * 160) + "px) scale(1.3)", opacity: 1, offset: .55 },
                    { transform: "none", opacity: 1 }],
        { duration: dur, delay: del, easing: "cubic-bezier(.2,.7,.2,1)", fill: "both" });
    });
    setTimeout(function () { if (!closing) showX(); }, last + 80);
  }
  window.mnEgg = egg;

  /* small pages: five taps on the logo; a single tap still goes home */
  var mark = document.querySelector("a.mark");
  if (mark && !document.getElementById("home")) {
    var taps = 0, timer = null;
    mark.addEventListener("click", function (e) {
      e.preventDefault(); taps++; clearTimeout(timer);
      if (mark.animate) mark.animate([{ transform: "scale(.92)" }, { transform: "none" }], { duration: 180 });
      if (taps >= 5) { taps = 0; egg(); return; }
      timer = setTimeout(function () { var one = taps === 1; taps = 0; if (one) location.href = mark.getAttribute("href") || "./"; }, 650);
    });
  }
  var foot = document.querySelector("footer");
  if (foot && !foot.querySelector(".eggnote")) { var n = document.createElement("span"); n.className = "eggnote"; n.textContent = de ? "tipp 5-mal auf das MN.-logo. dann passiert etwas." : "tap the MN. logo 5 times. something will happen."; foot.appendChild(n); }
})();
