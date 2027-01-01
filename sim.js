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
const G={sks:[],ps:[],zones:[],env:'calm',map:1,base:0,shots:[],us:[],food:[],fx:[],num:[],t:0,tide:TIDE,surge:0,nid:1,ev:[],p:null,lord:null,respawn:[],shake:0,hurt:0};
const emit=(k,d)=>G.ev.push([k,d]);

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
function mkPlayer(save){const u=mk('herb',0,0);Object.assign(u,{player:true,kind:'player',K:{spr:'cell',sp:248,diet:[]},a:0,sj:1,xp:0,picks:0,pq:[],done:0,diet:{},kills:0,born:G.t,hard:0,lv:G.base+1,org:{},path:save?.path?save.path.slice():[],hung:0,acd:{},tk:{},wd:0,rageT:0,svT:0});if(save?.act)u.org.act={...save.act};u.fat=save?.fat||0;u.fx=tally(u.path);u.hp=u.mhp=100;stats(u);u.hp=u.mhp;u.s=u.sT;G.p=u;return u}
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
function halt(v){if(v.player||!G.p||gapOf(v,G.p)<4)v.wind=0}
const atk=u=>u.player?(20+(lvl(u)-1)*4/9)*(1+V(u,'atk'))*(u.rageT>0?1+V(u,'rage'):1):(u.kind==='lord'?21:u.kind==='apex'?20:11+clamp(u.cp-G.base,1,10)*.9)*(1+ATKK*(G.map-1))*TOUGH(G.map)*AIW;
const heavy=u=>u.kind==='lord'||u.kind==='apex'||u.kind==='elite';
const sprOf=u=>u.player?'$me':u.K.spr,partIn=(u,z)=>u.path?.find(c=>TREE[c.p].z===z);
function dim(u){const d=dimOf(sprOf(u));return[d[0]*u.s,d[1]*u.s]}
function mouth(u){const[l]=dim(u),k=l+(u.player&&partIn(u,'头')?28*u.s:6);return{x:u.x+Math.cos(u.a)*k,y:u.y+Math.sin(u.a)*k}}
function segd(u,x,y){const[l,r]=dim(u),c=Math.cos(u.a),s=Math.sin(u.a),h=Math.max(0,l-r),t=clamp((x-u.x)*c+(y-u.y)*s,-h,h);return Math.hypot(x-u.x-c*t,y-u.y-s*t)-r}
const reach=u=>(30+22*u.s+(F(u,'grip')?10:0))*(1+V(u,'rng'));

// 每张图一种环境。区域类：光照/硅藻丛/漩涡/海雪低温/海绵喷流/缺氧/热泉/高盐/海草；全图类：洋流带/涌浪
const ENV=['calm','light','cover','whirl','stream','cold','jet','hypo','vent','brine','cover','swell'];
const streamAt=y=>{const v=Math.sin(y*.0026+1);return Math.abs(v)<.45?0:(Math.abs(v)-.45)/.55*Math.sign(v)}; // 正：向右，负：向左
const swellNow=()=>Math.sin(G.t*.85);
const ventOn=z=>(G.t+z.ph)%5.5<1.6,ventWarn=z=>{const k=(G.t+z.ph)%5.5;return k>4.2?(k-4.2)/1.3:0},jetPh=z=>((G.t+z.ph)%4)/4;
function mkZones(){G.zones=[];const e=G.env=ENV[G.map-1];if(['calm','stream','swell'].includes(e))return;const safe=e==='light'||e==='cover';
 for(let i=0,t=0;i<13&&t<400;t++){const a=rnd(TAU),R=i?Math.sqrt(rnd(.03,1))*(WORLD-380):rnd(560,700),r=e==='jet'?rnd(230,290):rnd(250,370),x=Math.cos(a)*R,y=Math.sin(a)*R;if((i||!safe)&&Math.hypot(x,y)<r+(safe?80:200)||G.zones.some(z=>Math.hypot(z.x-x,z.y-y)<z.r+r+120))continue;G.zones.push({k:e,x,y,r,ph:rnd(6),id:i++})}}
function envStep(dt){const e=G.env,all=G.us;if(!G.zones.length)return;for(const u of all){u.zone=null;if(u.dead)continue;for(const z of G.zones){const dx=u.x-z.x,dy=u.y-z.y,d=Math.hypot(dx,dy)||1;if(d>z.r)continue;u.zone=z;const k=1-d/z.r,big=u.kind==='lord'?.35:1;
   const drain=(p,min)=>{const v=u.mhp*p*dt;if(u.hp>u.mhp*min+v)u.hp-=v};
   if(e==='light'&&u.hp<u.mhp)u.hp=Math.min(u.mhp,u.hp+u.mhp*.05*dt);
   if(e==='whirl'){const f=(70+190*k)*big*(u.dash>0?.2:1)*dt;u.x+=(-dy/d*f*1.15-dx/d*f*.62);u.y+=(dx/d*f*1.15-dy/d*f*.62)}
   if(e==='jet'){const p=jetPh(z);if(p<.3){const f=(1-p/.3)*760*(.35+.65*k)*big*dt;u.x+=dx/d*f;u.y+=dy/d*f}}
   if(e==='hypo')drain(.04,.12);
   if(e==='vent'&&ventOn(z)){drain(.16,.12);u.x+=dx/d*90*dt;u.y+=dy/d*90*dt;if(u.player&&G.t-(u.zt||0)>.5){u.zt=G.t;emit('burn')}}
   break}}}
