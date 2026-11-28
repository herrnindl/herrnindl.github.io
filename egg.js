/* Tap the MN. logo five times (on every page): the dots burst out of the logo in all eleven chapter colours,
   gather into one big "MN.", hold for a moment and fall away.
   On the small pages one tap still goes to the start page, after a short wait, so quick taps can be counted.
   The start page calls window.mnEgg() itself (it also listens for the word "bananaleclerc").
   Also adds the small hint line at the bottom of the page. */
(function () {
  if (window.mnEgg) return;
  var de = false; try { de = localStorage.getItem("mn-lang") === "de"; } catch (e) {}
  var st = document.createElement("style");
  st.textContent = ".egg{position:fixed;inset:0;z-index:70;pointer-events:none;overflow:hidden}" +
    ".egg i{position:absolute;border-radius:50%;will-change:transform,opacity}" +
    ".egg p{position:absolute;left:50%;transform:translateX(-50%);margin:0;text-align:center;white-space:nowrap;font-family:Inter,'Helvetica Neue',Arial,sans-serif}" +
    ".egg p b{display:block;font-weight:800;font-size:clamp(18px,4vw,26px);letter-spacing:-.03em;color:var(--fg,#1C1C14)}" +
    ".egg p small{display:block;margin-top:6px;font-size:12px;letter-spacing:.24em;color:var(--soft,rgba(28,28,20,.7))}" +
    ".eggnote{display:block;flex-basis:100%;margin-top:6px;font-size:11px;letter-spacing:.14em;opacity:.6}";
  document.head.appendChild(st);
  /* oldest to newest, left to right: origin. white. baby blue. lavendel. navy blue. grey. vanilla. vanilla. II ber. ember. red. */
  var COLS = ["#000000", "#FFFFFF", "#91B2EB", "#BAB6DE", "#343A4E", "#A9A9A9", "#FFF8BB", "#B8B05F", "#B8C98B", "#E9A283", "#B3202A"];
  var calm = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };

  /* the points of a big "MN." */
  function points(w) {
    var c = document.createElement("canvas"), h = Math.round(w * .42); c.width = w; c.height = h;
    var g = c.getContext("2d"); g.fillStyle = "#000"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "500 " + Math.round(h * .9) + "px 'Bodoni Moda', 'Didot', 'Bodoni 72', Georgia, serif";
    var step = Math.max(7, Math.round(w / 64));
    g.fillText("MN.", w / 2, h * .54);
    g.lineWidth = step * (w < 500 ? .6 : 1.1); g.lineJoin = "round"; g.strokeStyle = "#000"; g.strokeText("MN.", w / 2, h * .54);   /* thicker, so the thin bodoni lines get dots too */
    var d = g.getImageData(0, 0, w, h).data, out = [];
    for (var y = 0; y < h; y += step) for (var x = 0; x < w; x += step) if (d[(y * w + x) * 4 + 3] > 140) out.push([x, y]);
    return { pts: out, w: w, h: h, step: step };
  }

  function egg() {
    if (document.querySelector(".egg")) return;
    try { de = localStorage.getItem("mn-lang") === "de"; } catch (e) {}   /* the language may have changed since the page opened */
    var W = innerWidth, H = innerHeight, size = Math.min(W * .94, 760), P = points(Math.round(size));
    var ox = (W - P.w) / 2, oy = (H - P.h) / 2 - H * .06;
    var logo = document.querySelector("a.mark, #home, .mark"), r = logo ? logo.getBoundingClientRect() : { left: W / 2, top: 20, width: 0, height: 0 };
    var sx = r.left + r.width / 2, sy = r.top + r.height / 2;
    var w = document.createElement("div"); w.className = "egg"; w.setAttribute("aria-hidden", "true");
    var dot = Math.max(5, P.step * .82), still = calm(), dots = [];
    var minX = Infinity, maxX = -Infinity; P.pts.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); });
    w.style.background = "color-mix(in srgb, var(--bg, #FFF8BB) 90%, transparent)";
    P.pts.forEach(function (p, k) {
      var i = document.createElement("i"), x = ox + p[0], y = oy + p[1];
      var ci = Math.min(COLS.length - 1, Math.floor((p[0] - minX) / (maxX - minX + 1) * COLS.length));   /* origin. on the left, red. on the right */
      i.style.cssText = "left:" + (x - dot / 2) + "px;top:" + (y - dot / 2) + "px;width:" + dot + "px;height:" + dot + "px;background:" + COLS[ci] + ";box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)";
      w.appendChild(i); dots.push([i, x, y]);
    });
    var m = document.createElement("p"), b = document.createElement("b"), s = document.createElement("small");
    b.textContent = de ? "du hast die punkte gefunden." : "you found the dots.";
    s.textContent = de ? "ELF FARBEN. EINE GESCHICHTE." : "ELEVEN COLOURS. ONE STORY.";
    m.appendChild(b); m.appendChild(s); m.style.top = (oy + P.h + 18) + "px"; w.appendChild(m);
    document.body.appendChild(w);
    if (w.animate) w.animate([{ backgroundColor: "transparent" }, { backgroundColor: w.style.background }], { duration: 400 });
    if (still || !w.animate) { setTimeout(function () { w.remove(); }, 2600); return; }
    /* 1. out of the logo into the letters */
    dots.forEach(function (d, k) {
      var dx = sx - d[1], dy = sy - d[2];
      d[0].animate([{ transform: "translate(" + dx + "px," + dy + "px) scale(.2)", opacity: 0 },
                    { transform: "translate(" + (dx * .35 + (Math.random() - .5) * 160) + "px," + (dy * .35 + (Math.random() - .5) * 160) + "px) scale(1.3)", opacity: 1, offset: .55 },
                    { transform: "none", opacity: 1 }],
        { duration: 1000 + Math.random() * 300, delay: k % 40 * 9, easing: "cubic-bezier(.2,.7,.2,1)", fill: "both" });
    });
    m.animate([{ opacity: 0, transform: "translate(-50%,8px)" }, { opacity: 1, transform: "translate(-50%,0)" }], { duration: 400, delay: 1100, fill: "both" });
    /* 2. hold, then everything falls */
    setTimeout(function () {
      dots.forEach(function (d) {
        d[0].animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + ((Math.random() - .5) * 140) + "px," + (H - d[2] + 60) + "px) rotate(" + (Math.random() * 90) + "deg)", opacity: .9 }],
          { duration: 900 + Math.random() * 700, delay: Math.random() * 250, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" });
      });
      m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" });
      w.animate([{ backgroundColor: w.style.background }, { backgroundColor: "transparent" }], { duration: 900, delay: 400, fill: "forwards" });
      setTimeout(function () { w.remove(); }, 2000);
    }, 3000);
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
