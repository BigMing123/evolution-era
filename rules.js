// 模拟层：生态、战斗、进化规则（不依赖渲染，方便以后搬到联机服务器）
const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,
 dst=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angd=(a,b)=>{let d=(b-a)%TAU;return d>Math.PI?d-TAU:d<-Math.PI?d+TAU:d},pick=a=>a[Math.random()*a.length|0];
const WORLD=2900,TIDE=267,SURGE=30,// 每一级需要的经验（第 1→2 级 … 第 10→11 级），升到 3、6、9 级时各出现一次三选一
 XP_LV=[35,45,55,65,75,90,100,110,120,135],PICK_AT={3:'body',6:'body',9:'body'},MAPN=12;
// 数值随等级递减增长：前 3 级全额，之后每级 35%
const eff=l=>l<=3?l:3+(l-3)*.35;
// ORG 只剩主动技能（由 skillsim.js 填入）；身体被动都在 passives.js
const ORG={};
// 角色模板：数量、本图内的等级、食性。外观由每张图指定
const ROLE={
 herb:{n:20,cp:[1,3],hp:48,sp:150,xp:9,eat:'plant'},star:{n:15,cp:[1,3],hp:58,sp:112,xp:11,eat:'plant'},omni:{n:25,cp:[2,5],hp:70,sp:165,xp:15,eat:'both'},
 carn:{n:20,cp:[4,8],hp:86,sp:196,xp:26,eat:'meat'},swarm:{n:10,cp:[-3,0],hp:30,sp:178,xp:6,eat:'plant'},elite:{n:6,cp:[6,9],hp:106,sp:160,xp:46,eat:'both'},
 apex:{n:3,cp:[9,10],hp:126,sp:190,xp:80,eat:'meat'},lord:{n:0,cp:[10,10],hp:410,sp:182,xp:400,eat:'meat'}};
// 各物种：吃下后更容易进化出的器官；侧视物种朝左时翻转
const DIET={cell:['flag','clear'],pink:['regen','spike'],purple:['whip','spike'],star:['sucker','regen'],gold:['scale','claw'],amoeba:['regen','sucker'],helio:['spike','sting'],rotifer:['sucker','flag'],copepod:['fan','whip'],nauplius:['fan','flag'],
 arrow:['claw','muscle'],jelly:['sting','clear'],poly:['muscle','whip'],trilo:['shell','scale'],lobster:['pincer','shell'],ammo:['shell','jet'],fish:['fintail','clear'],squid:['jet','sucker'],euryp:['pincer','spike'],placo:['jawp','shell']};
// 吃下真实物种后，更容易第一次长出哪个部位
const OD={claw:'钩爪',pincer:'钩爪',jawp:'钩爪',spike:'尖刺',sucker:'吸盘',scale:'甲片',shell:'甲片',regen:'再生泡',clear:'透明膜',fan:'羽尾',fintail:'羽尾',flag:'鞭毛',jet:'鞭毛',whip:'触须',sting:'毒腺',muscle:'电囊'};
// 这几种角色每局都从形态树上现长一个新物种，其余是自然界真有的
const GROWN={herb:.35,omni:.6,carn:.9,apex:1.15,lord:1.3},EFX=['def','spd','reg','grip','slow'];
const SIDE={fish:1,placo:1,ammo:1},HARD={gold:1,trilo:1,lobster:1,euryp:1,placo:1,ammo:1},GRIP={gold:1,arrow:1,lobster:1,euryp:1};
const B=[.8,.96,1.15],T=[.78,1.08,1.04],RD=[1.12,.82,.76],GN=[.85,1.06,.8],VI=[1,.8,1.1],GD=[1.1,1,.78];
// 十二张图。每项：[外观, 色调, 特性]；特性 shoot=远程，school=结群。上一张图的猎手会作为小型猎物（swarm）再次出现
const MAPS=[
 {herb:['cell'],star:['star'],omni:['pink'],carn:['purple'],swarm:['cell',[.75,1.15,1.2],'school'],elite:['gold'],apex:['gold',RD],lord:['gold',VI],sk:['charge'],sea:'micro'},
 {herb:['cell',GN],star:['pink',T],omni:['amoeba'],carn:['purple',T],elite:['gold',T],apex:['amoeba',RD],lord:['amoeba',VI],sk:['summon','nova'],sea:'micro2'},
 {herb:['star',GD],star:['amoeba',GN],omni:['cell',GD],carn:['helio',null,'shoot'],elite:['gold',GN],apex:['helio',RD,'shoot'],lord:['helio',VI],sk:['nova','spit'],sea:'diatom'},
 {herb:['amoeba'],star:['star',B],omni:['rotifer'],carn:['copepod'],elite:['rotifer',RD],apex:['copepod',RD],lord:['rotifer',VI],sk:['charge','nova'],sea:'micro'},
 {herb:['nauplius',null,'school'],star:['rotifer',B],omni:['copepod',B],carn:['arrow'],elite:['copepod',GN],apex:['arrow',RD],lord:['copepod',VI],sk:['charge','summon'],sea:'blue'},
 {herb:['nauplius',B],star:['copepod'],omni:['poly',GD],carn:['arrow',T],elite:['jelly',null,'shoot'],apex:['poly',RD],lord:['arrow',RD],sk:['charge','spit'],sea:'snow'},
 {herb:['copepod',GD,'school'],star:['nauplius',VI],omni:['poly'],carn:['jelly',null,'shoot'],elite:['poly',VI],apex:['jelly',RD,'shoot'],lord:['jelly',VI],sk:['nova','spit'],sea:'sponge'},
 {herb:['trilo'],star:['jelly',GN],omni:['nauplius',RD],carn:['poly',RD],elite:['trilo',GD],apex:['poly',VI],lord:['poly',GD],sk:['charge','summon'],sea:'mud'},
 {herb:['nauplius',GD,'school'],star:['trilo',T],omni:['ammo'],carn:['lobster',B],elite:['trilo',RD],apex:['euryp'],lord:['trilo',VI],sk:['charge','nova'],sea:'reef'},
 {herb:['trilo',GN],star:['fish',null,'school'],omni:['ammo',GD],carn:['lobster'],elite:['ammo',RD],apex:['lobster',RD],lord:['lobster',VI],sk:['charge','nova','summon'],sea:'coral'},
 {herb:['fish',GN,'school'],star:['ammo',T],omni:['fish',GD],carn:['squid',null,'shoot'],elite:['lobster',T],apex:['squid',RD,'shoot'],lord:['squid',B],sk:['spit','charge'],sea:'grass'},
 {herb:['fish',null,'school'],star:['squid',B],omni:['lobster',GD],carn:['placo'],elite:['euryp',T],apex:['placo',RD],lord:['euryp',RD],sk:['charge','spit','nova'],sea:'shelf'}];
// 敌人也守同一条规则：第 6 图（50 级）起都是定型的动物，之前都是微生物；越往浅海身体越实
// 技能和特殊能力按同一条路线往后接着走，长度和同等级玩家一样
const longer=(l,n)=>{l=l.slice();while(l.length<Math.min(36,Math.max(3,(n-1)*3+3))){const c=pick(treeOptions(l));if(!c)break;l.push(c.o===undefined?{p:c.p}:{p:c.p,o:c.o})}return l};
const fitPath=(l,n)=>{l=l.slice(0,n<6?FIX-1:36);while(n>=6&&l.length<FIX){const c=pick(treeOptions(l));l.push(c.o===undefined?{p:c.p}:{p:c.p,o:c.o})}return l},geneAt=(l,n)=>({...pathGene(l),...(n>=6?{sol:clamp((n-5)/4,.25,1)}:{})});
let KIND={};const AIW=.9,HPU=.12,HPK=.33,ATKK=.14,TOUGH=n=>[0,.92,.86,.88,.88,.91,.9][n]||1+Math.max(0,n-6)*.055; // 每过一张图，敌人的血量、攻击各涨多少
function setMap(n){G.map=n;G.base=(n-1)*10;const M=MAPS[n-1],prev=MAPS[Math.max(0,n-2)];KIND={};for(const k in ROLE){const L=M[k]||[prev.carn[0],prev.carn[1]];const R=ROLE[k];KIND[k]={...R,spr:L[0],tint:L[1]||undefined,shoot:L[2]==='shoot',school:k==='swarm'||L[2]==='school',diet:DIET[L[0]],
  hp:R.hp*(1+HPK*(n-1))*TOUGH(n)*AIW};const K=KIND[k];if(GROWN[k]){const path=growPath(Math.min(36,Math.round((1.5+(n-1)*2.7)*GROWN[k]+(k==='lord'?4:k==='apex'?2:0))));K.spr='$'+k;K.path=fitPath(path,n);K.gene=geneAt(K.path,n);K.rt=longer(K.path,n);K.tint=undefined;K.diet=K.gene.parts.map(w=>w.id);
   const f=tally(path);K.fx={};for(const q of EFX)if(f[q])K.fx[q]=Math.min(1.5,f[q])}else{K.diet=K.diet.map(o=>OD[o]);K.rt=longer([],n)}}KIND.lord.sk=M.sk}
const G={sks:[],ps:[],zones:[],env:'calm',map:1,base:0,shots:[],us:[],food:[],fx:[],num:[],t:0,tide:TIDE,surge:0,nid:1,ev:[],p:null,pls:[],fdel:[],lord:null,respawn:[],shake:0,hurt:0};
// 联机：事件第三项 = 只发给谁（空 = 附近的人都收到）。NETC：这里是手机端，伤害由服务器算
let NETC=false,SOLO=false; // SOLO：单机，这台手机自己算
const emit=(k,d,w)=>G.ev.push([k,d,w]);
const plays=f=>{for(const q of G.pls)if(!q.dead&&q.live)f(q)},plNear=(x,y,f)=>{let b=null,bd=1e9;plays(q=>{if(f&&!f(q))return;const d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;b=q}});return b},plD=(x,y)=>{const q=plNear(x,y);return q?Math.hypot(q.x-x,q.y-y):1e9};
// 延迟补偿：玩家出手时，按他当时在屏幕上看到的位置来判断打没打中
function withView(p,fn){if(!p.vt||G.t-p.vt<.03)return fn();const S=[];for(const v of G.us){if(v===p||v.dead||!v.h||Math.abs(v.x-p.x)>1000||Math.abs(v.y-p.y)>1000)continue;const h=v.h;let i=h.length-1;while(i>0&&h[i][0]>p.vt)i--;const q=h[i];S.push([v,v.x-q[1],v.y-q[2]]);v.x=q[1];v.y=q[2]}try{return fn()}finally{for(const[v,dx,dy]of S){v.x+=dx;v.y+=dy}}}

const DIM={cell:[112,42],pink:[95,42],purple:[125,52],star:[72,62],gold:[140,66],lance:[146,42],carap:[134,60],amoeba:[78,70],helio:[62,60],rotifer:[122,50],copepod:[108,40],nauplius:[62,36],arrow:[176,20],jelly:[96,76],poly:[184,26],trilo:[122,72],lobster:[136,34],ammo:[104,84],fish:[128,40],squid:[150,38],euryp:[136,44],placo:[156,54]};
const MDIM=[122,50];const GM={};for(const k in DIM)GM[k]=Math.sqrt(DIM[k][0]*DIM[k][1]);GM.arrow=74;GM.poly=84;GM.lobster=80;GM.euryp=86;GM.jelly=92;GM.helio=74;
// 同样的战斗力 = 同样的体型。l 为本图内等级（1～10），换图后重新从 1 开始，所以相对变小
const sizeR=l=>Math.max(23,44+(l-1)*4.3);
const lvl=u=>u.player?clamp(fullPower(u)-G.base,1,10):u.cp-G.base;
function sizeOf(u){return sizeR(lvl(u))/gm(sprOf(u))*(u.sj||1)}
const dimOf=n=>DIM[n]||MDIM,gm=n=>GM[n]||78;
function mk(kind,x,y){const K=KIND[kind],l=Math.round(rnd(K.cp[0],K.cp[1])),cp=Math.max(1,G.base+l),hp=K.hp*(1+(Math.max(1,Math.min(l,10))-1)*.028);
 const u={id:G.nid++,kind,K,x,y,vx:0,vy:0,a:rnd(TAU),cp,hp,mhp:hp,sj:rnd(.95,1.05),org:{},off:{},ph:rnd(TAU),think:rnd(.4),mx:0,my:0,go:.4,wa:rnd(TAU),
  cd:0,wind:0,windT:0,rec:0,ch:2,rc:0,dash:0,inv:0,stun:0,slow:0,flash:0,hung:rnd(.7),calm:0,grab:null,by:null,tgt:null,flee:null,seen:0,xp:0,open:0,last:0,sk:3,fl:1};
 u.fx=K.fx||{};if(HARD[K.spr]||K.gene&&K.gene.parts.some(w=>w.id==='甲片'))u.hard=1;u.s=sizeOf(u);G.us.push(u);return u}
