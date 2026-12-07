# Draws fonts/arrows-*.woff: the arrows (← ↑ → ↓ ↗ …) for the site, bold and even on every phone. Run: python3 make_arrows.py (needs fonttools)
import math
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
ADV=1000; C=340
def seg(p0,p1,t,ext0=0,ext1=0):
    dx,dy=p1[0]-p0[0],p1[1]-p0[1]; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L; nx,ny=-uy,ux
    a=(p0[0]-ux*ext0,p0[1]-uy*ext0); b=(p1[0]+ux*ext1,p1[1]+uy*ext1); h=t/2
    return [(a[0]+nx*h,a[1]+ny*h),(b[0]+nx*h,b[1]+ny*h),(b[0]-nx*h,b[1]-ny*h),(a[0]-nx*h,a[1]-ny*h)]
def area(pts): return sum(pts[i][0]*pts[i-1][1]-pts[i-1][0]*pts[i][1] for i in range(len(pts)))/2
def arrow(t, ang, scale=1.0):
    x0,x1=130,870; hh=300
    tip=(x1,C)
    polys=[seg((x0,C),(x1-t*0.6,C),t), seg(tip,(x1-hh,C+hh),t,ext0=t*0.5), seg(tip,(x1-hh,C-hh),t,ext0=t*0.5)]
    cx,cy=500,C; ca,sa=math.cos(ang),math.sin(ang); out=[]
    for P in polys:
        q=[(cx+scale*((x-cx)*ca-(y-cy)*sa), cy+scale*((x-cx)*sa+(y-cy)*ca)) for x,y in P]
        if area(q)>0: q=q[::-1]   # ensure clockwise for truetype (area formula sign)
        out.append(q)
    return out
def glyph(polys):
    pen=TTGlyphPen(None)
    for P in polys:
        pen.moveTo(tuple(map(round,P[0])))
        for p in P[1:]: pen.lineTo(tuple(map(round,p)))
        pen.closePath()
    return pen.glyph()
ARR={0x2192:("arrowright",0),0x2191:("arrowup",math.pi/2),0x2190:("arrowleft",math.pi),0x2193:("arrowdown",-math.pi/2),0x2197:("arrowupright",math.pi/4,0.9),0x2198:("arrowdownright",-math.pi/4,0.9),0x2196:("arrowupleft",3*math.pi/4,0.9),0x2199:("arrowdownleft",-3*math.pi/4,0.9)}
for w,t in [(400,78),(500,96),(700,150),(800,150)]:
    fb=FontBuilder(1000,isTTF=True)
    names=[".notdef","space"]+[v[0] for v in ARR.values()]
    fb.setupGlyphOrder(names)
    cmap={0x20:"space"}; cmap.update({k:v[0] for k,v in ARR.items()}); fb.setupCharacterMap(cmap)
    pen=TTGlyphPen(None); g={".notdef":pen.glyph(),"space":TTGlyphPen(None).glyph()}
    for k,v in ARR.items(): s=v[2] if len(v)>2 else 1.0; g[v[0]]=glyph(arrow(t/s,v[1],s))
    fb.setupGlyf(g)
    m={n:(ADV,0) for n in names}; m["space"]=(260,0); m[".notdef"]=(500,0)
    fb.setupHorizontalMetrics(m); fb.setupHorizontalHeader(ascent=900,descent=-250)
    fb.setupNameTable({"familyName":"MN Arrows","styleName":str(w)})
    fb.setupOS2(sTypoAscender=900,sTypoDescender=-250,usWinAscent=900,usWinDescent=250,usWeightClass=w)
    fb.setupPost(); fb.font.flavor="woff"; fb.save(f"arrows-{w}.woff")
print("ok")
