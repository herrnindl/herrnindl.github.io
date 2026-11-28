"""Prints the sedcard (sedcard/index.html) to the two PDFs on the site:
    sedcard-markus-nindl.pdf     english
    sedcard-markus-nindl-de.pdf  german
and the preview images sedcard-preview.jpg / sedcard-preview-de.jpg.
Needs Python with playwright and Chrome:  python3 make_sedcard.py
"""
import asyncio, http.server, threading, functools, os, shutil
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = shutil.which("google-chrome") or shutil.which("chromium")


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE)
    h.log_message = lambda *a: None
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


async def main():
    s = serve(); base = f"http://127.0.0.1:{s.server_address[1]}/sedcard/"
    async with async_playwright() as p:
        b = await p.chromium.launch(**({"executable_path": CHROME} if CHROME else {}))
        pg = await b.new_page(viewport={"width": 1123, "height": 794})
        for q, out in (("", "sedcard-markus-nindl.pdf"), ("?lang=de", "sedcard-markus-nindl-de.pdf")):
            await pg.goto(base + q); await pg.wait_for_load_state("networkidle"); await pg.evaluate("document.fonts.ready")
            await pg.pdf(path=os.path.join(HERE, out), width="297mm", height="210mm", print_background=True, page_ranges="1")
            print("wrote", out)
        for q, out in (("", "sedcard-preview.jpg"), ("?lang=de", "sedcard-preview-de.jpg")):
            await pg.goto(base + q); await pg.wait_for_load_state("networkidle"); await pg.evaluate("document.fonts.ready")
            await pg.screenshot(path=os.path.join(HERE, out), type="jpeg", quality=86)
            print("wrote", out)
        await b.close()
    s.shutdown()

asyncio.run(main())