function mkPlayer(save){const u=mk('herb',0,0);Object.assign(u,{player:true,kind:'player',K:{spr:'cell',sp:248,diet:[]},a:0,sj:1,xp:0,picks:0,pq:[],done:0,diet:{},kills:0,born:G.t,hard:0,lv:G.base+1,org:{},path:save?.path?save.path.slice():[],hung:0,acd:{},tk:{},wd:0,rageT:0,svT:0});if(save?.act)u.org.act={...save.act};u.fat=save?.fat||0;u.fx=tally(u.path);u.hp=u.mhp=100;stats(u);u.hp=u.mhp;u.s=u.sT;G.pls.push(u);if(SOLO)G.p=u;return u}
// F：某种被动叠了几份；V：叠完后的数值
const F=(u,k)=>u.fx?.[k]||0,V=(u,k)=>{const n=u.fx?.[k];return n?PV[k].v(Math.min(n,PV[k].cap)):0};
// 战斗力 = 1 + 每级器官 3 点 + 每张图的关键器官 1 点；受损器官暂时扣分
// 等级靠经验一级一级升，和器官无关
const fullPower=u=>u.lv,power=fullPower;
function stats(u){const f=u.hp/u.mhp;u.cp=power(u);u.mhp=(100+(lvl(u)-1)*25/9)*(1+HPU*(G.map-1))*(1+V(u,'hp'))+(u.fat||0);u.hp=Math.min(u.mhp,f*u.mhp);u.sT=sizeOf(u)}
const jetK=u=>1+V(u,'hst');
// 等级压制：差 1 级以内不影响；低打高伤害越来越小，高打低越来越疼（差 6 级：约五分之一 / 两倍）
const gapOf=(a,b)=>lvl(a)-lvl(b);
function press(by,u){const d=gapOf(by,u),k=Math.max(0,Math.abs(d)-1);return d<0?1/(1+.11*k*k+(k>4?.25*(k-4):0)*k):Math.min(2.3,1+.045*k*k)}
// 打断对手出招：高你 4 级以上的打不断
function halt(v){if(v.player)return;const q=CST&&CST.player?CST:plNear(v.x,v.y);if(!q||gapOf(v,q)<4)v.wind=0}
const atk=u=>u.player?(20+(lvl(u)-1)*4/9)*(1+V(u,'atk'))*(u.rageT>0?1+V(u,'rage'):1):(u.kind==='lord'?21:u.kind==='apex'?20:11+clamp(u.cp-G.base,1,10)*.9)*(1+ATKK*(G.map-1))*TOUGH(G.map)*AIW;
const heavy=u=>u.kind==='lord'||u.kind==='apex'||u.kind==='elite';
const sprOf=u=>u.player?u.sk0||'$me':u.K.spr,partIn=(u,z)=>u.path?.find(c=>TREE[c.p].z===z);
function dim(u){const d=dimOf(sprOf(u));return[d[0]*u.s,d[1]*u.s]}
function mouth(u){const[l]=dim(u),k=l+(u.player&&partIn(u,'头')?28*u.s:6);return{x:u.x+Math.cos(u.a)*k,y:u.y+Math.sin(u.a)*k}}
function segd(u,x,y){const[l,r]=dim(u),c=Math.cos(u.a),s=Math.sin(u.a),h=Math.max(0,l-r),t=clamp((x-u.x)*c+(y-u.y)*s,-h,h);return Math.hypot(x-u.x-c*t,y-u.y-s*t)-r}
const reach=u=>(30+22*u.s+(F(u,'grip')?10:0))*(1+V(u,'rng'));

// 每张图一种环境。区域类：光照/硅藻丛/漩涡/海雪低温/海绵喷流/缺氧/热泉/高盐/海草；全图类：洋流带/涌浪
const ENV=['calm','light','cover','whirl','stream','cold','jet','hypo','vent','brine','cover','swell'];
const streamAt=y=>{const v=Math.sin(y*.0026+1);return Math.abs(v)<.45?0:(Math.abs(v)-.45)/.55*Math.sign(v)}; // 正：向右，负：向左
const swellNow=()=>Math.sin(G.t*.85);
const ventOn=z=>(G.t+z.ph)%5.5<1.6,ventWarn=z=>{const k=(G.t+z.ph)%5.5;return k>4.2?(k-4.2)/1.3:0},jetPh=z=>((G.t+z.ph)%4)/4;
// 漩涡不会一直待在一个地方：每个地方先转起来 2 秒不吸人（提示），总共 50 秒就散掉，空 25 秒以上再来；各处时间错开。只看时间算，联机两边自动一致
const WON=50,WPER=78,whirlC=z=>(G.t+(z.id*.618034%1)*WPER)%WPER,whirlVis=z=>{const c=whirlC(z);return c>=WON?0:Math.min(1,c/2.5,(WON-c)/3)},whirlPull=z=>{const c=whirlC(z);return c>=WON||c<2?0:Math.min(1,(c-2)/2,(WON-c)/3)};
function mkZones(){G.zones=[];const e=G.env=ENV[G.map-1];if(['calm','stream','swell'].includes(e))return;const safe=e==='light'||e==='cover';
 for(let i=0,t=0;i<(e==='whirl'?20:13)&&t<(e==='whirl'?1500:400);t++){const a=rnd(TAU),R=i?Math.sqrt(rnd(.03,1))*(WORLD-380):rnd(560,700),r=e==='jet'?rnd(230,290):rnd(250,370),x=Math.cos(a)*R,y=Math.sin(a)*R;if((i||!safe)&&Math.hypot(x,y)<r+(safe?80:200)||G.zones.some(z=>Math.hypot(z.x-x,z.y-y)<z.r+r+120))continue;G.zones.push({k:e,x,y,r,ph:rnd(6),id:i++})}}
function envStep(dt){const e=G.env,all=G.us;if(!G.zones.length)return;for(const u of all){u.zone=null;if(u.dead)continue;for(const z of G.zones){const dx=u.x-z.x,dy=u.y-z.y,d=Math.hypot(dx,dy)||1;if(d>z.r)continue;const wp=e==='whirl'?whirlPull(z):1;if(!wp)continue;u.zone=z;const k=1-d/z.r,big=u.kind==='lord'?.35:1;
   const drain=(p,min)=>{const v=u.mhp*p*dt;if(u.hp>u.mhp*min+v)u.hp-=v};
   if(e==='light'&&u.hp<u.mhp)u.hp=Math.min(u.mhp,u.hp+u.mhp*.05*dt);
   if(e==='whirl'){const f=(70+190*k)*wp*big*(u.dash>0?.2:1)*dt;u.x+=(-dy/d*f*1.15-dx/d*f*.62);u.y+=(dx/d*f*1.15-dy/d*f*.62)}
   if(e==='jet'){const p=jetPh(z);if(p<.3){const f=(1-p/.3)*760*(.35+.65*k)*big*dt;u.x+=dx/d*f;u.y+=dy/d*f}}
   if(e==='hypo')drain(.04,.12);
   if(e==='vent'&&ventOn(z)){drain(.16,.12);u.x+=dx/d*90*dt;u.y+=dy/d*90*dt;if(u.player&&G.t-(u.zt||0)>.5){u.zt=G.t;emit('burn',0,u)}}
   break}}}
function flow(x,y){const t=G.t*.05,k=.0011,s=8+G.surge*95;const ex=G.env==='stream'?streamAt(y)*300:G.env==='swell'?swellNow()*135:0;return[Math.cos(y*k*2+t)*s+G.surge*70+ex,Math.sin(x*k*2-t*1.3)*s]}
function spot(far=0,cx=0,cy=0){let bb=null,bd=-1;for(let i=0;i<30;i++){const a=rnd(TAU),r=Math.sqrt(Math.random())*(WORLD-150),x=Math.cos(a)*r,y=Math.sin(a)*r;const d=far?plD(x,y):1e9;if(d>far)return{x,y};if(d>bd){bd=d;bb={x,y}}}return bb}
function school(first){const cz=G.env==='cold'&&Math.random()<.55&&G.zones.length?pick(G.zones):null,p=cz?{x:cz.x+rnd(-.6,.6)*cz.r,y:cz.y+rnd(-.6,.6)*cz.r}:spot(first?0:900,G.p?.x,G.p?.y),n=6+rnd(5)|0,a=rnd(TAU),b=rnd(-.3,.3);let x=p.x,y=p.y,h=a;for(let i=0;i<n;i++){h+=b;x+=Math.cos(h)*rnd(55,85);y+=Math.sin(h)*rnd(55,85);
  G.food.push({t:0,spr:pick(G.map<5?['pen1','pen2','pen3']:G.map<9?['egg','pen2','egg']:['leaf','egg','leaf']),x:x+rnd(-14,14),y:y+rnd(-14,14),a:h+rnd(-.35,.35),s:rnd(.75,1.1),xp:2,hp:2,w:rnd(TAU)})}}
function crumb(x,y,big){const s=big?pick(['deb1','deb2']):pick(['deb3','deb4']);G.food.push({t:1,spr:s,x,y,a:rnd(TAU),s:rnd(.7,1),xp:big?4:2,hp:big?8:3,w:rnd(TAU),vx:rnd(-40,40),vy:rnd(-40,40)})}
function reset(n=1){setMap(n);G.pls.length=0;G.fdel.length=0;JOBS.length=0;XD=[];mkZones();G.sks.length=G.ps.length=0;G.shots.length=G.us.length=G.food.length=G.fx.length=G.num.length=G.respawn.length=0;G.tide=TIDE;G.surge=0;G.surgeT=0;G.lord=null;G.hurt=0;
 for(let i=0;i<30;i++)school(1);for(let i=0;i<55;i++){const p=spot();crumb(p.x,p.y,Math.random()<.5)}
 for(const k in KIND){const K=KIND[k];let c=null;for(let i=0;i<K.n;i++){let p=spot(k==='herb'||k==='star'||k==='swarm'?260:k==='omni'?500:950);if(K.school){c=i%8?c||p:p;p={x:c.x+rnd(-120,120),y:c.y+rnd(-120,120)}}mk(k,p.x,p.y)}}
 for(let i=0;i<7;i++)G.food.push({t:0,spr:G.map<5?'pen2':G.map<9?'egg':'leaf',x:230+i*62,y:120+Math.sin(i*.5)*70,a:.3-i*.12,s:1,xp:2,hp:2,w:i})}

function num(x,y,v,c){if(G.num.length<40)G.num.push({x,y,v,c,t:0})}
function burst(x,y,n,c,sp=160){for(let i=0;i<n&&G.fx.length<500;i++){const a=rnd(TAU),v=rnd(.2,1)*sp;G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:rnd(4,13),c,t:0,l:rnd(.4,1.1)})}}
const colOf=n=>COL[n]||[.7,1,.9];
const COL={lance:[.5,1,.85],carap:[1,.75,.35],amoeba:[.45,.95,.95],helio:[1,.8,.35],rotifer:[1,.75,.4],copepod:[1,.62,.4],nauplius:[1,.75,.45],arrow:[.6,.85,1],jelly:[.65,.65,1],poly:[1,.5,.4],trilo:[1,.78,.42],lobster:[1,.5,.35],ammo:[.9,.65,1],fish:[.6,.9,1],squid:[.8,.55,1],euryp:[1,.7,.4],placo:[.75,.85,1],cell:[.75,1,.6],star:[.6,1,.4],pink:[1,.6,.45],purple:[.75,.55,1],gold:[1,.75,.3]};

// 伤害：背后 1.4，前摇或硬直时露出核心 1.8，甲壳正侧面减伤
function hurt(u,by,base,o={}){if(NETC){if(by===G.p&&u!==by)u.h7t=G.t;return 0}if(u.dead||u.inv>0)return 0;if(by.player&&!u.player)(u.hm=u.hm||{})[by.id]=G.t;if(u.player&&by.player)base*=.7;if(u.dash>0){if(u.player){num(u.x,u.y-50,'闪避','#9fe8ff');emit('dodge',by,u)}return 0}
 if(u.player&&!o.dot&&Math.random()<V(u,'dodge')){num(u.x,u.y-50,'闪避','#9fe8ff');u.inv=.15;return 0}
 let m=1,c='#eaf7f4';let tag='';const to=Math.atan2(by.y-u.y,by.x-u.x),front=Math.cos(angd(u.a,to));
 if(!o.flat){if(u.rec>0||(u.wind>0&&u.windT>.3)){m=1.8;c='#ffd166';tag='核心 '}else if(front<-.35){m=1.4;c='#ff9d7a';tag='背刺 '}else if(u.hard)m=.7
  if(by.player&&!u.player){if(front<-.35||u.seen<=0)m*=1+V(by,'amb');if(u.hp<u.mhp*.5)m*=1+V(by,'exe')}
  if(o.cr){m*=2;c='#ffd166';tag='重击 '}}
 if(u.zone&&u.zone.k==='brine')m*=1.4;if(u.brk>0)m*=1.3;m*=1-(o.prc?0:V(u,'def'));if(o.sk&&u.hard&&!o.prc)m*=.85;if(by.weak>0)m*=.7;const gp=gapOf(by,u);m*=press(by,u);if(gp<=-4&&by.player)c='#93a3a1';
 let d=base*m;if(u.player){d=guard7(u,by,d,o);if(d<=0)return 0}else if(u.cp>=10&&(u.sh7||u.cp>=30)){d=guard7(u,by,d,o);if(d<=0)return 0}if(u.shd&&u.shd.hp>0&&!o.dot){const a=Math.min(u.shd.hp,d);u.shd.hp-=a;d-=a;if(by&&!by.dead&&!by.player)skHit(u,by,u.shd.el,'ut',u.shd.d);emit('guard',{el:u.shd.el});if(d<=0)return 0}if(u.wd>0&&!o.dot){const a=Math.min(u.wd,d);u.wd-=a;d-=a;emit('guard',{el:'light'});if(d<=0)return 0}if(!u.player&&!by.player)d*=.6;u.hp-=d;if(u.player||u.cp>=30)last7(u);if(!u.player&&u.cp>=30)thorn7(u,by,d,o);u.flash=o.dot?Math.max(u.flash,.3):o.sk?Math.max(u.flash,.5):1;u.last=G.t;u.hitby=by;by.last=G.t;if(by.player)u.h7t=G.t;if(u.player)by.b7t=G.t;
 if(!u.player&&!o.dot){u.seen=4;if(u.K.eat!=='plant'&&(u.hp/u.mhp>.3||gp<=-4)){u.tgt=by;u.flee=null}else{u.flee=by;u.fleeT=3}}
 if(u.player||by.player)num(u.x+rnd(-14,14),u.y-dim(u)[1]-12,Math.round(d),u.player?'#ff7a7a':c);
 if(u.player){G.hurt=1;u.open=0;emit('hurt',{d,a:to+Math.PI,big:d>u.mhp*.2,by},u);
  thorn7(u,by,d,o);if(F(u,'thn')&&!o.flat&&!by.dead)hurt(by,u,atk(u)*V(u,'thn'),{flat:1})}
 u.sq=Math.min(1,(u.sq||0)+(o.dot?.45:1));u.sqa=to+Math.PI;
 if(by.player){const q=mouth(by);emit('hit',{dm:d,sk:!!o.sk,bg:!!o.bg||m>=1.75,m,u,dot:!!o.dot,whip:!!o.flat&&!o.dot,dash:by.dash>0,x:(q.x+u.x)/2,y:(q.y+u.y)/2,a:to+Math.PI,kill:u.hp<=0},by);if(F(by,'steal')&&!o.flat&&!o.dot)by.hp=Math.min(by.mhp,by.hp+by.mhp*V(by,'steal'))}
 burst(u.x+Math.cos(to)*20,u.y+Math.sin(to)*20,5,colOf(sprOf(u)));
 if(u.hp<=0)die(u,by);return d}
