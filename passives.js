// 被动规则：180 个选项 + 12 个部位自带，全部归到下面这张小表。一个选项 = 一份强度。
// 每项：st=属性类；cap=最多叠几份；v(n)=叠 n 份后的数值；zh/en=[短名, 说明]；u=单位
const pc=v=>Math.round(v*100)+'%';
const PV={
 atk:{st:1,cap:12,v:n=>.07*n,zh:['攻击','咬得更疼'],en:['Attack','Bites hurt more']},
 hp:{st:1,cap:12,v:n=>.09*n,zh:['血量','更耐打'],en:['Health','Survive more hits']},
 def:{st:1,cap:12,v:n=>.55*(1-Math.exp(-.085*n)),zh:['防御','受到的伤害更少'],en:['Defense','Take less damage']},
 spd:{st:1,cap:9,v:n=>.045*n,zh:['速度','游得更快，转弯更灵活'],en:['Speed','Swim and turn faster']},
 reg:{st:1,cap:9,v:n=>.007*n,zh:['恢复','没挨打时，每秒回血'],en:['Recovery','Heal every second when safe']},
 hst:{st:1,cap:9,v:n=>.09*n,zh:['技能恢复','主动技能好得更快'],en:['Haste','Your skill recharges faster']},
 crit:{cap:8,v:n=>.07*n,zh:['重击','咬出双倍伤害的机会'],en:['Critical','Chance to bite for double']},
 dodge:{cap:7,v:n=>.05*n,zh:['闪躲','完全躲过攻击的机会'],en:['Dodge','Chance to avoid a hit']},
 steal:{cap:8,v:n=>.01*n,zh:['吸血','每咬一口回血'],en:['Leech','Heal with every bite']},
 kill:{cap:8,v:n=>.045*n,zh:['吞噬','每次击杀回血'],en:['Devour','Heal on every kill']},
 rage:{cap:7,v:n=>.09*n,zh:['狂热','击杀后 5 秒内，咬得更疼'],en:['Frenzy','Bite harder for 5s after a kill']},
 dot:{cap:9,v:n=>.22*n,zh:['中毒','咬中后，敌人继续掉血'],en:['Poison','Bitten prey keeps losing health']},
 stun:{cap:7,v:n=>.09*n,zh:['麻痹','咬中后定住敌人的机会'],en:['Stun','Chance a bite freezes prey']},
 slow:{cap:5,v:n=>.8+.5*n,sec:1,zh:['减速','咬中后，敌人变慢'],en:['Slow','Bitten prey swims slower']},
 grip:{cap:6,v:n=>.55+.25*n,sec:1,zh:['抓住','咬中后抓着猎物不放'],en:['Grip','Hold prey after a bite']},
 tail:{cap:9,v:n=>.34+.2*n,zh:['抽打','自动抽打身后的敌人'],en:['Lash','Auto-hits enemies behind you']},
 spk:{cap:9,v:n=>.12+.12*n,zh:['尖刺','碰到你前方的敌人会被扎伤'],en:['Spikes','Enemies touching your front get hurt']},
 thn:{cap:8,v:n=>.25*n,zh:['反伤','咬你的敌人也会受伤'],en:['Thorns','Attackers take damage back']},
 fog:{cap:8,v:n=>.06+.06*n,zh:['毒雾','身边的敌人一直掉血'],en:['Toxic cloud','Nearby enemies keep losing health']},
 trl:{cap:7,v:n=>.08+.08*n,zh:['毒痕','游过的地方会伤到敌人'],en:['Trail','Leave a harmful trail']},
 zap:{cap:8,v:n=>.2+.24*n,zh:['电击','每隔 3 秒，自动电最近的敌人'],en:['Zap','Shocks the nearest enemy every 3s']},
 drn:{cap:8,v:n=>.18+.22*n,zh:['飞弹','每隔 2 秒，自动射向敌人'],en:['Darts','Auto-fires at enemies every 2s']},
 bom:{cap:7,v:n=>.2+.3*n,zh:['爆裂','被你击杀的敌人会炸开'],en:['Burst','Your kills explode']},
 hid:{cap:7,v:n=>.11*n,zh:['隐蔽','敌人更难发现你'],en:['Stealth','Enemies notice you later']},
 wrd:{cap:7,v:n=>.04+.05*n,zh:['护膜','每隔 10 秒，长出一层挡伤害的膜'],en:['Shield','A film absorbs damage every 10s']},
 sav:{cap:6,v:n=>.12+.09*n,zh:['救命','快死时猛回一次血，40 秒一次'],en:['Last stand','Big heal near death, every 40s']},
 exe:{cap:8,v:n=>.14*n,zh:['追击','对血少一半的敌人更疼'],en:['Finisher','More damage to prey below half']},
 amb:{cap:8,v:n=>.18*n,zh:['偷袭','从背后或没被发现时更疼'],en:['Ambush','More damage from behind or unseen']},
 xp:{cap:7,v:n=>.09*n,zh:['营养','升级更快'],en:['Nutrition','Level up faster']},
 rng:{cap:5,v:n=>.1*n,zh:['咬距','更远就能咬到'],en:['Reach','Bite from farther away']}};
