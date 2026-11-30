/* iPhone Safari, after a reload: while the page is still building, taps can land on the old positions of buttons
   until you scroll once. So the page does that scroll itself (1px down and back, invisible) once things have settled. */
(function () {
  var nudge = function () {
    var y = window.scrollY;
    window.scrollTo(window.scrollX, y + 1);
    requestAnimationFrame(function () { window.scrollTo(window.scrollX, y); });
  };
  var later = function () { [120, 700, 1600].forEach(function (t) { setTimeout(nudge, t); }); };
  if (document.readyState === "complete") later(); else window.addEventListener("load", later);
  window.addEventListener("pageshow", function (e) { if (e.persisted) later(); });   /* back/forward cache */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(nudge, 50); });
  window.mnNudge = nudge;
})();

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
