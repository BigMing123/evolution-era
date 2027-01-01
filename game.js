// 表现层：生物组装、镜头、操作、界面、声音
{
const $=i=>document.getElementById(i),R=Render,ov=$('ov'),cx=ov.getContext('2d');
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 语言：默认英文
const L10N={en:{title:'Evolution Era',go:'Start',cont:'Continue',fresh:'New game',win:'Landfall awaits',lord:'Max level here! Defeat the apex to move on',cap:'Max level · Defeat the apex to move on',capE:'Max level · Defeat the apex to finish',lordE:'Max level! Defeat the last apex to finish',capX:'No more XP here',grats:'Congratulations!',up:'You have evolved into a higher environment',
  maps:['Primordial Ocean','Plankton Layer','Diatom Colony','Micro Food Web','Open-Ocean Drift','Marine Snow','Sponge Gardens','Seafloor Sediment','Ancient Reef','Coral Colony','Seagrass Forest','Continental Shelf'],
  env:['Calm water. Learn to hunt','Sunlit pools heal you','Hide in diatom thickets to lose hunters','Whirlpools pull everything in','Ride the currents to go faster','Cold patches slow you, but hold more food','Sponges blast water and push you away','Low oxygen: stay too long and you lose health','Hot vents erupt. Leave when they glow','Salty water: everyone inside takes more damage','Hide in seagrass to lose hunters','Swells push the whole sea back and forth'],
  fus:a=>a.join(' + ')+' Fusion!',
  at:n=>'Lv '+n+': ',or:' / ',more:n=>' +'+n,gs:'New skill',ga:'New ability',gsd:'Tap the right side to use it',fixd:'Lv 50: ',lean:'Toward: ',gf:'You have taken form',gfd:'From now on you change size, tail, color and pattern',nos:'You get a skill at Lv 10',norm:'Traits',dash:'Dash',newp:'New part',sec:'s',stat:'Stats',st:['Attack','Health','Defense','Speed','Recovery','Haste'],lvw:'Level ',pause:'Leave and save',saved:'Your creature has left the water. Progress is saved in this browser.',abil:'Abilities',dashd:'Dash forward and avoid hits',foe:{t:'Nearest foe',hard:'hard shell',grip:'grabs you',slow:'slows you',spd:'fast',reg:'heals itself',shoot:'shoots',charge:'charges',nova:'shockwave',spit:'spits',summon:'calls helpers',none:'nothing special'},upg:'Upgrade',swp:'Swap to',},
 zh:{title:'进化纪元',go:'开始',cont:'继续',fresh:'新游戏',win:'陆地就在前方',lord:'本图已满级！打败霸主，才能进入下一张图',cap:'已满级 · 打败霸主，进入下一张图',capE:'已满级 · 打败最后的霸主就通关',lordE:'已满级！打败最后的霸主就通关',capX:'打其他生物不再加经验',grats:'恭喜你！',up:'进化到了更高级的环境',
  maps:['原始海洋','浮游水层','硅藻群落','微型食物网','远洋浮游带','海洋雪原','海绵群落','海底沉积区','原始礁石区','珊瑚群落','海草森林','大陆架浅海'],
  env:['水流平静，先学会捕猎','待在阳光里会回血','躲进硅藻丛，敌人看不见你','漩涡会把所有东西吸进去','顺着洋流游，速度更快','寒冷区会变慢，但食物更多','海绵会喷水，把你推开','缺氧区待久了会掉血','热泉会喷发，变亮时快离开','高盐区里，谁挨打都更疼','躲进海草，敌人看不见你','涌浪会把整片海来回推'],
  fus:a=>a.join('')+'融合！',
  at:n=>n+' 级：',or:' / ',more:n=>' 等'+n+'种',gs:'获得技能',ga:'获得特殊能力',gsd:'点屏幕右边使用',fixd:'50 级长成：',lean:'趋向：',gf:'50 级定型',gfd:'之后只改大小、尾巴、颜色和花纹',nos:'10 级会得到主动技能',norm:'普通属性',dash:'冲刺',newp:'新部位',sec:' 秒',stat:'数值',st:['攻击','血量','防御','速度','恢复','技能恢复'],lvw:'等级 ',pause:'暂停并保存',saved:'你已退场，进度存在这个浏览器里，继续就会重新出场',abil:'特殊能力',dashd:'向前冲，途中打不到你',foe:{t:'最近的对手',hard:'硬壳',grip:'会抓住你',slow:'咬中让你变慢',spd:'游得快',reg:'会自己回血',shoot:'会远程攻击',charge:'会冲撞',nova:'会放冲击波',spit:'会吐飞弹',summon:'会叫帮手',none:'没有特殊能力'},upg:'升级',swp:'换成',}};
const store={get(k){try{return JSON.parse(localStorage.getItem('evo.'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('evo.'+k,JSON.stringify(v))}catch(e){}}};
let lang=store.get('lang')==='zh'?'zh':'en',T=L10N[lang],save=store.get('run');if(!(save&&save.map>=1&&save.map<=MAPN&&save.org))save=null;
// 存档：身体路线 path + 当前主动技能 act。旧存档没有路线，就按进度补长一只
const clean=(o,map=1)=>{const a=o&&(o.act||o.atk||o.ut||o.mv),ok=c=>c&&TREE[c.p]&&(c.o===undefined||TREE[c.p].o[c.o]),path=[],seen={};if(Array.isArray(o?.path))for(const c of o.path){if(!ok(c)||!treeOptions(path).some(x=>x.p===c.p&&x.o===c.o))break;path.push(c.o===undefined?{p:c.p}:{p:c.p,o:c.o})}while(path.length<(map-1)*3){const L=treeOptions(path);if(!L.length)break;const c=pick(L);path.push(c.o===undefined?{p:c.p}:{p:c.p,o:c.o})}
 return{seed:o?.seed||1+Math.random()*9e4|0,path,fat:o?.v===2?+o.fat||0:0,v:2}};
const snap=()=>({seed:p.seed,path:p.path,fat:p.fat||0,v:2});
// 中途存档 snap={v, me 角色, world 世界}：退场、切走、关掉网页时，以及游戏中每 10 秒，各存一次
let snap0=store.get('snap');if(!(save&&snap0&&snap0.v===SNAP_V&&snap0.me&&snap0.me.map===save.map&&snap0.world))snap0=null;
let alive=false; // 退场后，这个页面里的世界还在转
function keepNow(){if(state==='menu'){if(!snap0||!alive)return false;snap0.world=worldSave();store.set('snap',snap0);return true}
 if(!p||p.dead||warp.on===1||state!=='play'&&state!=='pause')return false;const me=charSave(p);me.opts=opts;me.win=winT>0;snap0={v:SNAP_V,me,world:worldSave()};store.set('snap',snap0);return true}
const dropSnap=()=>{snap0=null;alive=false;store.set('snap',null)};
let winT=0,keepT=0;
let state='menu',cam={x:0,y:0},zoom=1,vw=1,vh=1,ox=0,oy=0,rot=false,dpr=1,q=1,p=null;
const keys={},mouse={x:0,y:0},stick={id:null,x:0,y:0,ox:0,oy:0};
// 永远横屏：手机竖拿时整个画面转 90°；电脑窄窗口则留黑边
function size(){const W=innerWidth,H=innerHeight,st=$('stage').style;rot=touch&&H>W;ox=oy=0;
 if(rot){vw=H;vh=W}else{vw=W;vh=Math.min(H,Math.round(W/1.5));oy=(H-vh)/2|0}
 st.width=vw+'px';st.height=vh+'px';st.transform=rot?`translate(${W}px,0) rotate(90deg)`:`translate(0,${oy}px)`;
 zoom=Math.sqrt(vw*vh)/Math.sqrt(1672*941);const u=vh/941;st.setProperty('--u',u+'px');st.setProperty('--t',Math.max(u,.64)+'px');st.setProperty('--k',Math.max(u,.42)+'px');
 dpr=Math.min(devicePixelRatio||1,2);const k=Math.min(dpr,Math.sqrt(2.6e6/(vw*vh)))*q;R.resize(Math.max(2,Math.round(vw*k)),Math.max(2,Math.round(vh*k)));ov.width=vw*dpr;ov.height=vh*dpr}
const at2=e=>rot?[e.clientY,innerWidth-e.clientX]:[e.clientX-ox,e.clientY-oy];
addEventListener('resize',()=>R&&size());

/* ---------- 生物组装 ---------- */
const PUR=[.72,.58,1],WH=[.8,.95,1];
function whips(x,y,a,s,n,len,c,ph,w,al,spread){for(let i=0;i<n;i++){const f=n>1?i/(n-1)*2-1:0,pt=[];let h=a+Math.PI+f*spread,px=x,py=y;const L=len*s*(1-.25*Math.abs(f)),N=11;
  for(let j=0;j<=N;j++){pt.push(px,py);h+=(Math.sin(ph*1.1-j*.62+i*1.3)*.17+f*.05)*(.4+j/N);px+=Math.cos(h)*L/N;py+=Math.sin(h)*L/N}
  R.rib(pt,w*s,w*s*.3,c,al,al*.12)}}
// 装配锚点：尾、鼻、部件比例、是否甲壳身体
const ANC={cell:[-108,98,.74,0],gold:[-128,136,1,1],lance:[-138,134,.86,0],carap:[-126,128,1,1]},FLEX={star:.03,helio:.01,amoeba:.05,trilo:.02,ammo:.02,euryp:.03,lobster:.03,rotifer:.05,poly:.2,arrow:.13,jelly:.07,fish:.13,placo:.1,squid:.07,gold:.07,carap:.045,lance:.13,nauplius:.03,copepod:.05},OFF={purple:-57,cell:8,copepod:-14,jelly:-52,rotifer:8,squid:-6,lobster:-12,euryp:-10,poly:-4,ammo:10,placo:-6};
// 现长的生物：玩家 $me，敌人每种角色一份（$herb、$carn …）
const LIVE={};
const RSOL={},REALS=['trilo','lobster','ammo','fish','squid','euryp','placo','poly'];
function solidPic(n,k){const m=SPR[n],c=document.createElement('canvas'),w=c.width=m[2],h=c.height=m[3],x=c.getContext('2d',{willReadFrequently:true});x.drawImage(R.img,m[0],m[1],w,h,0,0,w,h);const I=x.getImageData(0,0,w,h),d=I.data;for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;if(!a)continue;let q=(a-.16)/.3;q=q<0?0:q>1?1:q*q*(3-2*q);const L=(d[i]*.3+d[i+1]*.6+d[i+2]*.1)/255*Math.min(1,a*1.3),v=.3+.62*Math.pow(L,.8);const mx=Math.max(d[i],d[i+1],d[i+2],1);for(let j=0;j<3;j++){const u=d[i+j]/mx,s=Math.pow(u,1.7);d[i+j]=d[i+j]*(1-k)+k*255*v*s*.86}d[i+3]=255*(a*(1-k)+q*k)}x.putImageData(I,0,0);return c}
function realPics(){const k=clamp((G.map-6)/2,0,1);for(const n in RSOL)delete RSOL[n];if(k>0)for(const t in KIND){const n=KIND[t].spr;if(REALS.includes(n)&&!RSOL[n])RSOL[n]=solidPic(n,k)}}
function fit(k,b){LIVE[k]=b;DIM[k]=[b.B.len/2*.96,b.B.wid*.95];{const E=Morph.extent(b),g0=Math.sqrt(DIM[k][0]*DIM[k][1]),ex=Math.sqrt((E.x1-E.x0)*(E.y1-E.y0))/2;GM[k]=g0*Math.max(1,ex/g0/2.05)}COL[k]=b.B.c.map(v=>Math.min(1,v/255*1.35+.05))}
// 贴图放不下时，从最大的那只开始降低清晰度，直到全部放得下
function load(){for(let n=0;n<14;n++){R.clearDyn();let ok=SkillFX.live.art();for(const k in RSOL)ok=R.put('$R'+k,RSOL[k])&&ok;for(const k in LIVE)ok=Morph.upload(R,k,LIVE[k])&&ok;if(ok)return;const px=b=>[b.B.cv,...b.L.map(l=>l.cv)].reduce((a,c)=>a+c.width*c.height,0),O=Object.keys(LIVE).sort((a,b)=>px(LIVE[b])-px(LIVE[a])),k=O.find(x=>x!=='$me'&&LIVE[x].z>.36)||O[0],K=k==='$me'?pathGene(p.path):KIND[k.slice(1)]?.gene;if(!K)break;fit(k,Morph.build(K,LIVE[k].z*.72))}}
function growAll(){realPics();for(const k in LIVE)if(k!=='$me')delete LIVE[k];for(const k in KIND){const K=KIND[k];if(K.gene)fit(K.spr,Morph.build(K.gene,k==='lord'?.95:.68))}for(const u of G.us)if(!u.player)u.s=sizeOf(u)}
let grow=null;function growMe(hot){fit('$me',Morph.build(pathGene(p.path),1.05));stats(p);load();if(hot)grow={id:hot,t:0}}
function grown(u,b,x,y,s,al,sqx){const a=u.a,spd=Math.min(1,Math.hypot(u.vx,u.vy)/300),fl=u.flash*.26,key=sprOf(u);let tint=u.player?[.84,.84,.84]:[.76,.76,.76];if(u.player){const f=Math.min(1,u.hp/u.mhp*1.8);tint=[.98-.14*f,.5+.34*f,.46+.38*f]}
 al*=u.al??1;if(u.hide>0)al*=u.player?.35:.5;if(u.ice>0)tint=[.6,.85,1];const hid=u.player?V(u,'hid'):0;if(hid)al*=1-Math.min(.42,hid*.75)*(1-Math.max(fl,u.open>0?1:0));
 const pre=u.wind>0&&!u.player?1-u.wind/u.windT:u.aim>0?.7+.3*Math.sin(G.t*40):0,cz=u.cast?1-u.cast.t/u.cast.T:0,br=1+.02*Math.sin(u.ph*.8)+cz*.16*(1+.3*Math.sin(G.t*30)),bite=u.wind>0?-.5*(1-u.wind/(u.windT||1)):u.grab?.7:u.biteT>0?.9:0;
 if(u.player&&F(u,'fog'))for(let i=0;i<6;i++){const h=G.t*.7+i*TAU/6,q=(120+90*u.s)*.62;R.dot(x+Math.cos(h)*q,y+Math.sin(h)*q,q*.75,[.35,.6,.12],.13)}
 Morph.draw(R,key,b,x,y,a,s*br,u.ph,{a:al,tint,flash:fl,turn:Morph.turn(u,b,G.t,Math.hypot(u.vx,u.vy)),spd:u.dash>0?1:spd*.8,sx:(1-.13*pre)*sqx*(u.sx||1),sy:(1+.12*pre)/sqx*(u.sy||1),bite,grow:u.player&&grow?[grow.id,1-Math.pow(1-grow.t,3)*Math.cos(grow.t*7)]:null});
 if(cz)R.dot(x,y,(70+90*cz)*s,u.cast.k==='nova'?[1,.45,.35]:[1,.7,.35],.25+.4*cz);
 if(u.whipT>0){const k=u.whipT/.35,pt=[],l=dim(u)[0]+110*s;for(let i=0;i<=10;i++){const h=u.whipA-1.1+i*.22;pt.push(x+Math.cos(h)*l*(1.1-.25*k),y+Math.sin(h)*l*(1.1-.25*k))}R.rib(pt,1,7*k+1,[.8,1,.85],.1,k)}
 if(u.wd>0&&u.player){const[l,r]=dim(u),pt=[];for(let i=0;i<=40;i++){const h=i/40*TAU,e=Math.cos(h)*(l+18),f=Math.sin(h)*(r+20);pt.push(x+Math.cos(a)*e-Math.sin(a)*f,y+Math.sin(a)*e+Math.cos(a)*f)}R.rib(pt,3,3,[.75,1,.95],.55,.55)}
 if(u.rec>.15||(u.wind>0&&u.windT>.3))R.dot(x,y,60*s,[1,.72,.25],.4+.25*Math.sin(G.t*22));
 if(u.dash>0&&!u.dead)for(let i=1;i<4;i++)R.dot(x-Math.cos(u.da)*i*44*s,y-Math.sin(u.da)*i*44*s,70*s,[.35,.8,.9],.13)}
function creature(u){let s=u.s,al=1,x=u.x,y=u.y;const a=u.a;if(u.dead){const k=1-u.dt/.55;if(k<=0)return;s*=.25+.75*k;al=k}
 if(u.gulp>0)s*=1+.13*Math.sin(u.gulp*Math.PI);
 if(u.sq>0&&!u.dead){const j=u.sq*u.sq*9*Math.sin(u.sq*26);x+=Math.cos(u.sqa)*j-Math.sin(u.sqa)*j*.4;y+=Math.sin(u.sqa)*j+Math.cos(u.sqa)*j*.4}
 const sqk=u.sq>0?u.sq*u.sq*.24*Math.cos((1-u.sq)*11):0,sqx=1-sqk*(Math.abs(Math.cos((u.sqa||0)-u.a))*2-1),c=Math.cos(a),n=Math.sin(a),at=(d,e=0)=>[x+(c*d-n*e)*s,y+(n*d+c*e)*s];
 if(LIVE[sprOf(u)]){grown(u,LIVE[sprOf(u)],x,y,s,al,sqx);return}
 al*=u.al??1;if(u.hide>0)al*=.5;const sp=sprOf(u),sn=RSOL[sp]?'$R'+sp:sp,side=SIDE[sp],spd=Math.min(1,Math.hypot(u.vx,u.vy)/300);
 const fl=u.flash*.26,tint=u.K.tint,op={ph:u.ph,flash:fl||(RSOL[sp]?-.001:0),a:al,tint};
 if(u.player){const f=Math.min(1,u.hp/u.mhp*1.8);op.tint=[1.15-.15*f,.6+.4*f,.56+.44*f]}
 const pre=u.wind>0&&!u.player?1-u.wind/u.windT:u.aim>0?.7+.3*Math.sin(G.t*40):0;
 
 if(side){u.fl+=((c<-.15?-1:c>.15?1:Math.sign(u.fl)||1)-u.fl)*.14}
 const cz=u.cast?1-u.cast.t/u.cast.T:0,br=1+.022*Math.sin(u.ph*.8)+cz*.16*(1+.3*Math.sin(G.t*30));op.amp=FLEX[sp]??.075+.04*spd;
 const off=OFF[sp]||0,e=at(off),rot=sp==='star'?a+Math.sin(u.ph*.3)*.25:sp==='helio'?a+G.t*.2+u.id:a;
 R.spr(sn,e[0],e[1],rot,s*br*(u.sx||1)*(1-.13*pre)*sqx,s*(cz?br:1/br)*(1+.12*pre)/sqx*(side?(Math.abs(u.fl)<.25?.25*Math.sign(u.fl||1):u.fl):1),op);
 if(cz)R.dot(x,y,(70+90*cz)*s,u.cast.k==='nova'?[1,.45,.35]:[1,.7,.35],.25+.4*cz);if(u.poi&&!u.dead)for(let i=0;i<4;i++)R.dot(x+Math.sin(G.t*5+i*2)*50*s,y+Math.cos(G.t*4+i*1.7)*26*s,9,[.75,1,.35],.7);
 if(u.rec>.15||(u.wind>0&&u.windT>.3)){const e=at(sp==='purple'?0:-6);R.dot(e[0],e[1],60*s,[1,.72,.25],.55+.3*Math.sin(G.t*22))} // 核心暴露
 if(u.dash>0&&!u.dead)for(let i=1;i<4;i++)R.dot(x-Math.cos(u.da)*i*44*s,y-Math.sin(u.da)*i*44*s,70*s,[.35,.8,.9],.13)}

/* ---------- 景深背景：视差循环的硅藻、藻枝、链藻 ---------- */
const PER=4600,decor=[];
// 十二片海：c0 暗部、c1 亮部、c2 雾斑、c3 同图内另一片海域的颜色
const SEAS=[
 {c0:[.012,.082,.098],c1:[.028,.145,.155],c2:[.02,.018,0],c3:[.020,.085,.130]},
 {c0:[.010,.092,.082],c1:[.030,.185,.140],c2:[.03,.045,.0],c3:[.070,.120,.045],shaft:.7},
 {c0:[.030,.078,.055],c1:[.085,.140,.075],c2:[.06,.045,0],c3:[.105,.085,.030]},
 {c0:[.040,.055,.085],c1:[.085,.095,.150],c2:[.05,.025,.02],c3:[.095,.050,.090]},
 {c0:[.006,.052,.125],c1:[.018,.110,.225],c2:[0,.02,.05],c3:[.010,.135,.170],shaft:.5},
 {c0:[.012,.028,.070],c1:[.030,.062,.130],c2:[.04,.045,.065],c3:[.045,.045,.120]},
 {c0:[.050,.062,.060],c1:[.125,.120,.095],c2:[.07,.04,.01],c3:[.040,.100,.110],shaft:.25},
 {c0:[.050,.044,.036],c1:[.110,.092,.066],c2:[.04,.02,.01],c3:[.070,.035,.070]},
 {c0:[.030,.050,.080],c1:[.075,.095,.125],c2:[.10,.035,.01],c3:[.130,.050,.030],shaft:.3},
 {c0:[.030,.060,.115],c1:[.100,.120,.190],c2:[.08,.02,.05],c3:[.140,.060,.110],shaft:.8},
 {c0:[.012,.088,.060],c1:[.045,.185,.100],c2:[.04,.06,0],c3:[.110,.140,.035],shaft:1},
 {c0:[.010,.100,.145],c1:[.045,.215,.260],c2:[.03,.04,.04],c3:[.030,.170,.155],shaft:1.4}];
// 布景：[层深, 数量, 素材, 最小, 最大, 不透明度, 是否直立]
const SET=[
 [[.35,16,['bigB','disc3','disc2'],.5,1.2,.5],[.45,9,['br1B','br2B','chainB'],1.6,2.8,.6],[.68,15,['disc1','disc2','disc3'],.5,1.05,.85],[.75,6,['br1','br2'],1,1.5,.85],[.8,6,['chain'],.8,1.15,.95],[.72,4,['big'],.8,1.15,.85],[1.3,4,['br1B','br2B'],3,4.4,.4]],
 [[.4,22,['disc3','disc2'],.3,.8,.45],[.6,26,['pen1','pen2','pen3'],1,2.2,.55],[.7,10,['disc2'],.5,1.3,.7],[.5,8,['amoeba','star'],.4,.7,.3],[1.3,3,['bigB'],2,3,.25]],
 [[.35,20,['bigB','disc3'],.7,1.6,.6],[.6,22,['disc1','disc2'],.6,1.3,.9],[.72,10,['big'],.7,1.5,.9],[.8,20,['chain'],.8,1.6,.95],[1.35,3,['bigB'],2.4,3.4,.32]],
 [[.4,18,['br1B','br2B'],1.4,3,.7],[.62,16,['br1','br2'],.9,1.7,.8],[.75,18,['deb1','deb2'],.9,1.8,.85],[.55,8,['rotifer','copepod'],.35,.6,.3],[1.3,6,['br1B','br2B'],3,5,.45]],
 [[.35,10,['disc3','disc2'],.3,.8,.3],[.5,12,['jelly','arrow','copepod'],.3,.7,.3],[.7,6,['chain'],.5,.9,.6],[.45,6,['br1B'],1.4,2.4,.3]],
 [[.35,12,['br1B','br2B'],1.2,2.6,.4],[.6,34,['deb1','deb2','deb3'],1,2.2,.8],[.75,30,['deb2','deb3','deb1'],.7,1.6,.9],[1.3,8,['br2B'],1.6,3,.35]],
 [[.4,13,['spongeB'],1.6,2.8,.6,1],[.68,15,['sponge'],.8,1.6,.85,1],[.75,5,['br1','br2'],1,1.4,.7],[1.3,3,['spongeB'],3.5,5,.35,1]],
 [[.4,16,['br1B','br2B'],1.4,2.8,.6],[.65,34,['deb1','deb2'],1.4,3,.75],[.6,7,['trilo','ammo'],.4,.7,.35],[.75,7,['br1','br2'],1,1.6,.85]],
 [[.4,10,['coralB','spongeB'],1.4,2.6,.5,1],[.68,8,['coral'],.7,1.2,.7,1],[.72,9,['sponge'],.7,1.3,.75,1],[.75,8,['br2'],1,1.5,.75],[1.3,3,['coralB'],3,4.2,.3,1]],
 [[.4,18,['coralB'],1.6,3,.65,1],[.68,22,['coral'],.7,1.5,.85,1],[.5,8,['fish'],.25,.4,.35],[1.3,4,['coralB'],3,4.6,.38,1]],
 [[.4,20,['grassB'],1.8,3.4,.6,1],[.66,18,['grass'],.9,1.6,.7,1],[.5,8,['fish'],.25,.45,.35],[1.3,5,['grassB'],3.4,5,.4,1]],
 [[.4,10,['grassB','coralB','spongeB'],1.6,2.8,.5,1],[.68,10,['grass','coral','sponge'],.8,1.4,.75,1],[.55,18,['fish'],.22,.45,.4],[.45,5,['squid','placo'],.4,.7,.25],[1.3,3,['grassB'],3.4,4.6,.35,1]]];
function dress(n){R.setSea({...SEAS[n-1],seed:n*3.7,glow:n<6?.62:Math.max(.2,.62-.105*(n-5))});decor.length=0;let seed=n*977;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;for(const[l,c,list,s0,s1,a,up]of SET[n-1])for(let i=0;i<c*(l>1?1.4:2);i++)decor.push({l,n:list[r()*list.length|0],x:r()*PER,y:r()*PER,a:up?(r()-.5)*.35:r()*TAU,s:s0+r()*(s1-s0),al:a*(.7+.3*r()),w:up?0:(r()-.5)*.05,up,ph:r()*TAU})}
// 环境效果：让玩家看得见边界和作用
const ZC={light:[.75,.95,.35],cover:[.45,.8,.4],whirl:[.4,.85,.95],cold:[.55,.8,1],jet:[1,.8,.45],hypo:[.75,.35,.85],vent:[1,.45,.15],brine:[1,.82,.9]};
function drawEnv(front,w,h){const e=G.env,t=G.t,see=(x,y,m)=>Math.abs(x-cam.x)<w/2+m&&Math.abs(y-cam.y)<h/2+m;
 if(!front&&(e==='stream'||e==='swell')){const st=e==='stream';
  if(st)for(let k=Math.floor((cam.y-h)*.0026/Math.PI);k<(cam.y+h)*.0026/Math.PI+1;k++){const y=(Math.PI/2+k*Math.PI-1)/.0026,pt=[];for(let j=0;j<=12;j++)pt.push(cam.x-w*.6+j*w*.1,y+Math.sin((cam.x-w*.6+j*w*.1)*.004+t*.5)*14);R.rib(pt,430,430,[.07,.30,.46],.55,.55);R.rib(pt,230,230,[.07,.30,.46],.4,.4)}
  for(let i=0;i<150;i++){const y=wrap(i*617.3+Math.sin(i)*90,cam.y,1);if(Math.abs(y-cam.y)>h/2+20)continue;const v=st?streamAt(y):swellNow();if(Math.abs(v)<.06)continue;const x=wrap(i*389.7+(st?Math.sign(v)*t*(430+i%5*50):Math.cos(t*.85)*-190),cam.x,1);if(Math.abs(x-cam.x)>w/2+420)continue;const L=(st?48:36)*(.4+.6*Math.abs(v))*Math.sign(v),pt=[],big=i%4===0;for(let j=0;j<8;j++)pt.push(x+j*L,y+Math.sin(x*.006+j*.55+i)*12);R.rib(pt,.6,big?9:5,st?[.5,.88,1]:[.7,1,.95],0,(big?.8:.55)*(.25+.75*Math.abs(v)));if(big)R.dot(pt[14],pt[15],15,[.8,1,1],.6*Math.abs(v))}}
 for(const z of G.zones){if(!see(z.x,z.y,z.r*1.4))continue;const c=ZC[z.k],H=(i,k)=>{const v=Math.sin(z.id*91.7+i*12.9898*k)*43758.5453;return v-Math.floor(v)};
  if(front){if(z.k!=='cover')continue;const inn=p&&dst(p,z)<z.r?.42:.8;for(let i=0;i<15;i++){const a=H(i,1)*TAU,d=Math.sqrt(H(i,2))*z.r*.86,x=z.x+Math.cos(a)*d,y=z.y+Math.sin(a)*d;if(G.map===3)R.spr(['disc1','chain','disc2','chain','big'][i%5],x,y,H(i,3)*TAU+t*.02*(i%2?1:-1),.62+H(i,4)*.5,.62+H(i,4)*.5,{a:inn,flash:-1});else R.spr('grass',x,y,(H(i,3)-.5)*.5+Math.sin(t*.8+i)*.05,.55+H(i,4)*.4,.55+H(i,4)*.4,{a:inn,flash:-1})}continue}
  const hot=z.k==='vent'?(ventOn(z)?1:.22+.5*ventWarn(z)*(.6+.4*Math.sin(t*20))):1,pul=.9+.1*Math.sin(t*1.3+z.ph);
  if(z.k==='hypo'){for(let i=0;i<7;i++){const a=i*TAU/6+t*.05,d=i<6?z.r*.45:0;R.dot(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,z.r*.95,[.05,.012,.07],1.6)}}
  else for(let i=0;i<7;i++)R.dot(z.x+(i<6?Math.cos(i*TAU/6)*z.r*.5:0),z.y+(i<6?Math.sin(i*TAU/6)*z.r*.5:0),z.r*.85,c,.42*({light:.34,cover:.1,whirl:.16,cold:.28,jet:.14,vent:.42*hot,brine:.2})[z.k]*pul);
  const ring=[];for(let i=0;i<=56;i++){const a=i/56*TAU,d=z.r*(1+.025*Math.sin(a*9+t*.9+z.ph)+.012*Math.sin(a*17-t));ring.push(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d)}const ra=z.k==='cover'?.1:.2+.25*(z.k==='vent'?hot:.4);R.rib(ring,4,4,c,ra,ra);
  if(z.k==='light')for(let i=0;i<26;i++){const k=(H(i,1)+t*.05)%1,a=H(i,2)*TAU,d=Math.sqrt(H(i,3))*z.r*.9;R.dot(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d-k*40,5+6*H(i,4),[1,1,.6],.8*Math.sin(k*Math.PI))}
  if(z.k==='whirl')for(let i=0;i<7;i++){const pt=[];for(let j=0;j<=16;j++){const k=j/16,a=i*TAU/7+t*1.5+k*2.7,d=z.r*(1-k*.93);pt.push(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d)}R.rib(pt,1.4,5.5,c,.05,.62)}
  if(z.k==='cold')for(let i=0;i<17;i++){const a=H(i,1)*TAU,d=Math.sqrt(H(i,2))*z.r*.9,x=z.x+Math.cos(a)*d+Math.sin(t*.4+i)*9,y=z.y+Math.sin(a)*d+Math.cos(t*.3+i)*9,l=9+H(i,3)*17;for(let j=0;j<3;j++){const b=j*TAU/6+t*.15+i;R.rib([x-Math.cos(b)*l,y-Math.sin(b)*l,x,y,x+Math.cos(b)*l,y+Math.sin(b)*l],1.7,1.7,[.85,.96,1],.75,.75)}}
  if(z.k==='brine')for(let i=0;i<30;i++){const a=H(i,1)*TAU,d=Math.sqrt(H(i,2))*z.r*.92,x=z.x+Math.cos(a)*d,y=z.y+Math.sin(a)*d,l=6+H(i,3)*11,tw=.3+.7*Math.pow(Math.abs(Math.sin(t*1.4+i*1.9)),3),q=[x-l,y,x,y-l,x+l,y,x,y+l,x-l,y];R.rib(q,1.5,1.5,[1,.93,.96],tw,tw)}
  if(z.k==='hypo')for(let i=0;i<14;i++){const k=(H(i,1)+t*.13)%1,x=z.x+(H(i,2)-.5)*z.r*1.5+Math.sin(t+i)*8,y=z.y+z.r*.7-k*z.r*1.4;if(Math.hypot(x-z.x,y-z.y)<z.r*.95)R.dot(x,y,7+9*H(i,3),c,.6*Math.sin(k*Math.PI))}
  if(z.k==='vent'){R.spr('sponge',z.x,z.y,0,.62,.62,{tint:[.75,.42,.32],a:.95,flash:-1});for(let i=0;i<(ventOn(z)?34:9);i++){const k=(H(i,1)+t*(ventOn(z)?1.1:.3))%1,a=H(i,2)*TAU,d=k*z.r;R.dot(z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,(ventOn(z)?26:11)*(1-k*.5),[1,.5+.3*(1-k),.18],(ventOn(z)?.75:.5)*(1-k))}}
  if(z.k==='jet'){const k=jetPh(z);R.spr('sponge',z.x,z.y,Math.sin(t)*.02,.8*(1+.06*(k>.85?1:0)),.8*(k>.85?.92:1),{a:.95,flash:-1});if(k<.42){const u=k/.42,rg=[];for(let i=0;i<=40;i++){const a=i/40*TAU;rg.push(z.x+Math.cos(a)*z.r*u,z.y+Math.sin(a)*z.r*u)}R.rib(rg,12*(1-u)+2,12*(1-u)+2,[1,.92,.7],.8*(1-u),.8*(1-u));for(let i=0;i<20;i++){const a=H(i,2)*TAU;R.dot(z.x+Math.cos(a)*z.r*u*(.5+.5*H(i,3)),z.y+Math.sin(a)*z.r*u*(.5+.5*H(i,3)),11,[1,.9,.65],.8*(1-u))}}}}}
const snow=[];for(let i=0;i<150;i++)snow.push([Math.random()*PER,Math.random()*PER,Math.random()<.25?rnd(4,7):rnd(1.6,3.4),.4+Math.random()*1,rnd(.25,.8),Math.random()<.3]);
const wrap=(v,c,l)=>{const d=((v-c*l)%PER+PER)%PER;return (d>PER/2?d-PER:d)+c};
function scenery(front,w,h){for(const d of decor){if((d.l>1)!==front)continue;const x=wrap(d.x+G.t*3*d.l,cam.x,d.l),y=wrap(d.y,cam.y,d.l),r=Math.max(SPR[d.n][2],SPR[d.n][3])*d.s*.75;if(Math.abs(x-cam.x)>w/2+r||Math.abs(y-cam.y)>h/2+r)continue;
  let al=d.al;if(front){const e=Math.hypot((x-cam.x)/w,(y-cam.y)/h)*2;al*=clamp(e*1.6-.7,0,1);if(al<.02)continue}
  R.spr(d.n,x,y,d.a+G.t*d.w+(d.up?Math.sin(G.t*.5+d.ph)*.035*(1+G.surge*3):0),d.s,d.s,{a:al,flash:-1})}}

/* ---------- 绘制 ---------- */
const J={stop:0,slow:0,punch:0,kx:0,ky:0,waves:[],sparks:[],ghosts:[],chain:0,ct:0,gt:0,cuts:[],names:[]};
function wave(x,y,pow,sp=1){J.waves.push({x,y,t:0,l:.42/sp+.1,pow});if(J.waves.length>4)J.waves.shift()}
function sparks(x,y,a,n,sp,col,spread=.9){for(let i=0;i<n&&J.sparks.length<160;i++){const h=a+rnd(-spread,spread),v=rnd(.35,1)*sp;J.sparks.push({x,y,vx:Math.cos(h)*v,vy:Math.sin(h)*v,t:0,l:rnd(.16,.42),w:rnd(2.2,5.5),c:col})}}
function kick(a,f){if(calm)return;J.kx+=Math.cos(a)*f;J.ky+=Math.sin(a)*f}
function buzz(p){try{navigator.vibrate?.(p)}catch(e){}}
function juice(dt){if(grow&&(grow.t+=dt/.8)>=1)grow=null;J.punch=Math.max(0,J.punch-dt*4.2);const k=Math.exp(-dt*13);J.kx*=k;J.ky*=k;if((J.ct-=dt)<=0)J.chain=0;
 FX.step(dt);J.cuts=J.cuts.filter(c=>(c.t+=dt)<.2);J.names=J.names.filter(n=>(n.t+=dt/1.5)<1);J.waves=J.waves.filter(w=>(w.t+=dt)<w.l);for(let i=J.sparks.length-1;i>=0;i--){const s=J.sparks[i];if((s.t+=dt)>s.l){J.sparks.splice(i,1);continue}s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=1-dt*5;s.vy*=1-dt*5}
 J.ghosts=J.ghosts.filter(o=>(o.t+=dt)<.3);if(p&&p.dash>0&&(J.gt-=dt)<=0){J.gt=.035;J.ghosts.push({x:p.x,y:p.y,a:p.a,s:p.s,n:sprOf(p),t:0})}}
// 晋级：镜头拉远，自己相对变小，再进入更大的世界
const warp={on:0,t:0,z:1,f:0};function warpTick(dt){if(!warp.on)return;warp.t+=dt;const t=warp.t,e=k=>k<0?0:k>1?1:k*k*(3-2*k);
 if(warp.on===1){warp.z=1+.95*e((t-.5)/2);warp.f=e((t-1.9)/.7);if(t>2.7){enter(G.map+1,snap());warp.on=2;warp.t=0;warp.z=.8}}
 else{warp.f=1-e((t-.7)/.8);warp.z=.8+.2*e((t-.6)/1.5);if(t>3.4)$('mapname').className='';if(t>3.6){warp.on=0;warp.z=1;warp.f=0}}}
// 晋级时：恭喜 + 战斗力变化 + 下一张图的名字；进图时只显示图名
function banner(n,up){const m=$('mapname'),box=document.createElement('div');m.textContent='';const add=(k,t)=>{const e=document.createElement(k);e.textContent=t;box.append(e)};
 if(up){add('h2',T.grats);add('p',T.up);add('b','Lv '+(p.cp-1)+' → '+p.cp)}add(up?'strong':'h2',T.maps[n-1]);add('i',T.env[n-1]);m.append(box);m.className='on'}
function alertLord(){const m=$('mapname'),box=document.createElement('div'),e=document.createElement('p');e.className='al';e.textContent=G.map>=MAPN?T.lordE:T.lord;box.append(e);m.textContent='';m.append(box);m.className='on';setTimeout(()=>{if(e.isConnected)m.className=''},2200)}
function draw(){const pz=(1-(calm?0:J.punch*.07))*warp.z,w=vw/zoom*pz,h=vh/zoom*pz,sh=calm?0:G.shake*13,c=[cam.x+J.kx+rnd(-sh,sh),cam.y+J.ky+rnd(-sh,sh)];
 R.begin(c,[w,h],G.t,G.surge);scenery(false,w,h);
 const vis=(o,m)=>Math.abs(o.x-cam.x)<w/2+m&&Math.abs(o.y-cam.y)<h/2+m;
 for(const s of snow){const x=wrap(s[0]+G.t*(6+G.surge*0),cam.x,s[3]),y=wrap(s[1]+Math.sin(G.t*.2+s[0])*14,cam.y,s[3]);R.dot(x,y,s[2]*1.6,s[5]?[1,.75,.35]:[.7,.95,.95],s[4])}
 if(G.surge>.05)for(let i=0;i<34;i++){const x=wrap(i*331+G.t*900,cam.x,1),y=wrap(i*577,cam.y,1),pt=[];for(let j=0;j<6;j++)pt.push(x+j*46,y+Math.sin(x*.004+j*.4+i)*12);R.rib(pt,.5,3,[.5,.85,.95],0,.3*G.surge)}
 drawEnv(false,w,h);FX.under();{const q=state==='pause'?0:Math.min(.05,fdt);SkillFX.live.frame(q,true,c,h)}
 for(const f of G.food)if(vis(f,60))R.spr(f.spr,f.x,f.y,f.a,f.s*(f.t?.8:1),f.s*(f.t?.8:1),f.spr==='egg'?{tint:[.62,.6,.58]}:undefined);
 const L=G.us.filter(u=>vis(u,480*u.s+60)).sort((a,b)=>(a===p)-(b===p)||a.s-b.s);
 for(const o of J.ghosts){const k=1-o.t/.3;const z=LIVE[o.n]?o.s/LIVE[o.n].z:o.s;R.spr(LIVE[o.n]?o.n+'b':o.n,o.x,o.y,o.a,z,z,{a:.34*k*k,tint:[.5,1.1,1.25],amp:.1,ph:p?p.ph:0,eel:LIVE[o.n]?.B.eel?[.6,7.8,0,.16]:null})}
 for(const u of L)creature(u);
 // 咬合：两道弧光在命中点合拢
 for(const k of J.cuts){const t=k.t/.2,o=(1-Math.min(1,t*2.6))*58*k.s,al=(1-t)*(1-t);for(const f of[-1,1]){const pt=[];for(let i=0;i<=10;i++){const u=i/5-1,ax=u*78*k.s,ay=f*(o+(1-u*u)*24*k.s);pt.push(k.x+Math.cos(k.a)*ax-Math.sin(k.a)*ay,k.y+Math.sin(k.a)*ax+Math.cos(k.a)*ay)}const m=pt.slice(0,12),n=pt.slice(10);R.rib(m,.6,9*k.s*(1-t)+1,k.c,al*.2,al);R.rib(n,9*k.s*(1-t)+1,.6,k.c,al,al*.2)}}
 if(p&&p.fz>1&&!p.dead)for(let i=0;i<p.fz+2;i++){const h=G.t*4+i*TAU/(p.fz+2);R.dot(p.x+Math.cos(h)*dim(p)[0]*.95,p.y+Math.sin(h)*dim(p)[0]*.6,12*p.s+5,[1,.7,.3],.16*p.fz)}
 FX.over(p);if(p)for(const u of G.us)if(!u.player&&u.cp>=30&&!u.dead&&dst(u,p)<800){V27.use(u);V27.aura(u,sp27(u))}V27.use(p);if(p&&!p.dead)V27.aura(p,sp27(p));SkillFX.live.frame(0,false,c,h);
 for(const s of J.sparks){const k=1-s.t/s.l,l=.035+.02*k;R.rib([s.x,s.y,s.x-s.vx*l*.5,s.y-s.vy*l*.5,s.x-s.vx*l,s.y-s.vy*l],s.w*k+1,.5,s.c,Math.min(1,k*1.5)*Math.min(1,.25+s.t*14),0)}
 if(p&&!p.dead&&p.wind<=0&&p.biteT>0){const m=mouth(p),k=p.biteT/.18,pt=[];for(let i=0;i<=12;i++){const a=p.a-.95+i*.158,r=reach(p)*(1.1-.3*k);pt.push(m.x+Math.cos(a)*r-Math.cos(p.a)*14,m.y+Math.sin(a)*r-Math.sin(p.a)*14)}R.rib(pt,1,1,[.8,1,1],k,k);R.rib(pt,4,4,[.6,.9,1],k*.6,k*.6)}
 for(const s of G.shots){const l=.06;R.rib([s.x,s.y,s.x-s.vx*l,s.y-s.vy*l,s.x-s.vx*l*2,s.y-s.vy*l*2],s.r*.8,1,s.c,.8,0);R.dot(s.x,s.y,s.r*2.6,[1,.55,.4],.9);R.dot(s.x,s.y,s.r*1.1,[1,1,.9],1)}
 for(const f of G.fx)if(vis(f,20)){const k=1-f.t/f.l;R.dot(f.x,f.y,f.r*(.5+k),f.c,k*.6*Math.min(1,.12+f.t*7))}
 drawEnv(true,w,h);scenery(true,w,h);R.end(Math.max(G.hurt*.9,p&&state==='play'?clamp(1-p.hp/p.mhp/.5,0,1)*(.65+.2*Math.sin(G.t*4)):0),J.punch,J.waves.map(v=>{const k=v.t/v.l;return[(v.x-c[0])/w+.5,.5-(v.y-c[1])/h,.02+.34*v.pow*(1-(1-k)**2),(1-k)*(1-k)*Math.min(1,v.pow)*(calm?.3:1)]}),warp.f);overlay(L,c)}
const tall=u=>{const[l,r]=dim(u);return Math.max(r,Math.abs(Math.sin(u.a))*l*(sprOf(u)==='star'?0:1.1))};
function overlay(L,c){const zz=zoom/warp.z,X=v=>(v-c[0])*zz+vw/2,Y=v=>(v-c[1])*zz+vh/2,g=cx,z=Math.max(zoom,.55);g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,vw,vh);if(state==='play'&&stick.id!==null&&warp.on!==1){const x=stick.ox,y=stick.oy;g.lineWidth=1.5;g.fillStyle='rgba(6,20,24,.28)';g.strokeStyle='rgba(222,236,233,.5)';g.beginPath();g.arc(x,y,DR+10,0,TAU);g.fill();g.stroke();
  for(let i=0;i<4;i++){const a=i*TAU/4,on=stick.x*Math.cos(a)+stick.y*Math.sin(a)>.5;g.save();g.translate(x+Math.cos(a)*(DR-3),y+Math.sin(a)*(DR-3));g.rotate(a);g.strokeStyle=on?'#fff':'rgba(222,236,233,.45)';g.lineWidth=2;g.beginPath();g.moveTo(-3,-6);g.lineTo(3,0);g.lineTo(-3,6);g.stroke();g.restore()}
  g.fillStyle='rgba(222,236,233,.34)';g.beginPath();g.arc(x+stick.x*DR*.72,y+stick.y*DR*.72,19,0,TAU);g.fill();g.stroke()}
 if(state!=='play'&&state!=='pause'||warp.f>.05||warp.on===1)return;
 // 霸主在画面外时，屏幕边缘朝它的方向泛紫光
 const lo=G.lord;if(lo&&!lo.dead&&state==='play'){const lx=X(lo.x),ly=Y(lo.y);if(lx<-20||ly<-20||lx>vw+20||ly>vh+20){const a=Math.atan2(ly-vh/2,lx-vw/2),k=Math.min(vw/2/Math.max(1e-4,Math.abs(Math.cos(a))),vh/2/Math.max(1e-4,Math.abs(Math.sin(a)))),ex=vw/2+Math.cos(a)*k,ey=vh/2+Math.sin(a)*k,rr=vh*.42,al=clamp(1.25-dst(lo,p)/2600,.35,.9)*(.75+.25*Math.sin(G.t*5)),gr=g.createRadialGradient(ex,ey,0,ex,ey,rr);gr.addColorStop(0,`rgba(196,110,255,${al})`);gr.addColorStop(.4,`rgba(150,70,220,${al*.35})`);gr.addColorStop(1,'rgba(120,50,200,0)');g.fillStyle=gr;g.fillRect(ex-rr,ey-rr,rr*2,rr*2)}}
 // 血条（概念图尺寸 103×11）+ 右侧战斗力；被你攻击或正在追你的显示红色
 const fs=Math.max(13,19*zoom),hh=11*z;g.font=`600 ${fs}px "PingFang SC","Microsoft YaHei",system-ui,sans-serif`;g.textAlign='left';g.textBaseline='middle';
 const bar=(x,y,w,k,foe,cp,pop,tc)=>{g.beginPath();g.roundRect(x,y,w,hh,hh/2);g.fillStyle='rgba(6,12,14,.75)';g.fill();g.lineWidth=Math.max(1,1.3*z);g.strokeStyle='rgba(214,226,223,.7)';g.stroke();
  if(k>0){const gr=g.createLinearGradient(0,y,0,y+hh);foe?(gr.addColorStop(0,'#f59a97'),gr.addColorStop(.5,'#e0646a'),gr.addColorStop(1,'#b8434c')):(gr.addColorStop(0,'#a4ea98'),gr.addColorStop(.5,'#64bf5f'),gr.addColorStop(1,'#3d8f40'));g.fillStyle=gr;g.beginPath();g.roundRect(x+1.5*z,y+1.5*z,Math.max(hh-3*z,(w-3*z)*k),hh-3*z,hh/2);g.fill()}
  g.fillStyle=tc||'#fff';g.shadowColor='#000';g.shadowBlur=5*dpr;if(pop>0){g.font=g.font.replace(/[\d.]+px/,fs*(1+pop*.9)+'px');g.fillStyle='#d8ffd0'}g.fillText(cp,x+w+6*z,y+hh/2+.5);g.shadowBlur=0};
 for(const u of L){if(u.dead||u.player)continue;const foe=u.tgt===p||u.by===p||u.hitby===p&&G.t-u.last<4,w=clamp(150*u.s,56,104)*z;bar(X(u.x)-w/2,Y(u.y-tall(u)-30*u.s)-hh-4*z,w,clamp(u.hp/u.mhp,0,1),foe,u.cp,0,u.cp-p.cp>=6?'#ff5a55':u.cp-p.cp>=4?'#ffb04d':'')}
 // 组合技名字
 g.textAlign='center';for(const n of J.names){const k=Math.max(0,n.t),o=k<.12?k/.12:1-Math.max(0,k-.6)/.4,fz=Math.max(16,(n.big?46:27)*z)*(1+.5*Math.max(0,1-k*7)),x=X(n.x),y=Y(n.y)-k*46*z-30*z,w=fz*n.n.length*.4,gr=g.createLinearGradient(x-w,y,x+w,y),c=e=>`rgb(${EL[e].c.map((v,i)=>(v*.75+EL[e].c2[i]*.25)*255|0)})`;gr.addColorStop(0,c(n.a));gr.addColorStop(1,c(n.b));g.globalAlpha=Math.max(0,o);g.font=`700 ${fz}px "PingFang SC","Microsoft YaHei",system-ui,sans-serif`;g.lineWidth=4*z+1;g.strokeStyle='rgba(2,10,13,.85)';g.lineJoin='round';g.strokeText(n.n,x,y);g.fillStyle=gr;g.fillText(n.n,x,y);if(n.e){g.font=`600 ${Math.max(13,17*z)}px "PingFang SC","Microsoft YaHei",system-ui,sans-serif`;const y2=y+Math.max(16,27*z)*.62+Math.max(13,17*z)*.62;g.strokeText(n.e,x,y2);g.fillStyle='#e8f4f0';g.fillText(n.e,x,y2)}}g.globalAlpha=1;g.textAlign='left';g.font=`600 ${fs}px "PingFang SC","Microsoft YaHei",system-ui,sans-serif`;
 // 玩家：白色箭头，上方是自己的血条和战斗力
 if(!p.dead){const x=X(p.x),w=104*z,ns=Math.max(13,17*z),u0=vh/941,top=12*u0+54*Math.max(u0,.64)+5+Math.max(15,24*u0)*1.3+Math.max(8,13*u0)+10+hh,y=Math.max(foeSig?top:0,Y(p.y-tall(p))-10*z-ns);const nm=NM.of(p.path,lang==='zh'?0:1);g.textAlign='center';g.lineJoin='round';g.font=`600 ${ns}px "PingFang SC","Microsoft YaHei",system-ui,sans-serif`;g.lineWidth=3.5;g.strokeStyle='rgba(2,14,18,.8)';g.strokeText(nm,x,y+ns*.62);g.fillStyle='#f2fbf7';g.fillText(nm,x,y+ns*.62);g.textAlign='left';g.font=`600 ${fs}px "PingFang SC","Microsoft YaHei",system-ui,sans-serif`;
  bar(x-w/2,y-3*z-hh,w,clamp(p.hp/p.mhp,0,1),false,p.cp,p.lvt)}}

/* ---------- 图标：概念图原图标 + 素材拼图 ---------- */
function icon(o,cv){const g=cv.getContext('2d'),S=cv.width=cv.height=208;g.fillStyle='#04161a';g.fillRect(0,0,S,S);SkillIcon.paint(g,o,208,208*1.1,true)}
// 部位小图：现场长出来，镜头对准那个部位
function partPic(path,id,cv,b){const S=cv.width=cv.height=176,g=cv.getContext('2d');g.fillStyle='#04161a';g.fillRect(0,0,S,S);g.drawImage(Morph.still(b||Morph.build(pathGene(path),.6),S,S,id),0,0)}
// 底部三个框：平时是现有器官，可以进化时直接变成三个选项
let fdt=0,slotSig='',opts=null;V27=SkillFX.live;V27.body=k=>LIVE[k];
// 右下角主动技能按钮：有几个技能就显示几个；下方 4 格斜条是冷却 / 充能
const skEl={};{const b=document.createElement('button');b.className='sk dash';const c=document.createElement('span');for(let i=0;i<4;i++)c.append(document.createElement('i'));const m=document.createElement('u');b.append(c,m);
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();wake();if(!p||state!=='play')return;b.classList.add('dn');useSkill()});for(const t of['pointerup','pointercancel','pointerleave'])b.addEventListener(t,()=>b.classList.remove('dn'));b.addEventListener('click',e=>{if(e.detail===0)useSkill()});$('skills').append(b);Object.assign(skEl,{b,m,i:[...c.children],s:'',f:-1})}
function useSkill(){if(state!=='play'||!p||p.dead||warp.on===1)return;cast27(p,imx,imy)}
// 唯一的主动技能按钮：4 格斜条 = 等级（满 4 格后换一种颜色再来一轮）；冷却 = 扇形遮罩
const TIER=[null,'#ffffff','#ffd45e'];
function skills(){const e=skEl,k=sk27(p);e.b.hidden=!k;if(!k){e.s='';return}const lv=lv27(p),cd=Math.max(0,p.acd.act||0),two=has(p,'鞭毛1')&&!p.two7,f=p.run7?0:1-Math.min(1,cd/cd27(p)),ready=!p.run7&&(cd<=0||two),A=SKILLS[k][1],sp=[...sp27(p)],id=(sp.length?TREE[sp[sp.length-1].slice(0,-1)].el:TREE[p.path[0].p].el)+'_'+A,s=[k,lv,ready,lang,id].join('|');
 if(Math.abs(f-e.f)>.012||f>=1&&e.f<1){e.f=f;e.m.style.setProperty('--cd',(f>=1?0:(1-f)*360).toFixed(0)+'deg')}
 if(s===e.s)return;const was=e.s.split('|');e.s=s;const u=SkillIcon.url(id);if(u)e.b.style.backgroundImage=`url(${u})`;else e.s='';
 const tier=Math.min(2,(lv-1)/4|0),n=(lv-1)%4+1,c=TIER[tier]||'#2fe0c2';e.b.style.setProperty('--on',c);e.i.forEach((x,i)=>x.className=i<n?'on':'');
 e.b.setAttribute('aria-label',skT(k,lang==='zh')[0]+' Lv'+lv);e.b.classList.toggle('cd',!ready);if(ready&&was[2]==='false'){e.b.classList.remove('rdy');void e.b.offsetWidth;e.b.classList.add('rdy')}}