function die(u,by){if(u.dead)return;u.dead=true;u.dt=0;u.eater=by;if(u.by){u.by.grab=null;u.by=null}if(u.grab){u.grab.u.by=null;u.grab=null}
 burst(u.x,u.y,18,colOf(sprOf(u)),230);for(let i=0,n=heavy(u)?5:2;i<n;i++)crumb(u.x+rnd(-30,30),u.y+rnd(-30,30),Math.random()<.4);
 if(u.player){emit('die',{u,by});emit('dead',by,u);return}emit('die',{u,by});
 if(u===G.lord){G.lord=null;for(const v of G.us)if(v.tmp)v.tgt=null;for(let i=0;i<4;i++)burst(u.x,u.y,30,[1,.8,.4],420);const hm=u.hm||{};plays(q=>{if(!hm[q.id]||G.t-hm[q.id]>60)return;if(capped(q))beat(q);else gain(q,u.K.xp*.5)})}
 else if(!u.tmp&&!u.player)G.respawn.push({k:u.kind,t:rnd(3,8)});
 if(by.player){by.kills++;by.gulp=1;by.fz=Math.min(5,(by.fz||0)+1);by.fzt=4.5;if(by.ch<2){if(slowMv(by))by.rc=Math.min(1,by.rc+.4);else by.ch++}for(const v of G.us)if(v!==by&&v!==u&&!v.dead&&v.kind!=='lord'){const d=dst(u,v)||1;if(d<260){const k=(1-d/260)*520;v.vx+=(v.x-u.x)/d*k;v.vy+=(v.y-u.y)/d*k;v.stun=Math.max(v.stun,.35);halt(v);v.sq=Math.max(v.sq||0,.7);v.sqa=Math.atan2(v.y-u.y,v.x-u.x)}}for(let i=0;i<14;i++){const a=rnd(TAU),v=rnd(90,330);G.fx.push({x:u.x+rnd(-20,20),y:u.y+rnd(-20,20),vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:rnd(9,19)*Math.min(1.3,u.s+.3),c:colOf(sprOf(u)),t:0,l:1.5,suck:by})}const diff=by.cp-u.cp,f=diff>4?Math.max(.4,1-(diff-4)*.12):1;if(u!==G.lord&&u.kind!=='lord')gain(by,(u.player?40+lvl(u)*6:u.K.xp)*f);by.hp=Math.min(by.mhp,by.hp+u.mhp*.16+4+by.mhp*V(by,'kill'));by.rageT=5;kill7(by);if(capped(by)&&u.kind!=='lord')emit('capped',0,by);if(F(by,'bom')&&!G.bm){G.bm=1;const d0=atk(by)*V(by,'bom');emit('burst',{x:u.x,y:u.y,r:170,el:'heat'});for(const v of G.us.slice())if(v!==u&&!v.player&&!v.dead&&dst(u,v)<170+dim(v)[1])hurt(v,by,d0,{flat:1,sk:1});G.bm=0}
  for(const o of u.player?[]:[...u.K.diet,...(EDIET[u.K.spr]||[]),...u.K.diet.map(o=>TREE[o].el)])by.diet[o]=Math.min(5,(by.diet[o]||0)+1);emit('kill',u,by)}
 else{by.hung=0;by.hp=Math.min(by.mhp,by.hp+u.mhp*.4);by.tgt=null;grow(by,u.K.xp||20)}}
function grow(u,x){u.xp+=x;if(u.xp>60&&u.cp<G.base+u.K.cp[1]){u.xp=0;u.cp++;u.mhp*=1.05;u.hp=Math.min(u.mhp,u.hp+20);u.s=sizeOf(u)}} // AI 也会成长
// 本图满级（第 10 级）：不再涨经验，只有打败霸主才会升级过图
const capped=p=>!p.up&&p.lv-G.base>=10;
function beat(p){if(p.up||p.dead)return;p.up=1;p.xp=0;p.lv=G.base+11;stats(p);p.hp=p.mhp;emit('win',0,p)}
function gain(p,x){if(p.up||p.dead||capped(p))return;p.xp+=x*(1+V(p,'xp'));while(!p.up&&p.xp>=XP_LV[p.lv-G.base-1]){p.xp-=XP_LV[p.lv-G.base-1];p.lv++;stats(p);p.hp=Math.min(p.mhp,p.hp+p.mhp*.12);const l=p.lv-G.base;p.done=l<3?0:l<6?1:l<9?2:3;
  emit('lvup',p.lv,p);if(PICK_AT[l]){p.pq.push(PICK_AT[l]);p.picks=p.pq.length;emit('pick',PICK_AT[l],p)}if(l===10){p.xp=0;callLord(p);break}}}
function callLord(p){if(G.lord)return;const a=rnd(TAU),d=720;let x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;const r=Math.hypot(x,y);if(r>WORLD-200){x*=-.3;y*=-.3}G.lord=mk('lord',x,y);G.lord.seen=99;emit('lord')}
// 选项由路线决定，没有随机
const options=p=>treeOptions(p.path);
function evolve(p,o){const f=p.hp/p.mhp;p.path.push(o.o===undefined?{p:o.p}:{p:o.p,o:o.o});p.fx=tally(p.path);p.pq.shift();p.picks=p.pq.length;for(const k in p.diet)p.diet[k]*=.5;
 stats(p);p.hp=Math.min(p.mhp,p.mhp*f+30);p.flash=1;p.inv=1;burst(p.x,p.y,40,[.6,1,.9],320)}
// 自动触发的被动
function passive(u,dt){const T=u.tk,go=(k,t)=>{if(!F(u,k))return false;T[k]=(T[k]??t*.5)-dt;if(T[k]>0)return false;T[k]=t;return true},A=atk(u);if(u.rageT>0)u.rageT-=dt;if(u.svT>0)u.svT-=dt;
 if(F(u,'sav')&&u.svT<=0&&u.hp<u.mhp*.25){u.svT=40;u.hp=Math.min(u.mhp,u.hp+u.mhp*V(u,'sav'));emit('saved',0,u)}
 if(go('wrd',10))u.wd=u.mhp*V(u,'wrd');
 if(go('spk',.7)){const m=mouth(u);for(const v of G.us.slice())if(!v.player&&!v.dead&&segd(v,m.x,m.y)<30+16*u.s)hurt(v,u,A*V(u,'spk'),{flat:1,sk:1})}
 if(go('fog',.5))for(const v of foes(u.x,u.y,120+90*u.s))hurt(v,u,A*V(u,'fog'),{flat:1,dot:1});
 if(go('trl',.45)&&Math.hypot(u.vx,u.vy)>60)G.sks.push({k:'field',el:'toxin',sid:'rx',x:u.x-Math.cos(u.a)*dim(u)[0],y:u.y-Math.sin(u.a)*dim(u)[0],r:48,t:2.4,T:2.4,tk:.1,d:A*V(u,'trl')});
 if(F(u,'zap')){T.zap=(T.zap??1.5)-dt;if(T.zap<=0){const v=nearFoe(u.x,u.y,360);if(v){T.zap=3;emit('strike',{x:v.x,y:v.y,el:'shock'});v.stun=Math.max(v.stun,v.kind==='lord'?.1:.3);hurt(v,u,A*V(u,'zap'),{flat:1,sk:1})}}}
 if(F(u,'drn')){T.drn=(T.drn??1)-dt;if(T.drn<=0){const v=nearFoe(u.x,u.y,480);if(v){T.drn=2;pshot(u,u.x,u.y,Math.atan2(v.y-u.y,v.x-u.x),470,biteEl(u)||TREE[u.path[0].p].el,'drn',A*V(u,'drn'),1.2)}}}}

function bite(u,wt){if(u.cd>0||u.wind>0||u.rec>0||u.stun>0||u.grab||u.by)return false;u.wind=u.windT=wt;return true}
// 冲刺类多久恢复一次；普通冲刺和元素冲刺恢复慢，击杀只返还四成
const slowMv=p=>!p.org.act||ORG[p.org.act.id].ac==='rush',mvCd=p=>{const o=p.org.act,a=o&&ORG[o.id].ac;return(a&&MOVES.includes(a)?AC[a].cd*CDF(o.lv):AC.rush.cd)/jetK(p)};
function dash(u,ax,ay){if(u.ch<1||u.dash>0||u.stun>0)return false;if(u.by){u.by.grab=null;u.by.rec=.5;u.by=null}
 const l=Math.hypot(ax,ay);const a=l>.1?Math.atan2(ay,ax):u.a;u.ch--;u.dash=.24;u.da=a;u.hitset=new Set();u.wind=0;u.rec=0;if(u.player)emit('dash',a,u);return true}
function strike(u){const m=mouth(u),R=reach(u);let best=null,bd=1e9;for(const v of G.us){if(v===u||v.dead)continue;if(Math.abs(v.x-u.x)>500||Math.abs(v.y-u.y)>500)continue;if(!u.player&&!v.player&&v.kind===u.kind)continue;
   const d=segd(v,m.x,m.y),a=Math.abs(angd(u.a,Math.atan2(v.y-u.y,v.x-u.x)));if(d<R*(u.vt!==undefined?.92:.62)&&(a<(u.vt!==undefined?1.35:1)||d<4)&&d<bd){bd=d;best=v}}
 if(u.player)emit('bite',!!best,u);
 if(!best){const big=!u.player&&u.tgt?.player&&gapOf(u,u.tgt)>=4;u.rec=u.player?.28:big?.3:heavy(u)?1:.6;u.cd=big?.3:.5;return}
 u.cd=u.player?(.72-u.windT)*(1-.07*(u.fz||0)):rnd(1.1,1.7);const lv=F(u,'grip')?V(u,'grip'):GRIP[u.K.spr]&&!u.player?1.15:0;const gulped=u.player&&!best.player&&best.kind!=='lord'&&best.cp<=u.cp-4&&best.dash<=0;if(gulped)best.hp=Math.min(best.hp,1);hurt(best,u,atk(u),{cr:u.player&&Math.random()<V(u,'crit')});
 if(!best.dead){if(u.player&&F(u,'dot'))best.poi={t:3,k:.5,d:atk(u)*V(u,'dot')/6,by:u};if(F(u,'slow'))best.slow=Math.max(best.slow,V(u,'slow')*(u.player?1:.5));if(u.player&&Math.random()<V(u,'stun')){best.stun=Math.max(best.stun,best.kind==='lord'?.2:.7);halt(best);emit('strike',{x:best.x,y:best.y,el:'shock'})}}
 if(lv&&!best.dead&&!best.dash&&best.kind!=='lord'&&(u.player||u.s>best.s*.9)&&(!best.player||Math.random()<.6)){if(best.grab){best.grab.u.by=null;best.grab=null}if(!best.by){u.grab={u:best,t:lv*(gapOf(best,u)>=4?.4:1),k:.3};best.by=u;halt(best)}}
 else if(!best.dead){{const kb=(u.player?300:150)*(u.player&&gapOf(best,u)>=4?.25:1)*clamp(u.s/best.s,.25,1.3);best.vx+=Math.cos(u.a)*kb;best.vy+=Math.sin(u.a)*kb;if(u.player)best.stun=Math.max(best.stun,best.kind==='lord'||gapOf(best,u)>=4?0:gapOf(best,u)>=2?.14:.24)}}}

function near(u,r,f){let b=null,bd=r;for(const v of G.us){if(v===u||v.dead)continue;const d=dst(u,v);if(d<bd&&f(v)){bd=d;b=v}}return b}
const might=u=>(u.cp+(heavy(u)?3:0)+(u.K.eat==='meat'?2:0))*(.45+.55*u.hp/u.mhp);
function sight(v,b){return v.player?v.hide>0?0:(v.open>0?1.3:1)*b*(1-V(v,'hid'))*(v.dash>0?1.3:1)*(v.zone&&v.zone.k==='cover'?.3:1):b}
// AI：饥饿觅食、遇强逃跑、遇弱捕猎、受伤躲避、群居
function think(u){const p=plNear(u.x,u.y),K=u.K,lord=u.kind==='lord';u.think=rnd(.18,.36);
 if(u.tgt&&(u.tgt.dead||(!lord&&dst(u,u.tgt)>900)||(u.tgt.player&&!lord&&dst(u,u.tgt)>sight(u.tgt,760)&&u.seen<=0)))u.tgt=null;
 if(lord){const hm=u.hm||{};if(!(u.tgt&&u.tgt.player&&!u.tgt.dead&&u.tgt.live&&Math.random()<.97))u.tgt=plNear(u.x,u.y,q=>capped(q)||G.t-(hm[q.id]||-99)<20);return}
 const low=u.hp/u.mhp<.3&&!(u.tgt===p&&p&&gapOf(u,p)>=4);
 const danger=near(u,K.eat==='plant'?300:260,v=>v.tgt===u||(v.player?dst(u,v)<sight(v,K.eat==='plant'?230:0)||(low&&dst(u,v)<sight(v,380)):v.K.eat!=='plant'&&might(v)>might(u)*1.35&&(K.eat==='plant'||v.K.eat==='meat')));
 if(danger&&(K.eat==='plant'||low||(danger.tgt===u&&might(danger)>might(u)*1.35))){u.flee=danger;u.fleeT=1.1;u.tgt=null;if(danger.player)u.seen=3;return}
 if(u.tgt)return;
 if(K.eat!=='plant'&&!low&&(u.hung>.45||K.eat==='meat')){
  let hunters=0;for(const v of G.us)if(v.tgt===p&&!v.dead)hunters++;
  const ok=p&&!p.dead&&p.live&&G.t-p.born>14&&hunters<(p.done<1?1:p.done<2?2:3)+(G.map>1?1:0)+(G.map>6?1:0);
  const t=near(u,K.eat==='meat'?620:380,v=>v.player?v===p&&ok&&dst(u,v)<sight(v,gapOf(u,v)>=6?210:gapOf(u,v)>=4?330:480)&&(K.eat==='meat'?Math.random()<.5:Math.random()<.12)&&!(heavy(u)&&p.done<(u.kind==='apex'?2:1)):v.kind!==u.kind&&v.kind!=='lord'&&might(v)<might(u)*.95&&u.hung>.45);
  if(t){u.tgt=t;if(t.player){u.seen=5;emit('hunted',u,t)}return}}
 if(K.eat!=='meat'&&u.hung>.3){let b=null,bd=420;for(const f of G.food){const d=Math.abs(f.x-u.x)+Math.abs(f.y-u.y);if(d<bd){bd=d;b=f}}u.fd=b}else u.fd=null;
 u.wa+=rnd(-.7,.7);if(Math.hypot(u.x,u.y)>WORLD-300)u.wa=Math.atan2(-u.y,-u.x)+rnd(-.6,.6);
 if(K.school){let x=0,y=0,n=0,sx=0,sy=0;for(const v of G.us)if(v.kind===u.kind&&v!==u&&!v.dead){const d=dst(u,v);if(d<700){x+=v.x;y+=v.y;n++;sx+=Math.cos(v.wa);sy+=Math.sin(v.wa);if(d<60){sx+=(u.x-v.x)*.05;sy+=(u.y-v.y)*.05}}}
  if(n){sx+=(x/n-u.x)*.012*n;sy+=(y/n-u.y)*.012*n;u.wa=Math.atan2(sy,sx)+rnd(-.2,.2)}}}
