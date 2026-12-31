// ===== 实战：27 个主动技能 + 60 个特殊能力 =====
// 规则和画面分开：V 是画面接口，没有画面时（测试、以后的服务器）所有调用都是空操作
let V27=new Proxy({},{get:()=>()=>({})}),XD=[];
const JOBS=[];                                   // 放出去以后自己运行的东西：漩涡、刺阵、小体、飞刺
const X27=f=>{if(XD.length<260)XD.push([f,CST||G.p])};       // 这一帧要画的
const job=g=>{if(JOBS.length<220)JOBS.push([g,CST||G.p])},later27=(t,f)=>job(function*(){let u=0;while(u<t)u+=yield;f()}());
function*tw7(d,f){let u=0;while(u<d){u+=yield;f(Math.min(1,u/d))}}
const io7=k=>k<.5?2*k*k:1-2*(1-k)*(1-k),out7=k=>1-(1-k)**3;
// 等级和路线：玩家用自己的，AI 用它那一种的
const lvU=u=>u.player?u.lv:u.cp,pth=u=>u.player?u.path:u.K.rt||[];
const sk27=u=>{const l=pth(u);if(lvU(u)<10||l.length<3)return null;if(u._kp!==l){u._kp=l;u._kk=skillKey(l)}return u._kk},lv27=u=>Math.max(1,Math.min(11,Math.floor(lvU(u)/10)));
// 已获得的特殊能力：30、60、90 级各一个
function sp27(p){const l=pth(p),n=Math.min(3,Math.floor(lvU(p)/30)),k=l.length+'_'+n;if(p._spk!==k||p._spp!==l||!p._sp){p._spk=k;p._spp=l;p._sp=new Set(n?specials(l).slice(0,n).map(s=>s.k):[])}return p._sp}
const has=(p,k)=>!!p&&(p.player||p.cp>=30)&&sp27(p).has(k);
const cd27=p=>{const k=sk27(p);return k?SKILLS[k][3]*CDF(lv27(p))*(has(p,'鞭毛3')?.75:1):1};
const tough7=v=>v.player?.5:v.kind==='lord'?.3:(CST||G.p)&&gapOf(v,CST||G.p)>=4?.35:1;
const stun7=(v,t)=>{if(v.player){if(G.t<(v.si||0)||v.run7)return;v.si=G.t+t*.5+1.6} // 玩家被定住后，有一小段时间不会再被定
 v.stun=Math.max(v.stun,t*tough7(v));if(tough7(v)===1)halt(v)};
const push7=(v,a,k)=>{const q=k*(v.kind==='lord'?.2:tough7(v));v.vx+=Math.cos(a)*q;v.vy+=Math.sin(a)*q};
const angTo=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),heal7=(p,k)=>{p.hp=Math.min(p.mhp,p.hp+p.mhp*k)};
// 持续掉血：同一种只保留一份，再中就重新计时
function dot7(v,id,t,total){v.d7=v.d7||{};v.d7[id]={t,k:.5,d:total*.5/t,by:CST||G.p}}
const boom7=(x,y,r,big=1)=>{V27.shock(x,y,r);emit('boom',{x,y,r,big,ai:!!CST&&!CST.player})};
// 命中：f=这一下占技能总伤害的几成；同一次施放对同一个敌人最多打满 cap
function H7(c,v,f,a,kb=60,o={}){const p=c.p;if(v.dead||p.dead)return 0;const s=c.sum.get(v)||0;f=Math.min(f,c.cap-s);if(f<=.004)return 0;c.sum.set(v,s+f);const first=!s;a=a??angTo(p,v);
 let m=c.mul;if(has(p,'甲片3')&&v.cp<p.cp)m*=1.5;if(has(p,'透明膜3')&&!v.player&&(v.seen<=0||v.tgt!==p&&v.flee!==p))m*=1.5;if(has(p,'触须2')&&Math.cos(angd(v.a,angTo(v,p)))<-.2)m*=1.4;
 if(has(p,'钩爪0')){if(G.t-(v.ript||-9)>6)v.rip=0;m*=1+.15*Math.min(4,v.rip||0);v.rip=(v.rip||0)+1;v.ript=G.t}
 if(v.hp<v.mhp*.5)m*=1+V(p,'exe');if(Math.random()<V(p,'crit'))m*=2;
 const d=c.D*f*m,h0=v.hp,x=v.x,y=v.y;hurt(v,p,d,{flat:1,sk:1,prc:has(p,'尖刺3')});const real=Math.max(0,h0-Math.max(0,v.hp));push7(v,a,kb*4);V27.impact(x-Math.cos(a)*dim(v)[0]*.4,y-Math.sin(a)*dim(v)[0]*.4,a,f);c.last=[x,y];c.at.push([x,y]);if(c.at.length>8)c.at.shift();
 sp7hit(c,v,a,f,d,real,first,x,y);return d}
