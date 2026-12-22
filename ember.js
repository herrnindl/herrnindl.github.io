/* ember.js: only on the ember. page.
   1. "embraceber." – a calm loop: "ember." rests, "em" and "ber." move apart, "brace" lights up letter by letter,
      "ber." turns ber. green, a moment to read it, then everything runs backwards, the exact mirror of the way in.
      a tap on the title during the rest starts it right away. it waits while the title is off screen.
   2. "the return." – ember. is about coming back to hospitality: the years away, the way back, and the sundaze card.
      it opens the chapter, right after the chapter row (recaps stay last).
   Change the number of years in one place: YEARS. */
(function () {
  var YEARS = 7;
  var css = [
    "#title.em-ready{white-space:nowrap}",
    "@media (max-width:350px){#title.em-ready{font-size:14vw}}",   /* the whole word fits on the smallest phones */
    "#title .em-b{display:inline-block;white-space:pre;overflow:visible;width:0;vertical-align:baseline}",
    "#title .em-b i{font-style:normal;display:inline-block;opacity:0}",
    "#title.em-ready{cursor:pointer;position:relative;-webkit-tap-highlight-color:transparent}",
    /* the return. */
    "#emRet{margin:30px 0 36px;display:grid;gap:22px}",
    "#emRet .em-big{font:800 clamp(56px,13vw,112px)/.9 Inter,sans-serif;letter-spacing:-.05em;margin:12px 0 8px}",
    "#emRet .em-big small{font:800 .26em/1 Inter,sans-serif;letter-spacing:-.03em;margin-left:.25em}",
    "#emRet .em-sub{font-size:16px;margin:0 0 18px;opacity:.85}",
    ".em-dots{display:flex;align-items:center;gap:10px;margin:0 0 24px}",
    ".em-dots span{width:14px;height:14px;border-radius:50%;border:1.5px solid currentColor;opacity:.35}",
    ".em-dots b{width:20px;height:20px;border-radius:50%;background:#D04A25;animation:emPulse 2.2s ease-out infinite;margin-left:6px}",
    ".em-dots em{font-weight:800;font-size:14px;font-style:normal;margin-left:2px}",
    "@keyframes emPulse{0%{box-shadow:0 0 0 0 rgba(208,74,37,.55)}100%{box-shadow:0 0 0 14px rgba(208,74,37,0)}}",
    ".em-steps{list-style:none;margin:0;padding:0 0 0 16px;border-left:1.5px solid #D04A25}",
    ".em-steps li{margin:0 0 14px}.em-steps li:last-child{margin:0}",
    ".em-steps small{display:block;font-size:12px;letter-spacing:.12em;opacity:.7;margin-bottom:2px}",
    ".em-steps span{font-size:15px}",
    ".em-steps a{color:inherit;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px;cursor:pointer}",
    /* the sundaze card: like the red. door, in sundaze orange, the link sits at the bottom with the text */
    "a.em-sz{background:#D04A25;color:#FFFFFF;align-items:end;align-self:end}",
    "a.em-sz small{color:#FFE3D8;opacity:1}",
    "a.em-sz b{color:#FFFFFF;grid-column:1/-1}",
    "a.em-sz .em-szl{font-size:14px;line-height:1.4;color:#FFE3D8}",
    "a.em-sz .go{color:#FFF8BB;align-self:end}",
    "a.em-sz::before{background:radial-gradient(60% 50% at 50% 100%,rgba(255,248,187,.35),rgba(255,248,187,0) 72%)}",
    "@media (min-width:900px){#emRet{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:40px;align-items:end}}",
    "@media (prefers-reduced-motion:reduce){.em-dots b{animation:none}}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var de = function () { try { return localStorage.getItem("mn-lang") === "de"; } catch (e) { return false; } };
  /* the page that is really open: the ember. button stays selected behind posts., about. … */
  var onEmber = function () { try { return view === "colours" && filter === "ember"; } catch (e) { return false; } };
  /* one timeline for everything, in seconds. OPEN: until the word is complete, HOLD: time to read it, REST: "ember." before the next round */
  var OPEN = 1.7, HOLD = 1.6, REST = 2.4, FIRST = 1.6, SHUT = OPEN * 2 + HOLD, T = SHUT + REST;
  var runs = [], io = null, seen = true;
  /* steps on the way in [second, look, easing to the next step] → the same steps mirrored on the way out */
  function loop(e, steps, delay) {
    var turn = { "ease-out": "ease-in", "ease-in": "ease-out" }, k = [], n = steps.length;
    var put = function (sec, look, ez) { k.push(Object.assign({ offset: Math.min(1, sec / T), easing: ez || "linear" }, look)); };
    if (steps[0][0] > 0) put(0, steps[0][1]);
    steps.forEach(function (x, i) { put(x[0], x[1], i < n - 1 ? x[2] : "linear"); });
    for (var i = n - 1; i >= 0; i--) { var z = i ? steps[i - 1][2] : "linear"; put(SHUT - steps[i][0], steps[i][1], turn[z] || z); }
    put(T, steps[0][1]);
    runs.push(e.animate(k, { duration: T * 1000, delay: delay * 1000, iterations: Infinity, fill: "both" }));
  }
  function stop() { runs.forEach(function (r) { r.cancel(); }); runs = []; if (io) { io.disconnect(); io = null; } }
  function start(delay) {
    stop();
    var t = document.getElementById("title"), b = t && t.querySelector(".em-b"); if (!b || !b.animate) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var soft = "cubic-bezier(.65,0,.35,1)", dark = document.documentElement.classList.contains("dark");
    var fg = getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || "#3A1E14", warm = dark ? "#C98B6E" : "#9A5236", green = "#B8C98B";
    b.style.width = "auto"; var w = b.getBoundingClientRect().width / parseFloat(getComputedStyle(b).fontSize); b.style.width = "";   /* the real width of "brace", so nothing waits or jumps */
    loop(b, [[0, { width: "0em" }, soft], [1.1, { width: w.toFixed(4) + "em" }]], delay);
    var none = "0 0 0em rgba(255,248,187,0), 0 0 0em rgba(208,74,37,0)", glow = "0 0 .16em rgba(255,248,187,.9), 0 0 .5em rgba(208,74,37,.9)";
    b.querySelectorAll("i").forEach(function (i, k) {
      var s = .28 + k * .12;
      loop(i, [[s, { opacity: 0, transform: "translateY(.22em)", color: "#FFF8BB", textShadow: none }, "ease-out"],
               [s + .4, { opacity: 1, transform: "translateY(0em)", color: "#FFF8BB", textShadow: glow }, "ease-in"],
               [s + .9, { opacity: 1, transform: "translateY(0em)", color: warm, textShadow: none }]], delay);
    });
    t.querySelectorAll(".em-ber, .em-ber .dot").forEach(function (e) { loop(e, [[.7, { color: fg }, soft], [1.5, { color: green }]], delay); });
    seen = true;
    if (window.IntersectionObserver) { io = new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; runs.forEach(function (r) { if (seen) r.play(); else r.pause(); }); }); io.observe(t); }
  }
  function tap() {   /* only while "ember." rests: skip the rest of the pause */
    var r = runs[0]; if (!r) return;
    var c = Number(r.currentTime) / 1000 - Number(r.effect.getTiming().delay) / 1000;
    if (c < 0 || c % T > SHUT) start(0);
  }
  window.addEventListener("mn-dark", function () { if (runs.length) setTimeout(function () { start(FIRST); }, 60); });
  function title() {
    var t = document.getElementById("title"); if (!t || t.querySelector(".em-b")) return;
    if (!/^ember\.?$/.test(t.textContent.trim())) return;
    var dot = t.querySelector(".dot");
    t.textContent = ""; t.append("em");
    var b = document.createElement("span"); b.className = "em-b"; b.setAttribute("aria-hidden", "true");
    "brace".split("").forEach(function (ch, k) { var i = document.createElement("i"); i.textContent = ch; i.style.setProperty("--k", k); b.appendChild(i); });
    var ber = document.createElement("span"); ber.className = "em-ber"; ber.append("ber");
    if (dot) ber.append(dot); else ber.append(".");
    t.append(b, ber);
    t.classList.add("em-ready"); t.setAttribute("aria-label", "ember.");
    if (!t.dataset.emBound) { t.dataset.emBound = "1"; t.addEventListener("click", function () { if (t.querySelector(".em-b")) tap(); }); }
    start(document.querySelector(".flood") ? FIRST + 1.4 : FIRST);   /* the little pause first; under the colour swoosh it waits until the page shows */
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(function () { if (b.isConnected) start(FIRST); });
  }
  function openPost(id) {
    try { var p = (sets.posts || []).find(function (q) { return q.id === id; }); if (p) openSet(p); } catch (e) {}
  }
  var chw = function (t) { return '<span class="chw">' + t + "</span>"; };
  function ret() {
    var box = document.getElementById("emRet"), lang = de() ? "de" : "en";
    if (box && box.dataset.lang === lang) { box.hidden = false; return; }
    var anchor = document.getElementById("chPosts"); if (!anchor) return;
    if (!box) { box = document.createElement("section"); box.id = "emRet"; box.dataset.notr = ""; anchor.parentNode.insertBefore(box, anchor); }
    box.dataset.lang = lang; box.hidden = false;
    var D = lang === "de";
    box.innerHTML =
      '<div class="em-left">' +
        '<div class="hofhead">' + (D ? "die rückkehr." : "the return.") + '</div>' +
        '<div class="em-big">' + YEARS + '<small>' + (D ? "jahre." : "years.") + '</small></div>' +
        '<p class="em-sub">' + (D ? "weg von der gastronomie. jetzt bin ich zurück." : "away from hospitality. now i'm back.") + '</p>' +
        '<div class="em-dots" aria-hidden="true">' + new Array(YEARS + 1).join("<span></span>") + '<b></b><em>' + (D ? "jetzt." : "now.") + '</em></div>' +
        '<ol class="em-steps">' +
          '<li><small>27.10.26</small><span>' + (D ? "beworben. " : "applied. ") + '<a data-post="2026-10-27">' + (D ? "der erste " + chw("ember.") + "-reel." : "the first " + chw("ember.") + " reel.") + '</a></span></li>' +
          '<li><small>01.11.26</small><span><a data-post="2026-11-01">' + (D ? "laut gesagt: im dezember bin ich zurück." : "said it out loud: back in december.") + '</a></span></li>' +
          '<li><small>18.–20.12.26</small><span>' + (D ? "die ersten schichten." : "the first shifts.") + '</span></li>' +
        '</ol>' +
      '</div>';
    var a = document.createElement("a"); a.className = "reddoor em-sz"; a.href = "https://sundaze.at"; a.target = "_blank"; a.rel = "noopener";
    a.innerHTML = '<small>' + (D ? "jetzt." : "now.") + '</small><b>wildkogel sundaze.</b>' +
      '<span class="em-szl">' + (D ? "erste saison seit 18.12.26. die getränke lernen." : "first season since 18.12.26. learning the drinks.") + '</span>' +
      '<span class="go">sundaze.at <i><svg class="arr" viewBox="0 0 10 10" width=".72em" height=".72em" aria-hidden="true"><path d="M1.5 8.5 8.3 1.7M3 1.5h5.5V7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></i></span>';
    box.appendChild(a);
    box.querySelectorAll("a[data-post]").forEach(function (l) { l.href = "#ember"; l.onclick = function (e) { e.preventDefault(); openPost(l.dataset.post); }; });
  }
  function check() {
    if (onEmber()) { title(); ret(); }
    else { if (runs.length) stop(); var tt = document.getElementById("title"); if (tt && !tt.querySelector(".em-b") && tt.classList.contains("em-ready")) { tt.classList.remove("em-ready"); tt.removeAttribute("aria-label"); } var b = document.getElementById("emRet"); if (b) b.hidden = true; }
  }
  window.mnEmber = check;
  var q = false;
  new MutationObserver(function () { if (q) return; q = true; requestAnimationFrame(function () { q = false; check(); }); }).observe(document.body, { childList: true, subtree: true });
  check();
})();