const lagOf=t=>t&&t.player?Math.min(.5,t.ping||0):0;
function shot(u,a,sp,dmg){const m=mouth(u);emit('S',{x:m.x,y:m.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:u.kind==='lord'?15:10,u});G.shots.push({x:m.x,y:m.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,by:u,d:dmg,r:u.kind==='lord'?15:10,c:colOf(sprOf(u))})}
function cast(u){const c=u.cast,p=u.tgt&&u.tgt.player?u.tgt:plNear(u.x,u.y);u.cast=null;if(c.k==='s27'){const t=c.tg;if(t&&!t.dead){const a=Math.atan2(t.y+t.vy*.15-u.y,t.x+t.vx*.15-u.x);u.a=u.want=a;cast27(u,Math.cos(a),Math.sin(a))}return}u.rec=1;if(c.k==='nova'){emit('nova',u);plays(q=>{if(dst(u,q)<c.r+dim(q)[1])hurt(q,u,atk(u)*.82,{flat:1})})}
 if(c.k==='spit'){const n=u.kind==='lord'?7:1;for(let i=0;i<n;i++)shot(u,u.a+(i-(n-1)/2)*.2,u.kind==='lord'?430:360,atk(u)*(u.kind==='lord'?.55:.65));emit('spit',u)}
 if(c.k==='summon'){for(let i=0;i<3;i++){const h=rnd(TAU),v=mk('swarm',u.x+Math.cos(h)*120,u.y+Math.sin(h)*120);v.K={...v.K,eat:'meat',sp:215};v.tmp=1;v.tgt=p;v.seen=30}emit('summon',u)}}
function drive(u,dt){let a=u.wa,g=.42,K=u.K;if(u.run7){const t=u.tgt||u.flee;a=t&&!t.dead?Math.atan2(t.y-u.y,t.x-u.x):u.a;u.mx=Math.cos(a);u.my=Math.sin(a);u.want=a;return}if(u.cp>=10&&aiCast(u,u.tgt||(u.fleeT>0&&u.flee&&dst(u,u.flee)<230?u.flee:null)))return;if(u.lure&&u.kind!=='lord'){const l=u.lure,d=Math.hypot(l.x-u.x,l.y-u.y);a=Math.atan2(l.y-u.y,l.x-u.x);g=d>70?1:.05;u.mx=Math.cos(a)*g;u.my=Math.sin(a)*g;u.want=a;return}if(u.cast){const c=u.cast;if((c.t-=dt)<=0)cast(u);else if(c.k==='s27'&&c.tg){u.want=Math.atan2(c.tg.y-u.y,c.tg.x-u.x)}else if(c.k==='spit'&&u.tgt){u.want=Math.atan2(u.tgt.y-u.y,u.tgt.x-u.x)}u.mx=u.my=0;return}
 if((K.sk||K.shoot)&&u.tgt&&!u.grab&&!u.by&&u.rec<=0&&u.wind<=0&&!(u.aim>0)&&(u.sk-=dt)<=0){const d=dst(u,u.tgt);if(K.sk&&d<620){const k=pick(K.sk);u.sk=rnd(3.4,5);if(k==='charge')u.aim=.75;else if(!(k==='summon'&&G.us.filter(v=>v.tmp&&!v.dead).length>3)){{const T=(k==='nova'?1:.75)+lagOf(u.tgt);u.cast={k,t:T,T,r:265};emit('W',{u,k,T,r:265})};return}}
  else if(K.shoot&&u.tgt.player&&d>170&&d<560){u.sk=rnd(2.6,4.2);{const T=.7+lagOf(u.tgt);u.cast={k:'spit',t:T,T};emit('W',{u,k:'spit',T})};return}}u.hung=Math.min(1,u.hung+dt*.02);
 if(u.fleeT>0&&u.flee){u.fleeT-=dt;a=Math.atan2(u.y-u.flee.y,u.x-u.flee.x)+Math.sin(G.t*3+u.ph)*.35;g=1.12;const r=Math.hypot(u.x,u.y);if(r>WORLD-250)a=Math.atan2(-u.y,-u.x)+1.1;
  if(dst(u,u.flee)<130&&u.ch>=1&&Math.random()<dt*(K.eat==='plant'?.8:1.4))dash(u,Math.cos(a),Math.sin(a))}
 else if(u.tgt){const t=u.tgt,lord=u.kind==='lord',m=mouth(u),d=segd(t,m.x,m.y);a=Math.atan2(t.y+t.vy*.18-u.y,t.x+t.vx*.18-u.x);g=1;
  if(u.wind>0)g=.25;else if(u.rec>0)g=.1;else if(d<reach(u)*.75&&Math.abs(angd(u.a,a))<.7)bite(u,(lord?.62:heavy(u)?.55:.42)*(t.player&&gapOf(u,t)>=4?.7:1)+lagOf(t)*.6);
  else if(u.cd>.3){a+=1.25*(u.id%2?1:-1);g=.75}
  else if(d>150&&d<430&&u.ch>=1&&Math.abs(angd(u.a,a))<.3&&!lord&&(u.kind==='carn'||u.kind==='apex')&&Math.random()<dt*.35){u.aim=lord?.75:.5}
 }else if(u.fd&&G.food.includes(u.fd)){a=Math.atan2(u.fd.y-u.y,u.fd.x-u.x);g=.6;if(dst(u,u.fd)<dim(u)[0]+14){eat(u,u.fd)}}
 if(u.aim>0){u.aim-=dt;g=.05;if(u.aim<=0){if(dash(u,Math.cos(u.a),Math.sin(u.a))){u.dash=u.kind==='lord'?.55:.32;u.ram=1}}}
 u.mx=Math.cos(a)*g;u.my=Math.sin(a)*g;u.want=a}
function eat(u,f){const i=G.food.indexOf(f);if(i<0)return;G.food.splice(i,1);G.fdel.push([f.id,u.id]);
 if(u.player){gain(u,f.xp);u.hp=Math.min(u.mhp,u.hp+f.hp);burst(f.x,f.y,4,f.t?[1,.7,.25]:[.6,1,.4],70);emit('eat',f.t,u)}else{u.hung=Math.max(0,u.hung-.35);u.hp=Math.min(u.mhp,u.hp+f.hp*2);u.fd=null;grow(u,f.xp)}}

// 一只生物走一步：服务器和手机用同一段，手机先自己走，服务器再校正
function move(u,dt){
  // 移动
  const np=!u.player&&(u.stun>0||u.slow>0)?plNear(u.x,u.y):null;if(np&&gapOf(u,np)>=4){const g=gapOf(u,np);u.stun=Math.min(u.stun,g>=6?0:.12);if(u.slow>0)u.slow-=dt*2} // 高你 4 级以上：几乎定不住，6 级以上完全定不住
  let sp=u.K.sp*(u.zone&&u.zone.k==='cold'?.68:1)*(1+.04*(u.fz||0))*(u.slow>0?.55:1)*(1+V(u,'spd')),mx=u.mx,my=u.my;if(u.stun>0||u.by)mx=my=0;if(u.rec>0)sp*=.45;if(u.wind>0&&u.player)sp*=.7;if(u.grab)sp*=.75;
  if(u.player){const f=mx*Math.cos(u.a)+my*Math.sin(u.a);if(f<0)sp*=.72;}sp*=spd7(u);
  if(u.mv){u.vx=u.mv[0];u.vy=u.mv[1]}
  else if(u.dash>0){u.dash-=dt;const v=u.kind==='lord'?900:u.player?860:720;u.vx=Math.cos(u.da)*v;u.vy=Math.sin(u.da)*v;
   const sk=F(u,'spk');if(sk||u.ram||u.player){for(const v2 of G.us)if(v2!==u&&!v2.dead&&!u.hitset.has(v2)&&(u.player||v2.player)&&segd(v2,...Object.values(mouth(u)))<18+20*u.s){u.hitset.add(v2);hurt(v2,u,atk(u)*(u.ram?1.15:sk?.3+.6*V(u,'spk'):.3));}}
   if(u.dash<=0){u.vx*=.4;u.vy*=.4;if(u.ram){u.ram=0;u.rec=1.1}}}
  else{const k=1-Math.exp(-dt*5);u.vx+=(mx*sp-u.vx)*k;u.vy+=(my*sp-u.vy)*k}
  const f=flow(u.x,u.y),fk=u.kind==='lord'?.3:1;if(u.fa!==undefined){u.a=u.fa;if(!u.run7)u.fa=undefined}u.x+=(u.vx+f[0]*fk)*dt;u.y+=(u.vy+f[1]*fk)*dt;
  if(u.stun<=0&&!u.by&&!(u.dash>0&&u.ram)&&u.fa===undefined){const w=u.want??u.a,tr=(u.player?9*(u.tr7||1):heavy(u)?2.3:4.2)*(u.player?1:u.tr7?.35:1)*(1+V(u,'spd'))*(u.wind>0?(u.player?.8:.35):1)*(u.rec>0?.4:1);u.a+=clamp(angd(u.a,w),-tr*dt,tr*dt)}
  const r=Math.hypot(u.x,u.y);if(r>WORLD){const k=(r-WORLD)*(u.player?6:2.2)*dt/r;u.x-=u.x*k;u.y-=u.y*k}
  u.ph+=dt*(3+Math.hypot(u.vx,u.vy)*.03);
}
function step(dt){if(SOLO)G.fdel.length=0;G.t+=dt;{const p=plNear(0,0,capped);if(p&&!G.lord){G.lcd=(G.lcd??2.5)-dt;if(G.lcd<=0)callLord(p)}else G.lcd=undefined}G.shake=Math.max(0,G.shake-dt*2.5);G.hurt=Math.max(0,G.hurt-dt*1.8);
 // 潮汐
 if(G.surgeT>0){G.surgeT-=dt;G.surge=Math.min(1,G.surge+dt*.4);if(G.surgeT<=0){G.tide=TIDE;emit('ebb')}}
 else{G.surge=Math.max(0,G.surge-dt*.3);if(G.pls.length)G.tide-=dt;if(G.tide<=0){G.tide=0;G.surgeT=SURGE;emit('surge')}}
 for(let i=G.us.length-1;i>=0;i--){const u=G.us[i];
  if(u.dead){u.dt+=dt;if(u.eater&&!u.eater.dead){const m=mouth(u.eater),k=1-Math.exp(-dt*7);u.x+=(m.x-u.x)*k;u.y+=(m.y-u.y)*k}if(u.dt>.55&&!u.player)G.us.splice(i,1);continue}
  for(const k of['cd','inv','stun','slow','open','seen'])if(u[k]>0)u[k]-=dt;u.flash=Math.max(0,u.flash-dt*6);if(u.sq>0)u.sq=Math.max(0,u.sq-dt*4.5);if(u.gulp>0)u.gulp=Math.max(0,u.gulp-dt*3.2);
  if(u.sT)u.s+=(u.sT-u.s)*(1-Math.exp(-dt*3));if(u.poi){const q=u.poi;q.t-=dt;if((q.k-=dt)<=0){q.k=.5;hurt(u,q.by,q.d,{flat:1,dot:1});if(u.dead)continue}if(q.t<=0)u.poi=null}
  if(u.player){for(const k in u.acd)if(u.acd[k]>0)u.acd[k]-=dt*jetK(u)}
  if(u.fz&&(u.fzt-=dt)<=0)u.fz=0;
  if(u.rec>0)u.rec-=dt;if(u.ch<2){u.rc+=dt/(u.player?mvCd(u):2.1*1.8/jetK(u));if(u.rc>=1){u.rc=0;u.ch++}}
  if(u.player&&u.live)passive(u,dt);if(u.dead)continue;
  if(!u.player){if((u.think-=dt)<=0)think(u);drive(u,dt)}
  if(G.t-u.last>3.5)u.hp=Math.min(u.mhp,u.hp+dt*(u.player?.8+u.mhp*V(u,'reg'):2.2+u.mhp*V(u,'reg')));
  if(u.wind>0){u.wind-=dt;if(u.wind<=0){u.vx+=Math.cos(u.a)*170;u.vy+=Math.sin(u.a)*170;u.player?withView(u,()=>strike(u)):strike(u)}}
  // 钳制
  if(u.grab){const g=u.grab,v=g.u;g.t-=dt;g.k-=dt;if(v.dead||g.t<=0){if(v.by===u)v.by=null;u.grab=null}else{
    if(g.k<=0){g.k=.32;hurt(v,u,atk(u)*.32,{flat:1,dot:1})}
    if(u.grab){const m=mouth(u),[l]=dim(v),c=Math.cos(v.a),s=Math.sin(v.a),side=(u.x-v.x)*c+(u.y-v.y)*s>0?1:-1,k=1-Math.exp(-dt*16);v.x+=(m.x-c*side*l*.92-v.x)*k;v.y+=(m.y-s*side*l*.92-v.y)*k;v.vx=u.vx;v.vy=u.vy}}}
  // 触须抽打
  const wl=F(u,'tail');if(wl&&u.player){u.wt=(u.wt||0)-dt;if(u.wt<=0){const v=near(u,190*u.s+80,v=>Math.cos(angd(u.a,Math.atan2(v.y-u.y,v.x-u.x)))<-.15);if(v){u.wt=1.2;u.whipT=.35;u.whipA=Math.atan2(v.y-u.y,v.x-u.x);hurt(v,u,atk(u)*V(u,'tail'),{flat:1})}}}
  if(u.whipT>0)u.whipT-=dt;
  if(u.nom!==1)move(u,dt);for(let k=u.xm||0;k>0;k--)move(u,dt);
  if(u.player&&u.live){const m=mouth(u),R=26+20*u.s;for(let j=G.food.length-1;j>=0;j--){const o=G.food[j];if(Math.abs(o.x-u.x)>220||Math.abs(o.y-u.y)>220)continue;const d=Math.hypot(o.x-m.x,o.y-m.y);if(d<R||segd(u,o.x,o.y)<4)eat(u,o);else if(d<R*2.2){o.x+=(m.x-o.x)*dt*6;o.y+=(m.y-o.y)*dt*6}}}}
 envStep(dt);skStep(dt);step27(dt);
 // 飞弹
 for(let i=G.shots.length-1;i>=0;i--){const q=G.shots[i];q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;let hit=q.t>2;plays(p=>{if(!hit&&segd(p,q.x,q.y)<q.r&&!(p.inv>0)){hurt(p,q.by,q.d,{flat:1});hit=true}});if(hit)G.shots.splice(i,1)}
 // 软碰撞
 const n=G.us.length;for(let i=0;i<n;i++){const u=G.us[i];if(u.dead||u.dash>0||u.mv||u.by||u.grab)continue;const ru=dim(u)[1]*1.15;for(let j=i+1;j<n;j++){const v=G.us[j];if(v.dead||v.dash>0||v.mv||v.by||v.grab)continue;const dx=v.x-u.x,dy=v.y-u.y,m=ru+dim(v)[1]*1.15;if(Math.abs(dx)<m&&Math.abs(dy)<m){const d=Math.hypot(dx,dy)||1;if(d<m){const k=(m-d)/d*Math.min(1,dt*7)*.5,a=v.s/(u.s+v.s)*2,b=2-a;u.x-=dx*k*a;u.y-=dy*k*a;v.x+=dx*k*b;v.y+=dy*k*b}}}}
 // 食物、繁殖补充：新个体出生在远处的同类身边
 for(const f of G.food){const w=flow(f.x,f.y);f.x+=(w[0]*1.4+(f.vx||0))*dt;f.y+=(w[1]*1.4+(f.vy||0))*dt;if(f.vx){f.vx*=1-dt*1.5;f.vy*=1-dt*1.5}f.a+=Math.sin(G.t*.4+f.w)*dt*.12;const r=Math.hypot(f.x,f.y);if(r>WORLD+100){f.x*=-.95;f.y*=-.95}}
 let al=0;for(const f of G.food)al+=!f.t;if(al<190)school();if(G.food.length-al<50){const p=spot(700,G.p?.x,G.p?.y);crumb(p.x,p.y,Math.random()<.5)}
 for(let i=G.respawn.length-1;i>=0;i--){const q=G.respawn[i];if((q.t-=dt)<=0){const mate=G.us.find(v=>v.kind===q.k&&!v.dead&&plD(v.x,v.y)>1000&&Math.random()<.4),s=mate?{x:mate.x+rnd(-60,60),y:mate.y+rnd(-60,60)}:spot(1000);mk(q.k,s.x,s.y);G.respawn.splice(i,1)}}
 for(let i=G.fx.length-1;i>=0;i--){const f=G.fx[i];f.t+=dt;if(f.t>f.l){G.fx[i]=G.fx[G.fx.length-1];G.fx.pop();continue}if(f.suck&&f.t>.28){const m=mouth(f.suck),dx=m.x-f.x,dy=m.y-f.y,d=Math.hypot(dx,dy)||1;f.vx+=dx/d*2600*dt;f.vy+=dy/d*2600*dt;if(d<26*f.suck.s+14){f.t=f.l;f.suck.gulp=Math.min(1,(f.suck.gulp||0)+.25);emit('sip')}}f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-dt*2.5;f.vy*=1-dt*2.5}
 for(let i=G.num.length-1;i>=0;i--)if((G.num[i].t+=dt)>.9)G.num.splice(i,1)}

