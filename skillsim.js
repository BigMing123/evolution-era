// 主动技能规则：施放、命中、元素反应
for(const e of ELS)for(const a of ACN){const A=AC[a];ORG[e+'_'+a]={slot:A.s,m:Math.max(EL[e].m,A.m),act:1,el:e,ac:a,v:l=>A.sh?'+'+Math.round(A.p(l)*100)+'%':'×'+A.p(l).toFixed(1)}}
// CST：现在是谁在放技能（空 = 玩家）。敌人 = 除了自己和同类以外的所有单位
let CST=null;const hostile=(u,v)=>u&&!u.player?v!==u&&(v.player||v.kind!==u.kind):!v.player;
const foes=(x,y,r)=>G.us.filter(v=>!v.dead&&hostile(CST,v)&&Math.abs(v.x-x)<r+190&&segd(v,x,y)<r);
// 一次施放的总伤害（护盾按 0.96 口算反击）
const unit=(p,ac,l)=>atk(p)*(ac==='shield'?.96*GL(l):AC[ac].p(l));
// 技能命中：伤害 → 元素效果 → 若身上有别的技能留下的印记则触发反应
function skHit(p,v,el,sid,d){if(v.dead)return;const big=v.kind==='lord',E=EL[el];if(el==='crystal')d*=1.35;hurt(v,p,d,{flat:1,sk:1});
 if(el==='light')p.hp=Math.min(p.mhp,p.hp+p.mhp*.008);if(el==='blood')p.hp=Math.min(p.mhp,p.hp+p.mhp*.013);
 if(v.dead){if(v.mark&&v.mark.sid!==sid)react(p,v,v.mark.el,el);return}
 const a=Math.atan2(v.y-p.y,v.x-p.x),st=t=>v.stun=Math.max(v.stun,big?t*.3:t);
 if(el==='shock'){st(.4);halt(v)}
 if(el==='vortex'){v.vx-=Math.cos(a)*(big?90:300);v.vy-=Math.sin(a)*(big?90:300);v.slow=Math.max(v.slow,.6)}
 if(el==='toxin')v.poi={t:3,k:.5,d:d*.12,by:p};
 if(el==='slime')v.slow=Math.max(v.slow,2.6);
 if(el==='acid')v.brk=3.5;
 if(el==='cold'){v.slow=Math.max(v.slow,1.8);if(v.chill>0){st(1);v.chill=0;v.ice=big?.3:1}else v.chill=2.5}
 if(el==='sonic'){v.vx+=Math.cos(a)*(big?120:460);v.vy+=Math.sin(a)*(big?120:460);st(.2)}
 if(el==='heat')v.poi={t:2,k:.3,d:d*.1,by:p,hot:1};
 if(el==='ink'&&!big){v.tgt=null;v.flee=p;v.fleeT=1.6;v.aim=0;halt(v)}
 const mk=v.mark;if(mk&&mk.t>0&&mk.sid!==sid&&!(v.rxcd>0)){v.mark=null;v.rxcd=.7;react(p,v,mk.el,el)}else if(!mk||mk.t<=0||mk.sid===sid)v.mark={el,sid,t:4.5}}