const sub7=(c,v,k)=>{if(!v.dead&&!c.p.dead)hurt(v,c.p,c.D*k,{flat:1,sk:1})},around=(v,r,n,x=v.x,y=v.y)=>foes(x,y,r).filter(u=>u!==v).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,n);
function sp7hit(c,v,a,f,d,real,first,x,y){const p=c.p,S=sp27(p),on=k=>S.has(k),al=!v.dead;if(!S.size)return;
 if(on('吸盘0')&&c.heal<.25){const k=Math.min(.25-c.heal,real*.2/p.mhp);c.heal+=k;heal7(p,k);V27.motes({x,y},p,3,'r')}
 if(first){
  if(on('尖刺0')){V27.sp('尖刺0',x,y,a);for(const u of foes(x+Math.cos(a)*130,y+Math.sin(a)*130,70))if(u!==v)sub7(c,u,.5)}
  if(on('尖刺2')){V27.sp('尖刺2',x,y,a);for(const u of around(v,150,3,x,y))sub7(c,u,.2)}
  if(on('触须1')){for(const u of around(v,260,2,x,y)){V27.link(x,y,u.x,u.y);sub7(c,u,f*.5)}}
  if(on('电囊0')){let q=[x,y];for(const u of around(v,300,3,x,y)){V27.zap(q[0],q[1],u.x,u.y);q=[u.x,u.y];sub7(c,u,.25)}}
  if(on('再生泡0')&&c.gr<5){c.gr++;heal7(p,.03);V27.motes({x,y},p,3,'g')}
  if(on('再生泡1')&&al){V27.sp('再生泡1',x,y,a,v);later27(3,()=>{if(v.dead)return;boom7(v.x,v.y,130,.4);for(const u of foes(v.x,v.y,120))sub7(c,u,.3)})}
  if(on('吸盘3'))pool7(c,x,y,'s',3);if(on('毒腺1'))pool7(c,x,y,'a',3);if(on('电囊3'))pool7(c,x,y,'z',2);
  if(on('光器2'))later27(.2,()=>{if(c.sum.size===1&&!v.dead){V27.sp('光器2',v.x,v.y,a);sub7(c,v,.5)}});
  if(on('鞭毛0')){V27.sp('鞭毛0',x,y,a);for(const u of foes(x,y,230)){const q=u.kind==='lord'?.15:tough7(u);u.vx+=(x-u.x)*3*q;u.vy+=(y-u.y)*3*q}}}
 if(al){
  if(on('钩爪1')&&first&&tough7(v)===1){V27.link(p.x,p.y,v.x,v.y);const m=mouth(p);v.vx=(m.x-v.x)*4;v.vy=(m.y-v.y)*4}
  if(on('钩爪2')&&v.kind!=='lord'&&!v.player&&v.hp<v.mhp*.2){V27.sp('钩爪2',v.x,v.y,a);hurt(v,p,v.mhp*9,{flat:1,sk:1,prc:1})}
  if(on('钩爪3')&&first){stun7(v,1);V27.sp('钩爪3',v.x,v.y,a,v)}if(on('触须0')&&first){stun7(v,.6);V27.sp('触须0',v.x,v.y,a,v)}
  if(on('吸盘2')&&first){v.slow=Math.max(v.slow,3);p.b7=Math.max(p.b7||0,3);V27.motes({x,y},p,3,'b')}
  if(on('甲片0')&&first){push7(v,a,900);V27.sp('甲片0',x,y,a)}
  if(on('毒腺3')){v.weak=4;V27.sp('毒腺3',x,y,a,v)}if(on('羽尾1')&&first){stun7(v,.8);V27.sp('羽尾1',x,y,a)}
  if(on('羽尾0')&&first){if(v.chl>0){v.chl=0;stun7(v,1);v.ice=tough7(v);v.slow=Math.max(v.slow,1.5)}else{v.chl=9;v.slow=Math.max(v.slow,1)}}
  if(on('尖刺1'))dot7(v,'r',4,c.D*.4);if(on('毒腺0'))dot7(v,'g',6,c.D*.5);if(on('光器0')){dot7(v,'f',3,c.D*.35);if(first)later27(.6,()=>{for(const u of around(v,150,1))dot7(u,'f',3,c.D*.35)})}}
 if(v.dead&&!v.k7){v.k7=1;if(on('吸盘1')){p.acd.act=Math.max(0,(p.acd.act||0)-2);V27.motes({x,y},p,4,'b')}
  if(on('毒腺2')){V27.sp('毒腺2',x,y,a);boom7(x,y,190,.5);for(const u of foes(x,y,180))if(u!==v)sub7(c,u,.5)}
  if(on('再生泡3'))for(const u of around(v,300,2,x,y)){V27.link(x,y,u.x,u.y);sub7(c,u,.15);if(v.d7)for(const k in v.d7)u.d7={...u.d7,[k]:{...v.d7[k],k:.5}};if(v.slow>0)u.slow=Math.max(u.slow,1.5)}}}
// 地上的一滩：s 黏液（变慢） a 酸（掉血） z 电圈（掉血）
function pool7(c,x,y,k,T){if((c.pl=(c.pl||0)+1)>3)return;V27.pool(x,y,k,T);job(function*(){let t=0,n=0;while(t<T){t+=yield;if((n-=1/60)<=0){n=.5;for(const v of foes(x,y,72)){if(k==='s')v.slow=Math.max(v.slow,1);else sub7(c,v,k==='a'?.09:.12)}}}}())}
// 飞出去的东西
function pro7(c,o){job(function*(){let{x,y,a,sp,len,f}=o,g=0,hit=new Set(),r=o.r||16,s=o.s||.6;const tr=[];while(g<len){const dt=yield;if(o.home&&!o.home.dead)a+=clamp(angd(a,angTo({x,y},o.home)),-7*dt,7*dt);const d=sp*dt;g+=d;x+=Math.cos(a)*d;y+=Math.sin(a)*d;tr.push(x,y);if(tr.length>16)tr.splice(0,2);X27(()=>V27.dart(x,y,a,s,tr,o.spr));
  for(const v of foes(x,y,r))if(!hit.has(v)){hit.add(v);o.plain?sub7(c,v,f):H7(c,v,f,a,o.kb??40);if(!o.pierce)return}}}())}