// 正在交手的敌人：屏幕上方中间显示名字和血条。优先显示你最近打到的，其次是最近打到你的、正在追你的；4 秒没交手就收起
let capT=0,capS='';function capHint(){const on=p&&!p.dead&&p.lv-G.base>=10&&!p.up&&!winT&&warp.on!==1&&!$('mapname').className&&!$('got').className,x=on&&performance.now()<capT,s=on?(G.map>=MAPN?T.capE:T.cap)+(x?'|'+T.capX:''):'';if(s===capS)return;capS=s;const e=$('cap');e.textContent='';const[a,b]=s.split('|');e.append(a);if(b){const q=document.createElement('b');q.textContent=b;e.append(q)}e.className=on?x?'on hot':'on':''}
let foeC=null,foeK='',foeU=null,foeSig='';function foeBar(){capHint();let b=null,bs=-1;for(const u of G.us){if(u.player||u.dead&&u!==foeU)continue;let s=-1;if(u.h7t&&G.t-u.h7t<4)s=10+u.h7t/1e4+(u===foeU?.0002:0);else if(u.b7t&&G.t-u.b7t<4)s=5+u.b7t/1e4;else if(u.tgt===p&&dst(u,p)<360)s=1-dst(u,p)/1e3;if(s<0)continue;if(u===G.lord&&dst(u,p)<700)s+=20;if(s>bs){bs=s;b=u}}
 if(!b&&foeU&&foeU.dead&&foeU.dt<.5)b=foeU;foeU=b;const e=$('foe');if(!b||warp.on===1||$('mapname').className){if(foeSig){foeSig='';e.className=''}return}const zh=lang==='zh',s=b.id+lang+b.cp;if(s!==foeSig){foeSig=s;$('foen').textContent=(b.kind==='lord'?(zh?'霸主 ':'Apex '):'')+NM.foe(b,zh?0:1);$('foel').textContent='Lv '+b.cp;$('foel').style.color=b.cp-p.cp>=6?'#ff7a72':b.cp-p.cp>=4?'#ffb04d':'';e.className=b.kind==='lord'?'on lord':'on'}{const sk=(b.run7||b.cast&&b.cast.k==='s27')&&sk27(b),q=sk?skT(sk,zh)[0]:'';if(b!==foeC||q!==foeK){foeC=b;foeK=q;$('foek').textContent=q}}$('foeh').style.transform=`scaleX(${Math.max(0,Math.min(1,b.hp/b.mhp)).toFixed(3)})`}
