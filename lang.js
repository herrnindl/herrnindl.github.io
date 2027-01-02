/* german on the small pages (play, wardrobe, links, made by MN. …), the same choice as on the start page.
   english stays the default; the en | de switch in the header changes it and is remembered.
   Outfit stories, names and brands stay as they are. To translate something new: add "english": "deutsch" below. */
(function () {
  var de = false; try { de = localStorage.getItem("mn-lang") === "de"; } catch (e) {}
  var D = {
    /* everywhere */
    "← play.": "← spiele.", "designed & built by": "gestaltet & gebaut von", "dark mode.": "dunkel.", "light mode.": "hell.", "tap the MN. logo 5 times. something will happen.": "tipp 5-mal auf das MN.-logo. dann passiert etwas.", "play.": "spiele.", "play": "spielen", "back to MN.": "zurück zu MN.", "back to": "zurück zu", "or play a game.": "oder spiel ein spiel.",
    "this colour doesn't exist. yet.": "diese farbe gibt es nicht. noch nicht.", "datenschutz": "datenschutz",
    /* made by MN. */
    "made by": "gemacht von", "made by MN.": "gemacht von MN.",
    "no template, no website builder.": "keine vorlage, kein baukasten.",
    "every page, colour and game on this site is my idea and my design. the code is written together with ai, change by change.": "jede seite, jede farbe und jedes spiel hier ist meine idee und mein design. der code entsteht gemeinsam mit ki, änderung für änderung.",
    "THE SITE": "DIE SEITE", "10 chapters": "10 kapitel", "11 chapters": "11 kapitel", ", each with its own colour and its own song.": ", jedes mit eigener farbe und eigenem lied.",
    "games": "spiele", "made from my own photos.": "aus meinen eigenen fotos.", "a guestbook and a question box": "ein gästebuch und eine fragenbox",
    ", no account needed.": ", ohne konto.", "sedcard, cv and booking": "sedcard, lebenslauf und anfragen", "in one place.": "an einem ort.",
    "fast on every phone": "schnell auf jedem handy", ", and it updates itself when new photos come in.": ", und sie aktualisiert sich selbst, wenn neue fotos dazukommen.",
    "designed in pinzgau, coded with ai, 2026.": "gestaltet im pinzgau, programmiert mit ki, 2026.",
    /* links */
    "home.": "start.", "message me.": "schreib mir.", "INSTAGRAM DM": "INSTAGRAM-NACHRICHT", "support.": "helfen.", "booking.": "anfragen.",
    "wardrobe.": "outfits.", "glow up.": "glow-up.", "ask me.": "frag mich.", "leave a dot.": "gästebuch.", "MORE LINKS": "MEHR LINKS", "more links.": "mehr links.", "inactive.": "inaktiv.",
    "WHAT I WATCH": "WAS ICH SCHAUE", "WHAT I LISTEN TO": "WAS ICH HÖRE", "CLOTHES I SELL": "KLEIDUNG, DIE ICH VERKAUFE", "INACTIVE": "INAKTIV",
    /* play */
    "five small games. one story in colours.": "fünf kleine spiele. eine geschichte in farben.",
    "the daily dot.": "der tägliche punkt.", "one photo a day. five tries. keep your streak.": "ein foto am tag. fünf versuche. halte deine serie.",
    "which chapter are you?": "welches kapitel bist du?", "five questions. one colour.": "fünf fragen. eine farbe.",
    "who's that chapter?": "welches kapitel ist das?", "guess the colour behind the photo.": "errate die farbe hinter dem foto.",
    "mix the colour.": "misch die farbe.", "match a chapter, down to the code.": "triff ein kapitel, bis auf den farbcode.",
    "catch the dot.": "fang den punkt.", "20 seconds. how many?": "20 sekunden. wie viele?", "TODAY": "HEUTE", "WHICH CHAPTER ARE YOU?": "WELCHES KAPITEL BIST DU?",
    "YOU ARE": "DU BIST", "again": "nochmal", "next": "weiter", "match the chapter on the left.": "triff das kapitel links.", "CHAPTER": "KAPITEL",
    "lock it in": "festlegen", "another one": "noch eins", "tap the dot as often as you can.": "tipp so oft du kannst auf den punkt.", "start": "los",
    /* wardrobe */
    "what i wore, chapter by chapter.": "was ich getragen habe, kapitel für kapitel.", "BRANDS I'VE WORN": "MARKEN, DIE ICH GETRAGEN HABE",
    "· photos:": "· fotos:", "the story": "die geschichte", "photos:": "fotos:", "all": "alle",
    /* glow up */
    "from origin. to now. drag.": "von origin. bis heute. zieh.", "NOW.": "HEUTE.", "now.": "heute.",
    "habits.": "gewohnheiten.", "18 small things. every day.": "18 kleine dinge. jeden tag.", "body.": "körper.", "food.": "essen.", "no.": "nein.",
    "coconut water.": "kokoswasser.", "the holy debloat.": "heiliger debloat.", "banana.": "banane.", "potassium. the easy one.": "kalium. das einfachste.",
    "water.": "wasser.", "more than you think.": "mehr, als du denkst.", "less salt.": "weniger salz.", "the real debloat.": "der echte debloat.",
    "less alcohol.": "weniger alkohol.", "less puff. more face.": "weniger schwammig. mehr gesicht.", "ice cubes.": "eiswürfel.", "on my face. wakes it up.": "aufs gesicht. weckt es auf.",
    "15–20k steps.": "15–20k schritte.", "every day at the post.": "jeden tag bei der post.", "posture.": "haltung.", "stand like you mean it.": "steh, als meinst du es ernst.",
    "the lion cut.": "der löwenschnitt.", "long to short. now it grows.": "von lang zu kurz. jetzt wächst es.", "less sun.": "weniger sonne.", "shade on the face.": "schatten fürs gesicht.",
    "brows. eyes. cheekbones. lips. wrists.": "brauen. augen. wangen. lippen. handgelenke.", "cold showers.": "kalt duschen.", "the ice cubes, but everywhere.": "die eiswürfel, nur überall.",
    "meat.": "fleisch.", "a lot of it.": "viel davon.", "less fast food.": "weniger fast food.", "the real debloat, part two.": "der echte debloat, teil zwei.",
    "real food.": "echtes essen.", "an apple has no label.": "ein apfel hat kein etikett.", "no soda.": "keine limo.", "not even coke zero.": "nicht mal coke zero.",
    "no shortcuts.": "keine abkürzungen.", "skinny teas. pills. powders. all scams.": "abnehm-tees. pillen. pulver. alles abzocke.",
    "no energy drinks.": "keine energy drinks.", "only a white monster. sometimes.": "selten. nur white monster.",
    /* ask me */
    "anything. no name needed.": "alles. ohne namen.", "nothing goes online right away:": "nichts geht sofort online:",
    "i read every question and answer the best ones here.": "ich lese jede frage und beantworte die besten hier.", "send.": "senden.",
    "only your question is saved, no name, no e-mail. details in the": "gespeichert wird nur deine frage, kein name, keine e-mail. mehr dazu im",
    "your question …": "deine frage …", "opens soon.": "öffnet bald.", "ASK ME THINGS LIKE": "FRAG MICH ZUM BEISPIEL", "why colours?": "warum farben?", "what is red.?": "was ist red.?", "how did you start modeling?": "wie hast du mit dem modeln angefangen?",
    "the fire after the ten colours. modeling, sundaze and the post, all in one year. out of the ashes comes something new. that's red.": "das feuer nach den zehn farben. modeln, sundaze und die post, alles in einem jahr. aus der asche kommt etwas neues. das ist red.",
    "i didn't start because i thought i was perfect. i started because i wasn't sure of myself, and i wanted to change that.": "ich habe nicht angefangen, weil ich mich perfekt fand. ich habe angefangen, weil ich mir nicht sicher war und das ändern wollte.",
    "every chapter of my life gets a colour. each one is a time, a place and a version of me, from origin. to now. the colours tell the story, so you don't need me to explain every detail.": "jedes kapitel meines lebens bekommt eine farbe. jede steht für eine zeit, einen ort und eine version von mir, von origin. bis heute. die farben erzählen die geschichte, also muss ich nicht jedes detail erklären.",
    "ANSWERED": "BEANTWORTET", "no answers yet. be the first.": "noch keine antworten. sei die erste person.",
    /* leave a dot */
    "pick the chapter that feels like you.": "such dir das kapitel aus, das sich nach dir anfühlt.", "one dot a day. no name, no text.": "ein punkt am tag. kein name, kein text.",
    "the wall is resting. try again later.": "die wand ruht gerade. versuch es später nochmal.", "YOUR COLOUR": "DEINE FARBE", "leave it.": "hinterlassen.",
    "only your colour and the time are saved. details in the": "gespeichert werden nur deine farbe und die uhrzeit. mehr dazu im",
    "the spark": "der funke", "the fire": "das feuer", "septem·ber to decem·ber": "septem·ber bis decem·ber", "a new colour": "eine neue farbe", "searching for vanilla": "auf der suche nach vanilla", "the end?": "das ende?",
    "love": "liebe", "the beginning": "der anfang", "my first photoshoot": "mein erstes fotoshooting", "my 22nd birthday": "mein 22. geburtstag",
    /* stats. */
    "the site in numbers.": "die seite in zahlen.", "every update is counted, every change is written down.": "jedes update wird gezählt, jede änderung aufgeschrieben.",
    "THE SITE": "DIE SEITE", "HOW IT'S BUILT": "WIE SIE GEBAUT IST", "UPDATES, WEEK BY WEEK": "UPDATES, WOCHE FÜR WOCHE", "WHAT'S ON IT": "WAS DRAUF IST", "WHAT CHANGED.": "WAS SICH GEÄNDERT HAT.",
    "an update is every time something on the site changed. counted since the first version on 10.11.2026.": "ein update ist jedes mal, wenn sich etwas auf der seite geändert hat. gezählt seit der ersten version am 10.11.2026.",
    "stats.": "statistik."
  };
  var R = [[/^(\d+) dots so far\. yours is the one with the ring\. the next one tomorrow\.$/, "$1 punkte bisher. deiner ist der mit dem ring. der nächste morgen."],
           [/^(\d+) dots so far\. yours is the one with the ring\.$/, "$1 punkte bisher. deiner ist der mit dem ring."],
           [/^1 dot so far\. yours is the one with the ring\.( the next one tomorrow\.)?$/, "1 punkt bisher. deiner ist der mit dem ring."],
           [/^(\d+) dots so far\.$/, "$1 punkte bisher."], [/^1 dot so far\.$/, "1 punkt bisher."],
           [/^no dots yet\. be the first\.$/, "noch keine punkte. sei die erste person."],
           [/^STREAK (\d+)$/, "SERIE $1"], [/^(\d+) TRIES$/, "$1 VERSUCHE"], [/^(\d+) RIGHT$/, "$1 RICHTIG"], [/^BEST (\d+)$/, "BESTWERT $1"]];
  var SKIP = "script, style, textarea, input, .story p, [data-notr], .site-lang";   /* the outfit stories stay as written, "the story" itself is translated */
  var orig = new WeakMap();
  function fix(n) { tr(n); if (window.mnLink) window.mnLink(n); }
  function tr(n) {
    if (!de) return;
    var p = n.parentElement; if (!p || p.closest(SKIP)) return;
    var raw = n.nodeValue, flat = window.mnUnsp ? window.mnUnsp(raw) : raw, k = flat.trim(); if (!k) return;
    if (n._out === raw) return;
    /* a page title whose dot was already split off for its drop-in ("play" + "."): the title's own word ("spiele."), not the one of a button ("play": "spielen") */
    var t = p.tagName === "H1" && D[k + "."] != null ? D[k + "."].replace(/\.$/, "") : D[k];
    if (t == null) for (var i = 0; i < R.length; i++) if (R[i][0].test(k)) { t = k.replace(R[i][0], R[i][1]); break; }
    if (t == null) return;
    var out = flat.replace(k, t); if (window.mnSp) out = window.mnSp(out);
    n._out = out; if (raw !== out) n.nodeValue = out;
  }
  function tree(r) { var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) fix(n); }
  /* the en | de switch, next to the name in the header */
  function addSwitch() {
    var h = document.querySelector(".hright"); if (!h || h.querySelector(".site-lang")) return;
    var s = document.createElement("span"); s.className = "lang site-lang"; s.setAttribute("role", "group"); s.setAttribute("aria-label", "language / sprache");
    ["en", "de"].forEach(function (l) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = l; b.setAttribute("aria-pressed", String((l === "de") === de));
      b.onclick = function () { try { localStorage.setItem("mn-lang", l); localStorage.setItem("mn-bk-lang", l); } catch (e) {} location.reload(); };
      s.appendChild(b);
    });
    var nm = h.querySelector(".name"); if (nm) nm.after(s); else h.insertBefore(s, h.firstChild);   /* after the name, like on the start page */
  }
  var go = function () {
    addSwitch();
    if (de) {
      document.documentElement.lang = "de";
      /* the title first, in one piece: film.js may already have taken letter pairs apart ("st" in stats.) */
      var h = document.querySelector("h1"), t = h && D[h.textContent.trim()], dot = h && h.lastElementChild;
      if (t && dot && dot.textContent === "." && dot.localName !== "mn-k") { while (h.firstChild !== dot) h.removeChild(h.firstChild); h.insertBefore(document.createTextNode(t.replace(/\.$/, "")), dot); }   /* its dot stays: it is just dropping in */
      else if (t && !h.querySelector(":not(mn-k)")) h.textContent = t;
      document.querySelectorAll("[placeholder]").forEach(function (x) { if (D[x.placeholder]) x.placeholder = D[x.placeholder]; });
    }
    tree(document.body);   /* also in english: brands and chapters get their links (autolink.js) */
    new MutationObserver(function (ms) { ms.forEach(function (m) {
      if (m.type === "characterData") fix(m.target);
      else m.addedNodes.forEach(function (x) { if (x.nodeType === 3) fix(x); else if (x.nodeType === 1) tree(x); });
    }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
