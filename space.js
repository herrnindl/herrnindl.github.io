/* How sentences sit on the page, on every page (also for every new journal entry, faq answer or caption):
   - two spaces after the end of a sentence ("like this.  next sentence"); the first one is a no-break space,
     because a browser shows two normal spaces as one.
   - short texts with two or three sentences (up to about 120 characters): every sentence on its own line,
     so nothing like "…meines lebens. tipp / eine an" can happen.
   - longer texts: a new sentence never starts with a lone word at the end of a line (its first two words stay together),
     and the last line of a paragraph never holds a single word.
   Not after a name with a dot (MN. red. baby blue. s.Oliver …), after numbers (01.01. – 31.12.) or in code.
   Line breaks written in the text itself (journal entries) stay exactly as they are.
   To switch the two spaces off everywhere: set ON to false. */
(function () {
  var ON = true, SHORT = 120;
  var NB = " ", BR = "​\n";   /* BR: a line break this script added; the zero-width mark keeps it apart from line breaks in the text itself */
  var NAMES = /(?:^|[\s(„"“'‘·])(MN|EST|origin|white|blue|lavendel|grey|vanilla|II|ber|ember|red|green|nindl|colours?|z|ca|bzw|usw|etc|e\.g|i\.e|s|vs|nr|st|no|tel)\.$/i;
  var END = /([.!?…])( )(?=[\p{L}\p{N}„"“‘(])/gu;
  function isEnd(before, p) {
    if (/\d\.$/.test(before)) return false;
    if (p === "." && NAMES.test(before)) return false;
    return true;
  }
  /* lines: a line break between sentences; otherwise two spaces and the next two words held together */
  function sp(t, lines) {
    if (!ON || !t || t.indexOf(" ") < 0) return t;
    var out = t.replace(END, function (m, p, s, i) { return isEnd(t.slice(0, i + 1), p) ? (lines ? p + BR : p + NB + " ") : m; });
    return out.replace(/(  )([^\s]{1,9}) (?=\S)/g, function (m, a, w) { return a + w + NB; });
  }
  function unsp(t) { return t ? t.replace(/  /g, " ").replace(/​\n/g, " ").replace(/(\S) (?=\S)/g, "$1 ") : t; }
  var SKIP = "script, style, textarea, input, code, pre, svg, [data-nosp], .site-lang, .views, .mn-views, nav";
  function host(n) { var e = n.parentElement; while (e && e.parentElement && getComputedStyle(e).display === "inline") e = e.parentElement; return e; }
  function shortHost(e) {
    if (!e) return false;
    var t = unsp(e.textContent || "").replace(/\s+/g, " ").trim();
    return t.length <= SHORT && /[.!?…] \S/.test(t) && sp(t, true) !== t;
  }
  function endsSentence(node) {   /* "<b>first sentence.</b> <span>second</span>": the space between two elements */
    var p = node.previousSibling; if (!p || !node.nextSibling) return false;
    var t = (p.textContent || "").replace(/\s+$/, "");
    return /[.!?…]$/.test(t) && isEnd(t, t.slice(-1));
  }
  function fix(n) {
    var el = n.parentElement; if (!el || el.closest(SKIP)) return;
    var v = n.nodeValue; if (!v) return;
    var h = host(n), lines = shortHost(h);
    if (lines && h.style.whiteSpace !== "pre-line") h.style.whiteSpace = "pre-line";
    var flat = unsp(v), out;
    if (flat === " ") out = endsSentence(n) ? (lines ? BR : NB + " ") : " ";
    else out = sp(flat, lines);
    if (out !== v) n.nodeValue = out;
  }
  function tree(root) { var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) fix(n); }
  if (document.head) { var css = document.createElement("style"); css.textContent = "p, li, dd, figcaption, summary, .a, small { text-wrap: pretty; } h1, h2, h3 { text-wrap: balance; }"; document.head.appendChild(css); }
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
