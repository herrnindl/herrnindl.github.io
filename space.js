/* How sentences sit on the page, on every page, desktop and phone, now and for every new text
   (journal entries, faq answers, captions):
   - one sentence, one line: every new sentence starts on a new line.
   - a sentence that is longer than the line wraps, but never leaves a single word alone on the last line:
     its last two words (three, if the third is a short word like "vor", "a", "the") stay together.
   Not after a name with a dot (MN. red. baby blue. s.Oliver EST. …), after numbers (01.01. – 31.12.) or in code.
   Line breaks written in the text itself (journal entries) stay exactly as they are. */
(function () {
  var ON = true;
  var NB = " ", BR = "​\n";   /* BR: a line break this script added; the zero-width mark keeps it apart from line breaks in the text itself */
  var NAMES = /(?:^|[\s(„"“'‘·])(MN|EST|origin|white|blue|lavendel|grey|vanilla|II|ber|ember|red|green|nindl|z|ca|bzw|usw|etc|e\.g|i\.e|s|vs|nr|st|no|tel|stv|dr|mag|ing|inkl|incl|approx|ca|ggf|evtl|vgl|bsp|abs|str|geb|jun|sen|mr|mrs|ms)\.$/i;
  var END = /([.!?…])( )(?=[\p{L}\p{N}„"“‘(])/gu;
  function isEnd(before, p) {
    if (/\d\.$/.test(before)) return false;
    if (/(^|[^\p{L}])\p{Lu}{2,}[.!?]$/u.test(before) && !/(^|[^\p{L}])MN\.$/u.test(before)) return false;   /* SOON. TOMORROW. DAMN. are words, not sentences */
    if (p === "." && /(^|[\s(])(Art|Abs|lit|Jr|Nr|Ziff)\.$/.test(before)) return false;   /* (Art. 6 Abs. 1 lit. f DSGVO), Kelly Jr. */
    if (p === "." && /(^|[\s(])\p{Lu}\.$/u.test(before)) return false;   /* one capital letter: z. B., Colin P. Kelly */
    if (p === "." && NAMES.test(before)) return false;
    if (p === "." && window.MN_SP_NAMES && window.MN_SP_NAMES.test(before)) return false;   /* stats.: page names inside a change (habits. links. …) */
    return true;
  }
  /* keep the end of a sentence together: "…eine an und schau hinein." never ends with "hinein." alone */
  function glue(s) {
    return s.replace(/(^|[^\S ])((?:[^\s]{1,3} )?)([^\s]{1,12}) ([^\s]{1,14}[.!?…:]["”)]?)(\s*)$/, function (m, a, short, w1, w2, tail) {
      return a + (short ? short.replace(/ $/, NB) : "") + w1 + NB + w2 + tail;
    });
  }
  function sp(t) {
    if (!ON || !t || t.indexOf(" ") < 0) return t;
    var parts = [], last = 0;
    t.replace(END, function (m, p, s, i) { if (isEnd(t.slice(0, i + 1), p)) { parts.push(t.slice(last, i + 1)); last = i + 2; } return m; });
    parts.push(t.slice(last));
    var endRe = /[.!?\u2026:]["\u201d)]?\s*$/;
    return parts.map(function (x) { return x.split("\n").map(function (y) { return endRe.test(y) && y.length > 18 ? glue(y) : y; }).join("\n"); }).join(BR);
  }
  function unsp(t) { return t ? t.replace(/​\n/g, " ").replace(/  /g, " ").replace(/([^\s ]) (?=[^\s ])/g, "$1 ") : t; }
  var SKIP = "script, style, textarea, input, code, pre, svg, [data-nosp], .site-lang, .views, .mn-views, nav, h1, .chips, #chips, .tape, .ticker";
  function host(n) { var e = n.parentElement; while (e && e.parentElement && getComputedStyle(e).display === "inline") e = e.parentElement; return e; }
  function endsSentence(node) {   /* "<b>first sentence.</b> <span>second</span>": the space between two elements */
    var p = node.previousSibling; if (!p || !node.nextSibling || p.nodeType !== 1) return false;
    var t = unsp(p.textContent || "").replace(/\s+$/, "");
    return /[.!?…]$/.test(t) && isEnd(t, t.slice(-1)) && getComputedStyle(p).display === "inline";
  }
  function prepare(h) {   /* the line breaks only show with white-space: pre-line; newlines from the page source become spaces there */
    if (!h || h.dataset.spl) return;
    var ws = getComputedStyle(h).whiteSpace;
    if (/pre/.test(ws)) { h.dataset.spl = "keep"; return; }
    h.dataset.spl = "set"; h.style.whiteSpace = "pre-line";
    var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (/\n/.test(n.nodeValue.replace(/​\n/g, ""))) n.nodeValue = n.nodeValue.replace(/​\n/g, "\u0000").replace(/[ \t]*\n[ \t\n]*/g, " ").replace(/\u0000/g, BR);
  }
  function fix(n) {
    var el = n.parentElement; if (!el || el.closest(SKIP)) return;
    var v = n.nodeValue; if (!v) return;
    var flat = unsp(v), out;
    if (flat === " ") out = endsSentence(n) ? BR : " ";
    else out = sp(flat);
    if (out.indexOf(BR) >= 0) prepare(host(n));
    if (out !== n.nodeValue) n.nodeValue = out;
  }
  function tree(root) { var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) fix(n); }
  /* every page: the same width whether a page scrolls or not (no jump when switching language), never sideways */
  if (document.head && !document.getElementById("mn-base")) { var base = document.createElement("style"); base.id = "mn-base"; base.textContent = "html { scrollbar-gutter: stable; } html, body { overflow-x: clip; }"; document.head.appendChild(base); }
  window.mnSp = sp; window.mnUnsp = unsp; window.mnSpFix = fix;
  if (window.MN_SP_MANUAL) return;   /* the start page runs it together with the translation */
  var go = function () {
    tree(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) {
      if (m.type === "characterData") fix(m.target);
      else m.addedNodes.forEach(function (x) { if (x.nodeType === 3) fix(x); else if (x.nodeType === 1) tree(x); });
    }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
