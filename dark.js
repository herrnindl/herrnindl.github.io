/* dark mode: vanilla text on ink instead of ink on vanilla.
   Follows the phone's setting until someone taps "dark mode." in the footer; then that choice is kept.
   Only the vanilla base changes: chapter colours stay as they are. */
(function () {
  var html = document.documentElement, KEY = "mn-dark";
  /* the instagram link and logo, the same everywhere */
  window.MN_IG = "https://instagram.com/herrnindl";
  window.MN_IGSVG = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r=".7" fill="currentColor"/></svg>';
  /* a photo that fails to load tries again: first a fresh copy, then the other size */
  window.addEventListener("error", function (e) {
    var im = e.target; if (!im || im.tagName !== "IMG") return;
    var n = +(im.dataset.rt || 0), was = im.src, u = (im.currentSrc || im.src || "").split("?")[0];
    if (n >= 2 || !u || u.indexOf(location.origin) !== 0) return;
    im.dataset.rt = n + 1;
    if (n === 1) u = /-600\.webp$/.test(u) ? u.replace("-600.webp", "-1200.webp") : u.replace("-1200.webp", "-600.webp");
    setTimeout(function () { if (im.src !== was) return; im.removeAttribute("srcset"); im.src = u + "?r=" + Date.now(); }, 500 + n * 1500);
  }, true);
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  var on = saved === "1" || (saved !== "0" && !!(mq && mq.matches));
  var css = document.createElement("style");
  css.textContent =
    "html.dark{--bg:#1C1C14;--fg:#FFF8BB;--soft:rgba(255,248,187,.62);--line:rgba(255,248,187,.16);--dot:#FFF8BB;color-scheme:dark}" +
    "html.dark body{background:var(--bg);color:var(--fg)}" +
    /* things that are ink on vanilla turn vanilla on ink, so they don't disappear */
    "html.dark [style*='--b:#1C1C14']{--b:#FFF8BB!important;--t:#1C1C14!important}" +
    "html.dark .gate button,html.dark .skip{background:#FFF8BB!important;color:#1C1C14!important}" +
    "html.dark .ticker .tape.b{background:#FFF8BB;color:#1C1C14}" +
    "html.dark .reveal-btn,html.dark .wrapcard,html.dark .embed,html.dark .frame,html.dark .mixphoto{box-shadow:inset 0 0 0 1px rgba(255,248,187,.22)}" +
    "html.dark nav.sub a{border-color:var(--line)!important}" +
    /* the password screen and the welcome, dark too */
    "html.dark.locked body,html.dark .gate{background:#1C1C14!important;color:#FFF8BB!important}" +
    "html.dark .gate input{border-color:rgba(255,248,187,.3)!important;background:rgba(255,248,187,.06)!important;color:#FFF8BB!important}" +
    "html.dark .gate input::placeholder{color:rgba(255,248,187,.4)}" +
    "html.dark .gate .msg,html.dark .gate .glinks,html.dark .gate .glinks a{color:rgba(255,248,187,.6)!important}" +
    "html.dark .gate .gdots i{box-shadow:inset 0 0 0 1px rgba(255,248,187,.3)}" +
    ".igbtn,.darkbtn.icon{display:inline-grid;box-sizing:border-box;place-items:center;width:32px;height:32px;flex:none;border:1px solid var(--line);border-radius:50%;text-decoration:none;font-size:15px;line-height:1;padding:0;color:inherit}" +
    /* even sizes only: an odd icon in an even circle sits half a pixel off */
    ".igbtn svg{display:block;width:18px;height:18px}.darkbtn.icon svg{display:block;width:16px;height:16px}" +
    ".darkbtn{font:inherit;letter-spacing:inherit;text-transform:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-decoration-color:var(--line);text-decoration-thickness:1px;text-underline-offset:5px}";
  document.head.appendChild(css);
  /* vanilla on vanilla: in light mode, anything vanilla that sits right on a vanilla page takes vanilla's dark tone (ink with vanilla text),
     like the boxes and tiles: wardrobe. tab, vanilla. pills and dots, the vanilla. tile and bar, recap covers, ticker, links dots … */
  var V = ":is([style*='#FFF8BB' i],[style*='255, 248, 187']):not([style*='#B3202A' i],[style*='179, 32, 42'])", NOTDARK = ":not(:is(.wrapcard,.otd,.playcard,.moregrid,.seen,.itrio .istory,.mntile,.quote,.reddoor,.chred,.chip[aria-pressed='true'],.chip[aria-pressed='true'] *) *)";
  var vcss = document.createElement("style");
  vcss.textContent =
    "html.onvan:not(.dark) :is(.chip:not([aria-pressed='true']) .sw,.hof button,.tl .bar button,.ticker .blk,.set,nav.mn-sub a,.moresub a,.chpill,.origins b i,.brands a,.wfilter button i,.dots i,.case .bar i,.exacts b,.rcpill b)" + V + NOTDARK +
    "{--c:#1C1C14!important;--t:#FFF8BB!important;--d:#FFF8BB!important;--pc:#1C1C14!important;--pt:#FFF8BB!important;background-color:#1C1C14!important;color:#FFF8BB!important}" +
    "html.onvan:not(.dark) .moods button" + V + "{--c:#1C1C14!important;--t:#FFF8BB!important}";
  document.head.appendChild(vcss);
  function vanPage() {
    var b = (getComputedStyle(html).getPropertyValue("--bg") || "").trim().toUpperCase();
    html.classList.toggle("onvan", b === "#FFF8BB" || b === "#FFF8BB" || b === "RGB(255, 248, 187)");
  }
  new MutationObserver(vanPage).observe(html, { attributes: true, attributeFilter: ["style", "class"] });
  vanPage(); document.addEventListener("DOMContentLoaded", vanPage);

  function themeColor() {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m && !m.dataset.chapter) m.content = on ? "#1C1C14" : "#FFF8BB";
  }
  function apply() {
    html.classList.toggle("dark", on);
    themeColor();
    try { window.dispatchEvent(new Event("mn-dark")); } catch (e) {}
    document.querySelectorAll(".darkbtn").forEach(function (b) {
      if (b.classList.contains("icon")) { b.innerHTML = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor"/></svg>'; b.setAttribute("aria-label", on ? "light mode" : "dark mode"); b.title = on ? "light mode" : "dark mode"; b.setAttribute("aria-pressed", String(on)); }
      else b.textContent = on ? "light mode." : "dark mode.";
    });
  }
  window.mnDark = function () { return on; };
  apply();
  if (mq && mq.addEventListener) mq.addEventListener("change", function (e) { if (saved === null) { on = e.matches; apply(); } });

  /* the switch sits in the header, next to the language and sound (a round icon, so nothing moves when it changes);
     pages without that header keep it in the footer */
  function addButton() {
    if (document.querySelector(".darkbtn")) return;
    var hr = document.querySelector(".hright"), f = document.querySelector("footer");
    if (!hr && !f) return;
    var b = document.createElement("button"); b.type = "button"; b.className = hr ? "darkbtn icon" : "darkbtn";
    b.onclick = function () {
      on = !on; saved = on ? "1" : "0";
      try { localStorage.setItem(KEY, saved); } catch (e) {}
      apply();
    };
    if (hr) {
      var ig = document.createElement("a"); ig.className = "igbtn"; ig.href = window.MN_IG; ig.target = "_blank"; ig.rel = "noopener"; ig.title = "instagram"; ig.setAttribute("aria-label", "instagram, @herrnindl"); ig.innerHTML = window.MN_IGSVG;
      hr.appendChild(ig); hr.appendChild(b); apply(); return;
    }
    var l = f.querySelector('a[href$="datenschutz.html"], a[href$="impressum.html"]');
    var row = l && l.parentElement !== f ? l.parentElement : f;
    if (row !== f) { row.appendChild(document.createTextNode(" · ")); row.appendChild(b); }
    else { var s = document.createElement("span"); s.appendChild(b); f.appendChild(s); }
    apply();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButton); else addButton();
  /* glowup fills its footer later */
  setTimeout(addButton, 1500);
})();