function flow(x,y){const t=G.t*.05,k=.0011,s=8+G.surge*95;const ex=G.env==='stream'?streamAt(y)*300:G.env==='swell'?swellNow()*135:0;return[Math.cos(y*k*2+t)*s+G.surge*70+ex,Math.sin(x*k*2-t*1.3)*s]}
function spot(far=0,cx=0,cy=0){for(let i=0;i<30;i++){const a=rnd(TAU),r=Math.sqrt(Math.random())*(WORLD-150),x=Math.cos(a)*r,y=Math.sin(a)*r;if(!far||Math.hypot(x-cx,y-cy)>far)return{x,y}}return{x:-cx||WORLD*.7,y:-cy}}
function school(first){const cz=G.env==='cold'&&Math.random()<.55&&G.zones.length?pick(G.zones):null,p=cz?{x:cz.x+rnd(-.6,.6)*cz.r,y:cz.y+rnd(-.6,.6)*cz.r}:spot(first?0:900,G.p?.x,G.p?.y),n=6+rnd(5)|0,a=rnd(TAU),b=rnd(-.3,.3);let x=p.x,y=p.y,h=a;for(let i=0;i<n;i++){h+=b;x+=Math.cos(h)*rnd(55,85);y+=Math.sin(h)*rnd(55,85);
  G.food.push({t:0,spr:pick(G.map<5?['pen1','pen2','pen3']:G.map<9?['egg','pen2','egg']:['leaf','egg','leaf']),x:x+rnd(-14,14),y:y+rnd(-14,14),a:h+rnd(-.35,.35),s:rnd(.75,1.1),xp:2,hp:2,w:rnd(TAU)})}}
function crumb(x,y,big){const s=big?pick(['deb1','deb2']):pick(['deb3','deb4']);G.food.push({t:1,spr:s,x,y,a:rnd(TAU),s:rnd(.7,1),xp:big?4:2,hp:big?8:3,w:rnd(TAU),vx:rnd(-40,40),vy:rnd(-40,40)})}
function reset(n=1){setMap(n);JOBS.length=0;XD=[];mkZones();G.sks.length=G.ps.length=0;G.shots.length=G.us.length=G.food.length=G.fx.length=G.num.length=G.respawn.length=0;G.tide=TIDE;G.surge=0;G.surgeT=0;G.lord=null;G.hurt=0;
 for(let i=0;i<30;i++)school(1);for(let i=0;i<55;i++){const p=spot();crumb(p.x,p.y,Math.random()<.5)}
 for(const k in KIND){const K=KIND[k];let c=null;for(let i=0;i<K.n;i++){let p=spot(k==='herb'||k==='star'||k==='swarm'?260:k==='omni'?500:950);if(K.school){c=i%8?c||p:p;p={x:c.x+rnd(-120,120),y:c.y+rnd(-120,120)}}mk(k,p.x,p.y)}}
 for(let i=0;i<7;i++)G.food.push({t:0,spr:G.map<5?'pen2':G.map<9?'egg':'leaf',x:230+i*62,y:120+Math.sin(i*.5)*70,a:.3-i*.12,s:1,xp:2,hp:2,w:i})}

function num(x,y,v,c){if(G.num.length<40)G.num.push({x,y,v,c,t:0})}
function burst(x,y,n,c,sp=160){for(let i=0;i<n&&G.fx.length<500;i++){const a=rnd(TAU),v=rnd(.2,1)*sp;G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:rnd(4,13),c,t:0,l:rnd(.4,1.1)})}}
const colOf=n=>COL[n]||[.7,1,.9];
const COL={lance:[.5,1,.85],carap:[1,.75,.35],amoeba:[.45,.95,.95],helio:[1,.8,.35],rotifer:[1,.75,.4],copepod:[1,.62,.4],nauplius:[1,.75,.45],arrow:[.6,.85,1],jelly:[.65,.65,1],poly:[1,.5,.4],trilo:[1,.78,.42],lobster:[1,.5,.35],ammo:[.9,.65,1],fish:[.6,.9,1],squid:[.8,.55,1],euryp:[1,.7,.4],placo:[.75,.85,1],cell:[.75,1,.6],star:[.6,1,.4],pink:[1,.6,.45],purple:[.75,.55,1],gold:[1,.75,.3]};

