/* the start page's menu on every small page, with play. glow up. wardrobe. ask me. leave a dot. as sub tabs under "more.",
   and the start page's footer. Put <script src="menu.js"></script> right after the page's <header> and <nav class="more">. */
(function () {
  var here = location.pathname.split("/").pop() || "index.html";
  /* like an iceberg: the important things on top, the extras under more., the workshop (made by MN.) in the footer */
  var MAIN = [["./", "colours."], ["./#posts", "posts.", "posts"], ["./#about", "about."], ["./#sedcard", "for brands."],
              ["./#booking", "book."], ["./#journal", "more.", "more"]];   /* more. opens on its first tab: journal. */
  var SUB = [["./#journal", "journal.", "journal"], ["./#recaps", "recaps."], ["./#exclusives", "exclusives."], ["wardrobe.html", "wardrobe."],
             ["play.html", "play."], ["glowup.html", "glow up."], ["ask.html", "ask me."], ["dots.html", "leave a dot."], ["stats.html", "stats."], ["links.html", "links."]];
  var PAL = {"journal.":["#E9A283","#3A1E14"],"recaps.":["#B8C98B","#234C3D"],"exclusives.":["#B8B05F","#24220F"],"wardrobe.":["#FFF8BB","#1C1C14"],"play.":["#A9A9A9","#262626"],"glow up.":["#343A4E","#E8EAF0"],"ask me.":["#BAB6DE","#2A2342"],"leave a dot.":["#91B2EB","#1D2547"],"stats.":["#FFFFFF","#1A1A1A"],"links.":["#000000","#FFFFFF"]};   /* journal. to stats.: ember. to white. */
  /* german, like the start page (same switch, remembered on this device) */
  var de = false; try { de = localStorage.getItem("mn-lang") === "de"; } catch (e) {}   /* english unless german was chosen */
  var DE = { "colours.": "fotos.", "posts.": "beiträge.", "about.": "über mich.", "for brands.": "für firmen.", "book.": "anfragen.", "journal.": "tagebuch.",
    "more.": "mehr.", "leave a dot.": "gästebuch.", "play.": "spiele.", "wardrobe.": "outfits.", "recaps.": "rückblicke.", "glow up.": "glow-up.", "ask me.": "frag mich.", "stats.": "statistik.", "exclusives.": "exklusiv." };
  var L = function (t) { return de && DE[t] ? DE[t] : t; };
  if (de) document.documentElement.lang = "de";
  var inSub = SUB.some(function (s) { return s[0] === here; });
  var mainHere = inSub ? "./#journal" : "";

  /* header: MN. left, the name right (like the start page) */
  var head = document.querySelector(".wrap > header");
  if (head) {
    head.classList.add("mn-head");
    var right = document.createElement("span"); right.className = "hright";
    var back = head.querySelector(".back"); if (back) right.appendChild(back);
    var nm = document.createElement("span"); nm.className = "name"; nm.innerHTML = "M A R K U S&nbsp;&nbsp;N I N D L"; right.appendChild(nm);
    /* sound on / off, the same switch as on the start page (same setting, remembered on this device). lang.js puts en | de in front of it, dark.js adds instagram and the light switch behind it */
    var snd = document.createElement("button"), sb = document.createElement("b"), sOn = false; try { sOn = localStorage.getItem("mn-sound") === "1"; } catch (e) {}
    var showSound = function () { snd.setAttribute("aria-pressed", String(sOn)); sb.textContent = de ? (sOn ? "an" : "aus") : (sOn ? "on" : "off"); };
    snd.type = "button"; snd.className = "sound"; snd.id = "sound"; snd.title = "Sound on or off"; snd.dataset.notr = "";
    snd.append("sound ", sb); showSound();
    snd.onclick = function () { sOn = !sOn; try { sOn ? localStorage.setItem("mn-sound", "1") : localStorage.removeItem("mn-sound"); } catch (e) {} showSound(); };
    right.appendChild(snd);
    head.appendChild(right);
  }

  /* main menu */
  var old = document.querySelector("nav.more");
  var nav = document.createElement("nav"); nav.className = "mn-views"; nav.setAttribute("aria-label", "Sections");
  MAIN.forEach(function (m) {
    var a = document.createElement("a"); a.href = m[0]; a.textContent = L(m[1]);
    if (m[0] === mainHere) a.setAttribute("aria-current", "page");
    if (m[2]) a.dataset.new = m[2];
    nav.appendChild(a);
  });
  /* phone: the text size the last page found (fittabs.js), from the first moment, so the tabs don't shrink while you look */
  try { var fs = (sessionStorage.getItem("mn-tabfs") || "").split("|"); if (+fs[0] === window.innerWidth && fs[1] === nav.firstChild.textContent && +fs[2]) [].forEach.call(nav.children, function (a) { a.style.fontSize = +fs[2] + "px"; }); } catch (e) {}
  if (old) old.replaceWith(nav); else if (head) head.after(nav);

  /* sub tabs */
  if (inSub) {
    var sub = document.createElement("nav"); sub.className = "mn-sub"; sub.setAttribute("aria-label", "more");
    SUB.forEach(function (s) {
      var a = document.createElement("a"); a.href = s[0]; a.textContent = L(s[1]);
      var pc = PAL[s[1]]; if (pc) { a.style.setProperty("--pc", pc[0]); a.style.setProperty("--pt", pc[1]); }
      if (s[0] === here) a.setAttribute("aria-current", "page");
      if (s[2]) a.dataset.new = s[2];
      sub.appendChild(a);
    });
    nav.after(sub);
  }

  var cur = nav.querySelector("[aria-current]");
  if (cur) nav.scrollLeft = Math.max(0, cur.offsetLeft + cur.offsetWidth - nav.clientWidth + 36);   /* only as far as needed, like the start page */
  var fade = function () { nav.classList.toggle("end", nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 4); };
  nav.addEventListener("scroll", fade, { passive: true }); window.addEventListener("resize", fade); fade();

  fetch("sets.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (s) {
    if (window.mnNew) window.mnNew(s, inSub ? "more" : null);
  }).catch(function () {});

  /* footer: exactly the start page's */
  var fill = function () {
    var f = document.querySelector("footer.foot"); if (!f || f.dataset.mn) return; f.dataset.mn = "1";
    var dk = f.querySelector(".darkbtn");   /* dark mode. (from dark.js) stays */
    f.classList.add("mnf");
    f.innerHTML = '<div class="fr"><span class="fmn"><b>MN.</b><span>EST. 01.01.2025</span></span><span class="fby">© 2026 MN. · <a href="web.html">' + (de ? "gestaltet &amp; gebaut von" : "designed &amp; built by") + ' <span class="nm">M A R K U S&nbsp;&nbsp;N I N D L</span></a></span></div>' +
      '<div class="fr"><span class="fsoc"><a href="https://instagram.com/herrnindl" target="_blank" rel="noopener">instagram</a> · <a href="https://www.tiktok.com/@herrnindl" target="_blank" rel="noopener">tiktok</a> · <a href="links.html">links</a></span><span class="flegal"><a href="impressum.html">impressum</a> · <a href="datenschutz.html">datenschutz</a></span></div>' +
      '<span class="eggnote">' + (de ? "tipp 5-mal auf das MN.-logo. dann passiert etwas." : "tap the MN. logo 5 times. something will happen.") + '</span>';
    if (dk) { var row = f.querySelector(".flegal"); row.appendChild(document.createTextNode(" · ")); row.appendChild(dk); }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fill); else fill();
})();