for(const k in PV){const D=PV[k];D.t=n=>{n=Math.min(n,D.cap);return D.sec?D.v(n).toFixed(1):k==='reg'||k==='steal'?(D.v(n)*100).toFixed(1).replace(/\.0$/,'')+'%':pc(D.v(n))}}
// 每个部位：自带被动 + 15 个选项各自的效果（顺序与形态树一致）+ 英文名
const PX={
尖刺:['spk','Spike','spk atk amb|def exe grip|dot stun crit|drn dot steal|hid amb rage','Spike Ring|Thick Spike|Back Spikes|Drill|Trident|Barbs|Venom|Charged|Crystal|Detachable|Serrated|Hollow|Warning Bands|See-through|Blood Marks'],
钩爪:['grip','Claws','grip atk rng|spk crit hst|exe slow steal|dot grip atk|amb xp hid','Twin Pairs|Great Pincer|Long Arm|Scythe|Crusher|Folding Arm|Acid|Frost|Blood|Serrated|Suction Pads|Needle Tip|Spots|Glow|See-through'],
吸盘:['steal','Sucker','steal atk rng|grip crit exe|zap slow steal|atk fog drn|kill hid xp','Sucker Ring|Great Mouth|Long Tube|Funnel|Petals|Needle|Whirl|Slime|Blood|Tiny Teeth|Fine Threads|Spout|Spiral Marks|Dark Marks|Gold Rim'],
甲片:['def','Plates','def hp thn|dodge spk spd|dodge thn slow|spk spd grip|dodge bom hid','Stacked|Full Cover|Raised Row|Round Shell|Sharp Ridges|Moving Scales|Crystal|Lava|Ice|Edge Spines|Edge Hairs|Edge Hooks|Mirror|Glowing Cracks|Camouflage'],
透明膜:['hid','Membrane','hid spd wrd|spd hid dodge|sav zap stun|rng spd slow|hid dodge wrd','Thinner|Wings|Layers|Frill|Cloak|Bubble|Ink|Light|Charged|Long Threads|Winglets|Sticky Rim|Colour Shift|Afterimage|Rainbow Sheen'],
再生泡:['reg','Regen Cells','reg hp thn|sav bom drn|reg kill def|hst wrd kill|rage hp reg','More Cells|Great Cell|Spread Out|Heart|Grape Cluster|Buds|Algae|Blood|Slime|Channels|Storage Sac|Vents|Pulse Marks|Growth Rings|Fluorescence'],
触须:['tail','Tentacles','tail atk rng|bom grip spd|slow dot stun|grip crit steal|dodge xp rage','More|Thicker|Longer|Whip|Curled|Feathered|Slime|Venom|Sonic|Small Hooks|Small Clubs|Small Mouths|Sensors|Lure Spots|Stripes'],
毒腺:['dot','Venom Glands','dot atk fog|fog bom drn|stun exe steal|trl drn atk|amb dot def','Clustered|Great Sac|Ducts|Mist Pores|Bursting Sacs|Needle Sacs|Nerve Toxin|Acid|Blood Toxin|Drip Tip|Bubble Tip|Fang|Skull Marks|Flowing Marks|Dark Spots'],
电囊:['stun','Electric Organ','stun zap thn|crit fog zap|atk grip dot|zap bom def|rage hst dodge','In a Row|Great Sac|Scattered|Spine|Rings|Antenna|Lightning|Magnetic|Heat|Discharge Hairs|Ball|Grounded Tip|Lightning Marks|Pulse Marks|Blue Spots'],
鞭毛:['spd','Flagellum','spd tail hp|tail spd hst|trl stun wrd|crit dot grip|dodge rage hid','Forked|Thick|Longer|Long Lash|Spiral|Paddle|Venom|Charged|Current|Club|Tail Spike|Tail Hook|Light Band|Rings|Faint Marks'],
羽尾:['hst','Feather Tail','wrd dodge hst|stun tail spd|tail zap trl|drn hid amb|xp wrd slow','Wide Fan|Many Blades|Long Tail|Peacock|Blade Feathers|Crescent|Sonic|Light|Fire|Detachable|Soft Down|Eyespots|Rainbow|Vein Glow|Snowflakes'],
光器:['crit','Light Organ','crit xp spd|zap rage stun|reg slow hid|exe drn dodge|reg spd crit','Many Points|Lantern|Light Band|Bright Eye|Starlets|Flasher|Holy Light|Cold Light|Black Light|Focus|Floating Lamp|Reflector|Breathing|Meteor|Star Map']};
const TREE={};for(const P of PARTS){const[b,en,m,ns]=PX[P.id],ks=m.split(/[| ]/),nm=ns.split('|');P.b=b;P.en=en;P.o.forEach((o,i)=>{o.fx=ks[i];o.en=nm[i]});TREE[P.id]=P}
// 路线 → 身体基因、各被动份数。自带被动随这个部位长得越深越强（长 5 步 +1 份）
function geneOf(path,seed=7,pal){const S=[];for(const c of path){if(c.o===undefined)S.push({id:c.p,o:[]});else S.find(w=>w.id===c.p)?.o.push(c.o)}return{seed,pal,parts:S}}
function tally(path){const f={};for(const w of geneOf(path).parts){const P=TREE[w.id];f[P.b]=(f[P.b]||0)+1+w.o.length/5;for(const i of w.o)f[P.o[i].fx]=(f[P.o[i].fx]||0)+1}return f}
// ===== V2：固定进化树。同一条路线永远给同样的三个选项，没有随机 =====
// 1) 第一步固定三选一：攻、守、快
const ROOTS=['尖刺','甲片','鞭毛'];
// 2) 每个部位能引出哪三个新部位；引出哪一个，看上一步选的是第几个
const KIN={尖刺:['钩爪','毒腺','电囊'],甲片:['再生泡','透明膜','吸盘'],鞭毛:['羽尾','触须','光器'],钩爪:['吸盘','甲片','触须'],毒腺:['触须','再生泡','光器'],电囊:['光器','羽尾','钩爪'],再生泡:['吸盘','毒腺','透明膜'],透明膜:['光器','羽尾','电囊'],吸盘:['触须','毒腺','钩爪'],羽尾:['透明膜','尖刺','光器'],触须:['吸盘','电囊','毒腺'],光器:['电囊','透明膜','羽尾']};
// 每条起点固定一种体色和体型，同一条路线长出来的样子也永远一样
const ROOT_LOOK={尖刺:{seed:5,pal:7,shape:3},甲片:{seed:9,pal:1,shape:1},鞭毛:{seed:12,pal:5,shape:0}};
const pathGene=path=>{const L=path.length?ROOT_LOOK[path[0].p]:{seed:3,pal:0,shape:0};return{...geneOf(path,L.seed,L.pal),shape:L.shape,...bodyOf(path)}};
// 部位 w 的下一个问题：这一轮还没问过的问题里，上一次选了第几个，就跳到第几个。所以三个选项通向三个不同的下一步
function nextQ(w){const n=w.o.length,done=w.o.slice(n-n%5).map(o=>o/3|0),rem=[0,1,2,3,4].filter(q=>!done.includes(q)),i=n?w.o[n-1]%3:0,q=rem[i%rem.length];return[0,1,2].map(k=>({p:w.id,o:q*3+k}))}
function treeOptions(path){const n=path.length;if(!n)return ROOTS.map(p=>({p}));
 const S=geneOf(path).parts,last=path[n-1],i=last.o===undefined?0:last.o%3,room=S.filter(w=>w.o.length<15),cur=room.find(w=>w.id===last.p)||[...room].sort((a,b)=>b.o.length-a.o.length)[0],free=p=>!S.some(w=>w.id===p),kin=p=>{const K=KIN[p];for(let k=0;k<3;k++)if(free(K[(i+k)%3]))return K[(i+k)%3];return PARTS.find(x=>free(x.id)).id};
 if(!cur){const F=[...KIN[last.p],...PARTS.map(x=>x.id)].filter((p,k,l)=>free(p)&&l.indexOf(p)===k);return S.length<3?F.slice(0,3).map(p=>({p,alt:1})):[]}
 const L=nextQ(cur);
 // 3) 每张图最后一次选择（第 3、6、9…步），第三个选项换成别的部位：不满 3 个部位时引出新的，满了就回头长次要的
 if(n%3===2){if(S.length<3)L[2]={p:kin(cur.id),alt:1};else{const ot=room.filter(w=>w!==cur).sort((a,b)=>b.o.length-a.o.length);if(ot.length){const w=ot[i%ot.length];L[2]={...nextQ(w)[i],alt:1}}}}
 return L}