// 得到新技能、新特殊能力：上方短暂显示名字和说明，不挡操作
let gotN=-1,gotQ=[],gotT=0,fixN=-1;function gained(){const fx=p.path.length>=FIX?1:0;if(gotN<0||fixN<0)fixN=fx;if(fx>fixN){gotQ.push([T.gf,LN(linOf(p.path)),T.gfd]);feel('evo')}fixN=fx;const k=sk27(p),sp=[...sp27(p)],n=(k?1:0)+sp.length;if(gotN<0||n<gotN)gotN=n;if(n>gotN){for(let i=gotN;i<n;i++)gotQ.push(i===0?[T.gs,...skT(k,lang==='zh'),T.gsd]:[T.ga,...spT(sp[i-1],lang==='zh')]);gotN=n}
 if(gotQ.length&&performance.now()>gotT&&!warp.on){const q=gotQ.shift(),b=$('got');b.textContent='';for(const[t,x]of[['i',q[0]],['b',q[1]],['span',q[2]],...(q[3]?[['small',q[3]]]:[])]){const e=document.createElement(t);e.textContent=x;b.append(e)}b.className='on';gotT=performance.now()+4200;sfx('combo');wave(p.x,p.y,.8,.8);setTimeout(()=>b.className='',3900)}}
// 预告：选了这个以后，下一个自动获得的是什么
const LN=l=>lang==='zh'?l:LINEN[l];function foreText(o){const nn=p.path.length,ln=nn>=9&&nn<FIX?(nn===FIX-1?T.fixd:T.lean)+LN(linOf([...p.path,o])):'',f=forecast(p.path,o);if(!f)return ln;const zh=lang==='zh',n=f.ks.map(k=>f.skill?skT(k,zh)[0]:spT(k,zh)[0]);return ln+T.at(f.lv)+n.slice(0,n.length>3?2:3).join(T.or)+(n.length>3?T.more(zh?n.length:n.length-2):'')}
const pn=id=>lang==='zh'?PNAME(id):TREE[id].en,later=[];
function slots(){if(p.picks>0&&!opts&&!p.dead&&!warp.on){opts=options(p);if(statOn())stat()}const own=geneOf(p.path).parts.sort((a,b)=>b.o.length-a.o.length),sig=lang+(opts?'?'+JSON.stringify(opts):p.path.length+'_'+p.seed);if(sig===slotSig)return;slotSig=sig;later.length=0;const box=$('slots');box.textContent='';box.className=opts?'pick':'';
 if(!opts){for(const w of p.path.length>=FIX?own.slice(0,1):own){const d=document.createElement('div'),c=document.createElement('canvas');d.className='slot';d.setAttribute('role','img');d.setAttribute('aria-label',pn(w.id));d.append(c);box.append(d);later.push(()=>partPic(p.path,w.id,c,LIVE.$me))}return}
 opts.forEach((o,i)=>{const col=document.createElement('div'),d=document.createElement('button'),c=document.createElement('canvas'),t=document.createElement('p'),b=document.createElement('b'),de=document.createElement('small'),tag=(k,x)=>{const e=document.createElement('em');e.className=k;e.textContent=x;t.append(e)};col.className='col';d.className='slot opt';d.append(c);let name;
  {const P=TREE[o.p],q=o.o===undefined?null:P.o[o.o],GN=gainOf(p.path,o,p.fx),k=GN.k,D=PV[k],a=F(p,k),n=tally([...p.path,o])[k];name=q?optN(p.path,o,lang==='zh'?0:1):pn(o.p);if(o.alt||!q)tag(q?'sw':'up',q?pn(o.p):T.newp);
   if(GN.main&&p.path.length){t.classList.add('main');b.append(Object.assign(document.createElement('i'),{textContent:'★ '}))}b.append(D[lang][0]+' '+(a?D.t(a)+' → ':'')+D.t(n)+(D.sec?T.sec:''));de.textContent=D[lang][1];const hq=q?o.o/3|0:-1,hs=p.path.length+1>=FIX?(hq===3?'尾':hq===2||hq===4?'身':undefined):o.p;later.push(()=>partPic([...p.path,o],hs,c))}
  t.append(name,b,de);const ft=foreText(o);if(ft){const e=document.createElement('small');e.className='fc';e.textContent=ft;t.append(e)}d.setAttribute('aria-label',name);col.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();choose(i)});d.onclick=()=>choose(i);col.append(t,d);box.append(col)})}