// ---- 冲刺：带无敌，沿途打中 ----
function*rush7(c,a,dist,t,o={}){const p=c.p,seen=o.seen||new Set();let u=0;p.fa=a;while(u<t){const dt=yield;u+=dt;const v=dist/t*(o.flat?1:1.5-Math.min(1,u/t));p.mv=[Math.cos(a)*v,Math.sin(a)*v];p.inv=Math.max(p.inv,.12);p.sx=1.16;p.sy=.88;V27.ghost(p);o.on&&o.on(u/t);for(const e of foes(p.x+Math.cos(a)*dim(p)[0]*.6,p.y+Math.sin(a)*dim(p)[0]*.6,(o.r||30)+dim(p)[1]*.6))if(!seen.has(e)){seen.add(e);o.hit?o.hit(e):H7(c,e,o.f||1,a+(((e.x-p.x)*-Math.sin(a)+(e.y-p.y)*Math.cos(a))>0?.6:-.6),o.kb??70)}if(o.stop&&o.stop())break}p.mv=null;p.sx=p.sy=1;p.vx*=.35;p.vy*=.35;V27.wake(p,a,dist)}
function*hold7(c,t,f,slow=.35){const p=c.p;yield*tw7(t,k=>{p.slow7=slow;f&&f(k)});p.slow7=0}
// 瞄准：推着摇杆时，只在推的方向附近找目标，没有就直着打；没推摇杆才自动找最近的
const tgt7=(c,r,w=.75)=>{let b=null,bs=1e9;for(const v of foes(c.p.x,c.p.y,r)){const q=Math.abs(angd(c.dir,angTo(c.p,v)));if(c.st&&q>w)continue;const s=dst(c.p,v)+(c.st?q*160:0);if(s<bs){bs=s;b=v}}return b};
const aim7=(c,r)=>{const v=tgt7(c,r);return v?angTo(c.p,v):c.dir};
const L7={
'000':function*(c){const p=c.p;yield*tw7(.18,k=>{p.sx=1-.25*k});let a=c.dir,r=p.a,n=0,tk=0;const T=1.35;while(n<T){const dt=yield;n+=dt;if(Math.hypot(p.mx,p.my)>.1)a+=clamp(angd(a,Math.atan2(p.my,p.mx)),-4.5*dt,4.5*dt);p.mv=[Math.cos(a)*560,Math.sin(a)*560];p.inv=Math.max(p.inv,.12);r+=dt*20;p.fa=r;p.sx=.75;const B=dim(p)[0]*.75+14,rr=r;X27(()=>V27.ball(p.x,p.y,B,rr));if((tk-=dt)<=0){tk=.2;V27.puff(p.x-Math.cos(a)*B,p.y-Math.sin(a)*B,.4);for(const v of foes(p.x,p.y,B+18))H7(c,v,.36,angTo(p,v),40)}}p.fa=a;p.a=a;boom7(p.x,p.y,130,.4)},
'001':function*(c){const p=c.p,n=16+2*c.l,B=dim(p)[0]*.6;yield*hold7(c,.28,k=>{p.sx=p.sy=1+.15*k;X27(()=>V27.spikes(p.x,p.y,B,16,k*.8,p.a,.4))});p.sx=p.sy=1;boom7(p.x,p.y,220,1);for(let w=0;w<2;w++){for(let i=0;i<n;i++){const a=(i+w*.5)*TAU/n+p.a;pro7(c,{x:p.x+Math.cos(a)*B*.6,y:p.y+Math.sin(a)*B*.6,a,sp:800,len:360*c.rg,f:.5,s:w?.4:.55,r:20})}if(!w)yield*tw7(.16,()=>{})}},
'002':function*(c){const p=c.p,T=foes(p.x,p.y,300*c.rg).slice(0,8);let g=0;const arms=()=>{for(const e of T)if(!e.dead)V27.arm(p.x,p.y,e.x,e.y,g,e.id)};yield*hold7(c,.2,k=>{g=k;X27(arms)});yield*hold7(c,.4,()=>{for(const e of T)if(!e.dead){const h=angTo(p,e)+.03,d=dst(p,e),q=tough7(e),m=dim(p)[1]+dim(e)[1]+16;stun7(e,.3);if(d>m){const s=Math.min(d-m,(d-m)*.13*q);e.x-=Math.cos(h)*s;e.y-=Math.sin(h)*s}}X27(arms)});
  for(let j=0;j<3;j++){for(const e of T)if(dst(p,e)<260)H7(c,e,.34,null,0);emit('boom',{ai:!!CST&&!CST.player,x:p.x,y:p.y,r:140,big:.3});yield*hold7(c,.17,k=>{p.sx=p.sy=1+.1*Math.sin(k*Math.PI);for(const e of T)stun7(e,.2);X27(arms);X27(()=>V27.coil(p.x,p.y,dim(p)[0]+20,k))})}p.sx=p.sy=1;for(const e of T)push7(e,angTo(p,e),420);boom7(p.x,p.y,190,.5)},
'010':function*(c){const p=c.p;yield*hold7(c,.1,k=>{p.sx=1-.14*k});yield*rush7(c,c.dir,540*c.rg,.34,{f:1,on:()=>X27(()=>V27.lance(p.x,p.y,c.dir,dim(p)[0]))});emit('boom',{ai:!!CST&&!CST.player,x:p.x,y:p.y,r:90,big:.4})},
'011':function*(c){const p=c.p,a=aim7(c,760);yield*hold7(c,.3,k=>{p.fa=a;X27(()=>V27.hold(p.x,p.y,a,dim(p)[0],k))});emit('boom',{ai:!!CST&&!CST.player,x:p.x,y:p.y,r:100,big:.5});p.vx-=Math.cos(a)*260;p.vy-=Math.sin(a)*260;pro7(c,{x:p.x+Math.cos(a)*dim(p)[0],y:p.y+Math.sin(a)*dim(p)[0],a,sp:1150,len:860*c.rg,f:1,s:1.5,r:34,pierce:1,kb:100})},
'012':function*(c){const p=c.p;for(let j=0;j<3;j++){const a=Math.hypot(p.mx,p.my)>.1?Math.atan2(p.my,p.mx):aim7({...c,st:0},420);yield*rush7(c,a,215*c.rg,.15,{f:.4,kb:50});V27.stab(p.x,p.y,a,dim(p)[0]);yield*tw7(.07,()=>{})}},
'020':function*(c){const p=c.p,n=6+Math.floor(c.l/3),B=dim(p)[0]*.7;yield*hold7(c,.3,k=>X27(()=>V27.quills(p.x,p.y,p.a,B,n,k)),.7);const T=foes(p.x,p.y,620*c.rg).sort((a,b)=>dst(p,a)-dst(p,b)).slice(0,Math.min(n,4));for(let i=0;i<n;i++){const a=p.a+Math.PI+(i/(n-1)-.5)*2.6;pro7(c,{x:p.x+Math.cos(a)*B,y:p.y+Math.sin(a)*B,a:p.a+(a-p.a-Math.PI)*-.7,sp:640,len:900*c.rg,f:.34,s:.55,r:18,home:T.length?T[i%T.length]:null});yield*tw7(.05,()=>{})}},
'021':function*(c){const p=c.p,R=(dim(p)[0]*.8+85)*c.rg,a0=p.a;let tk=0;yield*tw7(.7,k=>{p.slow7=.75;const a=a0+TAU*2.5*io7(k);p.fa=a;X27(()=>V27.saw(p.x,p.y,a,R+40,1-Math.abs(k*2-1)**3));if(k>=tk){tk+=.24;for(const v of foes(p.x,p.y,R))H7(c,v,.25,null,14)}});p.slow7=0;p.fa=a0;for(const v of foes(p.x,p.y,R))push7(v,angTo(p,v),420)},
'022':function*(c){const p=c.p,a=aim7(c,420),R=200*c.rg,x=p.x+Math.cos(a)*(R*.75),y=p.y+Math.sin(a)*(R*.75);yield*hold7(c,.15,k=>{p.sx=1-.1*Math.sin(k*Math.PI)});V27.thorns(x,y,R,5);job(function*(){let t=0,n=.35;while(t<5){const dt=yield;t+=dt;if((n-=dt)<=0){n=.5;for(const v of foes(x,y,R-10)){H7(c,v,.14,null,0);v.slow=Math.max(v.slow,.6)}}}}())},
'100':function*(c){const p=c.p;c.cap=2.4;let r=p.a;p.curl=c;p.c7={};yield*tw7(2.5,k=>{p.slow7=.35;p.inv=Math.max(p.inv,.12);p.sx=.72;r+=.03;const q=Math.min(1,k*9),R=dim(p)[0]*.62;X27(()=>V27.curl(p.x,p.y,R,r,q));for(const v of foes(p.x,p.y,R+14))if((v.wind>0||dst(v,p)<R+dim(v)[1]+20)&&!(G.t-(p.c7[v.id]||-9)<.5)){p.c7[v.id]=G.t;V27.parry(p.x,p.y,R+34,angTo(p,v));H7(c,v,.8,null,130);v.rec=Math.max(v.rec,.5)}});p.curl=null;p.slow7=0;p.sx=1;boom7(p.x,p.y,170,.6)},
'101':function*(c){const p=c.p,a=c.dir,got=[];yield*hold7(c,.12,k=>{p.sx=1-.12*k});yield*rush7(c,a,600*c.rg,.62,{flat:1,r:44,hit:e=>{H7(c,e,.4,a,0);if(tough7(e)===1&&got.length<7)got.push(e)},on:()=>{const l=dim(p)[0];got.forEach((e,i)=>{if(e.dead)return;const o=((i%3)-1)*dim(p)[1]*1.1,x=p.x+Math.cos(a)*(l+dim(e)[1]+20)-Math.sin(a)*o,y=p.y+Math.sin(a)*(l+dim(e)[1]+20)+Math.cos(a)*o;e.x+=(x-e.x)*.4;e.y+=(y-e.y)*.4;stun7(e,.25)});X27(()=>V27.plow(p.x,p.y,a,l,dim(p)[1]))}});const x=p.x+Math.cos(a)*dim(p)[0],y=p.y+Math.sin(a)*dim(p)[0];boom7(x,y,170,.8);for(const e of foes(x,y,120))H7(c,e,.6,angTo({x:p.x-Math.cos(a)*60,y:p.y-Math.sin(a)*60},e),150)},
'102':function*(c){const p=c.p,x=p.x,y=p.y,a0=p.a,h={x,y};V27.husk(x,y,p,1.7);for(const v of foes(x,y,560)){if(v.player)continue;if(v.tgt===p||v.tgt===null&&v.K.eat==='meat'){if(v.kind!=='lord')v.tgt=null;v.lure={x,y,t:1.6};v.flee=null}}p.hide=1.6;const mv=Math.hypot(p.mx,p.my)>.1?c.dir:p.a+Math.PI;yield*rush7(c,mv,300*c.rg,.2,{r:-99,hit:()=>{}});heal7(p,.15);V27.motes({x:p.x,y:p.y},p,8,'g');later27(1.5,()=>{boom7(x,y,200,.7);V27.shards(x,y);for(const v of foes(x,y,175*c.rg))H7(c,v,1,angTo(h,v),110)})},
'110':function*(c){const p=c.p;{const m=p.player?shieldAmt(p,c.l):p.mhp*.35;p.sh7={hp:m,m}};let r=0,t=0,q=0;job(function*(){while(t<6&&p.sh7&&p.sh7.hp>0&&!p.dead){const dt=yield;t+=dt;r+=dt*.5;q=Math.min(1,t*4);const k=p.sh7?1-p.sh7.hp/p.sh7.m:1,R=dim(p)[0]+26,rr=r,qq=q;X27(()=>V27.dome(p.x,p.y,R,rr,qq,k))}if(p.dead)return;p.sh7=null;boom7(p.x,p.y,260*c.rg,1);V27.shards(p.x,p.y);for(const v of foes(p.x,p.y,235*c.rg))H7(c,v,1,null,130)}());yield},
'111':function*(c){const p=c.p,a0=p.a,R=(dim(p)[0]+130)*c.rg,seen=new Set();yield*hold7(c,.16,k=>{p.fa=a0+.5*k});yield*tw7(.3,k=>{p.slow7=.3;const g=io7(k)*TAU,a=a0+Math.PI-g;p.fa=a0+.5-g;X27(()=>V27.tail(p.x,p.y,a,R));for(const v of foes(p.x,p.y,R-30))if(!seen.has(v)&&(((a0+Math.PI-angTo(p,v))%TAU+TAU)%TAU)<=g+.1){seen.add(v);H7(c,v,1,angTo(p,v)-.5,150)}});p.slow7=0;p.fa=a0;emit('boom',{ai:!!CST&&!CST.player,x:p.x,y:p.y,r:R,big:.7})},
'112':function*(c){const p=c.p;let got=0;yield*hold7(c,.08,k=>{p.sx=1-.14*k});yield*rush7(c,c.dir,290*c.rg,.2,{r:36,hit:e=>{got=1;H7(c,e,1,c.dir,170);stun7(e,1.2);V27.sp('stun',e.x,e.y,0,e)},on:()=>X27(()=>V27.shieldFront(p.x,p.y,c.dir,dim(p)[0])),stop:()=>got});if(got)boom7(p.x+Math.cos(c.dir)*dim(p)[0],p.y+Math.sin(c.dir)*dim(p)[0],150,1)},
'120':function*(c){const p=c.p,e=tgt7(c,400*c.rg,1.2);if(!e){c.miss=1;return}let g=0,w=0;const rope=()=>V27.rope(p.x,p.y,e.x,e.y,g,w,dim(e)[1]+16);yield*hold7(c,.15,k=>{g=k;X27(rope)},.6);for(let j=0;j<5&&!e.dead;j++){H7(c,e,.2,null,0);yield*hold7(c,.38,k=>{w=Math.min(1,j+k*3);stun7(e,.4);e.sq=Math.max(e.sq||0,.4);if(tough7(e)===1){const d=dst(p,e),m=dim(p)[0]+dim(e)[1]+24;if(d>m){const h=angTo(p,e);e.x-=Math.cos(h)*(d-m)*.08;e.y-=Math.sin(h)*(d-m)*.08}e.vx=e.vy=0}X27(rope)},.6)}},
'121':function*(c){const p=c.p,tk={};let f=0;yield*tw7(3,()=>{p.b8=1;const v=Math.hypot(p.mx,p.my)>.1?1:0;if(!v){p.mx=Math.cos(p.a);p.my=Math.sin(p.a)}if(++f%6===0){V27.steps(p.x,p.y,p.a,dim(p)[1]);V27.ghost(p)}X27(()=>V27.legs(p.x,p.y,p.a,dim(p)[0],dim(p)[1]));for(const e of foes(p.x,p.y,dim(p)[1]+20))if(G.t-(tk[e.id]||-9)>.5){tk[e.id]=G.t;H7(c,e,.34,p.a+1.2,40)}});p.b8=0},
'122':function*(c){const p=c.p,got=new Set(),L=440*c.rg;yield*tw7(1.6,k=>{p.slow7=.45;const m=mouth(p),a=p.a;X27(()=>V27.suck(m.x,m.y,a,L,Math.min(1,k*6,(1-k)*6)));for(const e of foes(m.x,m.y,L)){if(got.has(e))continue;const h=angTo(m,e);if(Math.abs(angd(a,h))>.75&&dst(m,e)>90)continue;const d=Math.max(1,dst(m,e)-dim(e)[1]),q=tough7(e);e.x-=Math.cos(h)*(2+5*k)*q;e.y-=Math.sin(h)*(2+5*k)*q;stun7(e,.2);if(d<46){got.add(e);H7(c,e,1,a,0);heal7(p,.05);p.gulp=1;V27.motes(e,p,4,'g')}}});p.slow7=0;const m=mouth(p);for(const e of foes(m.x,m.y,L*.8))if(!got.has(e)&&Math.abs(angd(p.a,angTo(m,e)))<.75)H7(c,e,.5,p.a,20)},
'200':function*(c){const p=c.p,R=200*c.rg;for(let n=0;n<2;n++){yield*hold7(c,.12,k=>X27(()=>V27.whips(p.x,p.y,p.a,dim(p)[0],R,.25*k,0)),.7);const a=p.a;for(const v of foes(p.x,p.y,R)){const s=Math.sin(angd(a,angTo(p,v)));H7(c,v,Math.abs(s)>.35?.5:.3,a+Math.sign(s)*Math.PI/2,80)}for(const s of[-1,1])V27.shock(p.x-Math.sin(a)*s*R*.8,p.y+Math.cos(a)*s*R*.8,95);emit('boom',{ai:!!CST&&!CST.player,x:p.x,y:p.y,r:R,big:.45});yield*hold7(c,.16,k=>X27(()=>V27.whips(p.x,p.y,p.a,dim(p)[0],R,.25+.75*out7(k),1-k)),.7)}},
'201':function*(c){const p=c.p,a=aim7(c,460),R=215*c.rg;let x=p.x+Math.cos(a)*90,y=p.y+Math.sin(a)*90;const x1=p.x+Math.cos(a)*270,y1=p.y+Math.sin(a)*270,r0=p.a;yield*tw7(.22,k=>{p.fa=r0-TAU*k});p.fa=r0;job(function*(){let t=0,n=.4;while(t<3.4){const dt=yield;t+=dt;x+=(x1-x)*.08;y+=(y1-y)*.08;const q=Math.min(1,t*3),al=Math.min(1,(3.4-t)*4);X27(()=>V27.vortex(x,y,R*q,al));for(const v of foes(x,y,R*1.15)){const d=Math.hypot(v.x-x,v.y-y)||1,f=(v.kind==='lord'?50:tough7(v)*300)*dt*(d<50?.1:1);v.x+=-(v.x-x)/d*f-(v.y-y)/d*f*.8;v.y+=-(v.y-y)/d*f+(v.x-x)/d*f*.8;v.slow=Math.max(v.slow,.3)}if((n-=dt)<=0){n=.4;for(const v of foes(x,y,R))H7(c,v,.14,null,0)}}boom7(x,y,R,.5);for(const v of foes(x,y,R))push7(v,angTo({x,y},v),380)}())},
'202':function*(c){const p=c.p,a=aim7(c,460);for(let n=0;n<3;n++){const x=p.x,y=p.y,b=a,seen=new Set();yield*hold7(c,.13,k=>{p.fa=b+(n%2?-.25:.25)*Math.sin(k*Math.PI)},.5);job(function*(){let t=0;while(t<.75){t+=yield;const k=t/.75,r=60+400*c.rg*out7(k);X27(()=>V27.crest(x,y,b,r,1-k));for(const v of foes(x,y,r))if(!seen.has(v)&&Math.abs(angd(b,angTo({x,y},v)))<.95){seen.add(v);H7(c,v,.34,angTo({x,y},v),70)}}}())}p.fa=a},
'210':function*(c){const p=c.p,R=270*c.rg;yield*hold7(c,.32,k=>{p.sx=p.sy=1+.12*k;X27(()=>V27.fluke(p.x,p.y,p.a,dim(p)[0],.7+.6*k))},.25);p.sx=p.sy=.88;const x=p.x-Math.cos(p.a)*60,y=p.y-Math.sin(p.a)*60;boom7(x,y,R+50,1.5);V27.cracks(x,y,R);for(const v of foes(p.x,p.y,R)){H7(c,v,1,null,70);stun7(v,1);V27.sp('stun',v.x,v.y,0,v)}yield*tw7(.25,k=>{p.sx=p.sy=.88+.12*k;X27(()=>V27.fluke(p.x,p.y,p.a,dim(p)[0],1-k*.9))})},
'211':function*(c){const p=c.p,v=tgt7(c,560*c.rg),a=v?angTo(p,v):c.dir,d=v?clamp(dst(p,v)-20,150,560*c.rg):420;yield*hold7(c,.3,k=>{p.fa=a;p.sx=1-.38*k;p.sy=1+.14*k;X27(()=>V27.spring(p.x,p.y,a,dim(p)[0],k))},.1);yield*rush7(c,a,d,.2,{r:-99,hit:()=>{}});boom7(p.x,p.y,245*c.rg,1.3);V27.rays(p.x,p.y,220*c.rg);for(const e of foes(p.x,p.y,205*c.rg))H7(c,e,1,null,130)},
'212':function*(c){const p=c.p,n=Math.min(5,2+Math.ceil(c.l/3)),B=[];yield*hold7(c,.3,k=>{p.sy=1+.1*Math.sin(k*20)*k},.6);p.sy=1;for(let i=0;i<n;i++){const a=p.a+(i-(n-1)/2)*.8;B.push({x:p.x+Math.cos(a)*50,y:p.y+Math.sin(a)*50,a,ph:i*2,cd:.2,T:null})}V27.bubbles(p.x,p.y,14,80);c.cap=1.3;job(function*(){let t=0;while(t<8&&!p.dead){const dt=yield;t+=dt;const al=Math.min(1,(8-t)*3);for(const[i,b]of B.entries()){if(!b.T||b.T.dead||dst(p,b.T)>620||(c.sum.get(b.T)||0)>=1.29)b.T=foes(p.x,p.y,480).filter(v=>(c.sum.get(v)||0)<1.29).sort((u,v)=>Math.hypot(u.x-b.x,u.y-b.y)-Math.hypot(v.x-b.x,v.y-b.y))[i%2]||nearFoe(p.x,p.y,380);b.cd-=dt;const o=b.T||{x:p.x+Math.cos(t*2+i*TAU/n)*120,y:p.y+Math.sin(t*2+i*TAU/n)*120},h=angTo(b,o)+(b.T&&b.cd>0?2:0);b.a+=clamp(angd(b.a,h),-8*dt,8*dt);const v=b.T?(b.cd>0?230:350):190;b.x+=Math.cos(b.a)*v*dt;b.y+=Math.sin(b.a)*v*dt;b.ph+=dt*18;if(b.T&&b.cd<=0&&segd(b.T,b.x,b.y)<20){b.cd=.65;H7(c,b.T,.13,h,14)}}X27(()=>{for(const b of B)V27.mini(b.x,b.y,b.a,p.s*.42,b.ph,al)})}}())},
'220':function*(c){const p=c.p,e=tgt7(c,330,1.2),a=e?angTo(p,e):c.dir,r=165*c.rg,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r,T=.6;let u=0;while(u<T){const dt=yield;u+=dt;const k=Math.min(1,u/T),b=a+Math.PI+TAU*1.5*io7(k),tx=x+Math.cos(b)*r,ty=y+Math.sin(b)*r;p.mv=[(tx-p.x)/dt,(ty-p.y)/dt];p.fa=b+Math.PI/2;p.inv=Math.max(p.inv,.12);p.sx=1.12;V27.ghost(p);X27(()=>V27.circle(x,y,r,b,k));for(const v of foes(x,y,r)){const h=angTo({x,y},v),d=Math.hypot(v.x-x,v.y-y);if(d>r*.55&&tough7(v)===1){v.x-=Math.cos(h)*3;v.y-=Math.sin(h)*3}v.slow=Math.max(v.slow,.4)}}p.mv=null;p.sx=1;p.vx=p.vy=0;V27.slashes(x,y,r);emit('boom',{x,y,r,big:.9,ai:!!CST&&!CST.player});for(const v of foes(x,y,r+10))H7(c,v,1,angTo({x,y},v),80)},
'221':function*(c){const p=c.p,e=tgt7(c,460*c.rg,1);V27.bubbles(p.x,p.y,18,80);V27.puff(p.x,p.y,.8);p.inv=Math.max(p.inv,.5);p.al=.1;yield*tw7(.12,()=>{});const x0=p.x,y0=p.y;if(e&&!e.dead){const d=dim(e)[0]+dim(p)[0]*.8;p.x=e.x-Math.cos(e.a)*d;p.y=e.y-Math.sin(e.a)*d;p.fa=e.a}else{p.x+=Math.cos(c.dir)*260;p.y+=Math.sin(c.dir)*260;p.fa=c.dir}const q=Math.hypot(p.x,p.y);if(q>WORLD-40){p.x*=(WORLD-40)/q;p.y*=(WORLD-40)/q}p.vx=p.vy=0;V27.streak(x0,y0,p.x,p.y);yield*tw7(.08,k=>{p.al=k});p.al=1;if(e&&!e.dead){V27.cross(e.x,e.y,e.a);emit('boom',{ai:!!CST&&!CST.player,x:e.x,y:e.y,r:110,big:.9});H7(c,e,1,e.a,60)}yield*tw7(.08,()=>{})},
'222':function*(c){const p=c.p,a0=aim7(c,620),e0=tgt7(c,620,1);yield*hold7(c,.2,k=>{p.fa=undefined;p.want=a0;const m=mouth(p);X27(()=>V27.charge(m.x,m.y,k))},.2);let n=.02;const L=680*c.rg;yield*tw7(.8,k=>{p.slow7=.7;p.tr7=.45;p.jt7=.1;{let e=e0&&!e0.dead?e0:null;if(!e){let b=1e9;for(const v of foes(p.x,p.y,L)){const d=dst(p,v);if(d<b){b=d;e=v}}}if(e){const d=angd(p.a,angTo(p,e)),q=(p.player?6:1.5)/60;p.fa=p.a+Math.max(-q,Math.min(q,d))}}const m={x:p.x+Math.cos(p.a)*dim(p)[0]*.8,y:p.y+Math.sin(p.a)*dim(p)[0]*.8},a=p.a,l=L*Math.min(1,k*7);X27(()=>V27.jet(m.x,m.y,a,l,Math.min(1,(1-k)*7)));p.vx-=Math.cos(a)*6;p.vy-=Math.sin(a)*6;if((n-=1/60)<=0){n=.115;const q=Math.cos(a),s=Math.sin(a);for(const v of foes(m.x+q*l/2,m.y+s*l/2,l/2+30)){const dx=v.x-m.x,dy=v.y-m.y,t=dx*q+dy*s;if(t>-dim(p)[0]-dim(v)[0]*.6&&t<l+30&&Math.abs(dy*q-dx*s)<34+dim(v)[1]*.8)H7(c,v,.17,a,70)}}});p.slow7=0;p.tr7=0;p.fa=undefined}};
// ---- 施放 ----
function ready27(p){return(p.acd.act||0)<=0}
function clear7(p){p.mv=null;p.fa=undefined;p.sx=p.sy=1;p.al=1;p.slow7=0;p.b8=0;p.tr7=0;p.curl=null}
// AI 的一次技能伤害 = 攻击 × 技能倍数 × AIK。AI 的攻击本来就随地图涨，所以不再乘技能等级
const AIK=.5;
function cast27(p,ax=0,ay=0){const c0=CST;CST=p;try{return cast27_(p,ax,ay)}finally{CST=c0;V27.use(G.p)}}
function cast27_(p,ax,ay){const k=sk27(p);if(!k||p.dead||p.run7||p.stun>.05)return false;const two=has(p,'鞭毛1');
 if(!ready27(p)){if(two&&!p.two7)p.two7=1;else return false}else{if(two)p.two7=0;p.acd.act=cd27(p)}
 if(p.by){p.by.grab=null;p.by.rec=.5;p.by=null}p.wind=p.rec=0;const l=lv27(p),S=SKILLS[k],dir=Math.hypot(ax,ay)>.1?Math.atan2(ay,ax):p.a;p.n7=(p.n7||0)+1;let mul=1;
 if(has(p,'电囊1')){const q=Math.min(1,(p.trv||0)/2400);mul*=1+.6*q;p.trv=0;if(q>.3)V27.sp('电囊1',p.x,p.y,0,p)}if(has(p,'电囊2')&&p.n7%3===0){mul*=2;V27.sp('电囊2',p.x,p.y,0,p)}if(has(p,'光器3')&&Math.random()<.2){mul*=2;V27.sp('光器3',p.x,p.y,0,p)}
 const c={p,k,l,dir,st:Math.hypot(ax,ay)>.1,D:p.player?atk(p)*skillPow(S,l)*subMul(p,k):atk(p)*S[2]*AIK*(p.kind==='lord'?.85:1),rg:has(p,'触须3')?1.3:1,mul,cap:1,sum:new Map(),at:[],heal:0,gr:0,x0:p.x,y0:p.y};V27.begin(p,k,[...sp27(p)]);
 if(has(p,'透明膜1')){const x=p.x,y=p.y;V27.echo(x,y,p,1);later27(1,()=>{boom7(x,y,200,.4);for(const v of foes(x,y,180))sub7(c,v,.3)})}
 if(has(p,'透明膜2')){V27.ink(p.x,p.y);for(const v of foes(p.x,p.y,280))if(!v.player&&v.kind!=='lord'&&tough7(v)===1){v.tgt=null;v.flee=p;v.fleeT=2;v.aim=0;halt(v)}}
 if(has(p,'光器1')){V27.sp('光器1',p.x,p.y,0,p);for(const v of foes(p.x,p.y,360)){v.cd=Math.max(v.cd,1.5);v.rec=Math.max(v.rec,v.kind==='lord'?0:.6);halt(v)}}
 if(has(p,'羽尾3')){const a=aim7(c,600);for(const o of[-.3,0,.3])pro7(c,{x:p.x,y:p.y,a:a+o,sp:620,len:560,f:.2,s:.7,r:18,spr:'$xfeather',pierce:1,plain:1})}
 p.run7=L7[k](c);p.c27=c;if(p.player)emit('cast3',{el:TREE[p.path[0].p].el,ac:S[1],k});return true}