function growPath(n,W){const l=[];for(let i=0;i<n;i++){const o=treeOptions(l,W);if(!o.length)break;const c=o[Math.random()*o.length|0];l.push(c.o===undefined?{p:c.p}:{p:c.p,o:c.o})}return l}

// ===== 体型：0 长 1 壮 2 扁 =====
const FIX=15; // 走完 15 步（50 级）定型
const R2N={0:[['继续变长','Grow longer'],['长得更壮','Bulk up'],['变得更扁','Flatten out']],1:[['收成流线形','Streamline'],['鼓起来','Round out'],['向两侧展开','Spread wide']],3:[['桨形尾','Paddle tail'],['叉形尾','Forked tail'],['细丝尾','Thread tail']]};
const SH1={尖刺:[0,2,1],钩爪:[2,1,0],吸盘:[1,2,0],甲片:[1,2,0],透明膜:[0,2,1],再生泡:[1,2,0],触须:[0,1,2],毒腺:[2,1,0],电囊:[0,1,2],鞭毛:[0,1,2],羽尾:[2,1,0],光器:[1,2,0]};
// 主要部位 × 体型 → 真实动物
const LIN={鞭毛:['海蛇','鲨鱼','鳐鱼'],羽尾:['海鳗','狮子鱼','飞鱼'],透明膜:['海鳗','礁鱼','魔鬼鱼'],光器:['鱿鱼','鮟鱇','乌贼'],尖刺:['沙蚕','刺鲀','海胆'],钩爪:['龙虾','螃蟹','鲎'],甲片:['等足虫','海龟','鲎'],再生泡:['海参','海蛞蝓','海星'],触须:['鱿鱼','章鱼','水母'],吸盘:['海鳗','章鱼','鳐鱼'],毒腺:['海蛇','海蛞蝓','水母'],电囊:['沙蚕','龙虾','鳐鱼']};
const LINEN={海蛇:'Sea Snake',海鳗:'Moray Eel',鲨鱼:'Shark',礁鱼:'Reef Fish',狮子鱼:'Lionfish',飞鱼:'Flying Fish',鮟鱇:'Anglerfish',刺鲀:'Pufferfish',鳐鱼:'Stingray',魔鬼鱼:'Manta Ray',海龟:'Sea Turtle',螃蟹:'Crab',龙虾:'Lobster',鲎:'Horseshoe Crab',等足虫:'Isopod',沙蚕:'Bristle Worm',鱿鱼:'Squid',乌贼:'Cuttlefish',章鱼:'Octopus',水母:'Jellyfish',海参:'Sea Cucumber',海蛞蝓:'Sea Slug',海星:'Sea Star',海胆:'Sea Urchin'};
const roundOf=(path,p)=>Math.floor(path.filter(x=>x.p===p&&x.o!==undefined).length/5);
function formOf(path,c){if(c.o===undefined)return-1;const q=c.o/3|0,i=c.o%3;return q>1?-1:roundOf(path,c.p)>0?i:q===0?[2,1,0][i]:SH1[c.p][i]}
// 选项的名字：同一个部位第二轮起，“怎么分、形状、末端”变成“身体长短、轮廓、尾巴”
function optN(path,c,en=0){if(c.o===undefined)return en?TREE[c.p].en:(typeof PNAME==='function'?PNAME(c.p):c.p);const q=c.o/3|0,fx=path.length>=FIX&&q===3,R=fx&&!TAILED.includes(bodyOf(path).lin)?R3L:R2N[q];return R&&(fx||roundOf(path,c.p)>0)?R[c.o%3][en]:TREE[c.p].o[c.o][en?'en':'n']}
function bodyOf(path){const f=[0,0,0],lf=[0,0,0],n={};let last=0,main=null;path.forEach((c,i)=>{const k=formOf(path.slice(0,i),c);if(k>=0){if(i<FIX){f[k]++;last=k}else lf[k]++}if(i<FIX){n[c.p]=(n[c.p]||0)+1}});for(const p in n)if(!main||n[p]>n[main])main=p;if(!main)return{};const mx=Math.max(...f),form=f[last]===mx?last:f.indexOf(mx),lin=LIN[main][form];
 return{f,lf,form,main,lin0:lin,lin:path.length>=FIX?lin:null,step:path.length,seq:path.map((c,i)=>({p:c.p,o:c.o,r:roundOf(path.slice(0,i),c.p)}))}}
const TAILED=['海蛇','海鳗','鲨鱼','礁鱼','狮子鱼','飞鱼','鮟鱇','刺鲀','鳐鱼'],R3L=[['附肢变宽','Broader limbs'],['附肢变长','Longer limbs'],['附肢变细','Finer limbs']];
const linOf=path=>path.length?bodyOf(path).lin0:null;