// ---------- 退场与出场 ----------
// 按联机来分：角色存档（charSave）和世界存档（worldSave）互不依赖。
// 退场 = 角色离开，世界照常运转；出场 = 角色带着存档进入一个正在运转的世界。
// 单机时世界也存在本地；联机后世界由服务器管，客户端只用 charSave / leave / join。
const SNAP_V=3,prim=o=>{const r={};for(const k in o){const v=o[k];if(typeof v==='boolean'||typeof v==='string'||typeof v==='number'&&Number.isFinite(v))r[k]=typeof v==='number'?Math.round(v*1000)/1000:v}return r},still0={fa:undefined,mv:null,hide:0,slow7:0,b8:0,al:1,sx:1,sy:1,tr7:0,wind:0,aim:0,dash:0,rec:0,stun:0,whipT:0};
const charSave=p=>({...prim(p),map:G.map,path:p.path,act:p.org.act||null,pq:p.pq,diet:p.diet,acd:p.acd,tk:p.tk});
function worldSave(){const kinds={};for(const k in KIND)if(KIND[k].gene)kinds[k]={gene:KIND[k].gene,path:KIND[k].path,rt:KIND[k].rt,fx:KIND[k].fx,diet:KIND[k].diet};
 return{map:G.map,tide:G.tide,surge:G.surge,surgeT:G.surgeT,t:G.t,nid:G.nid,kinds,zones:G.zones.map(prim),food:G.food.map(prim),respawn:G.respawn.map(prim),us:G.us.filter(u=>!u.player&&!u.dead).map(u=>({...prim(u),lord:u===G.lord||undefined}))}}
function worldLoad(S){reset(S.map);for(const k in S.kinds)if(KIND[k])Object.assign(KIND[k],{spr:'$'+k,tint:undefined},S.kinds[k]);for(const k in S.kinds)if(KIND[k]&&S.kinds[k].path){KIND[k].path=fitPath(S.kinds[k].path,S.map);KIND[k].gene=geneAt(KIND[k].path,S.map)}
 G.us.length=0;G.lord=null;G.tide=S.tide;G.surge=S.surge;G.surgeT=S.surgeT;G.t=S.t;G.zones.length=0;G.zones.push(...S.zones.map(z=>({...z})));G.food.length=0;G.food.push(...S.food.map(f=>({...f})));G.respawn.push(...S.respawn.map(r=>({...r})));
 for(const e of S.us){if(!KIND[e.kind])continue;const u=mk(e.kind,e.x,e.y),{lord,...d}=e;Object.assign(u,d,still0,{dead:false});if(lord)G.lord=u}G.nid=Math.max(S.nid,G.nid)}
// 退场：从场上消失，别人不再追它、抓它，它留下的弹药和毒也一起消失
function leaveSolo(p){{const i=G.pls.indexOf(p);if(i>=0)G.pls.splice(i,1)}const i=G.us.indexOf(p);if(i>=0)G.us.splice(i,1);for(const u of G.us){for(const k of['tgt','flee','by','grab']){const v=u[k];if(v&&(v===p||v.u===p))u[k]=null}if(u.poi&&u.poi.by===p)u.poi=null;u.mark=null}
 G.ps=G.ps.filter(q=>q.p!==p);G.sks=G.sks.filter(q=>q.p!==p&&q.sid!=='rx');JOBS.length=0;XD=[];p.run7=null;clear7(p);for(const u of G.us){u.d7=null;u.lure=null;u.run7=null;u.c27=null;clear7(u);if(u.cast&&u.cast.k==='s27')u.cast=null}if(G.p===p)G.p=null;G.hurt=0;burst(p.x,p.y,36,[.6,1,.9],260)}
function leave(p){if(SOLO)return leaveSolo(p);for(const L of[G.us,G.pls]){const i=L.indexOf(p);if(i>=0)L.splice(i,1)}for(const u of G.us){for(const k of['tgt','flee','by','grab']){const v=u[k];if(v&&(v===p||v.u===p))u[k]=null}if(u.cast&&u.cast.tg===p)u.cast=null;if(u.d7)for(const k in u.d7)if(u.d7[k].by===p)delete u.d7[k]}for(let i=JOBS.length-1;i>=0;i--)if(JOBS[i][1]===p)JOBS.splice(i,1);p.run7=null}
// 出场点：离上次的位置越近越好，但附近不能有比自己强的
function landing(x,y,cp){let best=null,bs=-1e9;for(let i=0;i<60;i++){const r=i*32,a=rnd(TAU);let q={x:x+Math.cos(a)*r,y:y+Math.sin(a)*r};const h=Math.hypot(q.x,q.y);if(h>WORLD-250){const k=(WORLD-250)/h;q.x*=k;q.y*=k}let d=900;for(const u of G.us)if(!u.dead&&(u.cp>=cp||u===G.lord)&&u.K.eat!=='plant')d=Math.min(d,Math.hypot(u.x-q.x,u.y-q.y)*(u===G.lord?.6:1));if(d>520)return q;if(d>bs){bs=d;best=q}}return best}
function join(me){const{path,act,pq,diet,acd,tk,map,...d}=me,q=landing(me.x,me.y,me.lv),p=mkPlayer({path,act});Object.assign(p,d,still0,{id:p.id,x:q.x,y:q.y,vx:0,vy:0,player:true,dead:false,pq:pq.slice(),picks:pq.length,diet:{...diet},acd:{...acd},tk:{...tk}});p.fx=tally(p.path);stats(p);p.hp=Math.max(1,Math.min(p.mhp,me.hp));p.s=p.sT*.3;p.live=true;p.inv=3;p.flash=1;burst(p.x,p.y,36,[.6,1,.9],260);return p}

// 主动技能规则：施放、命中、元素反应
for(const e of ELS)for(const a of ACN){const A=AC[a];ORG[e+'_'+a]={slot:A.s,m:Math.max(EL[e].m,A.m),act:1,el:e,ac:a,v:l=>A.sh?'+'+Math.round(A.p(l)*100)+'%':'×'+A.p(l).toFixed(1)}}
// CST：现在是谁在放技能（空 = 玩家）。敌人 = 除了自己和同类以外的所有单位
let CST=null;const hostile=(u,v)=>!u?!v.player:u.player?v!==u&&!(v.player&&!v.live):v!==u&&(v.player||v.kind!==u.kind);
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

// ===== 实战：27 个主动技能 + 60 个特殊能力 =====
// 规则和画面分开：V 是画面接口，没有画面时（测试、以后的服务器）所有调用都是空操作
let V27=new Proxy({},{get:()=>()=>({})}),XD=[];
const JOBS=[];                                   // 放出去以后自己运行的东西：漩涡、刺阵、小体、飞刺
const X27=f=>{if(XD.length<900)XD.push([f,CST||G.p])};       // 这一帧要画的
const job=g=>{if(JOBS.length<900)JOBS.push([g,CST||G.p])},later27=(t,f)=>job(function*(){let u=0;while(u<t)u+=yield;f()}());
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
const stun7=(v,t)=>{if(NETC)return;if(v.player){if(G.t<(v.si||0)||v.run7)return;v.si=G.t+t*.5+1.6} // 玩家被定住后，有一小段时间不会再被定
 v.stun=Math.max(v.stun,t*tough7(v));if(tough7(v)===1)halt(v)};
const push7=(v,a,k)=>{if(NETC)return;const q=k*(v.kind==='lord'?.2:tough7(v));v.vx+=Math.cos(a)*q;v.vy+=Math.sin(a)*q};
const angTo=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),heal7=(p,k)=>{if(NETC)return;p.hp=Math.min(p.mhp,p.hp+p.mhp*k)};
// 持续掉血：同一种只保留一份，再中就重新计时
function dot7(v,id,t,total){v.d7=v.d7||{};v.d7[id]={t,k:.5,d:total*.5/t,by:CST||G.p}}
const boom7=(x,y,r,big=1)=>{V27.shock(x,y,r);emit('boom',{x,y,r,big,ai:!!CST&&CST!==G.p})};
// 命中：f=这一下占技能总伤害的几成；同一次施放对同一个敌人最多打满 cap
function H7(c,v,f,a,kb=60,o={}){const p=c.p;if(v.dead||p.dead)return 0;const s=c.sum.get(v)||0;f=Math.min(f,c.cap-s);if(f<=.004)return 0;c.sum.set(v,s+f);const first=!s;a=a??angTo(p,v);
 let m=c.mul;if(has(p,'甲片3')&&v.cp<p.cp)m*=1.5;if(has(p,'透明膜3')&&!v.player&&(v.seen<=0||v.tgt!==p&&v.flee!==p))m*=1.5;if(has(p,'触须2')&&Math.cos(angd(v.a,angTo(v,p)))<-.2)m*=1.4;
 if(has(p,'钩爪0')){if(G.t-(v.ript||-9)>6)v.rip=0;m*=1+.15*Math.min(4,v.rip||0);v.rip=(v.rip||0)+1;v.ript=G.t}
 if(v.hp<v.mhp*.5)m*=1+V(p,'exe');let bg=0;if(Math.random()<V(p,'crit')){m*=2;bg=1}
 const d=c.D*f*m,h0=v.hp,x=v.x,y=v.y;hurt(v,p,d,{flat:1,sk:1,prc:has(p,'尖刺3'),bg});const real=Math.max(0,h0-Math.max(0,v.hp));push7(v,a,kb*4);V27.impact(x-Math.cos(a)*dim(v)[0]*.4,y-Math.sin(a)*dim(v)[0]*.4,a,f);c.last=[x,y];c.at.push([x,y]);if(c.at.length>8)c.at.shift();
 sp7hit(c,v,a,f,d,real,first,x,y);return d}
