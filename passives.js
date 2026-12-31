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
// 接着上一步的部位给三个选项；偶尔换成别的部位。W(部位)=权重（吃过的猎物会影响第一次出现什么）
function treeOptions(path,W=()=>1){const S=geneOf(path).parts,last=path[path.length-1],wp=(l,n)=>{const r=[];l=l.slice();while(r.length<n&&l.length){let z=Math.random()*l.reduce((a,x)=>a+W(x.id),0),i=0;while(i<l.length-1&&(z-=W(l[i].id))>0)i++;r.push(l.splice(i,1)[0])}return r};
 if(!last)return wp(PARTS,3).map(p=>({p:p.id}));
 const next=w=>[0,1,2].map(i=>({p:w.id,o:w.o.length%5*3+i})),room=S.filter(w=>w.o.length<15),fresh=PARTS.filter(p=>!S.some(v=>v.id===p.id)),cur=room.find(v=>v.id===last.p)||[...room].sort((a,b)=>b.o.length-a.o.length)[0];
 if(!cur)return S.length<3?wp(fresh,3).map(p=>({p:p.id,alt:1})):[];
 const L=next(cur);if(Math.random()<.36){const c=S.length<3?wp(fresh,1):wp(room.filter(v=>v!==cur),1);if(c.length)L[Math.random()*3|0]=S.length<3?{p:c[0].id,alt:1}:{...next(c[0])[Math.random()*3|0],alt:1}}return L}
function growPath(n,W){const l=[];for(let i=0;i<n;i++){const o=treeOptions(l,W);if(!o.length)break;const c=o[Math.random()*o.length|0];l.push(c.o===undefined?{p:c.p}:{p:c.p,o:c.o})}return l}