let pickAt=0;function choose(i){if(!opts||state!=='play'||p.dead||performance.now()-pickAt<250)return;pickAt=performance.now();const o=opts[i];opts=null;evolve(p,o);if(o.p)growMe(o.p);sfx('evo');feel('evo');}
let tms='';function hud(){const s=Math.ceil(G.surgeT>0?G.surgeT:G.tide),m=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(tms!==m)$('tm').textContent=tms=m;slots();if(later.length)later.shift()();skills();gained();foeBar()}

/* ---------- 数值小窗：左上角按钮，按下弹出，5 秒后自己消失 ---------- */
let statT=0;const statOn=()=>$('stats').classList.contains('on');function stat(show=true,mx=4){const b=$('stats');clearTimeout(statT);if(!show||!p||p.dead||state!=='play'){b.className='';return}
 const add=(e,k,c,x)=>{const n=document.createElement(k);if(c)n.className=c;if(x!==undefined)n.textContent=x;e.append(n);return n};b.textContent='';b.className=b.className.replace('short','');
 const own=geneOf(p.path).parts.sort((a,b)=>b.o.length-a.o.length);add(b,'h3','',T.lvw+p.lv+(p.path.length>=FIX?'　'+LN(linOf(p.path)):own.length?'　'+own.map(w=>pn(w.id)+' '+(w.o.length+1)).join(' · '):''));
 const g=add(b,'div','six'),zh=lang==='zh',val=[Math.round(atk(p)),Math.round(p.hp)+' / '+Math.round(p.mhp),pc(V(p,'def')),pc(1+V(p,'spd')),(100*(.8/p.mhp+V(p,'reg'))).toFixed(1)+'%'+(zh?'/秒':'/s'),pc(jetK(p))];val.forEach((v,i)=>{const d=add(g,'div');add(d,'span','',T.st[i]);add(d,'b','',v)});
 const line=(k,n,v,d,c)=>{const r=add(k,'div','ab');const m=add(r,'b','',n+(v?' '+v:''));if(c)m.style.color=c;add(r,'span','',d)},ab=add(b,'div','abs');if(!opts)add(ab,'h3','',T.abil);
 const sk=sk27(p);if(!opts){if(sk){const x=skT(sk,zh);line(ab,x[0],'Lv'+lv27(p),x[1],'#8ff0dc')}else add(ab,'span','',T.nos);for(const k of sp27(p)){const x=spT(k,zh);line(ab,x[0],'',x[1],'#f6dc8c')}}
 const sp=Object.keys(p.fx).filter(k=>!PV[k].st).sort((x,y)=>p.fx[y]-p.fx[x]),vv=k=>PV[k].t(p.fx[k])+(PV[k].sec?T.sec:'');mx=opts?Math.min(mx,0):Math.min(mx,mx<0?mx:0);if(sp.length&&!opts)add(ab,'h3','sub',T.norm);b.classList.toggle('short',!!opts);for(const k of sp.slice(0,Math.max(0,mx)))line(ab,PV[k][lang][0],vv(k),PV[k][lang][1]);
 if(sp.length>Math.max(0,mx)){const u=add(ab,'div','fxs');const rest=sp.slice(Math.max(0,mx)),lim=mx<-1?12+mx*3:99;for(const k of rest.slice(0,lim)){const d=add(u,'span','',PV[k][lang][0]+' ');add(d,'b','',vv(k))}if(rest.length>lim)add(u,'span','','+'+(rest.length-lim))}
 // 最近的对手会什么
 const e=!opts&&mx>-1&&near(p,620,()=>true);if(e){const K=e.K,q=K.gene?K.gene.parts.slice().sort((a,b)=>b.o.length-a.o.length).map(w=>pn(w.id)):[],z=[];if(e.hard)z.push(T.foe.hard);if(F(e,'grip')||GRIP[K.spr])z.push(T.foe.grip);for(const k of['slow','spd','reg'])if(F(e,k))z.push(T.foe[k]);if(K.shoot)z.push(T.foe.shoot);for(const k of K.sk||[])z.push(T.foe[k]);{const k=sk27(e);if(k)z.unshift(skT(k,lang==='zh')[0],...[...sp27(e)].map(s=>spT(s,lang==='zh')[0]))}if(!z.length)z.push(T.foe.none);
  const n=add(b,'div','abs');add(n,'h3','',T.foe.t+' Lv'+e.cp+(q.length?'　'+q.join(' · '):''));add(n,'span','',z.join(lang==='zh'?'、':', '))}
 if(mx>-4&&b.scrollHeight>b.clientHeight+1)return stat(true,mx-1);b.classList.add('on');statT=setTimeout(()=>b.className='',5000)}