const sub7=(c,v,k)=>{if(!v.dead&&!c.p.dead)hurt(v,c.p,c.D*k,{flat:1,sk:1})},around=(v,r,n,x=v.x,y=v.y)=>foes(x,y,r).filter(u=>u!==v).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,n);
function sp7hit(c,v,a,f,d,real,first,x,y){const p=c.p,S=sp27(p),on=k=>S.has(k),al=!v.dead;if(!S.size)return;
 if(on('吸盘0')&&c.heal<.25){const k=Math.min(.25-c.heal,real*.2/p.mhp);c.heal+=k;heal7(p,k);V27.motes({x,y},p,3,'r')}
 if(first){V27.on7(p,v,a,x,y);
  if(on('尖刺0')){V27.sp('尖刺0',x,y,a);for(const u of foes(x+Math.cos(a)*130,y+Math.sin(a)*130,70))if(u!==v)sub7(c,u,.5)}
  if(on('尖刺2')){V27.sp('尖刺2',x,y,a);for(const u of around(v,150,3,x,y))sub7(c,u,.2)}
  if(on('触须1')){for(const u of around(v,260,2,x,y)){V27.link(x,y,u.x,u.y,'触须1');sub7(c,u,f*.5)}}
  if(on('电囊0')){let q=[x,y];for(const u of around(v,300,3,x,y)){V27.zap(q[0],q[1],u.x,u.y);q=[u.x,u.y];sub7(c,u,.25)}}
  if(on('再生泡0')&&c.gr<5){c.gr++;heal7(p,.03);V27.motes({x,y},p,3,'g')}
  if(on('再生泡1')&&al){V27.sp('孢子',x,y,a,v);later27(3,()=>{if(v.dead)return;V27.sp('孢爆',v.x,v.y,a);boom7(v.x,v.y,130,.4);for(const u of foes(v.x,v.y,120))sub7(c,u,.3)})}
  if(on('吸盘3'))pool7(c,x,y,'s',3);if(on('毒腺1'))pool7(c,x,y,'a',3);if(on('电囊3'))pool7(c,x,y,'z',2);
  if(on('光器2'))later27(.2,()=>{if(c.sum.size===1&&!v.dead){V27.sp('光器2',v.x,v.y,a);sub7(c,v,.5)}});
  if(on('鞭毛0')){V27.sp('鞭毛0',x,y,a);for(const u of foes(x,y,230)){const q=u.kind==='lord'?.15:tough7(u);u.vx+=(x-u.x)*3*q;u.vy+=(y-u.y)*3*q}}}
 if(al){
  if(on('钩爪1')&&first&&tough7(v)===1){V27.link(p.x,p.y,v.x,v.y,'钩爪1');const m=mouth(p);v.vx=(m.x-v.x)*4;v.vy=(m.y-v.y)*4}
  if(on('钩爪2')&&v.kind!=='lord'&&!v.player&&v.hp<v.mhp*.2){V27.sp('钩爪2',v.x,v.y,a);hurt(v,p,v.mhp*9,{flat:1,sk:1,prc:1})}
  if(on('钩爪3')&&first){stun7(v,1);V27.sp('钩爪3',v.x,v.y,a,v)}if(on('触须0')&&first){stun7(v,.6);V27.sp('触须0',v.x,v.y,a,v)}
  if(on('吸盘2')&&first){v.slow=Math.max(v.slow,3);p.b7=Math.max(p.b7||0,3);V27.motes({x,y},p,3,'b')}
  if(on('甲片0')&&first){push7(v,a,900);V27.sp('甲片0',x,y,a)}
  if(on('毒腺3')){v.weak=4;V27.sp('毒腺3',x,y,a,v)}if(on('羽尾1')&&first){stun7(v,.8);V27.sp('羽尾1',x,y,a)}
  if(on('羽尾0')&&first){if(v.chl>0){v.chl=0;const s0=v.stun;stun7(v,1);if(v.stun>s0)v.ice=tough7(v);v.slow=Math.max(v.slow,1.5)}else{v.chl=9;v.slow=Math.max(v.slow,1)}}
  if(on('尖刺1'))dot7(v,'r',4,c.D*.4);if(on('毒腺0'))dot7(v,'g',6,c.D*.5);if(on('光器0')){dot7(v,'f',3,c.D*.35);if(first)later27(.6,()=>{for(const u of around(v,150,1))dot7(u,'f',3,c.D*.35)})}}
 if(v.dead&&!v.k7){v.k7=1;if(on('吸盘1')){p.acd.act=Math.max(0,(p.acd.act||0)-2);V27.motes({x,y},p,4,'b')}
  if(on('毒腺2')){boom7(x,y,190,.5);for(const u of foes(x,y,180))if(u!==v)sub7(c,u,.5)}
  if(on('再生泡3'))for(const u of around(v,300,2,x,y)){V27.link(x,y,u.x,u.y,'再生泡3');sub7(c,u,.15);if(v.d7)for(const k in v.d7)u.d7={...u.d7,[k]:{...v.d7[k],k:.5}};if(v.slow>0)u.slow=Math.max(u.slow,1.5)}}}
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
// 一整圈刺合成一个来算：一根一个的话，几十个人同时放，飞行物会超过上限，多出来的就没了
function ring7(c,x,y,b,a0,n,sp,len,w){job(function*(){let g=0;const seen=new Set(),L=foes(x,y,b+len+40);while(g<len){const dt=yield,g0=g;g=Math.min(len,g+sp*dt);const R=b+g;X27(()=>V27.volley(x,y,R,a0,n,w,g/len,c.p));for(const v of L){if(v.dead||seen.has(v))continue;const dx=v.x-x,dy=v.y-y,d=Math.hypot(dx,dy),q=dim(v)[1]*.8+20;if(d>R+q||d<b+g0-q)continue;const a=Math.atan2(dy,dx),st=TAU/n,i=Math.round((a-a0)/st),off=Math.abs(angd(a,a0+i*st))*d;if(off>q)continue;seen.add(v);const m=1+(Math.abs(off-st*d)<q?1:0);for(let j=0;j<m;j++)H7(c,v,.5,a,40)}}}())}
const L7={
'000':function*(c){const p=c.p;yield*tw7(.18,k=>{p.sx=1-.25*k});let a=c.dir,r=p.a,n=0,tk=0;const T=1.35;while(n<T){const dt=yield;n+=dt;if(Math.hypot(p.mx,p.my)>.1)a+=clamp(angd(a,Math.atan2(p.my,p.mx)),-4.5*dt,4.5*dt);p.mv=[Math.cos(a)*560,Math.sin(a)*560];p.inv=Math.max(p.inv,.12);r+=dt*20;p.fa=r;p.sx=.75;const B=dim(p)[0]*.75+14,rr=r;X27(()=>V27.ball(p.x,p.y,B,rr));if((tk-=dt)<=0){tk=.2;V27.puff(p.x-Math.cos(a)*B,p.y-Math.sin(a)*B,.4);for(const v of foes(p.x,p.y,B+18))H7(c,v,.36,angTo(p,v),40)}}p.fa=a;p.a=a;boom7(p.x,p.y,130,.4)},
'001':function*(c){const p=c.p,n=16+2*c.l,B=dim(p)[0]*.6;yield*hold7(c,.28,k=>{p.sx=p.sy=1+.15*k;X27(()=>V27.spikes(p.x,p.y,B,16,k*.8,p.a,.4))});p.sx=p.sy=1;boom7(p.x,p.y,220,1);for(let w=0;w<2;w++){ring7(c,p.x,p.y,B*.6,p.a+w*.5*TAU/n,n,800,360*c.rg,w);if(!w)yield*tw7(.16,()=>{})}},
'002':function*(c){const p=c.p,T=foes(p.x,p.y,300*c.rg).slice(0,8);let g=0;const arms=()=>{for(const e of T)if(!e.dead)V27.arm(p.x,p.y,e.x,e.y,g,e.id)};yield*hold7(c,.2,k=>{g=k;X27(arms)});yield*hold7(c,.4,()=>{for(const e of T)if(!e.dead){const h=angTo(p,e)+.03,d=dst(p,e),q=tough7(e),m=dim(p)[1]+dim(e)[1]+16;stun7(e,.3);if(d>m){const s=Math.min(d-m,(d-m)*.13*q);e.x-=Math.cos(h)*s;e.y-=Math.sin(h)*s}}X27(arms)});
  for(let j=0;j<3;j++){for(const e of T)if(dst(p,e)<260)H7(c,e,.34,null,0);emit('boom',{ai:!!CST&&CST!==G.p,x:p.x,y:p.y,r:140,big:.3});yield*hold7(c,.17,k=>{p.sx=p.sy=1+.1*Math.sin(k*Math.PI);for(const e of T)stun7(e,.2);X27(arms);X27(()=>V27.coil(p.x,p.y,dim(p)[0]+20,k))})}p.sx=p.sy=1;for(const e of T)push7(e,angTo(p,e),420);boom7(p.x,p.y,190,.5)},
'010':function*(c){const p=c.p;yield*hold7(c,.1,k=>{p.sx=1-.14*k});yield*rush7(c,c.dir,540*c.rg,.34,{f:1,on:()=>X27(()=>V27.lance(p.x,p.y,c.dir,dim(p)[0]))});emit('boom',{ai:!!CST&&CST!==G.p,x:p.x,y:p.y,r:90,big:.4})},
'011':function*(c){const p=c.p,a=aim7(c,760);yield*hold7(c,.3,k=>{p.fa=a;X27(()=>V27.hold(p.x,p.y,a,dim(p)[0],k))});emit('boom',{ai:!!CST&&CST!==G.p,x:p.x,y:p.y,r:100,big:.5});p.vx-=Math.cos(a)*260;p.vy-=Math.sin(a)*260;pro7(c,{x:p.x+Math.cos(a)*dim(p)[0],y:p.y+Math.sin(a)*dim(p)[0],a,sp:1150,len:860*c.rg,f:1,s:1.5,r:34,pierce:1,kb:100})},
'012':function*(c){const p=c.p;for(let j=0;j<3;j++){const a=Math.hypot(p.mx,p.my)>.1?Math.atan2(p.my,p.mx):aim7({...c,st:0},420);yield*rush7(c,a,215*c.rg,.15,{f:.4,kb:50});V27.stab(p.x,p.y,a,dim(p)[0]);yield*tw7(.07,()=>{})}},
'020':function*(c){const p=c.p,n=6+Math.floor(c.l/3),B=dim(p)[0]*.7;yield*hold7(c,.3,k=>X27(()=>V27.quills(p.x,p.y,p.a,B,n,k)),.7);const T=foes(p.x,p.y,620*c.rg).sort((a,b)=>dst(p,a)-dst(p,b)).slice(0,Math.min(n,4));for(let i=0;i<n;i++){const a=p.a+Math.PI+(i/(n-1)-.5)*2.6;pro7(c,{x:p.x+Math.cos(a)*B,y:p.y+Math.sin(a)*B,a:p.a+(a-p.a-Math.PI)*-.7,sp:640,len:900*c.rg,f:.34,s:.55,r:18,home:T.length?T[i%T.length]:null});yield*tw7(.05,()=>{})}},
'021':function*(c){const p=c.p,R=(dim(p)[0]*.8+85)*c.rg,a0=p.a;let tk=0;yield*tw7(.7,k=>{p.slow7=.75;const a=a0+TAU*2.5*io7(k);p.fa=a;X27(()=>V27.saw(p.x,p.y,a,R+40,1-Math.abs(k*2-1)**3));if(k>=tk){tk+=.24;for(const v of foes(p.x,p.y,R))H7(c,v,.25,null,14)}});p.slow7=0;p.fa=a0;for(const v of foes(p.x,p.y,R))push7(v,angTo(p,v),420)},
'022':function*(c){const p=c.p,a=aim7(c,420),R=200*c.rg,x=p.x+Math.cos(a)*(R*.75),y=p.y+Math.sin(a)*(R*.75);yield*hold7(c,.15,k=>{p.sx=1-.1*Math.sin(k*Math.PI)});V27.thorns(x,y,R,5);job(function*(){let t=0,n=.35;while(t<5){const dt=yield;t+=dt;if((n-=dt)<=0){n=.5;for(const v of foes(x,y,R-10)){H7(c,v,.14,null,0);v.slow=Math.max(v.slow,.6)}}}}())},
'100':function*(c){const p=c.p;c.cap=2.4;let r=p.a;p.curl=c;p.c7={};yield*tw7(2.5,k=>{p.slow7=.35;p.inv=Math.max(p.inv,.12);p.sx=.72;r+=.03;const q=Math.min(1,k*9),R=dim(p)[0]*.62;X27(()=>V27.curl(p.x,p.y,R,r,q));for(const v of foes(p.x,p.y,R+14))if((v.wind>0||dst(v,p)<R+dim(v)[1]+20)&&!(G.t-(p.c7[v.id]||-9)<.5)){p.c7[v.id]=G.t;V27.parry(p.x,p.y,R+34,angTo(p,v));H7(c,v,.8,null,130);v.rec=Math.max(v.rec,.5)}});p.curl=null;p.slow7=0;p.sx=1;boom7(p.x,p.y,170,.6)},
'101':function*(c){const p=c.p,a=c.dir,got=[];yield*hold7(c,.12,k=>{p.sx=1-.12*k});yield*rush7(c,a,600*c.rg,.62,{flat:1,r:44,hit:e=>{H7(c,e,.4,a,0);if(tough7(e)===1&&got.length<7)got.push(e)},on:()=>{const l=dim(p)[0];got.forEach((e,i)=>{if(e.dead)return;const o=((i%3)-1)*dim(p)[1]*1.1,x=p.x+Math.cos(a)*(l+dim(e)[1]+20)-Math.sin(a)*o,y=p.y+Math.sin(a)*(l+dim(e)[1]+20)+Math.cos(a)*o;e.x+=(x-e.x)*.4;e.y+=(y-e.y)*.4;stun7(e,.25)});X27(()=>V27.plow(p.x,p.y,a,l,dim(p)[1]))}});const x=p.x+Math.cos(a)*dim(p)[0],y=p.y+Math.sin(a)*dim(p)[0];boom7(x,y,170,.8);for(const e of foes(x,y,120))H7(c,e,.6,angTo({x:p.x-Math.cos(a)*60,y:p.y-Math.sin(a)*60},e),150)},
'102':function*(c){const p=c.p,x=p.x,y=p.y,a0=p.a,h={x,y};V27.husk(x,y,p,1.7);for(const v of foes(x,y,560)){if(v.player)continue;if(v.tgt===p||v.tgt===null&&v.K.eat==='meat'){if(v.kind!=='lord')v.tgt=null;v.lure={x,y,t:1.6};v.flee=null}}p.hide=1.6;const mv=Math.hypot(p.mx,p.my)>.1?c.dir:p.a+Math.PI;yield*rush7(c,mv,300*c.rg,.2,{r:-99,hit:()=>{}});heal7(p,.15);V27.motes({x:p.x,y:p.y},p,8,'g');later27(1.5,()=>{boom7(x,y,200,.7);V27.shards(x,y);for(const v of foes(x,y,175*c.rg))H7(c,v,1,angTo(h,v),110)})},
'110':function*(c){const p=c.p;{const m=p.player?shieldAmt(p,c.l):p.mhp*.35;p.sh7={hp:m,m}};let r=0,t=0,q=0;job(function*(){while(t<6&&p.sh7&&p.sh7.hp>0&&!p.dead){const dt=yield;t+=dt;r+=dt*.5;q=Math.min(1,t*4);const k=p.sh7?1-p.sh7.hp/p.sh7.m:1,R=dim(p)[0]+26,rr=r,qq=q;X27(()=>V27.dome(p.x,p.y,R,rr,qq,k))}if(p.dead)return;p.sh7=null;boom7(p.x,p.y,260*c.rg,1);V27.shards(p.x,p.y);for(const v of foes(p.x,p.y,235*c.rg))H7(c,v,1,null,130)}());yield},
'111':function*(c){const p=c.p,a0=p.a,R=(dim(p)[0]+130)*c.rg,seen=new Set();yield*hold7(c,.16,k=>{p.fa=a0+.5*k});yield*tw7(.3,k=>{p.slow7=.3;const g=io7(k)*TAU,a=a0+Math.PI-g;p.fa=a0+.5-g;X27(()=>V27.tail(p.x,p.y,a,R));for(const v of foes(p.x,p.y,R-30))if(!seen.has(v)&&(((a0+Math.PI-angTo(p,v))%TAU+TAU)%TAU)<=g+.1){seen.add(v);H7(c,v,1,angTo(p,v)-.5,150)}});p.slow7=0;p.fa=a0;emit('boom',{ai:!!CST&&CST!==G.p,x:p.x,y:p.y,r:R,big:.7})},
'112':function*(c){const p=c.p;let got=0;yield*hold7(c,.08,k=>{p.sx=1-.14*k});yield*rush7(c,c.dir,290*c.rg,.2,{r:36,hit:e=>{got=1;H7(c,e,1,c.dir,170);stun7(e,1.2);V27.sp('stun',e.x,e.y,0,e)},on:()=>X27(()=>V27.shieldFront(p.x,p.y,c.dir,dim(p)[0])),stop:()=>got});if(got)boom7(p.x+Math.cos(c.dir)*dim(p)[0],p.y+Math.sin(c.dir)*dim(p)[0],150,1)},
'120':function*(c){const p=c.p,e=tgt7(c,400*c.rg,1.2);if(!e){c.miss=1;return}let g=0,w=0;const rope=()=>V27.rope(p.x,p.y,e.x,e.y,g,w,dim(e)[1]+16);yield*hold7(c,.15,k=>{g=k;X27(rope)},.6);for(let j=0;j<5&&!e.dead;j++){H7(c,e,.2,null,0);yield*hold7(c,.38,k=>{w=Math.min(1,j+k*3);stun7(e,.4);e.sq=Math.max(e.sq||0,.4);if(tough7(e)===1){const d=dst(p,e),m=dim(p)[0]+dim(e)[1]+24;if(d>m){const h=angTo(p,e);e.x-=Math.cos(h)*(d-m)*.08;e.y-=Math.sin(h)*(d-m)*.08}e.vx=e.vy=0}X27(rope)},.6)}},
'121':function*(c){const p=c.p,tk={};let f=0;yield*tw7(3,()=>{p.b8=1;const v=Math.hypot(p.mx,p.my)>.1?1:0;if(!v){p.mx=Math.cos(p.a);p.my=Math.sin(p.a)}if(++f%6===0){V27.steps(p.x,p.y,p.a,dim(p)[1]);V27.ghost(p)}X27(()=>V27.legs(p.x,p.y,p.a,dim(p)[0],dim(p)[1]));for(const e of foes(p.x,p.y,dim(p)[1]+20))if(G.t-(tk[e.id]||-9)>.5){tk[e.id]=G.t;H7(c,e,.34,p.a+1.2,40)}});p.b8=0},
'122':function*(c){const p=c.p,got=new Set(),L=440*c.rg;yield*tw7(1.6,k=>{p.slow7=.45;const m=mouth(p),a=p.a;X27(()=>V27.suck(m.x,m.y,a,L,Math.min(1,k*6,(1-k)*6)));for(const e of foes(m.x,m.y,L)){if(got.has(e))continue;const h=angTo(m,e);if(Math.abs(angd(a,h))>.75&&dst(m,e)>90)continue;const d=Math.max(1,dst(m,e)-dim(e)[1]),q=tough7(e);e.x-=Math.cos(h)*(2+5*k)*q;e.y-=Math.sin(h)*(2+5*k)*q;stun7(e,.2);if(d<46){got.add(e);H7(c,e,1,a,0);heal7(p,.05);p.gulp=1;V27.motes(e,p,4,'g')}}});p.slow7=0;const m=mouth(p);for(const e of foes(m.x,m.y,L*.8))if(!got.has(e)&&Math.abs(angd(p.a,angTo(m,e)))<.75)H7(c,e,.5,p.a,20)},
'200':function*(c){const p=c.p,R=200*c.rg;for(let n=0;n<2;n++){yield*hold7(c,.12,k=>X27(()=>V27.whips(p.x,p.y,p.a,dim(p)[0],R,.25*k,0)),.7);const a=p.a;for(const v of foes(p.x,p.y,R)){const s=Math.sin(angd(a,angTo(p,v)));H7(c,v,Math.abs(s)>.35?.5:.3,a+Math.sign(s)*Math.PI/2,80)}for(const s of[-1,1])V27.shock(p.x-Math.sin(a)*s*R*.8,p.y+Math.cos(a)*s*R*.8,95);emit('boom',{ai:!!CST&&CST!==G.p,x:p.x,y:p.y,r:R,big:.45});yield*hold7(c,.16,k=>X27(()=>V27.whips(p.x,p.y,p.a,dim(p)[0],R,.25+.75*out7(k),1-k)),.7)}},
'201':function*(c){const p=c.p,a=aim7(c,460),R=215*c.rg;let x=p.x+Math.cos(a)*90,y=p.y+Math.sin(a)*90;const x1=p.x+Math.cos(a)*270,y1=p.y+Math.sin(a)*270,r0=p.a;yield*tw7(.22,k=>{p.fa=r0-TAU*k});p.fa=r0;job(function*(){let t=0,n=.4;while(t<3.4){const dt=yield;t+=dt;x+=(x1-x)*.08;y+=(y1-y)*.08;const q=Math.min(1,t*3),al=Math.min(1,(3.4-t)*4);X27(()=>V27.vortex(x,y,R*q,al));for(const v of foes(x,y,R*1.15)){const d=Math.hypot(v.x-x,v.y-y)||1,f=(v.kind==='lord'?50:tough7(v)*300)*dt*(d<50?.1:1);v.x+=-(v.x-x)/d*f-(v.y-y)/d*f*.8;v.y+=-(v.y-y)/d*f+(v.x-x)/d*f*.8;v.slow=Math.max(v.slow,.3)}if((n-=dt)<=0){n=.4;for(const v of foes(x,y,R))H7(c,v,.14,null,0)}}boom7(x,y,R,.5);for(const v of foes(x,y,R))push7(v,angTo({x,y},v),380)}())},
'202':function*(c){const p=c.p,a=aim7(c,460);for(let n=0;n<3;n++){const x=p.x,y=p.y,b=a,seen=new Set();yield*hold7(c,.13,k=>{p.fa=b+(n%2?-.25:.25)*Math.sin(k*Math.PI)},.5);job(function*(){let t=0;while(t<.75){t+=yield;const k=t/.75,r=60+400*c.rg*out7(k);X27(()=>V27.crest(x,y,b,r,1-k));for(const v of foes(x,y,r))if(!seen.has(v)&&Math.abs(angd(b,angTo({x,y},v)))<.95){seen.add(v);H7(c,v,.34,angTo({x,y},v),70)}}}())}p.fa=a},
'210':function*(c){const p=c.p,R=270*c.rg;yield*hold7(c,.32,k=>{p.sx=p.sy=1+.12*k;X27(()=>V27.fluke(p.x,p.y,p.a,dim(p)[0],.7+.6*k))},.25);p.sx=p.sy=.88;const x=p.x-Math.cos(p.a)*60,y=p.y-Math.sin(p.a)*60;boom7(x,y,R+50,1.5);V27.cracks(x,y,R);for(const v of foes(p.x,p.y,R)){H7(c,v,1,null,70);stun7(v,1);V27.sp('stun',v.x,v.y,0,v)}yield*tw7(.25,k=>{p.sx=p.sy=.88+.12*k;X27(()=>V27.fluke(p.x,p.y,p.a,dim(p)[0],1-k*.9))})},
'211':function*(c){const p=c.p,v=tgt7(c,560*c.rg),a=v?angTo(p,v):c.dir,d=v?clamp(dst(p,v)-20,150,560*c.rg):420;yield*hold7(c,.3,k=>{p.fa=a;p.sx=1-.38*k;p.sy=1+.14*k;X27(()=>V27.spring(p.x,p.y,a,dim(p)[0],k))},.1);yield*rush7(c,a,d,.2,{r:-99,hit:()=>{}});boom7(p.x,p.y,245*c.rg,1.3);V27.rays(p.x,p.y,220*c.rg);for(const e of foes(p.x,p.y,205*c.rg))H7(c,e,1,null,130)},
'212':function*(c){const p=c.p,n=Math.min(5,2+Math.ceil(c.l/3)),B=[];yield*hold7(c,.3,k=>{p.sy=1+.1*Math.sin(k*20)*k},.6);p.sy=1;for(let i=0;i<n;i++){const a=p.a+(i-(n-1)/2)*.8;B.push({x:p.x+Math.cos(a)*50,y:p.y+Math.sin(a)*50,a,ph:i*2,cd:.2,T:null})}V27.bubbles(p.x,p.y,14,80);c.cap=1.3;job(function*(){let t=0;while(t<8&&!p.dead){const dt=yield;t+=dt;const al=Math.min(1,(8-t)*3);for(const[i,b]of B.entries()){if(!b.T||b.T.dead||dst(p,b.T)>620||(c.sum.get(b.T)||0)>=1.29)b.T=foes(p.x,p.y,480).filter(v=>(c.sum.get(v)||0)<1.29).sort((u,v)=>Math.hypot(u.x-b.x,u.y-b.y)-Math.hypot(v.x-b.x,v.y-b.y))[i%2]||nearFoe(p.x,p.y,380);b.cd-=dt;const o=b.T||{x:p.x+Math.cos(t*2+i*TAU/n)*120,y:p.y+Math.sin(t*2+i*TAU/n)*120},h=angTo(b,o)+(b.T&&b.cd>0?2:0);b.a+=clamp(angd(b.a,h),-8*dt,8*dt);const v=b.T?(b.cd>0?230:350):190;b.x+=Math.cos(b.a)*v*dt;b.y+=Math.sin(b.a)*v*dt;b.ph+=dt*18;if(b.T&&b.cd<=0&&segd(b.T,b.x,b.y)<20){b.cd=.65;H7(c,b.T,.13,h,14)}}X27(()=>{for(const b of B)V27.mini(b.x,b.y,b.a,p.s*.42,b.ph,al)})}}())},
'220':function*(c){const p=c.p,e=tgt7(c,330,1.2),a=e?angTo(p,e):c.dir,r=165*c.rg,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r,T=.6;let u=0;while(u<T){const dt=yield;u+=dt;const k=Math.min(1,u/T),b=a+Math.PI+TAU*1.5*io7(k),tx=x+Math.cos(b)*r,ty=y+Math.sin(b)*r;p.mv=[(tx-p.x)/dt,(ty-p.y)/dt];p.fa=b+Math.PI/2;p.inv=Math.max(p.inv,.12);p.sx=1.12;V27.ghost(p);X27(()=>V27.circle(x,y,r,b,k));for(const v of foes(x,y,r)){const h=angTo({x,y},v),d=Math.hypot(v.x-x,v.y-y);if(d>r*.55&&tough7(v)===1){v.x-=Math.cos(h)*3;v.y-=Math.sin(h)*3}v.slow=Math.max(v.slow,.4)}}p.mv=null;p.sx=1;p.vx=p.vy=0;V27.slashes(x,y,r);emit('boom',{x,y,r,big:.9,ai:!!CST&&CST!==G.p});for(const v of foes(x,y,r+10))H7(c,v,1,angTo({x,y},v),80)},
'221':function*(c){const p=c.p,e=tgt7(c,460*c.rg,1);V27.bubbles(p.x,p.y,18,80);V27.puff(p.x,p.y,.8);p.inv=Math.max(p.inv,.5);p.al=.1;yield*tw7(.12,()=>{});const x0=p.x,y0=p.y;if(e&&!e.dead){const d=dim(e)[0]+dim(p)[0]*.8;p.x=e.x-Math.cos(e.a)*d;p.y=e.y-Math.sin(e.a)*d;p.fa=e.a}else{p.x+=Math.cos(c.dir)*260;p.y+=Math.sin(c.dir)*260;p.fa=c.dir}const q=Math.hypot(p.x,p.y);if(q>WORLD-40){p.x*=(WORLD-40)/q;p.y*=(WORLD-40)/q}p.vx=p.vy=0;V27.streak(x0,y0,p.x,p.y);yield*tw7(.08,k=>{p.al=k});p.al=1;if(e&&!e.dead){V27.cross(e.x,e.y,e.a);emit('boom',{ai:!!CST&&CST!==G.p,x:e.x,y:e.y,r:110,big:.9});H7(c,e,1,e.a,60)}yield*tw7(.08,()=>{})},
'222':function*(c){const p=c.p;yield*hold7(c,.2,k=>{const m=mouth(p);X27(()=>V27.charge(m.x,m.y,k))},.2);let n=.02;const L=680*c.rg;yield*tw7(.8,k=>{p.slow7=.7;p.tr7=.45;p.jt7=.1;const m={x:p.x+Math.cos(p.a)*dim(p)[0]*.8,y:p.y+Math.sin(p.a)*dim(p)[0]*.8},a=p.a,l=L*Math.min(1,k*7);X27(()=>V27.jet(m.x,m.y,a,l,Math.min(1,(1-k)*7)));p.vx-=Math.cos(a)*6;p.vy-=Math.sin(a)*6;if((n-=1/60)<=0){n=.115;const q=Math.cos(a),s=Math.sin(a);for(const v of foes(m.x+q*l/2,m.y+s*l/2,l/2+30)){const dx=v.x-m.x,dy=v.y-m.y,t=dx*q+dy*s;if(t>-dim(p)[0]-dim(v)[0]*.6&&t<l+30&&Math.abs(dy*q-dx*s)<42+dim(v)[1]*.8)H7(c,v,.17,a,70)}}});p.slow7=0;p.tr7=0;p.fa=undefined}};
// ---- 施放 ----
function ready27(p){return(p.acd.act||0)<=0}
function clear7(p){p.mv=null;p.fa=undefined;p.sx=p.sy=1;p.al=1;p.slow7=0;p.b8=0;p.tr7=0;p.curl=null}
// AI 的一次技能伤害 = 攻击 × 技能倍数 × AIK。AI 的攻击本来就随地图涨，所以不再乘技能等级
const AIK=.5;
function cast27(p,ax=0,ay=0){const c0=CST;CST=p;try{return cast27_(p,ax,ay)}finally{CST=c0;V27.use(G.p)}}
function cast27_(p,ax,ay){const k=sk27(p);if(!k||p.dead||p.run7||p.stun>.05)return false;const two=has(p,'鞭毛1');
 if(!ready27(p)){if(two&&!p.two7){p.two7=1;V27.use(p);V27.sp('连发',p.x,p.y,0,p)}else return false}else{if(two)p.two7=0;p.acd.act=cd27(p)}
 if(p.by){p.by.grab=null;p.by.rec=.5;p.by=null}p.wind=p.rec=0;const l=lv27(p),S=SKILLS[k],dir=Math.hypot(ax,ay)>.1?Math.atan2(ay,ax):p.a;p.n7=(p.n7||0)+1;p.q27=0;let mul=1,ov=0,dbl=0;
 if(has(p,'电囊1')){const q=Math.min(1,(p.trv||0)/2400);mul*=1+.6*q;p.trv=0;p.q27=q>.3?q:0}if(has(p,'电囊2')&&p.n7%3===0){mul*=2;ov=1}if(has(p,'光器3')&&(h=>h-Math.floor(h))(Math.sin(p.n7*12.9898)*43758.5453)<.2){mul*=2;dbl=1}
 const c={p,k,l,dir,st:Math.hypot(ax,ay)>.1,D:p.player?atk(p)*skillPow(S,l)*subMul(p,k):atk(p)*S[2]*AIK*(p.kind==='lord'?.85:1),rg:has(p,'触须3')?1.3:1,mul,cap:1,sum:new Map(),at:[],heal:0,gr:0,x0:p.x,y0:p.y};V27.begin(p,k,[...sp27(p)]);if(p.q27)V27.sp('蓄电',p.x,p.y,p.q27,p);if(ov)V27.sp('过载',p.x,p.y,0,p);if(dbl)V27.sp('双倍',p.x,p.y,0,p);
 if(has(p,'透明膜1')){const x=p.x,y=p.y;V27.echo(x,y,p,1);later27(1,()=>{V27.sp('残影',x,y,0);boom7(x,y,200,.4);for(const v of foes(x,y,180))sub7(c,v,.3)})}
 if(has(p,'透明膜2')){V27.ink(p.x,p.y);for(const v of foes(p.x,p.y,280))if(!v.player&&v.kind!=='lord'&&tough7(v)===1){v.tgt=null;v.flee=p;v.fleeT=2;v.aim=0;halt(v)}}
 if(has(p,'光器1')){V27.sp('光器1',p.x,p.y,0,p);for(const v of foes(p.x,p.y,360)){v.cd=Math.max(v.cd,1.5);v.rec=Math.max(v.rec,v.kind==='lord'?0:.6);halt(v)}}
 if(has(p,'羽尾3')){const a=aim7(c,600);for(const o of[-.3,0,.3])pro7(c,{x:p.x,y:p.y,a:a+o,sp:620,len:560,f:.2,s:.7,r:18,spr:'$xfeather',pierce:1,plain:1})}
 p.run7=L7[k](c);p.c27=c;emit('C',{u:p,k,dir,st:c.st?1:0,n:p.n7});if(p.player)emit('cast3',{el:TREE[p.path[0].p].el,ac:S[1],k},p);return true}
