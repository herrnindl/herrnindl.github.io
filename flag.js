/* the flag above the footer: MN. in one chapter colour at a time, origin. to ember. (from 01.01.27 to red.), then from the start.
   One colour fades into the next. On a chapter page it stays in that chapter's colour.
   A flag in the same colour as the page turns to the opposite, so it never disappears.
   Only on the start page and the chapter pages (index.html), not on posts., about. and the other sections.
   Put <script src="flag.js"></script> anywhere after the footer. */
(function () {
  var CH = [["origin", "origin.", "#000000", "#FFFFFF"], ["white", "white.", "#FFFFFF", "#1A1A1A"], ["baby-blue", "baby blue.", "#91B2EB", "#1D2547"],
    ["lavendel", "lavendel.", "#BAB6DE", "#2A2342"], ["navy-blue", "navy blue.", "#343A4E", "#E8EAF0"], ["grey", "grey.", "#A9A9A9", "#262626"],
    ["vanilla", "vanilla.", "#FFF8BB", "#1C1C14"], ["vanilla-2", "vanilla. II", "#B8B05F", "#24220F"], ["ber", "ber.", "#B8C98B", "#234C3D"], ["ember", "ember.", "#E9A283", "#3A1E14"]];
  var RED = ["red", "red.", "#B3202A", "#FFF8BB"];   /* its own page, and from 01.01.27 also the round */
  if (new Date() >= new Date(2027, 0, 1)) CH.push(RED);   /* red. joins on 01.01.27 at midnight (the visitor's clock), by itself, and the flag then starts with it */
  var HOLD = 5, MOVE = 1.7, STEP = HOLD + MOVE;
  var foot = document.querySelector("footer"); if (!foot || document.querySelector(".mnflag")) return;
  var me = document.currentScript, base = me ? me.src.replace(/[^\/]*$/, "") : "";
  var css = document.createElement("style");
  css.textContent = ".mnflag{display:block;width:100%;max-width:none!important;margin:56px 0 0!important;pointer-events:none}html:not([data-view=page]) .mnflag+footer{margin-top:0!important}html[data-view=page] .mnflag{display:none}html.wait .mnflag{visibility:hidden}@media print{.mnflag{display:none}}";
  document.head.appendChild(css);
  var cv = document.createElement("canvas"); cv.className = "mnflag"; cv.setAttribute("aria-hidden", "true");
  foot.parentNode.insertBefore(cv, foot);
  var c = cv.getContext("2d"), tex = document.createElement("canvas"), x = tex.getContext("2d");
  var still = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var W = 0, H = 0, D = 1, gx = 0, gy = 32, z = 1, gw = 0, gh = 0, faces = [], key = "", cand = "", bg = "", ink = "", only = "";
  var t = STEP * (CH.length - 1) + .6, last = 0, raf = 0, seen = false, polled = 0;   /* starts with the newest chapter */

  function size() {
    W = cv.clientWidth; if (!W) return;
    D = Math.min(2, window.devicePixelRatio || 1);
    gw = Math.round(Math.min(250, W * .6)); z = gw / 380; gh = Math.round(gw / 2); gx = Math.round((W - gw) / 2); H = gh + 78;
    cv.style.height = H + "px"; cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    var gap = foot.getBoundingClientRect().top - cv.getBoundingClientRect().bottom;   /* the pole always stands on the footer's line */
    if (gap > .5) cv.style.setProperty("margin-bottom", -gap + "px", "important");
    tex.width = Math.round(gw * D); tex.height = Math.round(gh * D);
  }
  function rgb(s) { var m = s.charAt(0) === "#" ? [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16); }) : (s.match(/[\d.]+/g) || []).map(Number); return m.length < 3 || m[3] === 0 ? null : m; }
  function near(a, b) { a = rgb(a); b = rgb(b); return !!(a && b) && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 24; }
  function pageBg() { var b = getComputedStyle(document.body).backgroundColor; return rgb(b) ? b : getComputedStyle(document.documentElement).backgroundColor; }
  function chapter() {   /* the start page's own state: which chapter is open */
    if (document.documentElement.dataset.view !== "chapter") return "";
    try { return filter; } catch (e) { return location.hash.slice(1); }
  }
  function face(q) {
    var f = document.createElement("canvas"), k = f.getContext("2d"), a = q[2], b = q[3];
    if (near(a, bg)) { a = q[3]; b = q[2]; }
    f.width = tex.width; f.height = tex.height;
    k.fillStyle = a; k.fillRect(0, 0, f.width, f.height);
    var s = f.height * .5;
    k.fillStyle = b; k.textAlign = "center"; k.textBaseline = "middle"; k.font = "500 " + s + 'px "MN flag", "Bodoni Moda", Didot, Georgia, serif';
    if ("letterSpacing" in k) k.letterSpacing = (s * .04).toFixed(1) + "px";   /* like the logo in the footer */
    k.fillText("MN.", f.width / 2, f.height * .52);
    return f;
  }
  /* page colour, dark mode, chapter: look for changes, and wait until a fading colour has settled */
  function check(now) {
    var b = pageBg(), i = getComputedStyle(foot.querySelector("b") || foot).color, o = chapter(), n = [b, i, o, W].join("|");
    if (n !== cand && !now) { cand = n; return; }
    if (n === key) return;
    cand = key = n; bg = b; ink = i; only = o; build();
  }
  function build() {
    var one = only && CH.concat([RED]).filter(function (q) { return q[0] === only; });
    faces = (one && one.length ? one : CH).map(face);
  }
  function compose() {
    var n = faces.length;
    if (n === 1) { x.drawImage(faces[0], 0, 0); return; }
    var k = Math.floor(t / STEP), f = t - k * STEP;
    x.drawImage(faces[k % n], 0, 0);
    if (f <= HOLD) return;
    var p = (f - HOLD) / MOVE; p = p * p * (3 - 2 * p);
    x.globalAlpha = p; x.drawImage(faces[(k + 1) % n], 0, 0); x.globalAlpha = 1;
  }
  function lift(u) { return Math.min(1, u / gw * 1.5) * 13 * z * (Math.sin(u / z * .026 - t * 2.6) + .55 * Math.sin(u / z * .011 - t * 1.5)); }
  function draw() {
    if (!W || !faces.length) return;
    compose();
    var n = tex.width, h = tex.height, st = D > 1 ? 2 : 1, i, u, sl, X, Y;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    for (i = 0; i < n; i += st) {
      u = i / D; X = Math.round(gx * D) + i; Y = (gy + lift(u)) * D;
      sl = (Math.cos(u / z * .026 - t * 2.6) + .3 * Math.cos(u / z * .011 - t * 1.5)) * Math.min(1, u / gw * 2.2);
      var w = Math.min(st, n - i);
      c.drawImage(tex, i, 0, w, h, X, Y, w, h);
      c.fillStyle = sl > 0 ? "rgba(0,0,0," + (sl * .16).toFixed(3) + ")" : "rgba(255,255,255," + (-sl * .15).toFixed(3) + ")";
      c.fillRect(X, Y, w, h);
    }
    c.setTransform(D, 0, 0, D, 0, 0);
    /* a hairline around the cloth, so white. and origin. keep their edge */
    c.beginPath();
    for (u = 0; u <= gw; u += 4) c.lineTo(gx + u, gy + lift(u));
    c.lineTo(gx + gw, gy + lift(gw)); c.lineTo(gx + gw, gy + lift(gw) + gh);
    for (u = gw; u >= 0; u -= 4) c.lineTo(gx + u, gy + lift(u) + gh);
    c.globalAlpha = .22; c.strokeStyle = ink; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
    c.fillStyle = ink; c.fillRect(gx - 3, 20, 3, H - 20);
    c.beginPath(); c.arc(gx - 1.5, 17, 4, 0, 7); c.fill();
  }
  function loop(now) {
    raf = 0; if (!seen || still.matches) return;
    t += Math.max(0, Math.min(50, now - last)) / 1000; last = now;
    if (now - polled > 200) { polled = now; check(); }
    draw(); raf = requestAnimationFrame(loop);
  }
  function go() { if (!raf && seen && !still.matches) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function fresh() { size(); if (W) { check(true); draw(); } go(); }
  size(); fresh();
  window.addEventListener("resize", function () { if (cv.clientWidth !== W) fresh(); });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) fresh(); }, { rootMargin: "80px" }).observe(cv);
  else { seen = true; go(); }
  /* less motion: a still flag, but it follows dark mode and the open chapter */
  setInterval(function () { if (seen && still.matches) { check(); draw(); } }, 400);
  if (window.FontFace && document.fonts) new FontFace("MN flag", 'url("' + base + 'fonts/bodoni-500.woff")', { weight: "500" }).load().then(function (f) { document.fonts.add(f); key = ""; fresh(); }, function () {});
})();
