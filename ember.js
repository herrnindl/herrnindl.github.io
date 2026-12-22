/* ember.js: only on the ember. page.
   1. "embraceber." – tap the title: "em" and "ber." move apart, "brace" rises in letter by letter like sparks,
      glows, cools down, "ber." turns ber. green, then it goes back the same way it came and the word closes to "ember." again.
      plays once by itself per visit, then every time someone taps the title.
   2. "the return." – ember. is about coming back to hospitality: the years away, the way back, and the sundaze card.
      it opens the chapter, right after the chapter row (recaps stay last).
   Change the number of years in one place: YEARS. */
(function () {
  var YEARS = 7;
  var css = [
    "#title .em-b{display:inline-block;white-space:pre;overflow:visible;max-width:0;vertical-align:baseline;transition:max-width .9s cubic-bezier(.6,0,.2,1)}",
    "#title.em-open .em-b{max-width:4.2em}",
    "#title .em-b i{font-style:normal;display:inline-block;opacity:0;transform:translateY(.55em) scale(.6);filter:blur(4px);color:#9A5236}",
    "html.dark #title .em-b i{color:#C98B6E}",
    "#title.em-open .em-b i{animation:emRise .8s cubic-bezier(.2,.8,.2,1) both,emCool 2.6s ease-out both;animation-delay:calc(.35s + var(--k)*.11s),calc(.35s + var(--k)*.11s)}",
    "#title.em-close .em-b{max-width:0;transition:max-width .9s cubic-bezier(.6,0,.2,1) .25s}",
    "#title.em-close .em-b i{opacity:1;animation:emBack .7s cubic-bezier(.4,0,.6,1) both;animation-delay:calc((4 - var(--k))*.09s)}",
    "@keyframes emRise{0%{opacity:0;transform:translateY(.55em) scale(.6);filter:blur(4px)}60%{opacity:1;filter:blur(0)}100%{opacity:1;transform:none;filter:blur(0)}}",
    "@keyframes emCool{0%{color:#FFF8BB;text-shadow:0 0 .25em #FFF8BB,0 0 .6em #D04A25}35%{color:#FFF8BB;text-shadow:0 0 .18em #FFF8BB,0 0 .5em #D04A25}100%{text-shadow:none}}",
    "@keyframes emBack{0%{opacity:1;transform:none;filter:blur(0)}40%{color:#FFF8BB;text-shadow:0 0 .18em #FFF8BB,0 0 .5em #D04A25}100%{opacity:0;transform:scale(.6);filter:blur(4px);color:#FFF8BB;text-shadow:0 0 .25em #FFF8BB,0 0 .6em #D04A25}}",
    /* ber. turns green while brace is there, the dot with it */
    "#title .em-ber,#title .em-ber .dot{transition:color .6s ease}",
    "#title.em-open .em-ber,#title.em-open .em-ber .dot{color:#B8C98B;transition-delay:1s}",
    "#title.em-close .em-ber,#title.em-close .em-ber .dot{color:inherit;transition-delay:.6s}",
    ".em-spark{position:absolute;width:5px;height:5px;border-radius:50%;background:#FFF8BB;box-shadow:0 0 8px 2px #D04A25;pointer-events:none;animation:emSpark 1.3s ease-out both}",
    "@keyframes emSpark{0%{opacity:0;transform:translate(0,0) scale(1)}8%{opacity:1}100%{opacity:0;transform:translate(var(--dx),-70px) scale(.3)}}",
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
    "@media (prefers-reduced-motion:reduce){#title .em-b,#title .em-b i{transition:none!important;animation:none!important;opacity:1;transform:none;filter:none}.em-dots b{animation:none}}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var de = function () { try { return localStorage.getItem("mn-lang") === "de"; } catch (e) { return false; } };
  var onEmber = function () { var c = document.querySelector("#chips .chip[aria-pressed='true']"); return !!c && /^\s*ember\.?\s*$/.test(c.textContent); };
  var busy = false, played = false;

  function sparks(t) {
    var b = t.querySelector(".em-b"); if (!b) return;
    var r = b.getBoundingClientRect(), p = t.getBoundingClientRect();
    for (var n = 0; n < 9; n++) {
      var s = document.createElement("span"); s.className = "em-spark";
      s.style.left = (r.left - p.left + Math.random() * Math.max(r.width, 60)) + "px";
      s.style.top = (r.bottom - p.top - 10) + "px";
      s.style.setProperty("--dx", (Math.random() * 40 - 20).toFixed(0) + "px");
      s.style.animationDelay = (0.35 + Math.random() * 0.7).toFixed(2) + "s";
      t.appendChild(s); setTimeout(function (x) { return function () { x.remove(); }; }(s), 2300);
    }
  }
  function play() {
    var t = document.getElementById("title"); if (busy || !t || !t.querySelector(".em-b")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t.classList.add("em-open"); setTimeout(function () { t.classList.remove("em-open"); }, 2600); return;
    }
    busy = true; t.classList.remove("em-close"); void t.offsetWidth; t.classList.add("em-open"); sparks(t);
    setTimeout(function () { t.classList.add("em-close"); }, 3600);
    setTimeout(function () { t.classList.remove("em-open", "em-close"); busy = false; }, 5000);
  }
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
    if (!t.dataset.emBound) { t.dataset.emBound = "1"; t.addEventListener("click", function () { if (t.querySelector(".em-b")) play(); }); }
    if (!played) { played = true; setTimeout(play, 1400); }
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
    else { var b = document.getElementById("emRet"); if (b) b.hidden = true; }
  }
  window.mnEmber = check;
  var q = false;
  new MutationObserver(function () { if (q) return; q = true; requestAnimationFrame(function () { q = false; check(); }); }).observe(document.body, { childList: true, subtree: true });
  check();
})();