function end27(p){const c=p.c27;p.run7=null;clear7(p);if(!c)return;p.c27=null;if(c.miss){p.acd.act=Math.min(p.acd.act,.6);p.two7=0;return}
 V27.end7(p,c.at);if(has(p,'甲片2')){p.hd7=2}if(has(p,'透明膜0')){p.hide=2;for(const v of G.us)if(v.tgt===p&&v.kind!=='lord')v.tgt=null}if(has(p,'再生泡2'))p.sym=5;if(has(p,'鞭毛2'))p.b9=3;
 const again=t=>later27(t,()=>{const P=c.at.length?c.at:[[p.x,p.y]],hs=new Set();for(const[x,y]of P){V27.sp('再震',x,y,0);for(const v of foes(x,y,95))hs.add(v)}emit('boom',{ai:!!CST&&CST!==G.p,x:P[0][0],y:P[0][1],r:130,big:.7});for(const v of hs)sub7(c,v,.4)});if(has(p,'甲片1'))again(1);
 if(has(p,'羽尾2')&&c.last){const[x0,y0]=c.last,seen=new Set();job(function*(){let t=0;while(t<.6){t+=yield;const q=io7(Math.min(1,t/.6)),x=x0+(p.x-x0)*q,y=y0+(p.y-y0)*q;X27(()=>V27.boomer(x,y));for(const v of foes(x,y,46))if(!seen.has(v)){seen.add(v);sub7(c,v,.5)}}}())}}