$('statb').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();wake();stat(!statOn())});$('statb').onclick=e=>{if(e.detail===0)stat(!statOn())};

/* ---------- 声音：全部实时合成，每次命中叠四层（低频冲击 + 甲壳脆裂 + 湿润撕咬 + 水下混响） ---------- */
let ac,mg,lp,rv,nz,beat=0;
// 静音：只关最后的总音量，记在这台设备上
let out=null,muted=!!store.get('mute');function muteUI(){const b=$('muteb');b.classList.toggle('off',muted);b.setAttribute('aria-pressed',muted);b.setAttribute('aria-label',lang==='zh'?'静音':'Mute')}
function mute(){muted=!muted;store.set('mute',muted);if(out)out.gain.setTargetAtTime(muted?0:1,ac.currentTime,.015);muteUI()}
function audio(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)();const cp=ac.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;cp.attack.value=.002;cp.release.value=.14;
  mg=ac.createGain();mg.gain.value=1;lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=16000;out=ac.createGain();out.gain.value=muted?0:1;mg.connect(lp).connect(cp).connect(out).connect(ac.destination);
  const n=ac.sampleRate;nz=ac.createBuffer(1,n,n);const d=nz.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const ir=ac.createBuffer(2,n*1.5|0,n);for(let c=0;c<2;c++){const b=ir.getChannelData(c);let y=0;for(let i=0;i<b.length;i++){const k=i/b.length;y+=(Math.random()*2-1-y)*(.5-.42*k);b[i]=y*(1-k)**3}}
  rv=ac.createConvolver();rv.buffer=ir;const rg=ac.createGain();rg.gain.value=.55;rv.connect(rg).connect(mg);
  for(const[f,v]of[[55,.045],[82.5,.03],[110.6,.018]]){const o=ac.createOscillator(),e=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();o.frequency.value=f;e.gain.value=v;l.frequency.value=.05+f*.0007;lg.gain.value=v*.6;l.connect(lg).connect(e.gain);o.connect(e).connect(mg);o.start();l.start()}}catch(e){ac=null}}
