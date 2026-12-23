/* the chapter buttons: a small circle next to the song, like the flame on red.; a tap plays the chapter's own effect over the page, a second tap stops it.
   Needs stamps.js (the drawings). index.html: meta.append(mnFx.button(id)) */
(function () {
  var S = window.mnStamps; if (!S) return;
  var NAME = { snow: ["snow and sparks.", "schnee und funken."], leaf: ["the leaves fall.", "die blätter fallen."], heart: ["i mog di.", "i mog di."], sun: ["the sunrise.", "der sonnenaufgang."], cut: ["the haircut.", "der haarschnitt."],
    moon: ["the longest night.", "die längste nacht."], lav: ["the lavender field.", "das lavendelfeld."], cloud: ["the clouds.", "die wolken."], cam: ["the first photo.", "das erste foto."], star: ["the first stars.", "die ersten sterne."] };
  var LEN = { cam: 4.6, cut: 6.6 };   /* seconds; the others take 7 */
  var cv = null, x = null, W = 0, H = 0, O = 1, T = -1, last = 0, raf = 0, end = 0, btn = null, kind = "", on = "", dark = false;
  const r = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.545; return v - Math.floor(v); }, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), es = v => { v = cl(v); return v * v * (3 - 2 * v); };
  const dot = (X, Y, s) => { x.beginPath(); x.arc(X, Y, s, 0, 7); x.fill(); }, N = n => Math.round(n * cl(W / 900, .55, 1.3));
  const F = {
snow(t){x.fillStyle=dark?'#E9A283':'#FFF8F0';for(let i=0;i<N(190);i++){const v=70+r(i)*90,y=-20-r(i+9)*H+t*v*(1+t*.05);if(y<-5||y>H+5)continue;x.globalAlpha=O*(.55+r(i+4)*.45);dot((r(i+30)*W*1.1+Math.sin(t*.9+i)*22+t*12)%(W+20),y,1.3+r(i+60)*3.2)}
for(let i=0;i<N(46);i++){const a=(t-r(i+90)*4.2);if(a<0||a>2.6)continue;const y=H+10-a*(150+r(i+12)*190),X=r(i+44)*W+Math.sin(a*4+i)*20;x.globalAlpha=O*(1-a/2.6);x.fillStyle=i%3?'#D04A25':'#B3202A';dot(X,y,1.5+r(i+21)*2)}},
leaf(t){for(let i=0;i<N(60);i++){const a=t-r(i)*3.2;if(a<0)continue;const y=-30+a*(120+r(i+3)*110),X=r(i+30)*W+Math.sin(a*1.7+i)*60,s=9+r(i+7)*11;if(y>H+40)continue;x.globalAlpha=O*.95;x.save();x.translate(X,y);x.rotate(Math.sin(a*1.7+i)*1.1+i);x.scale(1,.55+.45*Math.abs(Math.cos(a*2.1+i)));x.fillStyle=['#234C3D','#E9A283','#B8B05F','#C9782F'][i%4];x.beginPath();x.moveTo(-s,0);x.quadraticCurveTo(0,-s*.95,s,0);x.quadraticCurveTo(0,s*.95,-s,0);x.fill();x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=1;x.beginPath();x.moveTo(-s*1.350,0);x.lineTo(s*.8,0);x.stroke();x.restore()}},
heart(t){const p=btn.getBoundingClientRect(),X0=p.left+19,Y0=p.top+19;for(let i=0;i<N(44);i++){const a=t-r(i)*3.6;if(a<0||a>3.4)continue;const q=a/3.4,s=(7+r(i+5)*15)*es(a*3),X=X0+(r(i+8)-.35)*W*.8*es(q)+Math.sin(a*3+i)*12,y=Y0-q*(Y0+80)*(.75+r(i+2)*.5);x.globalAlpha=O*(1-q*q);x.fillStyle=['#B3202A','#FFF8BB','#24220F'][i%3];if(dark&&i%3===2)x.fillStyle='#B8B05F';x.save();x.translate(X,y);x.rotate(Math.sin(a*2+i)*.25);x.beginPath();x.moveTo(0,s*.9);x.bezierCurveTo(-s*1.5,-s*.1,-s*.8,-s*1.150,0,-s*.35);x.bezierCurveTo(s*.8,-s*1.150,s*1.5,-s*.1,0,s*.9);x.fill();x.restore()}},
sun(t){const q=es(t/3.6),X=W*.72,y=H+90-q*H*.62,s=Math.min(W,H)*.13,g=x.createRadialGradient(X,y,s*.5,X,y,s*7);g.addColorStop(0,'rgba(233,162,131,.85)');g.addColorStop(.45,'rgba(233,162,131,.32)');g.addColorStop(1,'rgba(233,162,131,0)');x.globalAlpha=O*q;x.fillStyle=g;x.fillRect(0,0,W,H);x.globalAlpha=O;x.fillStyle='#E9A283';dot(X,y,s);x.strokeStyle='#E9A283';x.lineCap='round';x.lineWidth=3.5;for(let i=0;i<20;i++){const a=i/20*6.283+t*.12,l=s*(.18+.26*q)*(i%2?.65:1);x.beginPath();x.moveTo(X+Math.cos(a)*s*1.2,y+Math.sin(a)*s*1.2);x.lineTo(X+Math.cos(a)*(s*1.2+l),y+Math.sin(a)*(s*1.2+l));x.stroke()}},
cut(t){const n=N(150),sx=-80+es(t/2.6)*(W+200),sy=H*.2;x.lineCap='round';for(let i=0;i<n;i++){const X=r(i)*W,t0=.25+X/W*2,a=t-t0;if(a<0)continue;const fl=H-6-r(i+5)*14,y0=sy+r(i+6)*30,y=Math.min(fl,y0+a*a*330+a*60),land=y>=fl,wind=t>4.9?Math.pow(t-4.9,2)*(500+r(i+2)*700):0,l=16+r(i+3)*30;x.globalAlpha=O;x.strokeStyle=['#8A5A2B','#A9703A','#C08A4E','#6E4522'][i%4];x.lineWidth=1.5;x.save();x.translate(X+wind+(land?0:Math.sin(a*5+i)*8),y-(wind?r(i+8)*Math.min(90,wind*.2):0));x.rotate(land?(r(i+4)-.5)*.6+wind*.01:a*(r(i+4)-.5)*8+1.3);x.beginPath();x.moveTo(-l/2,0);x.quadraticCurveTo(0,-l*.35*(r(i+9)+.3),l/2,0);x.stroke();x.restore()}
if(t<2.8){const o=.5*Math.abs(Math.sin(t*9));x.globalAlpha=O;x.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--fg');x.lineWidth=4;x.save();x.translate(sx,sy);[1,-1].forEach(k=>{x.save();x.rotate(k*o*.6);x.beginPath();x.moveTo(62,0);x.lineTo(-34,k*7);x.stroke();x.beginPath();x.arc(-48,k*13,13,0,7);x.stroke();x.restore()});x.restore()}},
moon(t){const q=cl(t/6.6);x.globalAlpha=O*.86*es(t/1.3);x.fillStyle='#05070F';x.fillRect(0,0,W,H);for(let i=0;i<N(150);i++){x.globalAlpha=O*es(t/1.3-r(i)*.5)*(.25+.75*Math.abs(Math.sin(t*1.3+i)));x.fillStyle='#E8EAF0';dot(r(i+3)*W,r(i+8)*H,.6+r(i+5)*1.2)}
const X=W*(.06+.88*q),y=H*(.62-.46*Math.sin(q*3.140)),s=Math.min(W,H)*.075,g=x.createRadialGradient(X,y,s,X,y,s*5);g.addColorStop(0,'rgba(232,234,240,.3)');g.addColorStop(1,'rgba(232,234,240,0)');x.globalAlpha=O;x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='#E8EAF0';dot(X,y,s);x.fillStyle='rgba(52,58,78,.16)';dot(X-s*.3,y-s*.2,s*.22);dot(X+s*.32,y+s*.25,s*.3);dot(X+s*.15,y-s*.5,s*.13)},
lav(t){const n=N(64);x.lineCap='round';for(let i=0;i<n;i++){const X=(i+.5)/n*W+(r(i)-.5)*14,h=H*(.2+r(i+3)*.24)*es((t-r(i+6)*1.1)/1.8),b=Math.sin(t*1.5+X*.008)*24*(h/200);if(h<4)continue;x.globalAlpha=O;x.strokeStyle='#5E7A55';x.lineWidth=1.8;x.beginPath();x.moveTo(X,H+4);x.quadraticCurveTo(X,H-h*.6,X+b,H-h);x.stroke();for(let k=0;k<9;k++){const p=1-k*.055,yy=H-h*p,xx=X+b*Math.pow(p,2);x.fillStyle=['#7A6CC4','#8F82D6','#6353AE'][(i+k)%3];const s=3+k*.32;x.beginPath();x.ellipse(xx-s*.9,yy,s,s*1.250,-.4,0,7);x.ellipse(xx+s*.9,yy,s,s*1.250,.4,0,7);x.fill()}}
for(let i=0;i<N(30);i++){const a=t-1.5-r(i)*3;if(a<0)continue;x.globalAlpha=O*.8*cl(3-a);x.fillStyle='#7A6CC4';x.beginPath();x.ellipse(r(i+2)*W+a*70,H*.75-a*70-r(i+7)*80+Math.sin(a*4+i)*12,4,2.4,a*2+i,0,7);x.fill()}},
cloud(t){for(let i=0;i<9;i++){const s=(.55+r(i)*.9)*cl(W/1000,.6,1.2),w=300*s,X=((r(i+3)*(W+w*2)+t*(26+s*46))%(W+w*2))-w,y=H*(.06+i/9*.82);x.globalAlpha=O*(.72+.2*r(i+6))*es(t/1.2-r(i)*.4);x.fillStyle=dark?'#91B2EB':'#fff';x.beginPath();x.arc(X,y,48*s,0,7);x.arc(X+62*s,y-32*s,64*s,0,7);x.arc(X+136*s,y-10*s,54*s,0,7);x.arc(X+192*s,y+8*s,38*s,0,7);x.rect(X,y+2*s,192*s,45*s);x.fill('nonzero')}},
cam(t){const D=Math.hypot(W,H)/2,cx=W/2,cy=H/2,q=t<.9?1-es(t/.9):t<1.150?0:es((t-1.150)/.9),rad=D*q*1.1;x.globalAlpha=1;if(q<1){x.fillStyle='#0C0C0C';x.beginPath();x.rect(0,0,W,H);for(let i=6;i>=0;i--){const a=i/6*6.283+(1-q)*1.2;x.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad)}x.closePath();x.fill('evenodd');x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=1.2;for(let i=0;i<6;i++){const a=i/6*6.283+(1-q)*1.2,b=a+1.047;x.beginPath();x.moveTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad);x.lineTo(cx+Math.cos(b)*rad+Math.cos(b+.7)*D*2,cy+Math.sin(b)*rad+Math.sin(b+.7)*D*2);x.stroke()}}
if(t>2){const a=t-2,s=Math.min(W*.6,H*.5),o=O*es(a/.35);x.globalAlpha=o;const L=36,X=cx-s*.62,Y=cy-s*.5,w=s*1.240,h=s;x.strokeStyle=dark?'#fff':'#1A1A1A';x.lineWidth=2.5;[[X,Y,1,1],[X+w,Y,-1,1],[X,Y+h,1,-1],[X+w,Y+h,-1,-1]].forEach(k=>{x.beginPath();x.moveTo(k[0]+L*k[2],k[1]);x.lineTo(k[0],k[1]);x.lineTo(k[0],k[1]+L*k[3]);x.stroke()});x.fillStyle=x.strokeStyle;x.font='14px Inter, Arial';x.textAlign='left';x.fillText('0001',X+14,Y+h-14);x.textAlign='right';x.fillText('03.03.25',X+w-14,Y+h-14)}},
star(t){x.globalAlpha=O*.92*es(t/1.2);x.fillStyle='#000';x.fillRect(0,0,W,H);for(let i=0;i<N(260);i++){const a=t-.4-r(i)*2.8;if(a<0)continue;x.globalAlpha=O*cl(a*2)*(.3+.7*Math.abs(Math.sin(t*1.1+i)));x.fillStyle=i%9?'#fff':['#91B2EB','#FFF8BB','#E9A283','#BAB6DE'][i%4];dot(r(i+4)*W,r(i+9)*H,.5+r(i+2)*1.5)}
[[2.4,.15,.12],[4.1,.55,.08]].forEach(k=>{const a=(t-k[0])/.9;if(a<0||a>1)return;const X=W*k[1]+a*W*.34,y=H*k[2]+a*H*.3,g=x.createLinearGradient(X,y,X-W*.13,y-H*.115);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.globalAlpha=Math.sin(a*3.140);x.strokeStyle=g;x.lineWidth=2.2;x.beginPath();x.moveTo(X,y);x.lineTo(X-W*.13,y-H*.115);x.stroke()})}};
  var css = document.createElement("style");
  css.textContent = ".fxbtn{background:none;cursor:pointer;vertical-align:middle;transition:transform .2s ease}.fxbtn.on{transform:scale(.9)}#mnfx{position:fixed;inset:0;width:100%;height:100%;z-index:16;pointer-events:none}" +
    /* navy blue. and origin. turn the page into night: the title stays readable above it */
    "html.fxnight .card,html.fxnight .wrap>header{position:relative;z-index:18;--bg:#05070F;--fg:#fff;--dot:#fff;--soft:rgba(255,255,255,.76);--line:rgba(255,255,255,.3);color:#fff}.card,.wrap>header{transition:color .8s ease}@media print{#mnfx{display:none}}";
  document.head.appendChild(css);
  function size() { if (!cv) return; var d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); }
  addEventListener("resize", size);
  function stop() {
    cancelAnimationFrame(raf); clearTimeout(end); T = -1; on = ""; if (cv) { cv.remove(); cv = x = null; }
    document.documentElement.classList.remove("fxnight"); document.querySelectorAll(".fxbtn.on").forEach(function (b) { b.classList.remove("on"); });
  }
  function frame(t) {
    var L = LEN[kind] || 7; x.clearRect(0, 0, W, H); if (t >= L) return false; O = cl(L - t);
    if (t > L - 1.1) document.documentElement.classList.remove("fxnight");
    F[kind](t); x.globalAlpha = 1; return true;
  }
  function loop(n) { T += Math.max(0, Math.min(50, n - last)) / 1000; last = n; if (!frame(T)) { stop(); return; } raf = requestAnimationFrame(loop); }
  function play(id, k, b) {
    var again = on === id; stop(); if (again) return;
    on = id; kind = k; btn = b; dark = !!(window.mnDark && window.mnDark()); b.classList.add("on");
    cv = document.createElement("canvas"); cv.id = "mnfx"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv); x = cv.getContext("2d"); size();
    if (k === "moon" || k === "star") document.documentElement.classList.add("fxnight");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { frame(3); end = setTimeout(stop, 2500); return; }   /* less motion: one still picture */
    T = 0; last = performance.now(); raf = requestAnimationFrame(loop);
  }
  window.mnFx = {
    button: function (id, de) {
      var c = S.chapters.filter(function (q) { return q[0] === id; })[0]; if (!c) return "";
      var b = document.createElement("button"), k = c[6]; b.type = "button"; b.className = "igbtn fxbtn" + (on === id ? " on" : "");
      b.title = NAME[k][de ? 1 : 0]; b.setAttribute("aria-label", b.title); b.onclick = function () { play(id, k, b); };
      b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + S.icon[k] + "</svg>";
      if (on === id) btn = b; return b;
    },
    at: function (id) { if (on && on !== id) stop(); }   /* another chapter or page: the effect ends */
  };
})();
