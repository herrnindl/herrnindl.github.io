/* top.js: the round "back to top" button, the same one on every page (28.12.2026).
   It comes when the top is out of reach: after about one screen, on a shorter page at its end.
   A page that fits on the screen never shows it. On the way down its ring fills with the ten chapter colours.
   How it looks is in hover.css (.topdot). A new page only needs this script at the end. */
(function () {
  var html = document.documentElement, b, still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  function upd() {
    if (!b) return;
    var max = html.scrollHeight - innerHeight, y = window.scrollY, lb = document.getElementById("lb");
    b.hidden = y < 240 || (y < innerHeight * .9 && y < max - 90) || html.classList.contains("locked") || !!(lb && !lb.hidden);   /* never over the password page or an open photo */
    b.style.setProperty("--p", max > 0 ? Math.min(1, y / max).toFixed(3) : 0);
    var t = html.lang === "de" ? "nach oben" : "back to top"; if (b.getAttribute("aria-label") !== t) b.setAttribute("aria-label", t);
  }
  function start() {
    b = document.createElement("button"); b.className = "topdot"; b.id = "topDot"; b.type = "button"; b.hidden = true; b.dataset.notr = "";
    b.append(document.createElement("span"));
    b.onclick = function () { window.scrollTo({ top: 0, behavior: still && still.matches ? "auto" : "smooth" }); };
    document.body.append(b); upd();
  }
  addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd);
  window.mnTop = upd;   /* the start page calls it when it changes what is on the page */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