function env(v,d,w,wet,pan,at=.003){const t=ac.currentTime+w,e=ac.createGain();e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v,t+at);e.gain.exponentialRampToValueAtTime(.0003,t+d);let o=e;if(pan&&ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=clamp(pan,-.8,.8);e.connect(o)}o.connect(mg);if(wet){const s=ac.createGain();s.gain.value=wet;o.connect(s).connect(rv)}return[e,t]}
function tone(f0,f1,d,v,{type='sine',w=0,wet=.25,pan=0,at}={}){if(!ac)return;const[e,t]=env(v,d,w,wet,pan,at),o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);o.connect(e);o.start(t);o.stop(t+d+.04)}
function noise(f0,f1,d,v,{q=1,type='bandpass',w=0,wet=.25,pan=0,at}={}){if(!ac)return;const[e,t]=env(v,d,w,wet,pan,at),b=ac.createBufferSource(),f=ac.createBiquadFilter();b.buffer=nz;b.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+d);b.connect(f).connect(e);b.start(t,Math.random()*.8);b.stop(t+d+.04)}
const thump=(v,f=1,pan=0)=>tone(165*f,42*f,.2,v,{pan,wet:.12});
function crunch(v,n,pan=0,p=1){for(let i=0;i<n;i++)noise(rnd(1500,3600)*p,rnd(600,1200)*p,rnd(.025,.055),v*(1-i/n*.5),{q:3.5,w:i*rnd(.014,.026),pan,wet:.15})}
const PENT=[0,2,4,7,9,12,14,16,19,21,24],note=(b,i)=>b*2**(PENT[Math.min(i,10)]/12);let eatN=0,eatT=0;
const ELS_SFX={
 shock(v,w,p){for(let i=0;i<4;i++){noise(rnd(3500,8000)*p,1200,.05,.5*v,{q:2,w:w+i*.03});tone(rnd(800,1800)*p,160,.05,.18*v,{type:'sawtooth',w:w+i*.03})}},
 vortex(v,w,p){noise(260*p,1300*p,.4,.6*v,{q:2.2,w,at:.08,wet:.5});tone(140*p,320*p,.35,.3*v,{w})},
 toxin(v,w,p){for(let i=0;i<4;i++)tone(rnd(180,420)*p,rnd(500,900)*p,.08,.25*v,{w:w+i*.05,wet:.4});noise(900,400,.3,.25*v,{q:3,w})},
 slime(v,w,p){tone(320*p,70,.22,.5*v,{w});noise(500,160,.2,.45*v,{q:4,w});tone(120,260*p,.12,.3*v,{w:w+.12})},
 light(v,w,p){[0,4,7].forEach((n,i)=>tone(note(784,n)*p,note(784,n)*p,.5,.12*v,{w:w+i*.03,wet:1}))},
 crystal(v,w,p){for(let i=0;i<4;i++)tone(rnd(1800,3600)*p,rnd(1700,3500)*p,.25,.13*v,{w:w+i*.028,wet:.9});noise(7000,3000,.06,.35*v,{q:1,w})},
 acid(v,w,p){noise(5200*p,2400,.5,.4*v,{q:.9,w,at:.02});tone(260,120,.2,.25*v,{type:'square',w})},
 cold(v,w,p){noise(8000,3600*p,.35,.35*v,{q:1.2,w});[0,3].forEach((n,i)=>tone(note(1319,n)*p,note(1319,n)*p,.6,.12*v,{w:w+i*.05,wet:1}))},
 blood(v,w,p){tone(110*p,45,.3,.6*v,{type:'triangle',w});noise(700,180,.22,.5*v,{q:1.4,w});tone(70,40,.2,.4*v,{w:w+.16})},
 sonic(v,w,p){tone(60,240*p,.12,.6*v,{w});tone(520*p,130,.35,.35*v,{type:'square',w,wet:.7})},
 heat(v,w,p){noise(200,2600*p,.18,.55*v,{q:.7,w,at:.03});noise(1800,200,.4,.45*v,{q:.6,w:w+.1});tone(95,40,.35,.4*v,{type:'sawtooth',w})},
 ink(v,w,p){noise(420*p,90,.5,.65*v,{q:1.1,w,wet:.7});tone(98*p,62,.5,.35*v,{type:'triangle',w,wet:.8})}};