// 每一步：技能、放出去的东西、身体被动
function step27(dt){XD=[];const p=G.p;for(const v of G.us){for(const k of['weak','chl','ice'])if(v[k]>0)v[k]-=dt;if(v.d7){for(const k in v.d7){const q=v.d7[k],qb=q.by&&!q.by.dead?q.by:null;q.t-=dt;if((q.k-=dt)<=0){q.k=.5;V27.dotfx(v,k);if(qb)hurt(v,qb,q.d,{flat:1,dot:1});if(v.dead)break}if(q.t<=0)delete v.d7[k]}}if(v.lure&&(v.lure.t-=dt)<=0)v.lure=null}
 for(let i=JOBS.length-1;i>=0;i--){const[g,o]=JOBS[i];CST=o;V27.use(o);if(!o||(o.player?withView(o,()=>g.next(dt)):g.next(dt)).done)JOBS.splice(i,1)}CST=null;V27.use(p);
 for(const u of G.us.slice())unit27(u,dt)}
// 一个单位这一步的技能和身体能力：玩家和 AI 走同一段
function unit27(p,dt){if(p.dead){if(p.run7){p.run7=null;clear7(p);p.c27=null}return}const ai=!p.player;if(ai&&p.cp<10)return;if(ai&&p.acd&&p.acd.act>0)p.acd.act-=dt*(1+V(p,'hst'));
 CST=p;if(p.run7){V27.use(p);if((p.player?withView(p,()=>p.run7.next(dt)):p.run7.next(dt)).done)end27(p)}
 for(const k of['jt7','hd7','hide','b7','b9','bk'])if(p[k]>0)p[k]-=dt;if(p.sym>0){p.sym-=dt;heal7(p,.02*dt);if(Math.random()<.2)V27.sp('再生泡2',p.x,p.y,0,p)}p.trv=Math.min(2400,(p.trv||0)+Math.hypot(p.vx,p.vy)*dt);
 if(p.player&&!p.live||ai&&(p.cp<30||plD(p.x,p.y)>1000)){CST=null;return}V27.use(p);p.tk=p.tk||{};const T=p.tk,ev=(k,t)=>{if(!has(p,k))return false;T[k]=(T[k]??t*.5)-dt;if(T[k]>0)return false;T[k]=t;return true},K=ai?.5:1;
 if(ev('透明膜4',10))p.wd=p.mhp*.2;if(ev('毒腺4',.5))for(const v of foes(p.x,p.y,110+70*p.s))hurt(v,p,atk(p)*.13*K,{flat:1,dot:1});
 if(ev('触须4',1.2)){const v=foes(p.x,p.y,90+90*p.s).find(v=>Math.cos(angd(p.a,angTo(p,v)))<-.1);if(v){p.whipT=.35;p.whipA=angTo(p,v);hurt(v,p,atk(p)*.8*K,{flat:1,sk:1})}}
 if(ev('电囊4',3)){const v=ai?p.tgt&&!p.tgt.dead&&dst(p,p.tgt)<360?p.tgt:null:nearFoe(p.x,p.y,360);if(v){V27.zap(p.x,p.y,v.x,v.y,1);stun7(v,.3);hurt(v,p,atk(p)*1.3*K,{flat:1,sk:1})}else T['电囊4']=.4}
 if(!ai&&has(p,'光器4'))for(const v of G.us)if(!v.dead&&!v.player&&v.K.eat==='plant'&&v.cp<=p.cp&&dst(v,p)<460){v.flee=null;v.fleeT=0;v.wa=angTo(v,p)}
 if(has(p,'再生泡4')&&!(p.rg7>0)&&p.hp<p.mhp*.25){p.rg7=40;heal7(p,.4);if(!ai)emit('saved',0,p);V27.sp('再生泡4',p.x,p.y,0,p)}if(p.rg7>0)p.rg7-=dt;CST=null}
// AI 什么时候放：目标在这个技能够得着的地方；先蓄力约半秒（身体发亮），看得见、来得及躲。同一时间最多两只
const AIR={roll:300,rush:430,volley:520,nova:200,beam:400,field:400,blink:430,shield:230,swarm:420};
function aiCast(u,t){if(!t||t.dead||u.run7||u.cast||u.stun>0||u.by||u.grab||u.wind>0||!sk27(u))return false;u.acd=u.acd||{act:rnd(1,cd27(u))};if(u.acd.act>0||G.t<(t.aiT||0)||plD(u.x,u.y)>1000)return false;if(t.player?!t.live||t.inv>0:Math.random()<.97)return false;
 if(dst(u,t)>AIR[SKILLS[sk27(u)][1]]+dim(t)[0]*.5)return false;let n=0;for(const v of G.us)if(Math.abs(v.x-u.x)<900&&Math.abs(v.y-u.y)<900)if(v.run7&&!v.player||v.cast&&v.cast.k==='s27')n++;if(n>=2)return false;t.aiT=G.t+.7;{const T=.55+lagOf(t);u.cast={k:'s27',t:T,T,tg:t};emit('W',{u,k:'s27',T})}return true}
// 受伤时：护盾、硬化、尾幕、荆棘身、不倒；sim.js 的 hurt 会来问
function guard7(u,by,d,o){V27.use(u);if(u.hd7>0||u.jt7>0)d*=.5;if(has(u,'羽尾4')&&Math.cos(angd(u.a,angTo(u,by)))<-.2)d*=.5;if(u.sh7&&u.sh7.hp>0&&!o.dot){const a=Math.min(u.sh7.hp,d);u.sh7.hp-=a;d-=a;V27.parry(u.x,u.y,dim(u)[0]+40,angTo(u,by));u.player&&emit('guard',{el:'sonic'},u)}return d}
function thorn7(u,by,d,o){if(has(u,'尖刺4')&&!o.dot&&!o.th&&!by.dead){V27.sp('荆棘',by.x,by.y,0);hurt(by,u,Math.min(d*.5,by.player?by.mhp*.12:1e9),{flat:1,sk:1,th:1})}}
function last7(u){if(u.hp<=0&&has(u,'甲片4')&&u.nd7!==G.map){u.nd7=G.map;u.hp=1;u.inv=2;V27.sp('甲片4',u.x,u.y,0,u);if(u.player)emit('saved',0,u)}}
function kill7(p){if(has(p,'钩爪4'))p.bk=4;if(has(p,'吸盘4')){if(p.fm!==G.map){p.fm=G.map;p.fn=0}if(p.fn<30){p.fn++;p.fat=(p.fat||0)+1;stats(p)}}}
const spd7=u=>(u.player||u.cp>=30||u.run7)?(1+(u.b7>0?.25:0)+(u.b9>0?.4:0)+(u.bk>0?.3:0)+(u.b8?.85:0)+(has(u,'鞭毛4')&&G.t-u.last>3?.2:0))*(u.slow7||1):1;
// ---- 预告：选了这个以后，下一个自动获得的东西是什么。返回 {lv, names, sure} ----
function forecast(path,o){const q=[...path,o],n=q.length,G9=[3,9,18,27].find(x=>x>=n),g=G9===undefined?0:G9;if(!g||g-n>2)return null;const lv=g===3?10:g/9*30,S=new Set();const go=l=>{if(l.length===g){S.add(g===3?skillKey(l):specials(l)[g/9-1].k);return}for(const x of treeOptions(l))go([...l,x])};go(q);return{lv,ks:[...S],skill:g===3}}
