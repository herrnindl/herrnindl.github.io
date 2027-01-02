"""Draws the link preview of every chapter (launch/og-<chapter>.jpg, 1200 x 630): the chapter's colour, its name, dates and line,
in the site's own fonts. build.py gives each chapter's own address (ember.html …) its picture.
Run it after a chapter's name, dates, line or colour changed in CHAPTERS (index.html):
    python3 -m http.server 8765 &      (in this folder)
    python3 make_og.py
Needs Chrome and playwright (pip install playwright). Not part of the publish run."""
import re, json, asyncio, os
from playwright.async_api import async_playwright
R='.'
s=open(R+'/index.html',encoding='utf-8').read()
ch=[]
for m in re.finditer(r'\{ id: "([\w-]+)",\s+name: "([^"]+)",\s+(?:suffix: "([^"]*)",\s+)?bg: "([^"]+)", fg: "([^"]+)", dates: "([^"]+)", line: "([^"]+)"(?:, place: "([^"]+)")?',s):
    ch.append(m.groups())
assert len(ch)==11
T='''<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:J;font-weight:700;src:url("fonts/jost-700.woff?v=1")}
@font-face{font-family:I;font-weight:400;src:url("fonts/inter-400.woff")}
@font-face{font-family:I;font-weight:500;src:url("fonts/inter-500.woff")}
@font-face{font-family:B;font-weight:500;src:url("fonts/bodoni-500.woff")}
html,body{margin:0}body{width:1200px;height:630px;background:%(bg)s;color:%(fg)s;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:I}
.mn{font:500 64px/1 B;letter-spacing:-.01em;margin-bottom:30px}
.d{font:500 22px/1 I;letter-spacing:.3em;text-transform:none;opacity:.8;margin-bottom:6px}
h1{font:700 %(size)spx/1 J;letter-spacing:-.035em;margin:0 0 26px;white-space:nowrap}
.l{font:400 44px/1.1 I;letter-spacing:-.01em;margin-bottom:44px}
.u{font:500 17px/1 I;letter-spacing:.34em;opacity:.7}
</style><div class="mn">MN.</div><div class="d">%(dates)s</div><h1>%(name)s</h1><div class="l">%(line)s.</div><div class="u">HERRNINDL.COM</div>'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1200,'height':630})
        for cid,name,suf,bg,fg,dates,line,place in ch:
            label=name+'.'+(suf or '')
            html=T%dict(bg=bg,fg=fg,dates=dates,name=label,line=line.rstrip('?')+('?' if line.endswith('?') else ''),size=190 if len(label)<9 else 160)
            html=html.replace('?.</div>','?</div>')
            open(R+'/_og.html','w',encoding='utf-8').write(html); await pg.goto('http://localhost:8765/_og.html?i='+cid); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'launch/og-{cid}.png')
        await b.close(); os.remove(R+'/_og.html')
asyncio.run(main())
from PIL import Image
for c in ch:
    im=Image.open(f'launch/og-{c[0]}.png').convert('RGB'); im.save(f'launch/og-{c[0]}.jpg',quality=88,optimize=True); os.remove(f'launch/og-{c[0]}.png')
print(len(ch), "previews")