// 伤害：背后 1.4，前摇或硬直时露出核心 1.8，甲壳正侧面减伤
function hurt(u,by,base,o={}){if(u.dead||u.inv>0)return 0;if(u.dash>0){if(u.player){num(u.x,u.y-50,'闪避','#9fe8ff');emit('dodge',by)}return 0}
 if(u.player&&!o.dot&&Math.random()<V(u,'dodge')){num(u.x,u.y-50,'闪避','#9fe8ff');u.inv=.15;return 0}
 let m=1,c='#eaf7f4';let tag='';const to=Math.atan2(by.y-u.y,by.x-u.x),front=Math.cos(angd(u.a,to));
 if(!o.flat){if(u.rec>0||(u.wind>0&&u.windT>.3)){m=1.8;c='#ffd166';tag='核心 '}else if(front<-.35){m=1.4;c='#ff9d7a';tag='背刺 '}else if(u.hard)m=.7
  if(by.player&&!u.player){if(front<-.35||u.seen<=0)m*=1+V(by,'amb');if(u.hp<u.mhp*.5)m*=1+V(by,'exe')}
  if(o.cr){m*=2;c='#ffd166';tag='重击 '}}
 if(u.zone&&u.zone.k==='brine')m*=1.4;if(u.brk>0)m*=1.3;m*=1-(o.prc?0:V(u,'def'));if(o.sk&&u.hard&&!o.prc)m*=.85;if(by.weak>0)m*=.7;const gp=gapOf(by,u);m*=press(by,u);if(gp<=-4&&by.player)c='#93a3a1';
 let d=base*m;if(u.player){d=guard7(u,by,d,o);if(d<=0)return 0}else if(u.cp>=10&&(u.sh7||u.cp>=30)){d=guard7(u,by,d,o);if(d<=0)return 0}if(u.shd&&u.shd.hp>0&&!o.dot){const a=Math.min(u.shd.hp,d);u.shd.hp-=a;d-=a;if(by&&!by.dead&&!by.player)skHit(u,by,u.shd.el,'ut',u.shd.d);emit('guard',{el:u.shd.el});if(d<=0)return 0}if(u.wd>0&&!o.dot){const a=Math.min(u.wd,d);u.wd-=a;d-=a;emit('guard',{el:'light'});if(d<=0)return 0}if(!u.player&&!by.player)d*=.6;u.hp-=d;if(u.player||u.cp>=30)last7(u);if(!u.player&&u.cp>=30)thorn7(u,by,d,o);u.flash=o.dot?Math.max(u.flash,.3):o.sk?Math.max(u.flash,.5):1;u.last=G.t;u.hitby=by;by.last=G.t;if(by.player)u.h7t=G.t;if(u.player)by.b7t=G.t;
 if(!u.player&&!o.dot){u.seen=4;if(u.K.eat!=='plant'&&(u.hp/u.mhp>.3||gp<=-4)){u.tgt=by;u.flee=null}else{u.flee=by;u.fleeT=3}}
 if(u.player||by.player)num(u.x+rnd(-14,14),u.y-dim(u)[1]-12,Math.round(d),u.player?'#ff7a7a':c);
 if(u.player){G.hurt=1;u.open=0;emit('hurt',{d,a:to+Math.PI,big:d>u.mhp*.2});
  thorn7(u,by,d,o);if(F(u,'thn')&&!o.flat&&!by.dead)hurt(by,u,atk(u)*V(u,'thn'),{flat:1})}
 u.sq=Math.min(1,(u.sq||0)+(o.dot?.45:1));u.sqa=to+Math.PI;
 if(by.player){const q=mouth(by);emit('hit',{m,u,dot:!!o.dot,whip:!!o.flat&&!o.dot,dash:by.dash>0,x:(q.x+u.x)/2,y:(q.y+u.y)/2,a:to+Math.PI,kill:u.hp<=0});if(F(by,'steal')&&!o.flat&&!o.dot)by.hp=Math.min(by.mhp,by.hp+by.mhp*V(by,'steal'))}
 burst(u.x+Math.cos(to)*20,u.y+Math.sin(to)*20,5,colOf(sprOf(u)));
 if(u.hp<=0)die(u,by);return d}