const SFX={
 bite:hit=>{noise(700,2200,.07,.13,{q:1.2});if(!hit)noise(500,250,.12,.07,{q:.8})},
 hit:h=>{const pan=(h.x-cam.x)/900,r=rnd(.92,1.08);if(h.dot){crunch(.3,2,pan,r*1.15);thump(.28,r*1.3,pan);return}if(h.whip){noise(3800,900,.09,.34,{q:1.4,pan});tone(900,220,.08,.16,{type:'triangle',pan});return}
  const core=h.m>=1.75,back=h.m>1&&!core,arm=h.m<1;thump(core?.95:.7,r*(core?.82:1),pan);noise(900*r,220,.15,.42,{q:.8,pan});
  if(arm){tone(1850*r,1500,.1,.12,{type:'square',pan});crunch(.3,2,pan,1.5)}else {noise(6200,2600,.022,core?.75:.55,{q:.7,pan,wet:.1,at:.001});crunch(core?.7:.52,core?8:back?6:4,pan,r);tone(74,30,.26,core?.8:.45,{pan,wet:.1})}
  if(core){tone(1240,2480,.2,.16,{wet:.8,pan});tone(1860,1840,.42,.1,{wet:.9,w:.03,pan})}},
 kill:()=>{const c=J.chain;thump(1,.7);tone(58,24,.5,.95,{wet:.2});noise(7000,1800,.04,.7,{q:.6,at:.001});crunch(.6,7,0,.8);noise(420,2600,.17,.4,{q:1.1,w:.05});noise(2400,260,.3,.34,{q:.7,w:.16});tone(110,520,.13,.3,{w:.07});for(let i=0;i<3;i++)tone(note(392,c+i*2),note(392,c+i*2)*1.004,.4,.12,{w:.13+i*.055,wet:.7})},
 sip:()=>tone(rnd(500,620),rnd(950,1200),.06,.07,{wet:.4}),
 eat:()=>{const t=G.t;eatN=t-eatT<1.2?Math.min(10,eatN+1):0;eatT=t;const f=note(523,eatN);tone(f*.8,f*1.5,.075,.14,{wet:.45});noise(2600,1500,.03,.08,{q:3})},
 dash:()=>{noise(260,1900,.12,.42,{q:.9,at:.02});noise(1900,240,.26,.24,{q:.8,w:.09});tone(95,260,.17,.3)},
 dodge:()=>{tone(1568,1560,.7,.13,{wet:1});tone(2349,2340,.8,.08,{wet:1,w:.05});noise(3200,300,.5,.2,{q:1.6})},
 hurt:h=>{tone(130,34,.34,h.big?1:.75,{type:'triangle'});noise(1100,130,.26,.55,{q:.6});tone(233,150,.22,.13,{type:'sawtooth'});lp.frequency.cancelScheduledValues(0);lp.frequency.setValueAtTime(650,ac.currentTime);lp.frequency.exponentialRampToValueAtTime(16000,ac.currentTime+.75)},
 break:()=>{crunch(.6,8,0,.7);tone(300,70,.4,.3,{type:'sawtooth'})},heal:()=>tone(440,880,.25,.12,{wet:.6}),
 hunted:()=>{tone(82,76,.5,.3,{type:'triangle',wet:.5});tone(116,109,.5,.2,{type:'triangle',wet:.5})},
 lvup:l=>{const i=(l-1)%10;thump(.4,1.1);[0,2,4].forEach((n,k)=>tone(note(440,Math.min(10,(i>>1)+n)),note(440,Math.min(10,(i>>1)+n)),.45,.13,{w:k*.05,wet:.7}))},burn:()=>noise(2400,300,.25,.35,{q:.8}),
 // 技能音 = 元素音色 × 招式节奏
 cast3:d=>{const v={nova:1,volley:.55,beam:.6,storm:.5,field:.7,shield:.6,swarm:.5,rush:.6,blink:.7,roll:.7}[d.ac],n={volley:5,storm:3,swarm:3,beam:4}[d.ac]||1;for(let i=0;i<n;i++)ELS_SFX[d.el](v*(n>1?.6:1),i*(d.ac==='beam'?.2:.05),1+i*.05);if(d.ac==='nova')thump(1,.75);if(d.ac==='beam')noise(500,1800,1,.3,{q:1.5,at:.1});if(d.ac==='shield')tone(330,660,.35,.2,{wet:.8});if(d.ac==='roll')noise(150,900,.9,.4,{q:1.2,at:.2});if(d.ac==='rush')noise(300,1900,.2,.35)},
 strike:d=>{ELS_SFX[d.el](.38,0,rnd(.85,1.25));thump(.35,1.2)},guard:d=>{tone(880,1320,.18,.2,{wet:.7});ELS_SFX[d.el](.3,0,1.3)},
 react:d=>{thump(.95,.8);ELS_SFX[d.a](.75,0,1);ELS_SFX[d.b](.75,.06,1.12);const i=ELS.indexOf(d.a),j=ELS.indexOf(d.b);[i%6,j%6+2,(i+j)%5+5].forEach((n,k)=>tone(note(330,n),note(330,n),.5,.13,{w:.04+k*.05,wet:.8}))},
 fusion:d=>{thump(1,.45);noise(6000,90,1.3,.7,{q:.5,wet:.8});d.els.forEach((e,i)=>ELS_SFX[e](.9,i*.09,.8+i*.2));[0,2,4,5,7,9].forEach((n,k)=>tone(note(262,n),note(262,n),1.2,.14,{w:.1+k*.05,wet:1}))},
 pick:()=>[0,2,4].forEach((n,i)=>tone(note(523,n),note(523,n),.5,.15,{w:i*.08,wet:.8})),
 evo:()=>{noise(200,5200,.55,.26,{q:1.4,at:.4});thump(.9,.8);[0,2,3,5,7].forEach((n,i)=>tone(note(262,n),note(262,n)*1.003,1.1,.15,{w:.42+i*.05,wet:.9}));tone(70,38,.8,.8,{w:.42})},
 combo:()=>[0,3,5,8,10].forEach((n,i)=>tone(note(392,n),note(392,n),.8,.11,{w:.75+i*.07,wet:1})),
 cast:()=>tone(90,300,.7,.3,{type:'triangle',at:.5,wet:.5}),nova:()=>{thump(1,.6);noise(1800,90,.7,.6,{q:.5,wet:.6})},spit:()=>{noise(2600,500,.12,.3,{q:2});tone(700,200,.12,.2)},summon:()=>[0,3,6].forEach((n,i)=>tone(note(110,n),note(110,n)*.9,.5,.25,{type:'triangle',w:i*.1,wet:.7})),
 lord:()=>{tone(64,36,2.6,.8,{type:'sawtooth',wet:.9,at:.3});tone(97,52,2.6,.4,{type:'sawtooth',wet:.9,at:.4});noise(140,420,2,.45,{q:1,wet:.8,at:.6})},
 win:()=>{thump(1,.5);noise(3000,120,1.4,.6,{q:.5,wet:1});[0,2,4,5,7,10].forEach((n,i)=>tone(note(262,n),note(262,n),1.7,.17,{w:.5+i*.13,wet:1}))},
 dead:()=>{tone(220,28,1.7,.8,{type:'triangle',wet:.8});noise(900,60,1.5,.45,{q:.6,wet:.8})},surge:()=>noise(120,1100,3.4,.5,{q:.7,wet:.7,at:1.6}),beat:()=>{thump(.42,.55);tone(58,34,.18,.34,{w:.17})}};
function sfx(k,d){if(ac&&ac.state==='running')SFX[k]?.(d)}
// 每种事件对应的画面反馈
const HOT=[1,.95,.78];
function slash(x,y,a,s,c){J.cuts.push({x,y,a,s,c,t:0});if(J.cuts.length>8)J.cuts.shift()}
function feel(k,d){
 if(k==='hit'){const core=d.m>=1.75,c=colOf(sprOf(d.u));if(d.dot){sparks(d.x,d.y,d.a,4,420,c,2);buzz(8);return}
  if(d.whip){sparks(d.x,d.y,d.a,6,520,[.8,.65,1],.8);wave(d.x,d.y,.35,1.4);return}
  J.stop=Math.max(J.stop,core?.12:d.m>1?.09:.065);J.punch=Math.max(J.punch,core?.3:.15);slash(d.x,d.y,d.a,core?1.45:1,core?[1,.85,.45]:[.85,1,.96]);
  wave(d.x,d.y,core?.95:.55);sparks(d.x,d.y,d.a,core?24:13,core?1150:820,core?[1,.82,.4]:HOT,core?1.5:.85);sparks(d.x,d.y,d.a+Math.PI,5,420,c,1);
  G.fx.push({x:d.x,y:d.y,vx:0,vy:0,r:core?50:34,c:core?[.4,.3,.13]:[.2,.28,.27],t:0,l:.1});buzz(core?35:18)}
 if(k==='kill'){J.chain=J.ct>0?Math.min(8,J.chain+1):0;J.ct=6;const big=heavy(d);J.stop=Math.max(J.stop,big?.16:.11);if(big)J.slow=Math.max(J.slow,.45);J.punch=Math.max(J.punch,.35);if(p.run7)G.shake=Math.max(G.shake,.6);slash(d.x,d.y,p.a,big?2.2:1.5,[1,.92,.7]);for(let i=0;i<4;i++)sparks(d.x,d.y,p.a+i*TAU/4+.4,5,1500,HOT,.16);wave(d.x,d.y,1.15,.85);sparks(d.x,d.y,0,22,900,colOf(sprOf(d)),Math.PI);buzz([25,30,45])}
 if(k==='dash'){sparks(p.x,p.y,d+Math.PI,9,620,[.6,.95,1],.5);wave(p.x,p.y,.4,1.5);J.punch=Math.max(J.punch,.25);kick(d,-12);buzz(10)}
 if(k==='dodge'){J.slow=.42;J.punch=Math.max(J.punch,.6);wave(p.x,p.y,.8,.7);buzz(15)}
 if(k==='hurt'){wave(p.x,p.y,.25);sparks(p.x,p.y,d.a,12,700,[1,.35,.3],1)}
 if(k==='evo'){J.punch=1;J.slow=.5;wave(p.x,p.y,1.4,.6);sparks(p.x,p.y,0,34,900,[.75,1,.92],Math.PI);p.gulp=1;buzz([20,40,80])}
 if(k==='win'){J.slow=1.5;J.punch=1;wave(p.x,p.y,2,.5);buzz([80,60,160])}
 if(k==='dead'){J.slow=1.1;J.punch=1;wave(p.x,p.y,1.4,.6);buzz(200)}
 }