// 咬的元素：头上部位（或毒腺、电囊）最后一次选的材质
function biteEl(p){let el=null;for(const c of p.path){const P=TREE[c.p];if(P.z!=='头'&&c.p!=='毒腺'&&c.p!=='电囊')continue;el=c.o===undefined?el||P.el:P.o[c.o].el||el}return el}
// 咬中：留下头部器官的元素；若已有技能印记则直接引爆
function biteMark(p,v){const el=biteEl(p);if(!el||v.dead)return;const m=v.mark;if(m&&m.t>0&&m.sid!=='bite'&&!(v.rxcd>0)){v.mark=null;v.rxcd=.7;react(p,v,m.el,el)}else v.mark={el,sid:'bite',t:4.5}}
// 爆发：伤害 + 把周围敌人推远（高你 4 级以上的推不动多少）
function novaAt(p,r,el,sid,d){for(const v of foes(p.x,p.y,r)){const q=Math.hypot(v.x-p.x,v.y-p.y)||1,k=(v.kind==='lord'?120:gapOf(v,p)>=4?160:520)*(1.2-.7*Math.min(1,q/r));v.vx+=(v.x-p.x)/q*k;v.vy+=(v.y-p.y)/q*k;if(v.kind!=='lord'&&gapOf(v,p)<4)v.stun=Math.max(v.stun,.35)}burstAt(p,p.x,p.y,r,el,sid,d)}
let rxT=0,rxN=0;
function react(p,v,a,b){if(G.t-rxT>.5){rxT=G.t;rxN=0}if(++rxN>4)return;const R=rxOf(a,b),x=v.x,y=v.y,d=atk(p),near=(r,f)=>foes(x,y,r).forEach(u=>f(u,Math.hypot(u.x-x,u.y-y)||1)),h=(u,k)=>hurt(u,p,d*k,{flat:1,sk:1}),st=(u,t)=>u.stun=Math.max(u.stun,u.kind==='lord'?t*.3:t);
 G.rx=(G.rx||0)+1;emit('react',{R,x,y,a,b});
 if(R.k==='boom')near(190,u=>h(u,a===b?1.6:1.3));
 if(R.k==='chain'){let c=v,seen=new Set([v]);const L=[[x,y]];for(let i=0;i<5;i++){let n=null,bd=380;for(const u of G.us)if(!u.player&&!u.dead&&!seen.has(u)){const q=Math.hypot(u.x-c.x,u.y-c.y);if(q<bd){bd=q;n=u}}if(!n)break;seen.add(n);L.push([n.x,n.y]);h(n,.9);st(n,.4);c=n}emit('links',{L,a,b})}
 if(R.k==='freeze')near(210,u=>{h(u,.5);st(u,1.5);u.ice=u.kind==='lord'?.4:1.5});
 if(R.k==='pull')near(360,(u,q)=>{const k=u.kind==='lord'?150:620;u.vx-=(u.x-x)/q*k;u.vy-=(u.y-y)/q*k;h(u,.7);u.slow=1.5});
 if(R.k==='plague')near(280,u=>{u.poi={t:4,k:.5,d:d*.16,by:p};h(u,.3)});
 if(R.k==='heal'){p.hp=Math.min(p.mhp,p.hp+p.mhp*.12);near(170,u=>h(u,.7))}
 if(R.k==='shatter'&&!v.dead)hurt(v,p,Math.min(v.mhp*.3,d*3.4),{flat:1,sk:1});
 if(R.k==='shards')for(let i=0;i<9;i++){const g=i*TAU/9+rnd(.3);pshot(p,x,y,g,560,i%2?a:b,'rx',d*.5,.55,0)}
 if(R.k==='blind')near(330,u=>{h(u,.5);if(u.kind!=='lord'){u.tgt=null;u.flee=p;u.fleeT=2.4;u.wind=0;u.aim=0}else u.stun=Math.max(u.stun,.5)});
 if(R.k==='quake')near(270,(u,q)=>{const k=u.kind==='lord'?160:640;u.vx+=(u.x-x)/q*k;u.vy+=(u.y-y)/q*k;h(u,.8);st(u,.7)});
 if(R.k==='field')G.sks.push({k:'field',el:a,el2:b,sid:'rx',x,y,r:150,t:3,T:3,tk:.1,d:d*.28})}
