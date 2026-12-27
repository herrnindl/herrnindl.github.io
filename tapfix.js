/* iPhone Safari, after a reload: while the page is still building, taps can land on the old positions of buttons
   until you scroll once. So the page does that scroll itself (1px down and back, invisible) once things have settled. */
(function () {
  /* only iPhone and iPad need it. Everywhere else it left a pixel behind on every reload, so the page crept down (22.12.2026) */
  if (!(/iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1))) { window.mnNudge = function () {}; return; }
  var busy = false, html = document.documentElement;
  var nudge = function () {
    if (busy) return;   /* never two at once: the second would take the moved position for the real one */
    busy = true; html.style.overflowAnchor = "none";
    var y = window.scrollY; window.scrollTo(window.scrollX, y + 1);
    requestAnimationFrame(function () {
      if (Math.abs(window.scrollY - y) <= 1) window.scrollTo(window.scrollX, y);   /* back to the exact spot, unless someone is scrolling */
      requestAnimationFrame(function () { html.style.overflowAnchor = ""; busy = false; });
    });
  };
  var later = function () { [120, 700, 1600].forEach(function (t) { setTimeout(nudge, t); }); };
  if (document.readyState === "complete") later(); else window.addEventListener("load", later);
  window.addEventListener("pageshow", function (e) { if (e.persisted) later(); });   /* back/forward cache */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(nudge, 50); });
  window.mnNudge = nudge;
})();

/* iPhones only show a button as pressed (hover.css: it gives in a little) when the page listens for touches at all */
document.addEventListener("touchstart", function () {}, { passive: true });

/* the year in every footer (© 2026 MN.) moves on by itself on 1 January */
(function () {
  var y = String(new Date().getFullYear());
  var fix = function () {
    document.querySelectorAll("footer").forEach(function (f) {
      var w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) if (/© 20\d\d/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/© 20\d\d/, "© " + y);
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fix); else fix();
})();