/* ---------- 事件与流程 ---------- */
function events(){const E=G.ev;G.ev=[];if(state==='menu')return;for(const[k,d]of E){if(k==='kill')feel(k,d),sfx(k,d);else sfx(k,d),feel(k,d);
  if(k==='bite')p.biteT=.18;
  if(k==='dead')setTimeout(finish,900);
  if(k==='win'){p.inv=99;p.cp=power(p);winT=1}
  if(k==='cast3'){G.shake=Math.max(G.shake,.45);buzz(20)}if(k==='lord')alertLord();if(k==='capped')capT=performance.now()+2600;
  FX.on(k,d);if(k==='boom'&&d.ai){const q=Math.hypot(d.x-p.x,d.y-p.y);if(q<900){wave(d.x,d.y,d.r/300,.3)}}else if(k==='boom'){J.punch=Math.max(J.punch,.35+.4*d.big);G.shake=Math.min(1,G.shake+.3+.35*d.big);wave(d.x,d.y,d.r/260*Math.min(1.2,.5+d.big*.5),1.1);buzz(20)}
  if(k==='burst'){J.punch=Math.max(J.punch,.2);wave(d.x,d.y,d.r/290,1.1);sparks(d.x,d.y,0,16,950,EL[d.el].c,Math.PI);buzz(30)}
  if(k==='strike'){sparks(d.x,d.y,0,5,600,EL[d.el].c,Math.PI)}
  if(k==='react'){J.punch=Math.max(J.punch,.2);wave(d.x,d.y,1,.9);sparks(d.x,d.y,0,12,1000,EL[d.a].c,Math.PI);sparks(d.x,d.y,0,12,1000,EL[d.b].c,Math.PI);J.names.push({x:d.x,y:d.y,n:d.R[lang],e:RXT[d.R.k][lang==='zh'?0:1],a:d.a,b:d.b,t:0});if(J.names.length>3)J.names.shift();buzz([20,20,35])}
  if(k==='lvup'){p.gulp=1;p.lvt=.7;wave(p.x,p.y,.6,1.1);sparks(p.x,p.y,-Math.PI/2,14,520,[.75,1,.85],Math.PI);J.punch=Math.max(J.punch,.35);buzz(20)}
  if(k==='nova'){wave(d.x,d.y,1.7,.75);sparks(d.x,d.y,0,30,1000,[1,.6,.4],Math.PI)}
  if(k==='spit')sparks(d.x,d.y,d.a,6,500,colOf(sprOf(d)),.5)}}
let endAt=0;const eraStart=n=>Math.floor((n-1)/4)*4+1;
function persist(){store.set('run',save)}
// 进入一张图；每个时代开头记录一次器官，死亡后从那里恢复
// 重新出场：世界还在转就直接进去；网页关过，就先把世界读回来
function comeBack(s){if(!(alive&&G.map===s.me.map)){worldLoad(s.world);dress(G.map);p=join(s.me);growAll()}else p=join(s.me);gotN=-1;gotQ=[];alive=false;growMe();stat(false);cam.x=p.x;cam.y=p.y;opts=s.me.opts||null;slotSig='';winT=s.me.win?1:0;Object.assign(J,{stop:0,slow:0,punch:0,chain:0,sparks:[],waves:[],ghosts:[],cuts:[],names:[]});FX.clear(),SkillFX.live.clear();wave(p.x,p.y,.8,.8)}
// 暂停 = 退场：先存角色，再离开。世界不停
function pause(){if(state!=='play'||!p||p.dead||warp.on===1||!keepNow())return;stat(false);sfx('evo');wave(p.x,p.y,.8,.8);leave(p);p=null;alive=true;state='menu';opts=null;slotSig='';winT=0;stick.id=null;for(const k in keys)keys[k]=0;$('hud').hidden=true;$('start').hidden=false;menu()}
function enter(n,org){dropSnap();winT=0;const o=clean(org,n),keep=warp.on===1&&p?p.pq:[];if(n===eraStart(n)||!save)save={map:n,org:o,era:o};else save={...save,map:n,org:o};persist();reset(n);dress(n);p=mkPlayer(o);p.seed=o.seed;growAll();growMe();p.hp=p.mhp;p.s=p.sT;stat(false);p.pq=[...keep];p.picks=keep.length;gotN=-1;gotQ=[];p.live=true;p.inv=4;cam.x=p.x;cam.y=p.y;opts=null;slotSig='';Object.assign(J,{stop:0,slow:0,punch:0,chain:0,sparks:[],waves:[],ghosts:[],cuts:[],names:[]});FX.clear(),SkillFX.live.clear()}
function finish(){if(state!=='play')return;dropSnap();winT=0;state='end';endAt=performance.now();$('hud').hidden=true;$('end').hidden=false;p.cp=p.lv;$('score').textContent='Lv '+p.lv;$('last').textContent=p.dead?'':T.win;
 if(p.dead){const e=eraStart(G.map);const k=clean(save.era,e);save={map:e,org:k,era:k}}else save=null;persist()}
function begin(fresh){audio();$('start').hidden=$('end').hidden=true;$('hud').hidden=false;if(fresh===true){save=null;dropSnap()}warp.on=2;warp.t=0;warp.z=.8;warp.f=1;let ok=false;if(save&&snap0){try{comeBack(snap0);ok=true}catch(e){console.warn(e)}}if(!ok)enter(save?save.map:1,save?save.org:{});banner(G.map);stick.id=null;stick.x=stick.y=0;state='play'}
function menu(){T=L10N[lang];document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=T.title;$('title').textContent=T.title;$('statb').setAttribute('aria-label',T.stat);$('go').textContent=save?T.cont+' · '+T.maps[save.map-1]+(snap0?' Lv '+snap0.me.lv:''):T.go;$('saved').textContent=snap0?T.saved:'';$('pauseb').setAttribute('aria-label',T.pause);muteUI();$('fresh').textContent=T.fresh;$('fresh').hidden=!save;for(const b of $('lang').children)b.setAttribute('aria-pressed',b.dataset.l===lang)}
$('lang').onclick=e=>{const l=e.target.dataset?.l;if(l){lang=l;store.set('lang',l);menu()}};
$('end').onclick=()=>{if(performance.now()-endAt>700)begin()};
// 切出去自动暂停，回来后第一次触碰或移动鼠标继续
addEventListener('pagehide',keepNow);
$('pauseb').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();wake()});$('pauseb').onclick=pause;$('muteb').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();wake()});$('muteb').onclick=mute;
const wake=()=>{if(state==='pause'){state='play';ac?.resume()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){keepNow();if(state==='play')state='pause';ac?.suspend()}});

/* ---------- 操作：左半屏拖动游动，右半屏点一下冲刺；电脑用鼠标引导或 WASD，点击或空格冲刺 ---------- */
const DR=46;let imx=0,imy=0;const doDash=()=>useSkill();
addEventListener('keydown',e=>{if(e.repeat)return;wake();keys[e.code]=1;if(e.code==='KeyM'){mute();return}if(state!=='play')return;if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return}if(e.code==='Tab'||e.code==='KeyC'){e.preventDefault();stat(!statOn())}if(e.code==='Space'){e.preventDefault();useSkill()}if(/^(Digit|Numpad)[123]$/.test(e.code))choose(+e.code.slice(-1)-1)});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
addEventListener('contextmenu',e=>e.preventDefault());
$('gl').addEventListener('pointerdown',e=>{wake();if(state!=='play')return;const[x,y]=at2(e);if(e.pointerType==='mouse'){mouse.x=x;mouse.y=y;doDash()}
 else if(x<vw/2&&stick.id===null){stick.id=e.pointerId;stick.ox=x;stick.oy=y;stick.x=stick.y=0}else if(x>=vw/2)doDash()});
addEventListener('pointermove',e=>{const[x,y]=at2(e);if(e.pointerType==='mouse'){wake();mouse.x=x;mouse.y=y;mouse.seen=1}
 else if(e.pointerId===stick.id){let a=(x-stick.ox)/DR,b=(y-stick.oy)/DR;const l=Math.hypot(a,b);if(l>1){a/=l;b/=l;stick.ox=x-a*DR;stick.oy=y-b*DR}stick.x=a;stick.y=b}});
const up=e=>{if(e.pointerId===stick.id){stick.id=null;stick.x=stick.y=0}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
function control(){imx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick.x;imy=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+stick.y;
 if(!touch&&mouse.seen&&!imx&&!imy){const x=cam.x+(mouse.x-vw/2)/zoom-p.x,y=cam.y+(mouse.y-vh/2)/zoom-p.y,d=Math.hypot(x,y);if(d>70){const k=Math.min(1,(d-70)/120+.25);imx=x/d*k;imy=y/d*k}}
 const l=Math.hypot(imx,imy);if(l>1){imx/=l;imy/=l}p.mx=imx;p.my=imy;if(l>.12)p.want=Math.atan2(imy,imx);
 // 嘴碰到猎物自动咬
 const m=mouth(p),R0=reach(p)*.6,t=near(p,dim(p)[0]+R0+190,v=>segd(v,m.x,m.y)<R0&&Math.abs(angd(p.a,Math.atan2(v.y-p.y,v.x-p.x)))<1);
 if(t&&!p.run7){p.want=Math.atan2(t.y-p.y,t.x-p.x);if(bite(p,.09))p.open=.8}}

/* ---------- 主循环 ---------- */
let last=0,acc=0,slow=0;function frame(now){requestAnimationFrame(frame);let dt=Math.min(.1,(now-last)/1000||0);last=now;fdt=dt*(J.stop>0?.15:J.slow>0?.4:1);
 if(state!=='pause'){let rt=dt;if(J.stop>0){const k=Math.min(J.stop,dt);J.stop-=k;rt-=k;}if(J.slow>0){J.slow-=dt;rt*=.32}juice(Math.max(rt,dt*.35));if(state==='play'&&p){if(winT>0&&(winT-=dt)<=0){winT=0;if(!p.dead){if(G.map>=MAPN)finish();else{warp.on=1;warp.t=0;banner(G.map+1,true);sfx('evo')}}}if((keepT+=dt)>10){keepT=0;keepNow()}}if(state==='play')warpTick(dt);acc+=rt;
 const lo=G.lord;if(state==='play'&&lo){const d=dst(lo,p);if(d<1500&&(beat-=dt)<=0){beat=.5+d/1500*.75;sfx('beat')}}
 let n=0;while(acc>=1/60&&n++<5){acc-=1/60;if(state==='play'&&!p.dead&&warp.on!==1&&warp.f<.6)control();else if(p){p.mx=p.my=0}step(1/60);if(p?.biteT>0)p.biteT-=1/60;if(p?.lvt>0)p.lvt-=1/60}if(n>5)acc=0;events()}
 if(p){const k=1-Math.exp(-dt*6);cam.x+=(p.x+p.vx*.22-cam.x)*k;cam.y+=(p.y+p.vy*.22-cam.y)*k}else{cam.x=Math.cos(G.t*.03)*600;cam.y=Math.sin(G.t*.03)*600}
 draw();if(p&&state==='play'){hud();$('skills').style.visibility=warp.on===1?'hidden':'';$('hud').style.opacity=warp.on===1?Math.max(0,1-warp.t*3):1-warp.f}
 slow=slow*.97+(dt>.024?1:0)*.03;if(slow>.75&&q>.55&&G.t>3){q*=.82;slow=0;size()}}
if(!R)$('title').textContent='WebGL2 required';
else{size();menu();reset(save?save.map:1);dress(G.map);for(let i=0;i<120;i++)step(1/60);G.ev=[];Promise.all([R.ready,Morph.ready]).then(()=>{growAll();load();$('go').onclick=()=>begin();$('fresh').onclick=()=>begin(true);$('go').disabled=false;requestAnimationFrame(frame)},()=>{$('title').textContent='Load failed. Please refresh.'});
 R.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()})}
window.__game={J,stat,growMe,growAll,load,LIVE,repick(){opts=null;slotSig=''},dress,enter,warp,get lang(){return lang},finish,G,get p(){return p},get state(){return state},cam,evolve,stats,mouse,stick,choose,get opts(){return opts}};
}
