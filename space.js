/* Two spaces after the end of every sentence, on every page ("like this.  next sentence").
   A browser shows two normal spaces as one, so the first one is a no-break space.
   Not after a name with a dot (MN. red. baby blue. s.Oliver …), after numbers (01.01. – 31.12.) or in links and code.
   To switch it off everywhere: set ON to false. */
(function () {
  var ON = true;
  var NAMES = /(?:^|[\s(„"“'‘·])(MN|origin|white|blue|lavendel|grey|vanilla|II|ber|ember|red|green|nindl|colours?|z|ca|bzw|usw|etc|e\.g|i\.e|s|vs|nr|st)\.$/i;
  var END = /([.!?…])( )(?=[\p{L}\p{N}„"“‘(])/gu;
  function sp(t) {
    if (!ON || !t || t.indexOf(" ") < 0) return t;
    return t.replace(END, function (m, p, s, i) {
      var before = t.slice(0, i + 1);
      if (/\d\.$/.test(before) || /\.\.\.$/.test(before) && p !== "…") return m;
      if (p === "." && NAMES.test(before)) return m;
      return p + "  ";
    });
  }
  function unsp(t) { return t ? t.replace(/  /g, " ") : t; }
  var SKIP = "script, style, textarea, input, code, pre, svg, [data-nosp]";
  function endsSentence(node) {   /* "<b>first sentence.</b> <span>second</span>": the space between two elements */
    var p = node.previousSibling; if (!p) return false;
    var t = (p.textContent || "").replace(/\s+$/, "");
    return /[.!?…]$/.test(t) && !NAMES.test(t) && !/\d\.$/.test(t) && !!node.nextSibling;
  }
  function fix(n) {
    var el = n.parentElement; if (!el || el.closest(SKIP)) return;
    var v = n.nodeValue, out;
    if (v === " ") out = endsSentence(n) ? "  " : v;
    else out = sp(v);
    if (out !== v) n.nodeValue = out;
  }
  function tree(root) { var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) fix(n); }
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
