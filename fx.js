// 技能特效：元素决定“画什么”，招式决定“怎么动”，组合用双色叠加
const FX=(()=>{const Q=[],R={rib:(...a)=>Render.rib(...a),dot:(...a)=>{Q.push(a)}},flushDots=()=>{for(const a of Q)Render.dot(...a);Q.length=0}, // 光点攒到最后一次画，减少绘制批次
C=Math.cos,S=Math.sin,L=[];let bolts=[],swarmPos=[];
const add=o=>{o.t=0;L.push(o);if(L.length>90)L.shift()};
function bolt(x0,y0,x1,y1,w,c,c2,al){const n=8,pt=[],d=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/d,ny=(x1-x0)/d;for(let i=0;i<=n;i++){const o=i&&i<n?rnd(-1,1)*Math.min(34,d*.1):0;pt.push(x0+(x1-x0)*i/n+nx*o,y0+(y1-y0)*i/n+ny*o)}R.rib(pt,w*2.4,w*1.4,c,al*.45,al*.35);R.rib(pt,w*.8,w*.5,c2,al,al)}
function ring(x,y,r,w,c,al,wob=0){const pt=[],n=r>120?48:26;for(let i=0;i<=n;i++){const a=i/n*TAU,d=r*(1+wob*S(a*7+G.t*6));pt.push(x+C(a)*d,y+S(a)*d)}R.rib(pt,w,w,c,al,al)}
// 单个元素粒子：r 大小，a 朝向，k 不透明度，s 随机种子
function sty(el,x,y,r,a,k,s=0){const e=EL[el],c=e.c,c2=e.c2,t=G.t;
 if(el==='shock'){bolt(x-C(a)*r,y-S(a)*r,x+C(a)*r,y+S(a)*r,r*.13+1.4,c,c2,k);return}
 if(el==='vortex'){const p=[];for(let i=0;i<=9;i++){const q=i/9,h=a+t*7+q*4.6,d=r*(1.05-q*.9);p.push(x+C(h)*d,y+S(h)*d)}R.rib(p,.8,r*.2+1,c2,k*.2,k);R.dot(x,y,r*.9,c,k*.35);return}
 if(el==='toxin'){R.dot(x,y,r*.9,c,k*.6);ring(x,y,r*.55,1.7,c2,k);ring(x+r*.7*C(s*9),y+r*.7*S(s*9),r*.24,1.3,c2,k*.9);return}
 if(el==='slime'){for(let i=0;i<3;i++)R.dot(x-C(a)*i*r*.5,y-S(a)*i*r*.5,r*(1.1-i*.25),c,k*.75);R.dot(x-r*.2,y-r*.2,r*.35,c2,k);return}
 if(el==='light'){for(let i=0;i<4;i++){const h=i*TAU/8+a*.3,l=r*(i%2?.8:1.5);R.rib([x-C(h)*l,y-S(h)*l,x,y,x+C(h)*l,y+S(h)*l],.5,1.6,c2,k*.1,k*.9);R.rib([x+C(h)*l,y+S(h)*l,x,y,x-C(h)*l,y-S(h)*l],.5,1.6,c2,k*.1,k*.9)}R.dot(x,y,r*.95,c,k*.7);return}
 if(el==='crystal'){const w=r*.34,p=(d,o)=>[x+C(a)*d-S(a)*o,y+S(a)*d+C(a)*o];R.rib([...p(-r,0),...p(-r*.2,0),...p(r*1.15,0)],w,.4,c,k*.55,k*.8);R.rib([...p(-r,0),...p(0,w),...p(r*1.15,0),...p(0,-w),...p(-r,0)],1.5,1.5,c2,k,k);return}
 if(el==='acid'){R.rib([x-C(a)*r*1.5,y-S(a)*r*1.5,x-C(a)*r*.6,y-S(a)*r*.6,x,y],.5,r*.36,c,k*.15,k*.9);R.dot(x,y,r*.8,c,k*.9);R.dot(x,y,r*.3,c2,k);return}
 if(el==='cold'){for(let j=0;j<3;j++){const b=j*TAU/6+t*.8+s;R.rib([x-C(b)*r,y-S(b)*r,x,y,x+C(b)*r,y+S(b)*r],1.7,1.7,c2,k*.9,k*.9);for(const q of[-1,1])for(const m of[-1,1])R.rib([x+C(b)*r*.6*q,y+S(b)*r*.6*q,x+C(b)*r*.85*q+C(b+1.57)*r*.26*m,y+S(b)*r*.85*q+S(b+1.57)*r*.26*m],1.1,1.1,c2,k*.7,k*.7)}R.dot(x,y,r*.8,c,k*.4);return}
 if(el==='blood'){const p=[];for(let i=0;i<=7;i++){const q=i/7,d=(q-.5)*2.5*r,o=S(q*6+s+t*6)*r*.3;p.push(x+C(a)*d-S(a)*o,y+S(a)*d+C(a)*o)}R.rib(p,.6,r*.32,c,k*.2,k);R.dot(p[14],p[15],r*.6,c,k*.9);return}
 if(el==='sonic'){for(let j=0;j<3;j++){const p=[];for(let i=0;i<=8;i++){const h=a-.75+i*.1875,d=r*(.55+j*.5);p.push(x+C(h)*d-C(a)*r*.6,y+S(h)*d-S(a)*r*.6)}R.rib(p,1.5,1.5,j%2?c2:c,k*(1-j*.24),k*(1-j*.24))}return}
 if(el==='heat'){for(let i=0;i<3;i++){const h=s*7+i*2.1,f=.6+.4*S(t*17+i*2+s*5);R.dot(x+C(h)*r*.35-C(a)*i*r*.4,y+S(h)*r*.35-S(a)*i*r*.4,r*(1.05-i*.22)*f,i?c:c2,k*.85)}return}
 for(let i=0;i<4;i++){const h=s*5+i*1.7+t;R.dot(x+C(h)*r*.4,y+S(h)*r*.4,r*1.1,[.03,.0,.05],k*2.4)}ring(x,y,r*.85,1.7,c,k*.85,.16)} // 墨
// ---------- 事件 ----------
function on(k,d){
 if(k==='burst'){add({k:'burst',...d,l:.55,n:Math.round(12+d.r/22)})}
 if(k==='strike')add({k:'strike',...d,l:.38});
 if(k==='blink')add({k:'blink',...d,l:.4});
 if(k==='pop')add({k:'pop',...d,l:.24});
 if(k==='guard')add({k:'guard',...d,l:.3});
 if(k==='links')add({k:'links',...d,l:.5});
 if(k==='react')add({k:'react',...d,l:.75,s:rnd(9)});
 if(k==='fusion')add({k:'fusion',...d,l:1.15})}
function step(dt){for(let i=L.length-1;i>=0;i--)if((L[i].t+=dt)>L[i].l)L.splice(i,1)}
const E3=(e,i,n,x,y,r0,k,sz)=>{const a=i*TAU/n;sty(e,x+C(a)*r0,y+S(a)*r0,sz,a,k,i)};
function drawBeam(e,x,y,a,len,k){const E=EL[e],t=G.t,P=(d,o)=>[x+C(a)*d-S(a)*o,y+S(a)*d+C(a)*o],w=26*k*(1+.12*S(t*40));
 if(e==='shock'){for(let i=0;i<4;i++)bolt(...P(0,0),...P(len,rnd(-46,46)),4.5,E.c,E.c2,k)}
 else if(e==='vortex'||e==='sonic'||e==='blood'){for(const q of[-1,1]){const p=[];for(let i=0;i<=26;i++)p.push(...P(len*i/26,S(i*.62-t*22+(q>0?0:Math.PI))*w*(.35+i/26)));R.rib(p,5,3,E.c2,k,k*.3)}R.rib([...P(0,0),...P(len*.5,0),...P(len,0)],w*1.3,w*1.9,E.c,k*.6,k*.15)}
 else if(e==='ink'){for(let i=0;i<13;i++)R.dot(...P(len*i/13+((t*700)%(len/13)),S(i*2+t*9)*10),44+i*3,[.03,0,.05],k*2.2);R.rib([...P(0,0),...P(len*.5,0),...P(len,0)],w*1.7,w*2.4,E.c,k*.5,k*.12)}
 else R.rib([...P(0,0),...P(len*.5,0),...P(len,0)],w*1.5,w*(e==='light'?1.7:2.1),E.c,k*.8,k*.15);
 if(e!=='shock'&&e!=='ink')R.rib([...P(0,0),...P(len*.5,0),...P(len*.96,0)],w*.42,w*.3,E.c2,k,k*.35);
 for(let i=0;i<11;i++){const q=((i/11+t*1.9)%1);sty(e,...P(q*len,S(i*5.3+t*8)*26),11+7*q,a,k*(1-q*.6),i)}R.dot(x,y,46,E.c2,k*.8)}
function under(){for(const e of G.sks){const E=EL[e.el];if(e.k==='field'){const o=Math.min(1,(e.T-e.t)*5,e.t*2.5),two=e.el2||e.el,sp=e.r*(.4+.6*Math.min(1,(e.T-e.t)*4));if(e.el==='ink'||two==='ink')for(let i=0;i<6;i++){const a=i*TAU/6;R.dot(e.x+C(a)*sp*.45,e.y+S(a)*sp*.45,sp*.85,[.03,0,.05],o*1.7)}
   for(let i=0;i<7;i++){const a=i*TAU/6+G.t*.4;R.dot(e.x+(i<6?C(a)*sp*.5:0),e.y+(i<6?S(a)*sp*.5:0),sp*.8,EL[i%2?two:e.el].c,o*.13)}ring(e.x,e.y,sp,4.5,E.c,o*.65,.03);ring(e.x,e.y,sp*(.25+.75*((G.t*.7)%1)),3,EL[two].c2,o*.5*(1-(G.t*.7)%1));
   const n=Math.round(e.r/13);for(let i=0;i<n;i++){const a=i*2.399+G.t*(e.el==='vortex'?1.7:.25),d=sp*Math.sqrt((i+.5)/n)*.93;sty(i%2?two:e.el,e.x+C(a)*d,e.y+S(a)*d,13+(i%3)*5,a+1.57,o*(.5+.4*S(G.t*3+i*1.7)),i)}}
  if(e.k==='trail'){const k=e.t/e.T;sty(e.el,e.x,e.y,17+15*(1-k),G.t*2,k*.9,e.x)}}flushDots()}
function over(p){
 for(const q of G.ps){const E=EL[q.el],a=Math.atan2(q.vy,q.vx);R.rib([q.x-q.vx*.09,q.y-q.vy*.09,q.x-q.vx*.045,q.y-q.vy*.045,q.x,q.y],.5,7,E.c,0,.85);const z=q.z||1;sty(q.el,q.x,q.y,14*z,a,1,q.s);R.dot(q.x,q.y,20*z,E.c,.45)}
 for(const e of G.sks){if(e.k==='beam'&&e.x!==undefined&&p){const m=mouth(p);drawBeam(e.el,m.x,m.y,p.a,e.L*Math.min(1,(e.T-e.t)*7),Math.min(1,e.t*6))}
  if(e.k==='swarm'&&p)for(let j=0;j<e.n;j++){const a=G.t*2.4+j*TAU/e.n,x=p.x+C(a)*105,y=p.y+S(a)*80,o=Math.min(1,e.t*2,(e.T-e.t)*4);R.dot(x,y,34,EL[e.el].c,.5*o);sty(e.el,x,y,18,a+1.57,o,j)}}
 if(p&&!p.dead){if(p.shd){const s=p.shd,o=Math.min(1,s.t*2),r=dim(p)[0]+30;R.dot(p.x,p.y,r*1.25,EL[s.el].c,.3*o);ring(p.x,p.y,r,4.5,EL[s.el].c,.8*o,.02);ring(p.x,p.y,r-9,1.6,EL[s.el].c2,.6*o);for(let i=0;i<9;i++){const a=i*TAU/9+G.t*1.5;sty(s.el,p.x+C(a)*r,p.y+S(a)*r,14,a+1.57,o,i)}}
  if(p.roll){const e=p.roll.el,r=dim(p)[0]+26,o=Math.min(1,p.roll.t*5);R.dot(p.x,p.y,r*1.3,EL[e].c,.45*o);for(let i=0;i<4;i++){const pt=[];for(let j=0;j<=9;j++){const a=G.t*17+i*TAU/4-j*.14;pt.push(p.x+C(a)*r,p.y+S(a)*r)}R.rib(pt,12,1,EL[e].c2,o,0)}for(let i=0;i<8;i++){const a=i*TAU/8+G.t*13;sty(e,p.x+C(a)*r*.85,p.y+S(a)*r*.85,14,a,o,i)}}
  if(p.mvs&&p.dash>0){for(let i=0;i<5;i++)sty(p.mvs.el,p.x+C(p.da)*(dim(p)[0]*(.9-i*.35)),p.y+S(p.da)*(dim(p)[0]*(.9-i*.35))+rnd(-16,16),21,p.da,.95,i)}
  if(p.fuse)for(let j=0;j<3;j++){const k=p.fuse.t/.45;ring(p.x,p.y,60+330*k*(1+j*.25),6,EL[p.fuse.els[j]].c,.9*(1-k*.5))}}
 // 身上的元素印记与状态
 for(const v of G.us){if(v.player||v.dead||!p||Math.abs(v.x-p.x)>1300||Math.abs(v.y-p.y)>900)continue;const r=dim(v)[0];if(v.mark){const a=G.t*2.6+v.id;sty(v.mark.el,v.x+C(a)*r*.8,v.y+S(a)*r*.55,9,a,.9*Math.min(1,v.mark.t),v.id)}
  if(v.ice>0){R.dot(v.x,v.y,r*1.15,[.6,.88,1],.5);for(let i=0;i<6;i++){const a=i*TAU/6+v.id;sty('crystal',v.x+C(a)*r*.62,v.y+S(a)*r*.5,17,a,.85,i)}}}
 for(const f of L){const q=f.t/f.l,k=1-q;
  if(f.k==='burst'){const r=f.r*(1-(1-q)**3),E=EL[f.el];ring(f.x,f.y,r,13*k+2,E.c,k,.015);ring(f.x,f.y,r*.78,5*k+1,E.c2,k*.8);R.dot(f.x,f.y,f.r*.8,E.c,.26*k*k);if(f.el==='shock')for(let i=0;i<9;i++){const a=i*TAU/9+rnd(.4);bolt(f.x,f.y,f.x+C(a)*r,f.y+S(a)*r,4,E.c,E.c2,k)}for(let i=0;i<f.n;i++)E3(f.el,i,f.n,f.x,f.y,r*(.72+.24*((i*7)%3)/2),k,13+f.r*.045);continue}
  if(f.k==='strike'){const E=EL[f.el],x0=f.x+70,y0=f.y-330;if(f.el==='shock'){bolt(x0,y0,f.x,f.y,7,E.c,E.c2,k);bolt(x0,y0,f.x,f.y,4,E.c,E.c2,k)}else{const u=Math.min(1,q*3.2),x=x0+(f.x-x0)*u,y=y0+(f.y-y0)*u;R.rib([x0,y0,(x0+x)/2,(y0+y)/2,x,y],.5,11*k+2,E.c,0,k);if(u<1)sty(f.el,x,y,26,Math.atan2(330,-70),1,f.x)}if(q>.22){const u=(q-.22)/.78;ring(f.x,f.y,74*u,8*(1-u)+1,E.c,1-u);for(let i=0;i<6;i++)E3(f.el,i,6,f.x,f.y,66*u,1-u,13)}continue}
  if(f.k==='blink'){const E=EL[f.el];R.rib([f.x0,f.y0,(f.x0+f.x)/2,(f.y0+f.y)/2,f.x,f.y],3,34*k,E.c,k*.2,k*.7);for(let i=0;i<9;i++)sty(f.el,f.x0+(f.x-f.x0)*i/8,f.y0+(f.y-f.y0)*i/8,17,Math.atan2(f.y-f.y0,f.x-f.x0),k,i);continue}
  if(f.k==='pop'){ring(f.x,f.y,34*q+5,4*k,EL[f.el].c2,k);for(let i=0;i<4;i++)E3(f.el,i,4,f.x,f.y,30*q+4,k,9);continue}
  if(f.k==='guard'&&p){ring(p.x,p.y,dim(p)[0]+30+26*q,9*k,EL[f.el].c2,k);continue}
  if(f.k==='links'){for(let i=1;i<f.L.length;i++)bolt(...f.L[i-1],...f.L[i],7*k+1,EL[i%2?f.a:f.b].c,EL[i%2?f.b:f.a].c2,k);continue}
  if(f.k==='react'){const A=EL[f.a],B=EL[f.b],T=f.R.k,big=T==='blind'||T==='pull'?330:T==='quake'||T==='plague'?270:200,out=T==='pull'?1-q:1-(1-q)**3,r=big*out;ring(f.x,f.y,r,11*k+2,A.c,k,.03);ring(f.x,f.y,r*.72,8*k+2,B.c,k,.05);R.dot(f.x,f.y,big*.75,A.c,.2*k*k);R.dot(f.x,f.y,big*.45,B.c,.28*k*k);
   if(T==='freeze')for(let i=0;i<10;i++){const a=i*TAU/10+f.s;R.rib([f.x,f.y,f.x+C(a)*r*.5,f.y+S(a)*r*.5,f.x+C(a)*r,f.y+S(a)*r],9*k,.6,i%2?A.c2:B.c2,k,k*.5)}
   if(T==='shatter')for(let i=0;i<7;i++){const a=i*.9+f.s;bolt(f.x,f.y,f.x+C(a)*r*.8,f.y+S(a)*r*.8,4,A.c2,B.c2,k)}
   if(T==='quake')for(let j=0;j<3;j++)ring(f.x,f.y,r*(.5+j*.3),5*k,j%2?A.c2:B.c2,k*.8);
   if(T==='heal'&&p)for(let i=0;i<8;i++){const u=Math.min(1,q*1.6),a=i*TAU/8,x=f.x+C(a)*80*(1-u),y=f.y+S(a)*80*(1-u);sty(i%2?f.a:f.b,x+(p.x-x)*u*u,y+(p.y-y)*u*u,14,a,k,i)}
   const n=16;for(let i=0;i<n;i++){const a=i*TAU/n+f.s+(T==='pull'?q*5:q*.8);sty(i%2?f.a:f.b,f.x+C(a)*r*(i%2?1:.7),f.y+S(a)*r*(i%2?1:.7),19,a,k,i)}continue}
  if(f.k==='fusion'){const o=1-(1-q)**3;f.els.forEach((e,j)=>{const r=540*Math.min(1,o*(1.1-j*.18));ring(f.x,f.y,r,20*k+3,EL[e].c,k,.02);R.dot(f.x,f.y,420-j*90,EL[e].c,.16*k*k);for(let i=0;i<14;i++){const a=(i+j/3)*TAU/14+q*(j%2?2.2:-2.2);sty(e,f.x+C(a)*r*(.9-j*.14),f.y+S(a)*r*(.9-j*.14),30,a,k,i)}});for(let i=0;i<12;i++){const a=i*TAU/12;R.rib([f.x,f.y,f.x+C(a)*270*o,f.y+S(a)*270*o,f.x+C(a)*540*o,f.y+S(a)*540*o],14*k,1,EL[f.els[i%3]].c2,k*.9,0)}}}flushDots()}
return{on,step,under,over,clear(){L.length=0}}})();

