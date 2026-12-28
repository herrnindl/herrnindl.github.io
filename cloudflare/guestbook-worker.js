/*
  MN. worker — one Cloudflare Worker with one KV namespace bound as DOTS. Three things:

  "leave a dot." (guestbook, start page)        path /
  GET  → list of dots   [{ c: "#E9A283", t: 1731400000000 }, …]
  POST → { c }          adds one dot (colour only, one per visitor per day), returns the new list

  "ask me." (ask.html)                          path /ask
  POST → { q }          stores the question privately (key "ask"). Nothing is shown on the site
                        until Markus answers it himself in ask.html.

  the leaderboard of "run, dot, run." (run.js)  path /run
  GET  → { run: [{ n: "MN", d: 87, c: 9, h: 0, t: 1798400000000 }, …] }   letters, dots, chapter (0 origin. … 10 red.), hearts left, time
  POST → { n, d, c, h, s, p }   s = seconds of the run, p = random id of the browser. One line per browser, only its best run.
                                Returns the new list and t, the time of the own line. Only the first hundred are kept.

  To read or delete questions/messages: Cloudflare → Workers & Pages → KV → DOTS → key "ask".
  To delete a line of the leaderboard:  Cloudflare → Workers & Pages → KV → DOTS → key "run" → edit the list.

  Stored per dot: colour and time. Nothing else. Stored per line of the leaderboard: what stands above, no names, no IP.
  The visitor's IP is only used as a one-way hash for 24 h to stop spam, then deleted automatically.
  To remove a dot: Cloudflare → Workers & Pages → KV → DOTS → key "all" → edit the list.
*/
const ORIGINS = ["https://herrnindl.com", "https://www.herrnindl.com", "https://herrnindl.github.io"];
const COLOURS = ["#000000", "#FFFFFF", "#91B2EB", "#BAB6DE", "#343A4E", "#A9A9A9", "#FFF8BB", "#B8B05F", "#B8C98B", "#E9A283"];
const MAX = 3000;
const NO = ["NS", "SS", "SA", "HJ", "KZ"];   /* letters nobody wants to see next to each other */
const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type",
      "Vary": "Origin",
    };
    const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, "content-type": "application/json", "cache-control": "no-store" } });
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });

    const path = new URL(req.url).pathname.replace(/\/+$/, "") || "/";
    /* one-way hash of the visitor's IP + day, kept 24 h, only to stop spam */
    const ip = req.headers.get("CF-Connecting-IP") || "";
    const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + new Date().toISOString().slice(0, 10))))].map(b => b.toString(16).padStart(2, "0")).join("");
    const limit = async (kind, max) => { const k = kind + ":" + h, n = +((await env.DOTS.get(k)) || 0); if (n >= max) return false; await env.DOTS.put(k, String(n + 1), { expirationTtl: 86400 }); return true; };
    let body = {};
    if (req.method === "POST") {
      if (!ORIGINS.includes(origin)) return json({ error: "origin" }, 403);
      try { body = await req.json(); } catch (e) { return json({ error: "body" }, 400); }
    } else if (req.method !== "GET") return json({ error: "method" }, 405);

    if (path === "/ask") {
      if (req.method !== "POST") return json({ error: "method" }, 405);
      const q = clean(body.q, 300);
      if (q.length < 3) return json({ error: "empty" }, 400);
      if (!(await limit("ask", 3))) return json({ error: "three a day" }, 429);
      const all = JSON.parse((await env.DOTS.get("ask")) || "[]");
      all.push({ q, t: Date.now() }); while (all.length > MAX) all.shift();
      await env.DOTS.put("ask", JSON.stringify(all));
      return json({ ok: true });
    }

    if (path === "/run") {
      let run = JSON.parse((await env.DOTS.get("run")) || "[]");
      const out = t => json({ run: run.map(({ n, d, c, h, t }) => ({ n, d, c, h, t })), t });
      if (req.method === "GET") return out();
      const n = String(body.n || ""), p = String(body.p || ""), whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, { d, c, h, s } = body;
      if (!/^[A-Z]{2}$/.test(n) || NO.includes(n)) return json({ error: "letters" }, 400);
      /* ten dots in a chapter, about 16 to 22 seconds each, hearts are only left at the very end */
      if (!/^[a-z0-9]{12}$/.test(p) || !whole(c, 0, 10) || !whole(d, 1, (c + 1) * 10) || !whole(h, 0, c === 10 ? 2 : 0) || !whole(s, c * 16, 3600)) return json({ error: "run" }, 400);
      if (!(await limit("run", 40))) return json({ error: "enough" }, 429);
      const old = run.find(e => e.p === p), e = { n, d, c, h, t: Date.now(), p };
      if (old && (old.d > d || (old.d === d && old.h >= h))) return out(old.t);
      run = run.filter(q => q !== old).concat(e).sort((a, b) => b.d - a.d || b.h - a.h || a.t - b.t).slice(0, 100);
      await env.DOTS.put("run", JSON.stringify(run));
      return out(e.t);
    }

    const list = JSON.parse((await env.DOTS.get("all")) || "[]");
    if (req.method === "GET") return json(list);
    const c = String(body.c || "").toUpperCase();
    if (!COLOURS.includes(c)) return json({ error: "colour" }, 400);

    if (!(await limit("ip", 1))) return json({ error: "once a day" }, 429);

    list.push({ c, t: Date.now() });
    while (list.length > MAX) list.shift();
    await env.DOTS.put("all", JSON.stringify(list));
    return json(list);
  },
};
