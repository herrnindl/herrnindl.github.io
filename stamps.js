/* the stamps: every chapter has its own postage stamp. Opening a chapter for the first time postmarks it with that day.
   Kept only in the visitor's browser (localStorage "mn-stamps"), never sent anywhere.
   index.html: mnStamps.open(id) when a chapter opens · the album: ember.js puts it on the ember. page.
   The same little drawings are the chapter buttons (chapterfx.js). A new chapter needs a line in ICON and in C. */
(function () {
  var ICON = {
star:'<path d="M12 3l1.9 7.100L21 12l-7.1 1.900L12 21l-1.9-7.100L3 12l7.1-1.900z"/>',
cam:'<path d="M3.5 8h4l1.7-2.700h5.600L16.5 8h4v11h-17z"/><circle cx="12" cy="13" r="3.4"/>',
cloud:'<path d="M7 18.500h10.200a3.9 3.9 0 0 0 .5-7.750A6 6 0 0 0 6.3 10.6 4 4 0 0 0 7 18.500z"/>',
lav:'<path d="M12 21.500V6M12 17.500c-3 0-4.5-1.3-5-3.5 2.6 0 4.4 1 5 3.500M12 17.500c3 0 4.5-1.3 5-3.5-2.6 0-4.4 1-5 3.5"/><ellipse cx="12" cy="4.2" rx="1.6" ry="2"/><ellipse cx="9.3" cy="7" rx="1.5" ry="1.9" transform="rotate(-25 9.3 7)"/><ellipse cx="14.7" cy="7" rx="1.5" ry="1.9" transform="rotate(25 14.7 7)"/><ellipse cx="9.3" cy="10.8" rx="1.5" ry="1.9" transform="rotate(-25 9.3 10.8)"/><ellipse cx="14.7" cy="10.8" rx="1.5" ry="1.9" transform="rotate(25 14.7 10.8)"/>',
moon:'<path d="M20 14.300A8.5 8.5 0 1 1 9.7 4a7 7 0 0 0 10.3 10.300z"/>',
cut:'<circle cx="6" cy="6.5" r="2.8"/><circle cx="6" cy="17.5" r="2.8"/><path d="M8.3 8.200L20 18.500M8.3 15.800L20 5.5"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.700M12 18.800v2.700M2.5 12h2.700M18.8 12h2.700M5.3 5.300l1.9 1.900M16.8 16.800l1.9 1.900M18.7 5.300l-1.9 1.900M7.2 16.800l-1.9 1.9"/>',
heart:'<path d="M12 20S3.8 14.8 3.8 9.200A4.2 4.2 0 0 1 12 7.600a4.2 4.2 0 0 1 8.2 1.600C20.2 14.8 12 20 12 20z"/>',
leaf:'<path d="M5.5 18.500C3.5 9.5 10 4 20 4c.3 10-5.5 16.5-14.5 14.500zM3.5 20.500L14 10"/>',
snow:'<path d="M12 2.800v18.400M4 7.400l16 9.200M20 7.400L4 16.600M9.6 4.300L12 6.700l2.4-2.400M9.6 19.700l2.4-2.4 2.4 2.400M4.3 11l3.2-.9-.9-3.200M19.7 13l-3.2.9.9 3.200M19.7 11l-3.2-.9.9-3.200M4.3 13l3.2.9-.9 3.2"/>'};
  /* oldest to newest: id, name, colour, text colour, place, year, drawing */
  var C = [["origin", "origin.", "#000000", "#FFFFFF", "pinzgau", "2024", "star"], ["white", "white.", "#FFFFFF", "#1A1A1A", "neukirchen", "2025", "cam"],
    ["baby-blue", "baby blue.", "#91B2EB", "#1D2547", "graz", "2025", "cloud"], ["lavendel", "lavendel.", "#BAB6DE", "#2A2342", "italia", "2025", "lav"],
    ["navy-blue", "navy blue.", "#343A4E", "#E8EAF0", "dublin", "2025", "moon"], ["grey", "grey.", "#A9A9A9", "#262626", "munich", "2026", "cut"],
    ["vanilla", "vanilla.", "#FFF8BB", "#1C1C14", "france", "2026", "sun"], ["vanilla-2", "vanilla. II", "#B8B05F", "#24220F", "königsleiten", "2026", "heart"],
    ["ber", "ber.", "#B8C98B", "#234C3D", "oberpinzgau", "2026", "leaf"], ["ember", "ember.", "#E9A283", "#3A1E14", "wildkogel", "2026", "snow"]];
  var KEY = "mn-stamps", mem = {};
  function got() { try { var o = JSON.parse(localStorage.getItem(KEY) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return mem; } }
  function count(o) { return C.filter(function (c) { return day(o[c[0]]); }).length; }
  function day(s) { return /^\d\d\.\d\d\.\d\d$/.test(s || "") ? s : ""; }
  function de() { try { return localStorage.getItem("mn-lang") === "de"; } catch (e) { return false; } }
  /* the edge of a stamp: straight pieces with a round bite every 15 units */
  var EDGE = (function () {
    var R = 4.4, p = "M" + R + " 0", k, arc = function (x, y) { return "A" + R + " " + R + " 0 0 0 " + x + " " + y; };
    for (k = 1; k < 12; k++) p += "H" + (k * 15 - R) + arc(k * 15 + R, 0); p += "H" + (180 - R) + arc(180, R);
    for (k = 1; k < 15; k++) p += "V" + (k * 15 - R) + arc(180, k * 15 + R); p += "V" + (225 - R) + arc(180 - R, 225);
    for (k = 11; k > 0; k--) p += "H" + (k * 15 + R) + arc(k * 15 - R, 225); p += "H" + R + arc(0, 225 - R);
    for (k = 14; k > 0; k--) p += "V" + (k * 15 + R) + arc(0, k * 15 - R); return p + "V" + R + arc(R, 0) + "Z";
  })();
  function draw(c, date) {
    var a = c[2], b = c[3], w = "q7-5 14 0t14 0 14 0 ";
    return '<svg viewBox="-1 -1 182 227" aria-hidden="true"><g class="stf"><path d="' + EDGE + '" fill="' + a + '" stroke="' + b + '" stroke-opacity=".3"/>' +
      '<rect x="13" y="13" width="154" height="199" fill="none" stroke="' + b + '" stroke-opacity=".5"/>' +
      '<g transform="translate(54 84) scale(3)" fill="none" stroke="' + b + '" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round">' + ICON[c[6]] + '</g>' +
      '<g fill="' + b + '"><text x="24" y="40" font-family="Bodoni Moda, Didot, Georgia, serif" font-weight="500" font-size="21">MN.</text>' +
      '<text x="24" y="181" font-family="Inter, Arial" font-weight="800" font-size="23" letter-spacing="-.6">' + c[1] + '</text>' +
      '<text x="24" y="199" font-family="Inter, Arial" font-size="12">' + c[4] + " · " + c[5] + '</text></g></g>' +
      (date ? '<g class="stp" fill="none" stroke="' + b + '" stroke-width="2"><g transform="rotate(-13 130 50)"><circle cx="130" cy="50" r="33"/><circle cx="130" cy="50" r="27" stroke-width="1"/>' +
        '<path d="M40 44' + w + '14 0M36 54' + w + '17 0M40 64' + w + '14 0"/><rect x="101" y="41" width="58" height="18" fill="' + a + '" stroke="none"/>' +
        '<text x="130" y="54.5" text-anchor="middle" font-family="Inter, Arial" font-size="12.5" fill="' + b + '" stroke="none">' + date + '</text></g></g>' : "") + "</svg>";
  }
  var css = document.createElement("style");
  css.textContent = ".stp{opacity:.9}.sthit .stp{animation:sthit .4s .45s cubic-bezier(.3,1.5,.6,1) both;transform-origin:130px 50px}@keyframes sthit{0%{opacity:0;transform:scale(2.3) rotate(9deg)}60%{opacity:1;transform:scale(.95)}100%{opacity:.9;transform:none}}" +
    ".sttoast{position:fixed;left:max(16px,env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:17;width:92px;color:var(--fg);text-decoration:none;transform:rotate(-4deg);animation:stin .45s cubic-bezier(.2,.9,.3,1.2) both;transition:opacity .4s,transform .4s}" +
    ".sttoast.bye{opacity:0;transform:rotate(-4deg) translateY(24px)}@keyframes stin{from{opacity:0;transform:rotate(-14deg) translateY(60px)}}" +
    ".sttoast svg,.stalbum svg{display:block;width:100%;height:auto;overflow:visible}.sttoast svg{filter:drop-shadow(0 10px 14px rgba(0,0,0,.28))}" +
    "body.mini .sttoast{bottom:calc(104px + env(safe-area-inset-bottom,0px))}body:has(#sheet:not([hidden])) .sttoast{display:none}" +   /* never on the arrows of an open post */
    "#emStamps{margin:0 0 36px;scroll-margin-top:84px}#emStamps .em-sub{font-size:16px;margin:8px 0 18px;opacity:.85}#emStamps .hofhead small{opacity:.6;letter-spacing:.04em;text-transform:none}" +
    ".stalbum{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:22px 18px;max-width:920px}@media(max-width:699px){.stalbum{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 16px}}" +
    ".stalbum a{display:block;color:inherit;transition:transform .2s ease}@media (hover:hover){.stalbum a:hover{transform:rotate(-1deg)}}.stalbum a:focus-visible{outline:2px solid var(--fg);outline-offset:4px}" +
    ".stalbum a:not(.has) .stf{opacity:.22}" +
    "@media(prefers-reduced-motion:reduce){.sttoast,.sthit .stp{animation:none}}@media print{.sttoast{display:none}}";
  document.head.appendChild(css);
  var box = null, t1 = 0, t2 = 0;
  function away() { clearTimeout(t1); clearTimeout(t2); if (box) { box.remove(); box = null; } }
  function open(id) {   /* a chapter was opened: the first time, its stamp comes in at the bottom left and gets its postmark */
    var c = C.filter(function (q) { return q[0] === id; })[0], o = got(); if (!c || day(o[id])) return;
    if (document.documentElement.classList.contains("locked")) return;
    var n = new Date(), p = function (v) { return ("0" + v).slice(-2); };
    o[id] = p(n.getDate()) + "." + p(n.getMonth() + 1) + "." + String(n.getFullYear()).slice(2); mem = o;
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    away(); var k = count(o);
    box = document.createElement("a"); box.className = "sttoast sthit"; box.href = "#ember"; box.dataset.notr = "";
    box.onclick = function (e) { e.preventDefault(); away(); toAlbum(); };
    box.setAttribute("aria-label", de() ? "briefmarke " + c[1] + " " + k + " von 10. zum album" : "stamp " + c[1] + " " + k + " of 10. see the album");
    box.innerHTML = draw(c, o[id]); document.body.appendChild(box);
    var b = box; t1 = setTimeout(function () { b.classList.add("bye"); }, 5000); t2 = setTimeout(away, 5500);
  }
  /* the album as a section of the ember. page; it only redraws when a stamp or the language changed */
  function album(s) {
    var o = got(), D = de(), n = count(o), key = (D ? "de" : "en") + JSON.stringify(o); if (s.dataset.key === key) return; s.dataset.key = key; s.dataset.notr = "";
    s.innerHTML = '<div class="hofhead">' + (D ? "die briefmarken." : "the stamps.") + "<small>\u00a0\u00a0" + (n === 10 ? (D ? "alle zehn" : "all ten") : n + " / 10") + "</small></div>" +
      '<p class="em-sub">' + (D ? "öffne ein kapitel, dann wird seine briefmarke gestempelt." : "open a chapter and its stamp gets postmarked.") + '</p><div class="stalbum">' +
      C.map(function (c) { var d = day(o[c[0]]); return '<a href="#' + c[0] + '" data-c="' + c[0] + '" class="' + (d ? "has" : "") + '" aria-label="' + c[1] + " " + d + '">' + draw(c, d) + "</a>"; }).join("") + "</div>";
    s.querySelectorAll(".stalbum a").forEach(function (a) { a.onclick = function (e) { e.preventDefault(); select(a.dataset.c); window.scrollTo({ top: 0 }); }; });
  }
  function toAlbum() {   /* from the little stamp: open ember. and go to the album */
    if (location.hash !== "#ember") select("ember");
    var k = 0, id = setInterval(function () { var s = document.getElementById("emStamps"); if (s && s.offsetHeight) { clearInterval(id); setTimeout(function () { s.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, 120); } else if (++k > 40) clearInterval(id); }, 50);
  }
  window.mnStamps = { open: open, album: album, icon: ICON, chapters: C };
})();