function end27(p){const c=p.c27;p.run7=null;clear7(p);if(!c)return;p.c27=null;if(c.miss){p.acd.act=Math.min(p.acd.act,.6);p.two7=0;return}
 if(has(p,'甲片2')){p.hd7=2}if(has(p,'透明膜0')){p.hide=2;for(const v of G.us)if(v.tgt===p&&v.kind!=='lord')v.tgt=null}if(has(p,'再生泡2'))p.sym=5;if(has(p,'鞭毛2'))p.b9=3;
 const again=t=>later27(t,()=>{const P=c.at.length?c.at:[[p.x,p.y]],hs=new Set();for(const[x,y]of P){V27.shock(x,y,110);V27.puff(x,y,.5);for(const v of foes(x,y,95))hs.add(v)}emit('boom',{ai:!!CST&&!CST.player,x:P[0][0],y:P[0][1],r:130,big:.7});for(const v of hs)sub7(c,v,.4)});if(has(p,'甲片1'))again(1);
 if(has(p,'羽尾2')&&c.last){const[x0,y0]=c.last,seen=new Set();job(function*(){let t=0;while(t<.6){t+=yield;const q=io7(Math.min(1,t/.6)),x=x0+(p.x-x0)*q,y=y0+(p.y-y0)*q;X27(()=>V27.boomer(x,y));for(const v of foes(x,y,46))if(!seen.has(v)){seen.add(v);sub7(c,v,.5)}}}())}}
