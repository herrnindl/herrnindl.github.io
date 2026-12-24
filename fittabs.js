/* phone: all menu tabs in one line, never cut off. The text size shrinks just enough to fit (en and de),
   with at least 12px between the tabs. Big screens keep the normal size. */
(function () {
  function fit() {
    document.querySelectorAll("nav.views, nav.mn-views").forEach(function (nav) {
      var tabs = [].filter.call(nav.children, function (a) { return !a.hidden && getComputedStyle(a).display !== "none"; });
      tabs.forEach(function (a) { a.style.fontSize = ""; });
      if (window.innerWidth > 700 || !tabs.length) return;
      var cs = getComputedStyle(nav), avail = nav.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var base = parseFloat(getComputedStyle(tabs[0]).fontSize), sum = 0;
      tabs.forEach(function (a) { sum += a.getBoundingClientRect().width; });
      var room = avail - 12 * (tabs.length - 1);
      if (sum > room) { var fs = Math.max(11, Math.floor(base * room / sum * 10) / 10); tabs.forEach(function (a) { a.style.fontSize = fs + "px"; });
        try { sessionStorage.setItem("mn-tabfs", window.innerWidth + "|" + tabs[0].textContent.trim() + "|" + fs); } catch (e) {} }   /* menu.js starts the next page with this size */
    });
  }
  window.mnFitTabs = fit;
  var soon = function () { cancelAnimationFrame(soon.r); soon.r = requestAnimationFrame(fit); };
  window.addEventListener("resize", soon);
  window.addEventListener("load", fit);
  window.addEventListener("pageshow", fit);
  /* the first fit can run while the phone still shows its own font (Inter not loaded yet): that font is wider,
     so the tabs came out too small until the next resize (scrolling). Fit again as soon as any font arrives,
     and whenever a tab or the bar changes its width. */
  if (document.fonts) {
    if (document.fonts.ready) document.fonts.ready.then(fit);
    if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", soon);
    if (document.fonts.load) document.fonts.load('500 15px "Inter"').then(soon, function () {});
  }
  [300, 1000, 2500].forEach(function (t) { setTimeout(fit, t); });
  /* tabs appear later (posts.) or change language: fit again */
  var mo = new MutationObserver(function () { clearTimeout(mo.t); mo.t = setTimeout(fit, 30); });
  var ro = window.ResizeObserver ? new ResizeObserver(soon) : null;
  var watch = function () { document.querySelectorAll("nav.views, nav.mn-views").forEach(function (n) { mo.observe(n, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] }); if (ro) ro.observe(n); }); fit(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