function die(u,by){if(u.dead)return;u.dead=true;u.dt=0;u.eater=by;if(u.by){u.by.grab=null;u.by=null}if(u.grab){u.grab.u.by=null;u.grab=null}
 burst(u.x,u.y,18,colOf(sprOf(u)),230);for(let i=0,n=heavy(u)?5:2;i<n;i++)crumb(u.x+rnd(-30,30),u.y+rnd(-30,30),Math.random()<.4);
 if(u.player){emit('dead',by);return}
 if(u===G.lord){G.lord=null;for(const v of G.us)if(v.tmp)v.tgt=null;for(let i=0;i<4;i++)burst(u.x,u.y,30,[1,.8,.4],420);if(G.p&&(by.player||u.h7t&&G.t-u.h7t<12))beat(G.p)}
 else if(!u.tmp)G.respawn.push({k:u.kind,t:rnd(3,8)});
 if(by.player){by.kills++;by.gulp=1;by.fz=Math.min(5,(by.fz||0)+1);by.fzt=4.5;if(by.ch<2){if(slowMv(by))by.rc=Math.min(1,by.rc+.4);else by.ch++}for(const v of G.us)if(v!==by&&v!==u&&!v.dead&&v.kind!=='lord'){const d=dst(u,v);if(d<260){const k=(1-d/260)*520;v.vx+=(v.x-u.x)/d*k;v.vy+=(v.y-u.y)/d*k;v.stun=Math.max(v.stun,.35);halt(v);v.sq=Math.max(v.sq||0,.7);v.sqa=Math.atan2(v.y-u.y,v.x-u.x)}}for(let i=0;i<14;i++){const a=rnd(TAU),v=rnd(90,330);G.fx.push({x:u.x+rnd(-20,20),y:u.y+rnd(-20,20),vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:rnd(9,19)*Math.min(1.3,u.s+.3),c:colOf(sprOf(u)),t:0,l:1.5,suck:by})}const diff=by.cp-u.cp,f=diff>4?Math.max(.4,1-(diff-4)*.12):1;gain(by,u.K.xp*f);by.hp=Math.min(by.mhp,by.hp+u.mhp*.16+4+by.mhp*V(by,'kill'));by.rageT=5;kill7(by);if(capped(by)&&u.kind!=='lord')emit('capped');if(F(by,'bom')&&!G.bm){G.bm=1;const d0=atk(by)*V(by,'bom');emit('burst',{x:u.x,y:u.y,r:170,el:'heat'});for(const v of G.us.slice())if(v!==u&&!v.player&&!v.dead&&dst(u,v)<170+dim(v)[1])hurt(v,by,d0,{flat:1,sk:1});G.bm=0}
  for(const o of [...u.K.diet,...(EDIET[u.K.spr]||[]),...u.K.diet.map(o=>TREE[o].el)])by.diet[o]=Math.min(5,(by.diet[o]||0)+1);emit('kill',u)}
 else{by.hung=0;by.hp=Math.min(by.mhp,by.hp+u.mhp*.4);by.tgt=null;grow(by,u.K.xp||20)}}
function grow(u,x){u.xp+=x;if(u.xp>60&&u.cp<G.base+u.K.cp[1]){u.xp=0;u.cp++;u.mhp*=1.05;u.hp=Math.min(u.mhp,u.hp+20);u.s=sizeOf(u)}} // AI 也会成长
// 本图满级（第 10 级）：不再涨经验，只有打败霸主才会升级过图
const capped=p=>!p.up&&p.lv-G.base>=10;
function beat(p){if(p.up||p.dead)return;p.up=1;p.xp=0;p.lv=G.base+11;stats(p);p.hp=p.mhp;emit('win')}
function gain(p,x){if(p.up||p.dead||capped(p))return;p.xp+=x*(1+V(p,'xp'));while(!p.up&&p.xp>=XP_LV[p.lv-G.base-1]){p.xp-=XP_LV[p.lv-G.base-1];p.lv++;stats(p);p.hp=Math.min(p.mhp,p.hp+p.mhp*.12);const l=p.lv-G.base;p.done=l<3?0:l<6?1:l<9?2:3;
  emit('lvup',p.lv);if(PICK_AT[l]){p.pq.push(PICK_AT[l]);p.picks=p.pq.length;emit('pick',PICK_AT[l])}if(l===10){p.xp=0;callLord(p);break}}}
function callLord(p){if(G.lord)return;const a=rnd(TAU),d=720;let x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;const r=Math.hypot(x,y);if(r>WORLD-200){x*=-.3;y*=-.3}G.lord=mk('lord',x,y);G.lord.seen=99;emit('lord')}
// 选项由路线决定，没有随机
const options=p=>treeOptions(p.path);
function evolve(p,o){const f=p.hp/p.mhp;p.path.push(o.o===undefined?{p:o.p}:{p:o.p,o:o.o});p.fx=tally(p.path);p.pq.shift();p.picks=p.pq.length;for(const k in p.diet)p.diet[k]*=.5;
 stats(p);p.hp=Math.min(p.mhp,p.mhp*f+30);p.flash=1;p.inv=1;burst(p.x,p.y,40,[.6,1,.9],320)}
// 自动触发的被动
function passive(u,dt){const T=u.tk,go=(k,t)=>{if(!F(u,k))return false;T[k]=(T[k]??t*.5)-dt;if(T[k]>0)return false;T[k]=t;return true},A=atk(u);if(u.rageT>0)u.rageT-=dt;if(u.svT>0)u.svT-=dt;
 if(F(u,'sav')&&u.svT<=0&&u.hp<u.mhp*.25){u.svT=40;u.hp=Math.min(u.mhp,u.hp+u.mhp*V(u,'sav'));emit('saved')}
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
 const l=Math.hypot(ax,ay);const a=l>.1?Math.atan2(ay,ax):u.a;u.ch--;u.dash=.24;u.da=a;u.hitset=new Set();u.wind=0;u.rec=0;if(u.player)emit('dash',a);return true}
