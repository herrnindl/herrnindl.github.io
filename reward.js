/* collect the colours.
   Every chapter a visitor steps into fills one of the eleven dots (kept in this browser only, nothing is sent).
   Each new colour: a small note at the bottom. All eleven: the dots burst, and the visitor gets their own
   MN. card (story size, 1080 × 1920) to save and post. The start page calls window.mnFound(id) when a chapter opens.
   The footer shows how many colours are found so far. */
(function () {
  if (window.mnFound) return;
  var de = false; try { de = localStorage.getItem("mn-lang") === "de"; } catch (e) {}
  var T = function (en, g) { return de ? g : en; };
  /* oldest to newest */
  var CH = [
    ["origin", "origin.", "#000000"], ["white", "white.", "#FFFFFF"], ["baby-blue", "baby blue.", "#91B2EB"],
    ["lavendel", "lavendel.", "#BAB6DE"], ["navy-blue", "navy blue.", "#343A4E"], ["grey", "grey.", "#A9A9A9"],
    ["vanilla", "vanilla.", "#FFF8BB"], ["vanilla-2", "vanilla. II", "#B8B05F"], ["ber", "ber.", "#B8C98B"],
    ["ember", "ember.", "#E9A283"], ["red", "red.", "#B3202A"]];
  var KEY = "mn-found", DONE = "mn-found-done";
  var found = {};
  try { found = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  var count = function () { return CH.filter(function (c) { return found[c[0]]; }).length; };
  var calm = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };

  var st = document.createElement("style");
  st.textContent =
    ".mnfound{position:fixed;left:50%;bottom:22px;z-index:65;transform:translate(-50%,20px);opacity:0;display:flex;align-items:center;gap:10px;padding:10px 16px 10px 12px;border-radius:999px;background:#1C1C14;color:#FFF8BB;font:500 14px/1.2 Inter,'Helvetica Neue',Arial,sans-serif;letter-spacing:-.01em;box-shadow:0 14px 34px -14px rgba(0,0,0,.6);transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .3s ease;pointer-events:none;white-space:nowrap}" +
    ".mnfound.on{transform:translate(-50%,0);opacity:1}" +
    "@media (max-width:639px){.mnfound{bottom:92px}}" +
    ".mnfound i{width:16px;height:16px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,248,187,.35)}" +
    ".mnfound b{font-weight:800}.mnfound small{opacity:.65;font-size:12px;letter-spacing:.12em}" +
    ".mnfoot{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:2px}" +
    ".mnfoot span.d{display:inline-flex;gap:4px}.mnfoot span.d i{width:9px;height:9px;border-radius:50%;box-shadow:inset 0 0 0 1px currentColor;opacity:.35}" +
    ".mnfoot span.d i.y{opacity:1;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}" +
    ".mnfoot button{font:inherit;letter-spacing:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:4px}" +
    ".mnwin{position:fixed;inset:0;z-index:72;display:grid;place-items:center;padding:20px;background:rgba(28,28,20,.86);color:#FFF8BB;font-family:Inter,'Helvetica Neue',Arial,sans-serif;overflow:auto}" +
    ".mnwin .in{display:grid;justify-items:center;gap:14px;text-align:center;max-width:420px}" +
    ".mnwin small{font-size:12px;letter-spacing:.24em;opacity:.75}" +
    ".mnwin h2{margin:0;font-weight:800;font-size:clamp(30px,8vw,44px);letter-spacing:-.05em;line-height:1}" +
    ".mnwin p{margin:0;font-size:15px;line-height:1.45;opacity:.85}" +
    ".mnwin canvas{width:min(62vw,250px);height:auto;border-radius:10px;box-shadow:0 24px 60px -20px rgba(0,0,0,.7)}" +
    ".mnwin .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}" +
    ".mnwin button{font:500 14px/1 Inter,sans-serif;letter-spacing:-.01em;padding:11px 18px;border-radius:999px;border:1px solid #FFF8BB;background:#FFF8BB;color:#1C1C14;cursor:pointer}" +
    ".mnwin button.g{background:none;color:#FFF8BB}" +
    ".mnburst{position:fixed;inset:0;z-index:73;pointer-events:none;overflow:hidden}.mnburst i{position:absolute;border-radius:50%}";
  document.head.appendChild(st);

  var toast = null, tt = 0;
  function note(c, n) {
    if (!toast) { toast = document.createElement("div"); toast.className = "mnfound"; toast.setAttribute("role", "status"); document.body.appendChild(toast); }
    toast.innerHTML = "";
    var dot = document.createElement("i"); dot.style.background = c[2];
    var t = document.createElement("span"); var b = document.createElement("b");
    b.textContent = T("colour found.", "farbe gefunden.");
    var s = document.createElement("small"); s.textContent = "  " + n + " / " + CH.length + (n === 1 ? T("  · find all eleven.", "  · finde alle elf.") : "");
    t.appendChild(b); t.appendChild(s); toast.appendChild(dot); toast.appendChild(t);
    clearTimeout(tt); requestAnimationFrame(function () { toast.classList.add("on"); });
    tt = setTimeout(function () { toast.classList.remove("on"); }, 2600);
  }

  function burst() {
    if (calm() || !document.body.animate) return;
    var box = document.createElement("div"); box.className = "mnburst"; document.body.appendChild(box);
    var W = innerWidth, H = innerHeight;
    for (var k = 0; k < 66; k++) {
      var c = CH[k % CH.length][2], d = document.createElement("i"), s = 8 + Math.random() * 16;
      d.style.cssText = "width:" + s + "px;height:" + s + "px;left:" + (W / 2 - s / 2) + "px;top:" + (H / 2 - s / 2) + "px;background:" + c + ";box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)";
      box.appendChild(d);
      var a = Math.random() * Math.PI * 2, r = 140 + Math.random() * Math.max(W, H) * .55;
      d.animate([{ transform: "translate(0,0) scale(.2)", opacity: 1 }, { transform: "translate(" + Math.cos(a) * r + "px," + (Math.sin(a) * r + 120) + "px) scale(1)", opacity: 0 }],
        { duration: 1300 + Math.random() * 900, easing: "cubic-bezier(.15,.7,.3,1)", fill: "forwards" });
    }
    setTimeout(function () { box.remove(); }, 2400);
  }

  /* the card: 1080 × 1920, vanilla, the eleven dots, the date it was finished */
  function card() {
    var cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920;
    var g = cv.getContext("2d"), when = "";
    try { when = localStorage.getItem(DONE) || ""; } catch (e) {}
    var d = when ? new Date(+when) : new Date();
    var date = String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear();
    g.fillStyle = "#FFF8BB"; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = "#1C1C14"; g.textBaseline = "alphabetic";
    g.font = "500 150px 'Bodoni Moda', Didot, Georgia, serif"; g.fillText("MN.", 96, 290);
    g.font = "500 30px Inter, Arial, sans-serif"; g.fillStyle = "rgba(28,28,20,.6)";
    if (g.letterSpacing !== undefined) g.letterSpacing = "10px";
    g.fillText(T("MY LIFE IN COLOURS", "MEIN LEBEN IN FARBEN"), 100, 360);
    if (g.letterSpacing !== undefined) g.letterSpacing = "0px";
    g.fillStyle = "#1C1C14"; g.font = "800 118px Inter, Arial, sans-serif";
    var lines = de ? ["ich habe", "jede farbe", "gesehen."] : ["i've seen", "every", "colour."];
    lines.forEach(function (l, k) { g.fillText(l, 92, 760 + k * 122); });
    /* the dots: two rows, oldest first */
    CH.forEach(function (c, k) {
      var row = k < 6 ? 0 : 1, col = row ? k - 6 : k, r = 52, x = 100 + r + col * 150 + (row ? 75 : 0), y = 1250 + row * 150;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = c[2]; g.fill();
      g.lineWidth = 3; g.strokeStyle = "rgba(28,28,20,.16)"; g.stroke();
    });
    g.fillStyle = "rgba(28,28,20,.65)"; g.font = "500 32px Inter, Arial, sans-serif";
    g.fillText(T("11 chapters · 11 colours · found on ", "11 kapitel · 11 farben · gefunden am ") + date, 100, 1560);
    g.fillStyle = "#1C1C14"; g.font = "800 48px Inter, Arial, sans-serif"; g.fillText("herrnindl.com", 100, 1760);
    g.font = "500 30px Inter, Arial, sans-serif"; g.fillStyle = "rgba(28,28,20,.6)"; g.fillText("@herrnindl", 100, 1812);
    var sig = new Image(); sig.src = "signature.png";
    return { cv: cv, ready: new Promise(function (res) {
      sig.onload = function () { var w = 360, h = w * sig.naturalHeight / sig.naturalWidth; g.drawImage(sig, 1080 - 96 - w, 1700 - h / 2, w, h); res(); };
      sig.onerror = function () { res(); };
    }) };
  }

  function win() {
    var o = document.createElement("div"); o.className = "mnwin"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", T("you found every colour", "du hast jede farbe gefunden"));
    var inn = document.createElement("div"); inn.className = "in";
    var sm = document.createElement("small"); sm.textContent = "11 / 11";
    var h = document.createElement("h2"); h.textContent = T("every colour.", "jede farbe.");
    var p = document.createElement("p"); p.textContent = T("you walked through my whole life in colours. thank you. this card is yours: save it, post it, tag @herrnindl.", "du bist durch mein ganzes leben in farben gegangen. danke. diese karte gehört dir: speichern, posten, @herrnindl markieren.");
    var c = card();
    var row = document.createElement("div"); row.className = "row";
    var sv = document.createElement("button"); sv.type = "button"; sv.textContent = T("save my card.", "karte speichern.");
    var cl = document.createElement("button"); cl.type = "button"; cl.className = "g"; cl.textContent = T("close.", "schließen.");
    sv.onclick = function () {
      c.ready.then(function () {
        c.cv.toBlob(function (blob) {
          var file = null; try { file = new File([blob], "mn-every-colour.png", { type: "image/png" }); } catch (e) {}
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
          var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "mn-every-colour.png"; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        }, "image/png");
      });
    };
    var close = function () { o.remove(); document.body.style.overflow = ""; removeEventListener("keydown", key); };
    var key = function (e) { if (e.key === "Escape") close(); };
    cl.onclick = close; o.onclick = function (e) { if (e.target === o) close(); }; addEventListener("keydown", key);
    row.appendChild(sv); row.appendChild(cl);
    inn.appendChild(sm); inn.appendChild(h); inn.appendChild(p); inn.appendChild(c.cv); inn.appendChild(row); o.appendChild(inn);
    document.body.appendChild(o); document.body.style.overflow = "hidden"; sv.focus({ preventScroll: true });
  }

  function foot() {
    var f = document.querySelector("footer.mnf"); if (!f) return;
    var box = f.querySelector(".mnfoot");
    if (!box) { box = document.createElement("span"); box.className = "mnfoot"; box.setAttribute("data-notr", ""); box.setAttribute("data-nosp", ""); var egg = f.querySelector(".eggnote"); f.insertBefore(box, egg || null); }
    box.innerHTML = "";
    var n = count(), d = document.createElement("span"); d.className = "d"; d.setAttribute("aria-hidden", "true");
    CH.forEach(function (c) { var i = document.createElement("i"); if (found[c[0]]) { i.className = "y"; i.style.background = c[2]; } d.appendChild(i); });
    var t = document.createElement("span");
    t.textContent = n >= CH.length ? T("every colour found.", "jede farbe gefunden.") : n + " / " + CH.length + T(" colours found. open every chapter.", " farben gefunden. öffne jedes kapitel.");
    box.appendChild(d); box.appendChild(t);
    if (n >= CH.length) { var b = document.createElement("button"); b.type = "button"; b.textContent = T("my card.", "meine karte."); b.onclick = win; box.appendChild(b); }
  }

  window.mnFound = function (id) {
    var c = CH.filter(function (x) { return x[0] === id; })[0];
    if (!c || found[id]) return;
    found[id] = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(found)); } catch (e) {}
    var n = count();
    foot();
    if (n >= CH.length) {
      try { if (!localStorage.getItem(DONE)) localStorage.setItem(DONE, String(Date.now())); } catch (e) {}
      setTimeout(function () { burst(); setTimeout(win, calm() ? 0 : 700); }, 900);
    } else setTimeout(function () { note(c, n); }, 700);
  };
  window.mnFoundCard = win;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", foot); else foot();
})();
