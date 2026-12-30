"""Draws the MN. logo for the browser tab, the iPhone home screen and the installed app.
The letters are the ones on the website (Bodoni Moda 500, the same spacing), but a browser tab is only 16 dots wide:
simply shrunk, the thin lines of the logo turn into grey mist. So every size is drawn on its own pixel grid,
with each line exactly on the dots of the screen, and the smaller the size, the stronger the thin lines.

python3 make_icons.py        (only needed when the logo changes; then raise the ?v= of the icons in the pages)

favicon.ico                  the tab on computers: 16, 24, 32, 48 and 64 dots, each one drawn on its own
icon-32/48.png               the tab, google: the small drawing, sharp on every screen
icon-96/192.png              phones, bookmarks, browser shortcuts: more air, stronger thin lines, a bigger dot
icon-180.png                 iPhone: home screen, favourites, share sheet (the same drawing as 96/192)
app-192/icon-512/app-maskable-512.png   the installed app (manifest.webmanifest)
"""
import io
import struct
from PIL import Image, ImageDraw

VANILLA, INK = (0xFF, 0xF8, 0xBB), (0x1C, 0x1C, 0x14)
ROUND = 3 / 16   # the corners of the little tile


def letters(px, units, g, gain=1.0):
    """How much ink is on every pixel (0–255). g: where each line sits, in units of a tile that is `units` wide."""
    ss = max(4, min(32, 8192 // px)); S = px * ss; k = S / units
    im = Image.new("L", (S, S)); d = ImageDraw.Draw(im)
    poly = lambda *p: d.polygon([(x * k, y * k) for x, y in p], fill=255)
    def rect(x0, y0, x1, y1):
        a, b, c, e = (round(v * k) for v in (x0, y0, x1, y1))
        if c > a and e > b: d.rectangle((a, b, c - 1, e - 1), fill=255)
    T, B, h, s, M, N = g["T"], g["B"], g["h"], g["k"], g["M"], g["N"]; low = B + g.get("over", 0)
    # M: thin stem with its serifs, the V, thick stem with its serifs
    a = M["hair"]; rect(a, T, a + h, B); rect(M["l"], T, a + h, T + s); rect(M["foot"][0], B - s, M["foot"][1], B)
    t = M["t"]; si = M["s0"] - t; p = (M["a0"] - M["d0"]) / (low - T); q = (M["a1"] - M["s0"]) / (low - T); y = (si - M["d1"]) / (p - q)
    poly((M["a0"], low), (M["d0"], T), (M["d1"], T), (M["d1"] + p * y, T + y), (si, T), (M["s0"], T), (M["a1"], low))
    rect(M["s0"], T, M["s1"], B); rect(M["s1"], T, M["r"], T + s); rect(M["foot2"][0], B - s, M["foot2"][1], B)
    # N: thin stem, the thick diagonal, thin stem
    b = N["hair"]; rect(b, T, b + h, B); rect(N["l"], T, b + h, T + s); rect(N["foot"][0], B - s, N["foot"][1], B)
    e = N["r1"] - h; p = (N["r0"] - N["d0"]) / (low - T); y = min(low, T + (e - N["d1"]) / p)
    poly((N["r0"], low), (N["d0"], T), (N["d1"], T), (e, y), (N["r1"], y), (N["r1"], low))
    rect(e, T, N["r1"], low); rect(N["top"][0], T, N["top"][1], T + s)
    # the dot
    x, y, r = g["dot"]; d.ellipse(((x - r) * k, (y - r) * k, (x + r) * k - 1, (y + r) * k - 1), fill=255)
    im = im.reduce(ss)
    return im if gain == 1 else im.point(lambda v: min(255, round(v * gain)))


def tile(px, units, g, corners=ROUND, gain=1.0):
    im = Image.composite(Image.new("RGB", (px, px), INK), Image.new("RGB", (px, px), VANILLA), letters(px, units, g, gain))
    if not corners: return im
    ss = 16; m = Image.new("L", (px * ss, px * ss)); ImageDraw.Draw(m).rounded_rectangle((0, 0, px * ss - 1, px * ss - 1), corners * px * ss, fill=255)
    im.putalpha(m.reduce(ss)); return im


mid = lambda x, h: x + (1 - h) / 2   # a thin line in the middle of its own column of pixels


def on32(h=.78, s=.72):
    """The logo on a grid of 32 dots. Halved, the thick stem still fills exactly one dot: that makes the 16-dot tab sharp too."""
    return dict(T=10, B=22, h=h, k=s,
                M=dict(l=1, hair=mid(2, h), foot=(1, 4), d0=2.4, d1=4.75, a0=6.35, a1=7.1, t=.95, s0=10, s1=12, r=13, foot2=(9, 13)),
                N=dict(l=15, hair=mid(16, h), foot=(15, 18), d0=16.3, d1=18.8, r0=24, r1=mid(24, h) + h, top=(23, 26)),
                dot=(29.5, 20.5, 1.55))


def on24(h=.7, s=.62):
    return dict(T=7, B=17, h=h, k=s,
                M=dict(l=.5, hair=mid(1, h), foot=(.5, 3), d0=1.3, d1=3.25, a0=4.1, a1=4.7, t=.75, s0=7, s1=9, r=9.6, foot2=(6.2, 9.6)),
                N=dict(l=11, hair=mid(11, h), foot=(10.6, 13), d0=11.3, d1=13.4, r0=17, r1=mid(17, h) + h, top=(16.2, 18.7)),
                dot=(21.5, 15.5, 1.5))


def on48():
    return dict(T=15, B=33, h=1, k=1,
                M=dict(l=2, hair=4, foot=(2, 7), d0=4, d1=7.1, a0=10.55, a1=11.5, t=1.12, s0=17, s1=20, r=22, foot2=(15, 22)),
                N=dict(l=24, hair=26, foot=(24, 29), d0=26, d1=29.4, r0=37, r1=38, top=(35, 40)),
                dot=(44, 31, 2.02))


def true(px, width, thin, big=1):
    """The exact proportions of the logo on the website (the numbers are the font's own), `width` pixels wide.
    thin = how thick the thin lines are (the font has 16, too fine for a small picture).
    big = how much bigger the dot is than in the logo: it grows up and to the right, from the same baseline."""
    R = 137 * big; f = width / (3759 + 2 * (R - 137)); x = lambda u: (px - width) / 2 + (u - 43) * f; r = round
    n = 1711 + 120; dot = n + 1497 + 120   # 120 = the letter spacing of the logo (.06em)
    h = max(1, r(thin * f)); T, B = r(px / 2 - 750 * f), r(px / 2 + 750 * f)
    a, b = r(x(204) - h / 2), r(x(n + 251) - h / 2); s0 = r(x(1306)); e = r(x(n + 1245))
    return dict(T=T, B=B, h=h, k=h, over=20 * f,
                M=dict(l=r(x(43)), hair=a, foot=(r(x(52)), r(x(365))), d0=a + .1, d1=x(429), a0=x(760), a1=x(778), t=h * 1.04,
                       s0=s0, s1=s0 + max(1, r(223 * f)), r=r(x(1669)), foot2=(r(x(1145)), r(x(1669)))),
                N=dict(l=r(x(n + 43)), hair=b, foot=(r(x(n + 43)), r(x(n + 496))), d0=b + .1, d1=x(n + 517), r0=e - h * 1.02, r1=e, top=(r(x(n + 995)), r(x(n + 1455)))),
                dot=(x(dot + 80 + R), B - (R - 20) * f, R * f))


def main():
    g16 = on32(); g16["dot"] = (29, 20.5, 1.7)
    ico = {16: tile(16, 32, g16, gain=1.2), 24: tile(24, 24, on24()), 32: tile(32, 32, on32()), 48: tile(48, 48, on48()), 64: tile(64, 64, true(64, 60, 62))}
    head, body, at = struct.pack("<HHH", 0, 1, len(ico)), b"", 6 + 16 * len(ico)
    for n, im in ico.items():
        f = io.BytesIO(); im.save(f, "PNG"); f = f.getvalue()
        head += struct.pack("<BBBBHHII", n, n, 0, 0, 1, 32, len(f), at); at += len(f); body += f
    with open("favicon.ico", "wb") as f: f.write(head + body)
    ico[32].save("icon-32.png"); ico[48].save("icon-48.png")
    # phones, bookmarks, shortcuts: the logo at about 73% of the tile, so it has air around it, with stronger thin lines and a bigger dot
    tile(96, 96, true(96, 72, 80, 1.25)).save("icon-96.png"); tile(192, 192, true(192, 140, 80, 1.25)).save("icon-192.png")
    tile(180, 180, true(180, 132, 80, 1.25), 0).save("icon-180.png")
    tile(192, 192, true(192, 140, 80, 1.25), 0).save("app-192.png"); tile(512, 512, true(512, 374, 70, 1.25), 0).save("icon-512.png")
    tile(512, 512, true(512, 350, 70, 1.25), 0).save("app-maskable-512.png")   # android cuts this one into a circle: the logo stays inside


if __name__ == "__main__":
    main()