function strike(u){const m=mouth(u),R=reach(u);let best=null,bd=1e9;for(const v of G.us){if(v===u||v.dead)continue;if(Math.abs(v.x-u.x)>500||Math.abs(v.y-u.y)>500)continue;if(!u.player&&!v.player&&v.kind===u.kind)continue;
   const d=segd(v,m.x,m.y),a=Math.abs(angd(u.a,Math.atan2(v.y-u.y,v.x-u.x)));if(d<R*.62&&(a<1||d<4)&&d<bd){bd=d;best=v}}
 if(u.player)emit('bite',!!best);
 if(!best){const big=!u.player&&u.tgt?.player&&gapOf(u,u.tgt)>=4;u.rec=u.player?.28:big?.3:heavy(u)?1:.6;u.cd=big?.3:.5;return}
 u.cd=u.player?(.72-u.windT)*(1-.07*(u.fz||0)):rnd(1.1,1.7);const lv=F(u,'grip')?V(u,'grip'):GRIP[u.K.spr]&&!u.player?1.15:0;const gulped=u.player&&best.kind!=='lord'&&best.cp<=u.cp-4&&best.dash<=0;if(gulped)best.hp=Math.min(best.hp,1);hurt(best,u,atk(u),{cr:u.player&&Math.random()<V(u,'crit')});
 if(!best.dead){if(u.player&&F(u,'dot'))best.poi={t:3,k:.5,d:atk(u)*V(u,'dot')/6,by:u};if(F(u,'slow'))best.slow=Math.max(best.slow,V(u,'slow')*(u.player?1:.5));if(u.player&&Math.random()<V(u,'stun')){best.stun=Math.max(best.stun,best.kind==='lord'?.2:.7);halt(best);emit('strike',{x:best.x,y:best.y,el:'shock'})}}
 if(lv&&!best.dead&&!best.dash&&best.kind!=='lord'&&(u.player||u.s>best.s*.9)&&(!best.player||Math.random()<.6)){if(best.grab){best.grab.u.by=null;best.grab=null}if(!best.by){u.grab={u:best,t:lv*(gapOf(best,u)>=4?.4:1),k:.3};best.by=u;halt(best)}}
 else if(!best.dead){{const kb=(u.player?300:150)*(u.player&&gapOf(best,u)>=4?.25:1)*clamp(u.s/best.s,.25,1.3);best.vx+=Math.cos(u.a)*kb;best.vy+=Math.sin(u.a)*kb;if(u.player)best.stun=Math.max(best.stun,best.kind==='lord'||gapOf(best,u)>=4?0:gapOf(best,u)>=2?.14:.24)}}}

function near(u,r,f){let b=null,bd=r;for(const v of G.us){if(v===u||v.dead)continue;const d=dst(u,v);if(d<bd&&f(v)){bd=d;b=v}}return b}
const might=u=>(u.cp+(heavy(u)?3:0)+(u.K.eat==='meat'?2:0))*(.45+.55*u.hp/u.mhp);
function sight(v,b){return v.player?v.hide>0?0:(v.open>0?1.3:1)*b*(1-V(v,'hid'))*(v.dash>0?1.3:1)*(v.zone&&v.zone.k==='cover'?.3:1):b}
// AI：饥饿觅食、遇强逃跑、遇弱捕猎、受伤躲避、群居
function think(u){const p=G.p,K=u.K,lord=u.kind==='lord';u.think=rnd(.18,.36);
 if(u.tgt&&(u.tgt.dead||(!lord&&dst(u,u.tgt)>900)||(u.tgt.player&&!lord&&dst(u,u.tgt)>sight(u.tgt,760)&&u.seen<=0)))u.tgt=null;
 if(lord){u.tgt=p&&!p.dead?p:null;return}
 const low=u.hp/u.mhp<.3&&!(u.tgt===p&&p&&gapOf(u,p)>=4);
 const danger=near(u,K.eat==='plant'?300:260,v=>v.tgt===u||(v.player?dst(u,v)<sight(v,K.eat==='plant'?230:0)||(low&&dst(u,v)<sight(v,380)):v.K.eat!=='plant'&&might(v)>might(u)*1.35&&(K.eat==='plant'||v.K.eat==='meat')));
 if(danger&&(K.eat==='plant'||low||(danger.tgt===u&&might(danger)>might(u)*1.35))){u.flee=danger;u.fleeT=1.1;u.tgt=null;if(danger.player)u.seen=3;return}
 if(u.tgt)return;
 if(K.eat!=='plant'&&!low&&(u.hung>.45||K.eat==='meat')){
  let hunters=0;for(const v of G.us)if(v.tgt===p&&!v.dead)hunters++;
  const ok=p&&!p.dead&&p.live&&G.t-p.born>14&&hunters<(p.done<1?1:p.done<2?2:3)+(G.map>1?1:0)+(G.map>6?1:0);
  const t=near(u,K.eat==='meat'?620:380,v=>v.player?ok&&dst(u,v)<sight(v,gapOf(u,v)>=6?210:gapOf(u,v)>=4?330:480)&&(K.eat==='meat'?Math.random()<.5:Math.random()<.12)&&!(heavy(u)&&p.done<(u.kind==='apex'?2:1)):v.kind!==u.kind&&v.kind!=='lord'&&might(v)<might(u)*.95&&u.hung>.45);
  if(t){u.tgt=t;if(t.player){u.seen=5;emit('hunted',u)}return}}
 if(K.eat!=='meat'&&u.hung>.3){let b=null,bd=420;for(const f of G.food){const d=Math.abs(f.x-u.x)+Math.abs(f.y-u.y);if(d<bd){bd=d;b=f}}u.fd=b}else u.fd=null;
 u.wa+=rnd(-.7,.7);if(Math.hypot(u.x,u.y)>WORLD-300)u.wa=Math.atan2(-u.y,-u.x)+rnd(-.6,.6);
 if(K.school){let x=0,y=0,n=0,sx=0,sy=0;for(const v of G.us)if(v.kind===u.kind&&v!==u&&!v.dead){const d=dst(u,v);if(d<700){x+=v.x;y+=v.y;n++;sx+=Math.cos(v.wa);sy+=Math.sin(v.wa);if(d<60){sx+=(u.x-v.x)*.05;sy+=(u.y-v.y)*.05}}}
  if(n){sx+=(x/n-u.x)*.012*n;sy+=(y/n-u.y)*.012*n;u.wa=Math.atan2(sy,sx)+rnd(-.2,.2)}}}
