/* shared bits for the small pages: chapters (same as index.html), page colour, menu and footer */
const CHAPTERS = [
  { id: "red",       label: "red.",        bg: "#B3202A", fg: "#FFF8BB", line: "the fire" },
  { id: "ember",     label: "ember.",      bg: "#E9A283", fg: "#3A1E14", line: "the spark" },
  { id: "ber",       label: "ber.",        bg: "#B8C98B", fg: "#234C3D", line: "septem·ber to decem·ber" },
  { id: "vanilla-2", label: "vanilla. II", bg: "#B8B05F", fg: "#24220F", line: "i mog di" },
  { id: "vanilla",   label: "vanilla.",    bg: "#FFF8BB", fg: "#1C1C14", line: "a new colour" },
  { id: "grey",      label: "grey.",       bg: "#A9A9A9", fg: "#262626", line: "searching for vanilla" },
  { id: "navy-blue", label: "navy blue.",  bg: "#343A4E", fg: "#E8EAF0", line: "the end?" },
  { id: "lavendel",  label: "lavendel.",   bg: "#BAB6DE", fg: "#2A2342", line: "love" },
  { id: "baby-blue", label: "baby blue.",  bg: "#91B2EB", fg: "#1D2547", line: "the beginning" },
  { id: "white",     label: "white.",      bg: "#FFFFFF", fg: "#1A1A1A", line: "my first photoshoot" },
  { id: "origin",    label: "origin.",     bg: "#000000", fg: "#FFFFFF", line: "my 22nd birthday" },
];
/* address of the Cloudflare worker (cloudflare/guestbook-worker.js) — the same one as GB_API in index.html.
   While it is empty, ask me. shows "opens soon." and send nothing. */
const API = "https://mn-dots.herrnindl.workers.dev";
const byId = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
const $ = id => document.getElementById(id);
const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };

let painted = null;
const nightOf = id => ({ bg: "#FFF8BB", fg: "#1C1C14", night: id });   /* vanilla in light mode, at night the chapter colour of its tab in more. */
/* the dark version of a page colour: almost black with a hint of the colour, the light one of the pair as the text */
function night(c) {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = h => { const [r, g, b] = rgb(h); return .2126 * r + .7152 * g + .0722 * b; };
  const base = [28, 28, 20], k = rgb(c.bg);
  /* a colour that is already dark (origin., navy blue.) gets darker still, so dark mode is never brighter than the colour itself */
  const m = lum(c.bg) < 90 ? k.map(v => Math.round(v * .45)) : base.map((v, i) => Math.round(v * .86 + k[i] * .14));
  return { bg: "#" + m.map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase(), fg: lum(c.bg) > lum(c.fg) ? c.bg : c.fg };
}
window.addEventListener("mn-dark", () => paint(painted));
function paint(c) {
  painted = c || null;
  const dark = window.mnDark && mnDark();
  c = c || (dark ? { bg: "#1C1C14", fg: "#FFF8BB" } : { bg: "#FFF8BB", fg: "#1C1C14" });
  if (c.id === "origin") c = dark ? { bg: "#000000", fg: "#FFFFFF" } : { bg: "#FFFFFF", fg: "#000000" };   /* origin. swaps: white in light mode, black in dark mode */
  else if (dark && painted) c = night(c.night ? byId[c.night] : c);   /* a page in its own colour: in dark mode the same colour, at night */
  const h = c.fg, r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16), s = document.documentElement.style;
  s.setProperty("--bg", c.bg); s.setProperty("--fg", c.fg);
  s.setProperty("--soft", `rgba(${r},${g},${b},.62)`); s.setProperty("--line", `rgba(${r},${g},${b},.18)`);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = c.bg;
}

/* menu + footer: menu.js */

/* photos.json from the site build (only photos with a clearly visible face for close crops) */
const loadPhotos = () => fetch("photos.json", { cache: "no-cache" }).then(r => r.json()).then(l => l.filter(p => !p.video && byId[p.chapter])).catch(() => []);
const big = p => p.thumb2 || p.thumb || p.src;

/* ---------- a little life on every small page: the title lands, the rest comes in as you scroll ---------- */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !document.body.animate) return;
  const h = document.querySelector(".wrap > h1");
  if (h && !h.dataset.lived) {
    h.dataset.lived = 1;
    h.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.7,.2,1)" });
    /* the dot of the title drops in, like on the start page */
    const t = h.lastChild;
    if (t && t.nodeType === 3 && /\.$/.test(t.textContent)) {
      t.textContent = t.textContent.slice(0, -1);
      const d = document.createElement("span"); d.textContent = "."; d.style.display = "inline-block"; h.append(d);
      d.animate([{ opacity: 0, transform: "translateY(-.6em)" }, { opacity: 1, transform: "translateY(.06em)", offset: .6 }, { opacity: 1, transform: "none" }], { duration: 700, delay: 380, easing: "ease-out", fill: "backwards" });
    }
  }
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target);
    e.target.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: (+e.target.dataset.k || 0) * 60, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }); }), { threshold: .08 });
  const watch = () => document.querySelectorAll(".wrap > :not(header):not(nav):not(script):not(h1):not(.mn-views):not(.mn-sub):not(footer), .wrap section > *").forEach((x, i) => { if (x.dataset.lv) return; x.dataset.lv = 1; x.dataset.k = Math.min(i % 6, 5); io.observe(x); });
  watch(); setTimeout(watch, 1200);
})();
