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
      if (sum > room) { var fs = Math.max(11, Math.floor(base * room / sum * 10) / 10); tabs.forEach(function (a) { a.style.fontSize = fs + "px"; }); }
    });
  }
  window.mnFitTabs = fit;
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener("load", fit);
  /* tabs appear later (posts.) or change language: fit again */
  var mo = new MutationObserver(function () { clearTimeout(mo.t); mo.t = setTimeout(fit, 30); });
  var watch = function () { document.querySelectorAll("nav.views, nav.mn-views").forEach(function (n) { mo.observe(n, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] }); }); fit(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