function shot(u,a,sp,dmg){const m=mouth(u);G.shots.push({x:m.x,y:m.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,by:u,d:dmg,r:u.kind==='lord'?15:10,c:colOf(sprOf(u))})}
function cast(u){const c=u.cast,p=G.p;u.cast=null;if(c.k==='s27'){const t=c.tg;if(t&&!t.dead){const a=Math.atan2(t.y+t.vy*.15-u.y,t.x+t.vx*.15-u.x);u.a=u.want=a;cast27(u,Math.cos(a),Math.sin(a))}return}u.rec=1;if(c.k==='nova'){emit('nova',u);if(p&&!p.dead&&dst(u,p)<c.r+dim(p)[1])hurt(p,u,atk(u)*.82,{flat:1})}
 if(c.k==='spit'){const n=u.kind==='lord'?7:1;for(let i=0;i<n;i++)shot(u,u.a+(i-(n-1)/2)*.2,u.kind==='lord'?430:360,atk(u)*(u.kind==='lord'?.55:.65));emit('spit',u)}
 if(c.k==='summon'){for(let i=0;i<3;i++){const h=rnd(TAU),v=mk('swarm',u.x+Math.cos(h)*120,u.y+Math.sin(h)*120);v.K={...v.K,eat:'meat',sp:215};v.tmp=1;v.tgt=p;v.seen=30}emit('summon',u)}}
function drive(u,dt){let a=u.wa,g=.42,K=u.K;if(u.run7){const t=u.tgt||u.flee;a=t&&!t.dead?Math.atan2(t.y-u.y,t.x-u.x):u.a;u.mx=Math.cos(a);u.my=Math.sin(a);u.want=a;return}if(u.cp>=10&&aiCast(u,u.tgt||(u.fleeT>0&&u.flee&&dst(u,u.flee)<230?u.flee:null)))return;if(u.lure&&u.kind!=='lord'){const l=u.lure,d=Math.hypot(l.x-u.x,l.y-u.y);a=Math.atan2(l.y-u.y,l.x-u.x);g=d>70?1:.05;u.mx=Math.cos(a)*g;u.my=Math.sin(a)*g;u.want=a;return}if(u.cast){const c=u.cast;if((c.t-=dt)<=0)cast(u);else if(c.k==='s27'&&c.tg){u.want=Math.atan2(c.tg.y-u.y,c.tg.x-u.x)}else if(c.k==='spit'&&u.tgt){u.want=Math.atan2(u.tgt.y-u.y,u.tgt.x-u.x)}u.mx=u.my=0;return}
 if((K.sk||K.shoot)&&u.tgt&&!u.grab&&!u.by&&u.rec<=0&&u.wind<=0&&!(u.aim>0)&&(u.sk-=dt)<=0){const d=dst(u,u.tgt);if(K.sk&&d<620){const k=pick(K.sk);u.sk=rnd(3.4,5);if(k==='charge')u.aim=.75;else if(!(k==='summon'&&G.us.filter(v=>v.tmp&&!v.dead).length>3)){u.cast={k,t:k==='nova'?1:.75,T:k==='nova'?1:.75,r:265};emit('cast',u);return}}
  else if(K.shoot&&u.tgt.player&&d>170&&d<560){u.sk=rnd(2.6,4.2);u.cast={k:'spit',t:.7,T:.7};return}}u.hung=Math.min(1,u.hung+dt*.02);
 if(u.fleeT>0&&u.flee){u.fleeT-=dt;a=Math.atan2(u.y-u.flee.y,u.x-u.flee.x)+Math.sin(G.t*3+u.ph)*.35;g=1.12;const r=Math.hypot(u.x,u.y);if(r>WORLD-250)a=Math.atan2(-u.y,-u.x)+1.1;
  if(dst(u,u.flee)<130&&u.ch>=1&&Math.random()<dt*(K.eat==='plant'?.8:1.4))dash(u,Math.cos(a),Math.sin(a))}
 else if(u.tgt){const t=u.tgt,lord=u.kind==='lord',m=mouth(u),d=segd(t,m.x,m.y);a=Math.atan2(t.y+t.vy*.18-u.y,t.x+t.vx*.18-u.x);g=1;
  if(u.wind>0)g=.25;else if(u.rec>0)g=.1;else if(d<reach(u)*.75&&Math.abs(angd(u.a,a))<.7)bite(u,(lord?.62:heavy(u)?.55:.42)*(t.player&&gapOf(u,t)>=4?.7:1));
  else if(u.cd>.3){a+=1.25*(u.id%2?1:-1);g=.75}
  else if(d>150&&d<430&&u.ch>=1&&Math.abs(angd(u.a,a))<.3&&!lord&&(u.kind==='carn'||u.kind==='apex')&&Math.random()<dt*.35){u.aim=lord?.75:.5}
 }else if(u.fd&&G.food.includes(u.fd)){a=Math.atan2(u.fd.y-u.y,u.fd.x-u.x);g=.6;if(dst(u,u.fd)<dim(u)[0]+14){eat(u,u.fd)}}
 if(u.aim>0){u.aim-=dt;g=.05;if(u.aim<=0){if(dash(u,Math.cos(u.a),Math.sin(u.a))){u.dash=u.kind==='lord'?.55:.32;u.ram=1}}}
 u.mx=Math.cos(a)*g;u.my=Math.sin(a)*g;u.want=a}