function pshot(p,x,y,a,sp,el,sid,d,life=1.3,home=1,z=1){if(G.ps.length<140)G.ps.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,el,sid,d,t:0,l:life,home,hit:new Set(),p,z,s:rnd(TAU)})}
const nearFoe=(x,y,r,not)=>{let b=null,bd=r;for(const v of G.us)if(!v.dead&&hostile(CST,v)&&!(not&&not.has(v))){const d=Math.hypot(v.x-x,v.y-y);if(d<bd){bd=d;b=v}}return b};
function burstAt(p,x,y,r,el,sid,d){const n=foes(x,y,r);n.forEach(v=>skHit(p,v,el,sid,d));emit('burst',{x,y,r,el});return n.length}
// 施放一个按钮上的技能；ax,ay 为移动方向
function cast3(p,slot,ax=0,ay=0){const o=p.org[slot];if(p.dead||!o)return false;const D=ORG[o.id],{el,ac}=D,l=o.lv,L=Math.min(l,12)-1,A=AC[ac],sid=slot,u=unit(p,ac,l),dir=Math.hypot(ax,ay)>.1?Math.atan2(ay,ax):p.a;
 if(MOVES.includes(ac)){if(ac==='rush'){if(!dash(p,ax,ay))return false;p.mvs={el,d:u,k:0}}
  else{if(p.ch<1||p.stun>0)return false;p.ch--;if(p.by){p.by.grab=null;p.by.rec=.5;p.by=null}p.wind=p.rec=0;
   if(ac==='blink'){const x0=p.x,y0=p.y;let x=p.x+Math.cos(dir)*380,y=p.y+Math.sin(dir)*380,q=Math.hypot(x,y);if(q>WORLD-40){x*=(WORLD-40)/q;y*=(WORLD-40)/q}burstAt(p,x0,y0,170+9*L,el,sid,u*.5);p.x=x;p.y=y;p.inv=Math.max(p.inv,.4);p.vx=p.vy=0;burstAt(p,x,y,185+9*L,el,sid,u*.5);emit('blink',{x0,y0,x,y,el})}
   else p.roll={t:1.1,tk:0,el,d:u*.2,a:dir}}}
 else{if((p.acd[slot]||0)>0||p.stun>0)return false;p.acd[slot]=A.cd*CDF(l);if(p.by){p.by.grab=null;p.by.rec=.5;p.by=null}
  if(ac==='nova'){const n=waves(l),r=314+14*L;novaAt(p,r,el,sid,u/n);if(n>1)G.sks.push({k:'echo',el,sid,p,t:2,T:2,tk:.3,n:n-1,r,d:u/n})}
  if(ac==='volley'){const n=shots(l),z=1+.05*L,t=nearFoe(p.x,p.y,680),a=t?Math.atan2(t.y-p.y,t.x-p.x):p.a,m=mouth(p);for(let i=0;i<n;i++)pshot(p,m.x,m.y,a+(i-(n-1)/2)*Math.min(.17,1.3/n),620,el,sid,u/n,1.3,1,z)}
  if(ac==='beam')G.sks.push({k:'beam',el,sid,p,t:1,T:1,tk:0,d:u/7,L:680+22*L,w:44+4*L});
  if(ac==='storm')G.sks.push({k:'storm',el,sid,p,t:1.9,T:1.9,tk:0,d:u*.105,q:.18,r:62+5*L});
  if(ac==='field')G.sks.push({k:'field',el,sid,p,x:p.x,y:p.y,r:243+13*L,t:5,T:5,tk:0,d:u*.1});
  if(ac==='shield')p.shd={t:5,T:5,hp:p.mhp*A.p(l),el,d:u,tk:0};
  if(ac==='swarm')G.sks.push({k:'swarm',el,sid,p,t:8,T:8,tk:.3,n:pals(l),d:u*.375/pals(l)})}
 emit('cast3',{el,ac,id:o.id});
 return true}