// ---------- 图标：沿用概念图的金属框，元素居中、招式环绕 ----------
const SkillIcon=(()=>{const frame=new Image();frame.src=SKILL_ART.frame;const cache={};const css=(c,a=1)=>`rgba(${c.map(v=>v*255|0).join()},${a})`,C=Math.cos,S=Math.sin;
function poly(g,p,f=true){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();f?g.fill():g.stroke()}
function sym(g,el,r){const c=css(EL[el].c),d=css(EL[el].c2);g.fillStyle=g.strokeStyle=c;g.lineWidth=r*.17;g.lineCap='round';g.lineJoin='round';const arc=(x,y,q,a=0,b=TAU)=>{g.beginPath();g.arc(x,y,q,a,b)};
 ({shock(){poly(g,[[.28,-1],[-.62,.14],[-.04,.14],[-.34,1],[.62,-.24],[.05,-.24]].map(q=>q.map(v=>v*r)))},
 vortex(){for(let i=0;i<5;i++){g.save();g.rotate(i*TAU/5);poly(g,[[.2,-.35],[.45,-.95],[.95,-.62],[.92,-.1],[.62,-.55],[.42,-.62]].map(q=>q.map(v=>v*r)));g.restore()}},
 toxin(){arc(0,-.14*r,.62*r);g.fill();g.fillRect(-.34*r,.28*r,.68*r,.42*r);g.fillStyle='#06191d';arc(-.25*r,-.14*r,.17*r);g.fill();arc(.25*r,-.14*r,.17*r);g.fill();g.fillRect(-.13*r,.42*r,.07*r,.3*r);g.fillRect(.07*r,.42*r,.07*r,.3*r)},
 slime(){g.beginPath();g.moveTo(-.85*r,-.35*r);g.quadraticCurveTo(0,-1.05*r,.85*r,-.35*r);g.lineTo(.85*r,.1*r);g.quadraticCurveTo(.68*r,.75*r,.48*r,.1*r);g.quadraticCurveTo(.2*r,1.5*r,-.12*r,.15*r);g.quadraticCurveTo(-.4*r,.9*r,-.55*r,.1*r);g.lineTo(-.85*r,.1*r);g.fill()},
 light(){for(let i=0;i<8;i++){g.save();g.rotate(i*TAU/8);poly(g,[[0,-1*r],[.13*r,-.5*r],[-.13*r,-.5*r]]);g.restore()}arc(0,0,.4*r);g.fill()},
 crystal(){poly(g,[[0,-1],[.42,-.35],[.26,.95],[-.26,.95],[-.42,-.35]].map(q=>q.map(v=>v*r)));poly(g,[[.55,-.3],[.85,.05],[.68,.9],[.4,.9]].map(q=>q.map(v=>v*r)));poly(g,[[-.55,0],[-.85,.25],[-.68,.9],[-.4,.9]].map(q=>q.map(v=>v*r)));g.strokeStyle='#0b2b2f';g.lineWidth=r*.07;g.beginPath();g.moveTo(0,-.8*r);g.lineTo(0,.8*r);g.stroke()},
 acid(){for(const[x,y,q]of[[0,-.1,1],[-.62,.5,.5],[.62,.42,.55]]){g.beginPath();g.moveTo(x*r,(y-.85*q)*r);g.bezierCurveTo((x+.62*q)*r,(y)*r,(x+.5*q)*r,(y+.62*q)*r,x*r,(y+.62*q)*r);g.bezierCurveTo((x-.5*q)*r,(y+.62*q)*r,(x-.62*q)*r,y*r,x*r,(y-.85*q)*r);g.fill()}},
 cold(){for(let i=0;i<6;i++){g.save();g.rotate(i*TAU/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);g.moveTo(-.28*r,-.86*r);g.lineTo(0,-.56*r);g.lineTo(.28*r,-.86*r);g.stroke();g.restore()}},
 blood(){g.beginPath();g.moveTo(0,-r);g.bezierCurveTo(.8*r,.05*r,.7*r,.95*r,0,.95*r);g.bezierCurveTo(-.7*r,.95*r,-.8*r,.05*r,0,-r);g.fill();g.fillStyle=d;arc(-.24*r,.42*r,.16*r);g.fill()},
 sonic(){arc(-.6*r,0,.2*r);g.fill();for(const q of[.55,.95,1.35]){arc(-.6*r,0,q*r,-.75,.75);g.stroke()}},
 heat(){g.beginPath();g.moveTo(.05*r,-r);g.bezierCurveTo(.25*r,-.4*r,.85*r,-.1*r,.62*r,.5*r);g.bezierCurveTo(.5*r,1*r,-.5*r,1*r,-.64*r,.45*r);g.bezierCurveTo(-.75*r,0,-.35*r,-.2*r,-.3*r,-.55*r);g.bezierCurveTo(-.1*r,-.45*r,-.02*r,-.6*r,.05*r,-r);g.fill();g.fillStyle=d;g.beginPath();g.moveTo(0,-.1*r);g.bezierCurveTo(.4*r,.3*r,.3*r,.75*r,0,.75*r);g.bezierCurveTo(-.35*r,.75*r,-.35*r,.3*r,0,-.1*r);g.fill()},
 ink(){arc(0,-.3*r,.58*r,Math.PI,0);g.lineTo(.58*r,.15*r);g.lineTo(-.58*r,.15*r);g.fill();for(let i=0;i<4;i++){g.beginPath();g.moveTo((-.45+i*.3)*r,.1*r);g.quadraticCurveTo((-.6+i*.35)*r,.6*r,(-.4+i*.27)*r,.95*r);g.stroke()}g.fillStyle='#f3edff';arc(-.22*r,-.2*r,.13*r);g.fill();arc(.22*r,-.2*r,.13*r);g.fill()}})[el]()}
function act(g,ac,c){g.fillStyle=g.strokeStyle=c;g.lineWidth=4.6;g.lineCap='butt';g.lineJoin='miter';const tri=(x,y,a,s)=>{g.save();g.translate(x,y);g.rotate(a);poly(g,[[s,0],[-s*.7,s*.72],[-s*.3,0],[-s*.7,-s*.72]]);g.restore()},arc=(r,a,b)=>{g.beginPath();g.arc(0,0,r,a,b);g.stroke()};
 ({rush(){for(const[y,l]of[[-26,44],[-9,60],[9,52],[26,40]])poly(g,[[-34-l*.5,y-1],[-26,y-3.2],[-26,y+3.2]]);tri(58,0,0,20)},
 blink(){g.setLineDash([9,7]);arc(54,.6*Math.PI,1.4*Math.PI);g.setLineDash([]);arc(54,-.4*Math.PI,.4*Math.PI);tri(-52,0,Math.PI,9);tri(57,0,0,13)},
 roll(){arc(54,.2,2.5);arc(54,.2+Math.PI,2.5+Math.PI);tri(C(2.65)*54,S(2.65)*54,2.65+1.57,13);tri(C(2.65+Math.PI)*54,S(2.65+Math.PI)*54,2.65+Math.PI+1.57,13)},
 nova(){for(let i=0;i<8;i++){const a=i*TAU/8+.39;g.save();g.rotate(a);poly(g,[[66,0],[45,8],[45,-8]]);g.restore()}},
 volley(){for(const y of[-40,-20,0,20,40]){tri(60-Math.abs(y)*.3,y,y*.006,10);poly(g,[[8-Math.abs(y)*.1,y],[48-Math.abs(y)*.3,y-2.6],[48-Math.abs(y)*.3,y+2.6]])}},
 beam(){g.fillRect(-68,-39,136,5);g.fillRect(-68,34,136,5);for(let i=0;i<5;i++){poly(g,[[-66+i*30,-32],[-52+i*30,-32],[-60+i*30,-26],[-74+i*30,-26]]);poly(g,[[-66+i*30,26],[-52+i*30,26],[-60+i*30,32],[-74+i*30,32]])}},
 storm(){for(const[x,y,l]of[[-56,-44,34],[-36,-58,24],[36,-58,24],[56,-44,34],[-60,8,28],[60,8,28],[-40,38,20],[40,38,20]])poly(g,[[x-4,y],[x+4,y],[x+1.500,y+l],[x-1.500,y+l]])},
 field(){g.save();g.scale(1,.42);g.translate(0,92);arc(62,0,TAU);g.lineWidth=7;arc(45,0,TAU);g.restore()},
 shield(){poly(g,[[0,-58],[48,-42],[48,8],[30,40],[0,58],[-30,40],[-48,8],[-48,-42]],false)},
 swarm(){for(let i=0;i<5;i++){const a=i*TAU/5-1.57;g.beginPath();g.arc(C(a)*54,S(a)*50,8,0,TAU);g.fill();g.globalAlpha=.55;g.lineWidth=3;arc(54,a+.25,a+.95);g.globalAlpha=1}}})[ac]()}
function paint(g,id,W,H,bare){const D=ORG[id],k=W/224;g.save();if(!bare)g.drawImage(frame,0,0,W,H);g.translate(W/2,H*.455);g.scale(k*(bare?1.4:1.16),k*(bare?1.4:1.16));g.shadowColor=css(EL[D.el].c,.7);g.shadowBlur=9*k;act(g,D.ac,css(EL[D.el].c2.map((v,i)=>v*.35+EL[D.el].c[i]*.6)));if(D.ac==='volley')g.translate(-34,0);sym(g,D.el,{rush:23,blink:27,roll:29,nova:29,volley:29,beam:20,storm:30,field:29,shield:29,swarm:27}[D.ac]||24);g.restore()}
return{frame,paint,url(id){if(!cache[id]&&frame.complete&&frame.width){const c=document.createElement('canvas');c.width=224;c.height=216;paint(c.getContext('2d'),id,224,216);cache[id]=c.toDataURL()}return cache[id]}}})();
