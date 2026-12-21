/* autolink.js: brands in running text link to their site or instagram,
   chapter names ("ember.", "baby blue.") become a little box in their colour that opens the chapter.
   Works on top of the translation: the original text node stays (hidden) so en/de keeps working,
   a linked copy is shown next to it. Called by index.html (trNode) and lang.js for every text node. */
(function () {
  /* vanilla. on a vanilla page: a darker vanilla in light mode, so the pill does not disappear */
  var vst = document.createElement("style"); vst.textContent = "html:not(.dark) .chpill[data-ch=\"vanilla\"]{background:#EDE08A!important;box-shadow:inset 0 0 0 1px rgba(28,28,20,.14)}"; document.head.appendChild(vst);
  var BRANDS = [
    ["s.Oliver", "https://www.soliver.at/"],
    ["Calvin Klein|calvin klein", "https://www.calvinklein.com/"],
    ["Only & Sons|ONLY & SONS", "https://www.onlyandsons.com/"],
    ["Nautica|nautica", "https://www.nautica.com/"],
    ["BRTLwear|brtlwear", "https://www.instagram.com/brtlwear/"],
    ["Distorted People|distorted people", "https://www.distortedpeople.com/"],
    ["Peso|peso", "https://pesoclo.com/"],
    ["Cocoburry|cocoburry", "https://cocoburry.com/"],
    ["Hidden Hills Watch|hidden hills watch|Hidden Hills|hidden hills", "https://www.instagram.com/hiddenhillswatch/"],
    ["getdressedmittersill|Get Dressed Mittersill|get dressed mittersill", "https://www.instagram.com/getdressedmittersill/"],
    ["leder\\.ritsch|Leder Ritsch", "https://www.ritsch.at/"],
    ["Schmuddelwedda|schmuddelwedda", "https://www.instagram.com/schmuddelwedda_shop/"],
    ["INTERSPORT Harms|Intersport Harms|intersport harms", "https://www.intersportrent.at/skirent-neukirchen/intersport-harms_12765"],
    ["Platzhirsch", "https://www.platzhirsch.at/"],
    ["Bezirkszeitung|Bezirksblätter", "https://www.meinbezirk.at/pinzgau"],
    ["Ray-Ban Meta|Ray-Ban", "https://www.ray-ban.com/"],
    ["Wildkogel Sundaze|wildkogel sundaze", "https://sundaze.at"],
    ["Wildkogel Resorts|wildkogel resorts", "https://www.wildkogelresorts.at/de/sundaze"],
    ["KiK|kik", "https://www.kik.at/"],
    ["Takko|takko", "https://www.takko.com/"]
  ];
  var CH = [
    ["vanilla. II", "vanilla-2", "#B8B05F", "#24220F"], ["baby blue.", "baby-blue", "#91B2EB", "#1D2547"],
    ["navy blue.", "navy-blue", "#343A4E", "#E8EAF0"], ["lavendel.", "lavendel", "#BAB6DE", "#2A2342"],
    ["origin.", "origin", "#000000", "#FFFFFF"], ["white.", "white", "#FFFFFF", "#1A1A1A"],
    ["grey.", "grey", "#A9A9A9", "#262626"], ["vanilla.", "vanilla", "#FFF8BB", "#1C1C14"],
    ["ember.", "ember", "#E9A283", "#3A1E14"], ["ber.", "ber", "#B8C98B", "#234C3D"], ["red.", "red", "#B3202A", "#FFF8BB"]
  ];
  var SZ = /^wildkogel[ \u00a0]sundaze$/i;   /* #D04A25, the orange of the flame on the red. page */
  var esc = function (s) { return s.replace(/[.*+?^${}()[\]\\]/g, "\\$&"); };
  var url = {}, chap = {}, parts = [];
  BRANDS.forEach(function (b) { b[0].split("|").forEach(function (n) { var k = n.replace(/\\/g, ""); url[k] = b[1]; parts.push(esc(k).replace(/ /g, "[ \\u00a0]")); }); });
  CH.forEach(function (c) { chap[c[0]] = c; parts.push(esc(c[0]).replace(/ /g, "[ \\u00a0]")); });
  parts.sort(function (a, b) { return b.length - a.length; });
  var RE = new RegExp("(?<![\\p{L}\\p{N}·@/.\\-])(" + parts.join("|") + ")(?![\\p{L}\\p{N}])", "gu");

  /* where it applies: running text only, never in menus, buttons, headings or things that are already links */
  var ALLOW = "p, li, dd, .a, #sText, .story, .ln, blockquote, figcaption, .what span";
  var DENY = "a, button, h1, h2, h3, h4, nav, header, footer, label, summary, select, option, textarea, input, script, style, svg, " +
             ".views, .logo, .word, .picked, .three, .hof, #tl, #chips, .ticker, .site-lang, .lb, .typetile, .nowtag, .mnf, .wtools, .menu, .egg, .eggnote, " +
             ".al-out, [data-nolink], .gate, .tags, .brandlist, .seen, .jentry .mood, .mw";
  var onIndex = !!document.getElementById("hlRing") || /(^|\/)(index\.html)?$/.test(location.pathname);

  function build(text) {
    var f = document.createDocumentFragment(), last = 0, m, hit = false;
    RE.lastIndex = 0;
    while ((m = RE.exec(text))) {
      var t = m[1], key = t.replace(/ /g, " "), node;
      if (chap[key]) {
        var c = chap[key];
        node = document.createElement("a"); node.className = "chpill"; node.textContent = t;
        node.href = (onIndex ? "" : "/") + "#" + c[1];
        node.style.background = c[2]; node.style.color = c[3];
        if (c[1] === "white") node.style.boxShadow = "inset 0 0 0 1px rgba(0,0,0,.18)";
        node.dataset.ch = c[1];
        if (c[1] === "origin") node.style.boxShadow = "inset 0 0 0 1px rgba(255,255,255,.4)";   /* stays visible on black (origin. in glow up., dark mode) */
      } else if (SZ.test(t)) {   /* wildkogel sundaze: in its own colour, like a chapter box */
        node = document.createElement("a"); node.className = "szpill"; node.textContent = t;
        node.href = url[key]; node.target = "_blank"; node.rel = "noopener";
      } else {
        node = document.createElement("a"); node.className = "brandln"; node.textContent = t;
        node.href = url[key]; node.target = "_blank"; node.rel = "noopener";
      }
      node.addEventListener("click", function (e) { e.stopPropagation(); if (this.classList.contains("chpill") && window.mnGoChapter) { e.preventDefault(); window.mnGoChapter(this.hash.slice(1)); } });
      if (m.index > last) f.append(text.slice(last, m.index));
      f.append(node); last = m.index + t.length; hit = true;
    }
    if (!hit) return null;
    if (last < text.length) f.append(text.slice(last));
    return f;
  }

  window.mnLink = function (n) {
    var p = n.parentElement; if (!p) return;
    var src = p.classList.contains("al-src") ? p : null;
    var host = src ? src.parentElement : p;
    if (!host || !host.closest(ALLOW) || host.closest(DENY)) return;
    var f = build(n.nodeValue || "");
    if (!src) {
      if (!f) return;
      src = document.createElement("span"); src.className = "al-src";
      var out = document.createElement("span"); out.className = "al-out";
      p.insertBefore(src, n); src.append(n); src.after(out);
    }
    var o = src.nextElementSibling;
    if (!o || !o.classList.contains("al-out")) { o = document.createElement("span"); o.className = "al-out"; src.after(o); }
    o.textContent = "";
    if (f) o.append(f); else o.append(n.nodeValue);
  };

  var css = document.createElement("style");
  css.textContent =
    ".al-src{display:none!important}" +
    "a.chpill{display:inline-block;font-weight:800;padding:.02em .5em .1em;margin:0 .04em;border-radius:999px;font-size:.92em;line-height:1.25;text-decoration:none;white-space:nowrap;vertical-align:baseline;transition:transform .2s ease}" +
    "a.chpill:hover{transform:translateY(-1px)}" +
    "a.szpill{display:inline-block;font-weight:800;padding:.02em .5em .1em;margin:0 .04em;border-radius:999px;font-size:.92em;line-height:1.25;text-decoration:none;white-space:nowrap;vertical-align:baseline;background:#D04A25;color:#FFFFFF;transition:transform .2s ease}" +
    "a.szpill:hover{transform:translateY(-1px)}" +
    "a.brandln{color:inherit;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;text-decoration-color:color-mix(in srgb,currentColor 40%,transparent)}" +
    "a.brandln:hover{text-decoration-color:currentColor}";
  document.head.append(css);
})();