function skStep(dt){const p=G.p;for(const v of G.us){if(v.mark&&(v.mark.t-=dt)<=0)v.mark=null;for(const k of['rxcd','brk','chill','ice'])if(v[k]>0)v[k]-=dt}
 for(let i=G.ps.length-1;i>=0;i--){const q=G.ps[i];q.t+=dt;if(q.home){const v=nearFoe(q.x,q.y,330,q.hit);if(v){const w=Math.atan2(v.y-q.y,v.x-q.x),a=Math.atan2(q.vy,q.vx),s=Math.hypot(q.vx,q.vy),n=a+clamp(angd(a,w),-6*dt,6*dt);q.vx=Math.cos(n)*s;q.vy=Math.sin(n)*s}}q.x+=q.vx*dt;q.y+=q.vy*dt;
  let gone=q.t>q.l;for(const v of G.us)if(!v.player&&!v.dead&&!q.hit.has(v)&&Math.abs(v.x-q.x)<200&&Math.abs(v.y-q.y)<200&&segd(v,q.x,q.y)<13*q.z){q.hit.add(v);q.sid==='rx'?hurt(v,q.p,q.d,{flat:1,sk:1}):skHit(q.p,v,q.el,q.sid,q.d);emit('pop',{x:q.x,y:q.y,el:q.el});if(q.el!=='crystal'){gone=true;break}}if(gone)G.ps.splice(i,1)}
 if(!p||p.dead){G.sks.length=0;return}
 for(let i=G.sks.length-1;i>=0;i--){const e=G.sks[i];e.t-=dt;e.tk-=dt;if(e.t<=0){G.sks.splice(i,1);continue}const tick=e.tk<=0;
  if(e.k==='beam'){const m=mouth(p);e.x=m.x;e.y=m.y;e.a=p.a;if(tick){e.tk=.14;const c=Math.cos(p.a),s=Math.sin(p.a);for(const v of G.us.slice())if(!v.player&&!v.dead){const dx=v.x-m.x,dy=v.y-m.y,al=dx*c+dy*s;if(al>-20&&al<e.L&&Math.abs(-dx*s+dy*c)<e.w+dim(v)[1]*.7)skHit(p,v,e.el,e.sid,e.d)}}}
  if(e.k==='echo'&&tick){e.tk=.3;novaAt(p,e.r,e.el,e.sid,e.d);if(--e.n<=0){G.sks.splice(i,1);continue}}
  if(e.k==='storm'&&tick){e.tk=.18;const c=foes(p.x,p.y,500),v=c.length?pick(c):null,x=v?v.x+rnd(-20,20):p.x+rnd(-380,380),y=v?v.y+rnd(-20,20):p.y+rnd(-300,300);foes(x,y,e.r).forEach(u=>skHit(p,u,e.el,e.sid,e.d));emit('strike',{x,y,el:e.el})}
  if(e.k==='field'){const pl=e.el==='vortex'||e.el2==='vortex';if(pl)for(const v of foes(e.x,e.y,e.r*1.7)){const dx=e.x-v.x,dy=e.y-v.y,d=Math.hypot(dx,dy)||1,f=(v.kind==='lord'?60:330)*(d<60?.1:1)*dt;v.x+=dx/d*f-dy/d*f*.5;v.y+=dy/d*f+dx/d*f*.5}
   if(e.el==='light'&&Math.hypot(p.x-e.x,p.y-e.y)<e.r)p.hp=Math.min(p.mhp,p.hp+p.mhp*.045*dt);if(tick){e.tk=.5;foes(e.x,e.y,e.r).forEach(v=>e.sid==='rx'?hurt(v,p,e.d,{flat:1,dot:1}):skHit(p,v,e.el,e.sid,e.d))}}
  if(e.k==='swarm'&&tick){e.tk=1/e.n;const j=(e.j=(e.j||0)+1)%e.n,a=G.t*2.4+j*TAU/e.n,x=p.x+Math.cos(a)*105,y=p.y+Math.sin(a)*80,v=nearFoe(x,y,430);if(v)pshot(p,x,y,Math.atan2(v.y-y,v.x-x),480,e.el,e.sid,e.d,1.1)}}
 if(p.shd){const s=p.shd;s.t-=dt;if((s.tk-=dt)<=0){s.tk=.6;foes(p.x,p.y,dim(p)[0]+34).forEach(v=>skHit(p,v,s.el,'act',s.d*.35))}if(s.t<=0||s.hp<=0){if(s.hp<=0)burstAt(p,p.x,p.y,210,s.el,'act',s.d);p.shd=null}}
 if(p.roll){const q=p.roll;q.t-=dt;p.inv=Math.max(p.inv,.12);p.vx=Math.cos(q.a)*560;p.vy=Math.sin(q.a)*560;if(Math.hypot(p.mx,p.my)>.1)q.a+=clamp(angd(q.a,Math.atan2(p.my,p.mx)),-5*dt,5*dt);if((q.tk-=dt)<=0){q.tk=.2;foes(p.x,p.y,dim(p)[0]*.8+34).forEach(v=>skHit(p,v,q.el,'act',q.d))}if(q.t<=0)p.roll=null}
 if(p.mvs){const q=p.mvs;if(p.dash>0){if((q.k-=dt)<=0){q.k=.045;foes(p.x,p.y,dim(p)[0]*.6+34).forEach(v=>{if(!p.hitset.has(v)){p.hitset.add(v);skHit(p,v,q.el,'act',q.d)}});G.sks.push({k:'trail',el:q.el,x:p.x,y:p.y,t:.7,T:.7,tk:9})}}else p.mvs=null}}