function eat(u,f){const i=G.food.indexOf(f);if(i<0)return;G.food.splice(i,1);
 if(u.player){gain(u,f.xp);u.hp=Math.min(u.mhp,u.hp+f.hp);burst(f.x,f.y,4,f.t?[1,.7,.25]:[.6,1,.4],70);emit('eat',f.t)}else{u.hung=Math.max(0,u.hung-.35);u.hp=Math.min(u.mhp,u.hp+f.hp*2);u.fd=null;grow(u,f.xp)}}

function step(dt){G.t+=dt;{const p=G.p;if(p&&p.live&&!p.dead&&capped(p)&&!G.lord){G.lcd=(G.lcd??2.5)-dt;if(G.lcd<=0)callLord(p)}else G.lcd=undefined}G.shake=Math.max(0,G.shake-dt*2.5);G.hurt=Math.max(0,G.hurt-dt*1.8);
 // 潮汐
 if(G.surgeT>0){G.surgeT-=dt;G.surge=Math.min(1,G.surge+dt*.4);if(G.surgeT<=0){G.tide=TIDE;emit('ebb')}}
 else{G.surge=Math.max(0,G.surge-dt*.3);if(G.p?.live)G.tide-=dt;if(G.tide<=0){G.tide=0;G.surgeT=SURGE;emit('surge')}}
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
  if(u.wind>0){u.wind-=dt;if(u.wind<=0){u.vx+=Math.cos(u.a)*170;u.vy+=Math.sin(u.a)*170;strike(u)}}
  // 钳制
  if(u.grab){const g=u.grab,v=g.u;g.t-=dt;g.k-=dt;if(v.dead||g.t<=0){if(v.by===u)v.by=null;u.grab=null}else{
    if(g.k<=0){g.k=.32;hurt(v,u,atk(u)*.32,{flat:1,dot:1})}
    if(u.grab){const m=mouth(u),[l]=dim(v),c=Math.cos(v.a),s=Math.sin(v.a),side=(u.x-v.x)*c+(u.y-v.y)*s>0?1:-1,k=1-Math.exp(-dt*16);v.x+=(m.x-c*side*l*.92-v.x)*k;v.y+=(m.y-s*side*l*.92-v.y)*k;v.vx=u.vx;v.vy=u.vy}}}
  // 触须抽打
  const wl=F(u,'tail');if(wl&&u.player){u.wt=(u.wt||0)-dt;if(u.wt<=0){const v=near(u,190*u.s+80,v=>Math.cos(angd(u.a,Math.atan2(v.y-u.y,v.x-u.x)))<-.15);if(v){u.wt=1.2;u.whipT=.35;u.whipA=Math.atan2(v.y-u.y,v.x-u.x);hurt(v,u,atk(u)*V(u,'tail'),{flat:1})}}}
  if(u.whipT>0)u.whipT-=dt;
  // 移动
  if(!u.player&&G.p&&gapOf(u,G.p)>=4){const g=gapOf(u,G.p);u.stun=Math.min(u.stun,g>=6?0:.12);if(u.slow>0)u.slow-=dt*2} // 高你 4 级以上：几乎定不住，6 级以上完全定不住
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
  if(u.player&&u.live){const m=mouth(u),R=26+20*u.s;for(let j=G.food.length-1;j>=0;j--){const o=G.food[j];if(Math.abs(o.x-u.x)>220||Math.abs(o.y-u.y)>220)continue;const d=Math.hypot(o.x-m.x,o.y-m.y);if(d<R||segd(u,o.x,o.y)<4)eat(u,o);else if(d<R*2.2){o.x+=(m.x-o.x)*dt*6;o.y+=(m.y-o.y)*dt*6}}}}
 envStep(dt);skStep(dt);step27(dt);
 // 飞弹
 for(let i=G.shots.length-1;i>=0;i--){const q=G.shots[i];q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;const p=G.p;let hit=q.t>2;if(p&&!p.dead&&segd(p,q.x,q.y)<q.r){if(p.dash>0&&!q.dg){q.dg=1;hurt(p,q.by,0)}else if(!(p.dash>0)&&!(p.inv>0)){hurt(p,q.by,q.d,{flat:1});hit=true}}if(hit)G.shots.splice(i,1)}
 // 软碰撞
 const n=G.us.length;for(let i=0;i<n;i++){const u=G.us[i];if(u.dead||u.dash>0||u.mv||u.by||u.grab)continue;const ru=dim(u)[1]*1.15;for(let j=i+1;j<n;j++){const v=G.us[j];if(v.dead||v.dash>0||v.mv||v.by||v.grab)continue;const dx=v.x-u.x,dy=v.y-u.y,m=ru+dim(v)[1]*1.15;if(Math.abs(dx)<m&&Math.abs(dy)<m){const d=Math.hypot(dx,dy)||1;if(d<m){const k=(m-d)/d*Math.min(1,dt*7)*.5,a=v.s/(u.s+v.s)*2,b=2-a;u.x-=dx*k*a;u.y-=dy*k*a;v.x+=dx*k*b;v.y+=dy*k*b}}}}
 // 食物、繁殖补充：新个体出生在远处的同类身边
 for(const f of G.food){const w=flow(f.x,f.y);f.x+=(w[0]*1.4+(f.vx||0))*dt;f.y+=(w[1]*1.4+(f.vy||0))*dt;if(f.vx){f.vx*=1-dt*1.5;f.vy*=1-dt*1.5}f.a+=Math.sin(G.t*.4+f.w)*dt*.12;const r=Math.hypot(f.x,f.y);if(r>WORLD+100){f.x*=-.95;f.y*=-.95}}
 let al=0;for(const f of G.food)al+=!f.t;if(al<190)school();if(G.food.length-al<50){const p=spot(700,G.p?.x,G.p?.y);crumb(p.x,p.y,Math.random()<.5)}
 for(let i=G.respawn.length-1;i>=0;i--){const q=G.respawn[i];if((q.t-=dt)<=0){const px=G.p?.x||0,py=G.p?.y||0,mate=G.us.find(v=>v.kind===q.k&&!v.dead&&Math.hypot(v.x-px,v.y-py)>1000&&Math.random()<.4),s=mate?{x:mate.x+rnd(-60,60),y:mate.y+rnd(-60,60)}:spot(1000,px,py);mk(q.k,s.x,s.y);G.respawn.splice(i,1)}}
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
function leave(p){const i=G.us.indexOf(p);if(i>=0)G.us.splice(i,1);for(const u of G.us){for(const k of['tgt','flee','by','grab']){const v=u[k];if(v&&(v===p||v.u===p))u[k]=null}if(u.poi&&u.poi.by===p)u.poi=null;u.mark=null}
 G.ps=G.ps.filter(q=>q.p!==p);G.sks=G.sks.filter(q=>q.p!==p&&q.sid!=='rx');JOBS.length=0;XD=[];p.run7=null;clear7(p);for(const u of G.us){u.d7=null;u.lure=null;u.run7=null;u.c27=null;clear7(u);if(u.cast&&u.cast.k==='s27')u.cast=null}if(G.p===p)G.p=null;G.hurt=0;burst(p.x,p.y,36,[.6,1,.9],260)}