// 每一步：技能、放出去的东西、身体被动
function step27(dt){XD=[];const p=G.p;for(const v of G.us){for(const k of['weak','chl','ice'])if(v[k]>0)v[k]-=dt;if(v.d7){for(const k in v.d7){const q=v.d7[k],qb=q.by&&!q.by.dead?q.by:null;q.t-=dt;if((q.k-=dt)<=0){q.k=.5;V27.dotfx(v,k);if(qb)hurt(v,qb,q.d,{flat:1,dot:1});if(v.dead)break}if(q.t<=0)delete v.d7[k]}}if(v.lure&&(v.lure.t-=dt)<=0)v.lure=null}
 for(let i=JOBS.length-1;i>=0;i--){const[g,o]=JOBS[i];CST=o;V27.use(o);if(!p||!o||g.next(dt).done)JOBS.splice(i,1)}CST=null;V27.use(p);
 for(const u of G.us)if(!u.player)unit27(u,dt);if(!p)return;V27.use(p);unit27(p,dt)}
// 一个单位这一步的技能和身体能力：玩家和 AI 走同一段
function unit27(p,dt){if(p.dead||!G.p){if(p.run7){p.run7=null;clear7(p);p.c27=null}return}const ai=!p.player;if(ai&&p.cp<10)return;if(ai&&p.acd&&p.acd.act>0)p.acd.act-=dt*(1+V(p,'hst'));
 CST=p;if(p.run7){V27.use(p);if(p.run7.next(dt).done)end27(p)}
 for(const k of['jt7','hd7','hide','b7','b9','bk'])if(p[k]>0)p[k]-=dt;if(p.sym>0){p.sym-=dt;heal7(p,.02*dt);if(Math.random()<.2)V27.sp('再生泡2',p.x,p.y,0,p)}p.trv=Math.min(2400,(p.trv||0)+Math.hypot(p.vx,p.vy)*dt);
 if(p.player&&!p.live||ai&&(p.cp<30||dst(p,G.p)>1000)){CST=null;return}V27.use(p);p.tk=p.tk||{};const T=p.tk,ev=(k,t)=>{if(!has(p,k))return false;T[k]=(T[k]??t*.5)-dt;if(T[k]>0)return false;T[k]=t;return true},K=ai?.5:1;
 if(ev('透明膜4',10))p.wd=p.mhp*.2;if(ev('毒腺4',.5))for(const v of foes(p.x,p.y,110+70*p.s))hurt(v,p,atk(p)*.13*K,{flat:1,dot:1});
 if(ev('触须4',1.2)){const v=foes(p.x,p.y,90+90*p.s).find(v=>Math.cos(angd(p.a,angTo(p,v)))<-.1);if(v){p.whipT=.35;p.whipA=angTo(p,v);hurt(v,p,atk(p)*.8*K,{flat:1,sk:1})}}
 if(ev('电囊4',3)){const v=ai?p.tgt&&!p.tgt.dead&&dst(p,p.tgt)<360?p.tgt:null:nearFoe(p.x,p.y,360);if(v){V27.zap(p.x,p.y,v.x,v.y);stun7(v,.3);hurt(v,p,atk(p)*1.3*K,{flat:1,sk:1})}else T['电囊4']=.4}
 if(!ai&&has(p,'光器4'))for(const v of G.us)if(!v.dead&&!v.player&&v.K.eat==='plant'&&v.cp<=p.cp&&dst(v,p)<460){v.flee=null;v.fleeT=0;v.wa=angTo(v,p)}
 if(has(p,'再生泡4')&&!(p.rg7>0)&&p.hp<p.mhp*.25){p.rg7=40;heal7(p,.4);if(!ai)emit('saved');V27.sp('再生泡4',p.x,p.y,0,p)}if(p.rg7>0)p.rg7-=dt;CST=null}