// 出场点：离上次的位置越近越好，但附近不能有比自己强的
function landing(x,y,cp){let best=null,bs=-1e9;for(let i=0;i<60;i++){const r=i*32,a=rnd(TAU);let q={x:x+Math.cos(a)*r,y:y+Math.sin(a)*r};const h=Math.hypot(q.x,q.y);if(h>WORLD-250){const k=(WORLD-250)/h;q.x*=k;q.y*=k}let d=900;for(const u of G.us)if(!u.dead&&(u.cp>=cp||u===G.lord)&&u.K.eat!=='plant')d=Math.min(d,Math.hypot(u.x-q.x,u.y-q.y)*(u===G.lord?.6:1));if(d>520)return q;if(d>bs){bs=d;best=q}}return best}
function join(me){const{path,act,pq,diet,acd,tk,map,...d}=me,q=landing(me.x,me.y,me.lv),p=mkPlayer({path,act});Object.assign(p,d,still0,{id:p.id,x:q.x,y:q.y,vx:0,vy:0,player:true,dead:false,pq:pq.slice(),picks:pq.length,diet:{...diet},acd:{...acd},tk:{...tk}});p.fx=tally(p.path);stats(p);p.hp=Math.max(1,Math.min(p.mhp,me.hp));p.s=p.sT*.3;p.live=true;p.inv=3;p.flash=1;burst(p.x,p.y,36,[.6,1,.9],260);return p}