// AI 什么时候放：目标在这个技能够得着的地方；先蓄力约半秒（身体发亮），看得见、来得及躲。同一时间最多两只
const AIR={roll:300,rush:430,volley:520,nova:200,beam:400,field:400,blink:430,shield:230,swarm:420};let aiT=0;
function aiCast(u,t){if(!t||t.dead||u.run7||u.cast||u.stun>0||u.by||u.grab||u.wind>0||!G.p||G.p.dead||!sk27(u))return false;u.acd=u.acd||{act:rnd(1,cd27(u))};if(u.acd.act>0||G.t<aiT||dst(u,G.p)>1000)return false;if(t.player?!t.live||t.inv>0:Math.random()<.97)return false;
 if(dst(u,t)>AIR[SKILLS[sk27(u)][1]]+dim(t)[0]*.5)return false;let n=0;for(const v of G.us)if(v.run7&&!v.player||v.cast&&v.cast.k==='s27')n++;if(n>=2)return false;aiT=G.t+.7;u.cast={k:'s27',t:.55,T:.55,tg:t};emit('cast',u);return true}
// 受伤时：护盾、硬化、尾幕、荆棘身、不倒；sim.js 的 hurt 会来问
function guard7(u,by,d,o){V27.use(u);if(u.hd7>0||u.jt7>0)d*=.5;if(has(u,'羽尾4')&&Math.cos(angd(u.a,angTo(u,by)))<-.2)d*=.5;if(u.sh7&&u.sh7.hp>0&&!o.dot){const a=Math.min(u.sh7.hp,d);u.sh7.hp-=a;d-=a;V27.parry(u.x,u.y,dim(u)[0]+40,angTo(u,by));u.player&&emit('guard',{el:'sonic'})}return d}
function thorn7(u,by,d,o){if(has(u,'尖刺4')&&!o.dot&&!o.th&&!by.dead){V27.sp('尖刺2',by.x,by.y,0);hurt(by,u,Math.min(d*.5,by.player?by.mhp*.12:1e9),{flat:1,sk:1,th:1})}}
function last7(u){if(u.hp<=0&&has(u,'甲片4')&&u.nd7!==G.map){u.nd7=G.map;u.hp=1;u.inv=2;V27.sp('甲片4',u.x,u.y,0,u);if(u.player)emit('saved')}}
function kill7(p){if(has(p,'钩爪4'))p.bk=4;if(has(p,'吸盘4')){if(p.fm!==G.map){p.fm=G.map;p.fn=0}if(p.fn<30){p.fn++;p.fat=(p.fat||0)+1;stats(p)}}}
const spd7=u=>(u.player||u.cp>=30||u.run7)?(1+(u.b7>0?.25:0)+(u.b9>0?.4:0)+(u.bk>0?.3:0)+(u.b8?.85:0)+(has(u,'鞭毛4')&&G.t-u.last>3?.2:0))*(u.slow7||1):1;
// ---- 预告：选了这个以后，下一个自动获得的东西是什么。返回 {lv, names, sure} ----
function forecast(path,o){const q=[...path,o],n=q.length,G9=[3,9,18,27].find(x=>x>=n),g=G9===undefined?0:G9;if(!g||g-n>2)return null;const lv=g===3?10:g/9*30,S=new Set();const go=l=>{if(l.length===g){S.add(g===3?skillKey(l):specials(l)[g/9-1].k);return}for(const x of treeOptions(l))go([...l,x])};go(q);return{lv,ks:[...S],skill:g===3}}
