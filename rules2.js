// ===== V2 规则（海洋阶段） =====
// 1) 普通选项只给普通属性。毒、电这类特殊能力只在 30、60、90 级各得一个
const NORMAL=['atk','hp','def','spd','reg','hst','crit','dodge','steal','kill','rage','hid','exe','amb','xp','rng'];
{const to={spk:'atk',grip:'crit',dot:'exe',stun:'crit',slow:'rng',tail:'rng',thn:'def',fog:'atk',trl:'spd',zap:'hst',drn:'amb',bom:'rage',wrd:'hp',sav:'reg'},use={},ok=k=>NORMAL.includes(k);
 for(const P of PARTS){if(!ok(P.b))P.b={尖刺:'atk',钩爪:'crit',触须:'rng',毒腺:'exe',电囊:'hst'}[P.id]||to[P.b];
  for(let q=0;q<5;q++){const T=P.o.slice(q*3,q*3+3),got=new Set(T.filter(o=>ok(o.fx)).map(o=>o.fx));for(const o of T)if(!ok(o.fx)){let k=to[o.fx];if(got.has(k))k=NORMAL.filter(x=>!got.has(x)).sort((a,b)=>(use[a]||0)-(use[b]||0))[0];o.fx=k;got.add(k)}for(const o of T)use[o.fx]=(use[o.fx]||0)+1}}
 // 名字跟着改：材质只是材质，不再叫“带毒”“带电”
 const M={toxin:'藻绿质',shock:'琥珀质',crystal:'硅晶质',acid:'黄胶质',cold:'霜白质',blood:'赤铁质',vortex:'青蓝质',slime:'黏胶质',light:'珍珠质',sonic:'粉膜质',heat:'橙赭质',ink:'墨黑质'},N={变成毒管:'变成细管',放电丝:'细丝',电球:'圆球',接地尾:'拖尾',闪电纹:'枝状纹',脉冲纹:'波浪纹',骷髅纹:'眼状纹',发光裂纹:'裂纹'};
 for(const P of PARTS)P.o.forEach((o,i)=>{if((i/3|0)===2&&P.id!=='光器')o.n=M[o.el];else if(N[o.n])o.n=N[o.n]})}
const PNAME=id=>({毒腺:'液囊',电囊:'节囊'})[id]||id;
// 路线的每一步选了第几个
const digits=path=>path.map((c,i)=>treeOptions(path.slice(0,i)).findIndex(o=>o.p===c.p&&o.o===c.o));
// 2) 主动技能：10 级自动获得，由前三次选择决定，3×3×3=27 个，之后不能换。每过 10 级自动升 1 级
const SKILLS={
 '000':['钻地旋刺','roll',1.44,5,'缩成球滚出去，路上全扎伤，滚动时打不到你'],'001':['万刺齐发','volley',2,4.5,'向四面八方同时射出长刺'],'002':['抱球绞杀','nova',1.8,6,'把周围的敌人拉过来，一起绞住'],
 '010':['穿刺冲锋','rush',1.4,3.5,'笔直冲刺，一枪穿过所有敌人'],'011':['标枪投射','volley',2.6,5,'射出一根大标枪，打得很远'],'012':['连环三刺','rush',2.1,5,'连续突刺三下，每下都能换方向'],
 '020':['背刺飞射','volley',2.75,4.5,'背上的刺飞出去，自动追敌人'],'021':['锯齿回旋','nova',2.5,5,'原地转一圈，锯开身边的敌人'],'022':['布刺阵','field',3.2,7,'留下一片刺，踩到就受伤'],
 '100':['蜷缩反击','shield',1.1,7.5,'缩成球 2.5 秒不受伤，谁咬你弹伤谁'],'101':['犁地冲撞','rush',1.2,5.2,'推着前面的敌人一起冲'],'102':['蜕壳脱身','blink',.8,8,'留下空壳骗敌人，自己闪开并回血'],
 '110':['硬壳护盾','shield',.9,10,'撑起护盾挡伤害，破掉时炸开'],'111':['尾剑横扫','nova',2.3,5,'尾剑扫一大圈，打飞敌人'],'112':['盾击','rush',1.2,4.5,'顶着壳短冲，撞晕敌人'],
 '120':['缠绕','beam',2.8,7,'缠住一个敌人慢慢勒，它动不了'],'121':['百足踏浪','rush',2,7,'狂奔 3 秒，踩过谁伤谁'],'122':['深吸','beam',1.8,6,'向前猛吸，把敌人吸来并回血'],
 '200':['双尾抽击','nova',2.2,4.5,'两条尾巴同时抽打左右两边'],'201':['搅起漩涡','field',1.9,8,'造一个漩涡，把敌人卷进去'],'202':['扇形水浪','beam',2.1,5,'向前扇出一道浪，推开敌人'],
 '210':['巨尾拍击','nova',2.2,5.5,'大尾巴一拍，震晕周围'],'211':['弹射撞击','rush',1.7,4.5,'把自己弹出去，落点炸开'],'212':['分出小体','swarm',3.9,9,'分出几只小的帮你打'],
 '220':['绕圈突袭','rush',1.35,5,'飞快绕一圈，圈里的都受伤'],'221':['闪身背刺','blink',2,4.5,'瞬间闪到敌人背后刺一下'],'222':['高压水流','beam',3,5.5,'喷出一道长长的水流']};
const SKKIND={roll:'冲刺',rush:'冲刺',blink:'闪避',shield:'防御',nova:'范围',volley:'远程',beam:'远程',field:'布置',swarm:'召唤'};
const skillKey=path=>path.length>=3?digits(path.slice(0,3)).join(''):null,skillOf=path=>SKILLS[skillKey(path)],skillPow=(S,l)=>S[2]*GL(l),skillCd=(S,l)=>S[3]*CDF(l);
// 3) 特殊能力：30、60、90 级自动各得一个，不用选。12 个部位 × 5 个 = 60 个；每个部位前 4 个加在主动技能上（80%），第 5 个是身体被动（20%）
const SPECIAL={
 尖刺:[['穿透','打穿敌人，后面的也受伤'],['流血','打中后持续掉血 4 秒'],['碎裂','命中后炸出小刺，伤到旁边的'],['钻心','无视硬壳和防御'],['荆棘身','谁咬你，弹回一半伤害']],
 钩爪:[['撕裂','连续打中同一个敌人，一次比一次疼'],['钩拽','打中后把敌人拉到面前'],['处决','血低于两成的直接击杀，霸主除外'],['抓牢','打中后抓住 1 秒，动不了'],['猎手本能','击杀后 4 秒，速度加三成']],
 吸盘:[['吸血','打中多少，回两成血'],['吞能','技能每杀一个，冷却少 2 秒'],['虹吸','偷走敌人的速度，自己变快 3 秒'],['黏液','打中的地方留下黏液，踩到变慢'],['囤肉','每次击杀，血量上限加 1，每张图最多加 30']],
 甲片:[['震退','打中后把敌人撞飞'],['余震','1 秒后同一个地方再来一次，四成伤害'],['硬化','放完技能 2 秒内，受伤减半'],['碾压','打等级比你低的，伤害加五成'],['不倒','每张图一次，致命伤时留 1 点血并无敌 2 秒']],
 透明膜:[['隐身','放完技能隐身 2 秒'],['残影','原地留下残影，再放一次，三成威力'],['墨雾','喷出墨汁，附近敌人吓得逃跑'],['伏击','没被发现时放技能，伤害加一半'],['护膜','每 10 秒长一层膜，挡两成血量的伤害']],
 再生泡:[['回春','每打中一个，回 3% 血'],['孢子','打中后长出小泡，3 秒后炸开'],['共生','放完技能 5 秒内，持续回血'],['传染','被技能打死的，把效果传给旁边两个'],['再生','快死时猛回四成血，40 秒一次']],
 触须:[['麻痹','打中后定住 0.6 秒'],['牵连','打中一个，旁边两个也受一半伤害'],['绕后','打背对你的敌人，伤害加四成'],['延展','技能范围和射程大三成'],['自卫触须','自动抽打身后的敌人']],
 毒腺:[['剧毒','打中后中毒 6 秒'],['酸池','打中的地方留下酸池 3 秒'],['毒爆','中了你技能的敌人，死时炸开'],['麻醉','打中后，敌人咬人的伤害少三成'],['毒雾','身边的敌人一直掉血']],
 电囊:[['雷链','电会跳到旁边 3 个敌人'],['蓄电','游得越远，下一次技能越强，最多加六成'],['过载','每第三次施放，威力翻倍'],['电圈','技能边缘留下一圈电，持续 2 秒'],['静电','每 3 秒自动电最近的敌人']],
 鞭毛:[['涡流','把打中的敌人卷到一起'],['连发','可以存两次，连着放'],['疾游','放完技能 3 秒内，速度加四成'],['顺流','冷却短四分之一'],['滑流','没挨打时，速度加两成']],
 羽尾:[['冰霜','连中两次就冻住 1 秒'],['声震','打断敌人出招，还会震晕'],['回旋','技能打出去，再飞回来打一次，半威力'],['羽刃','额外射出 3 片羽毛'],['尾幕','从身后来的伤害减半']],
 光器:[['灼烧','打中后燃烧 3 秒，会烧到旁边的'],['闪光','闪瞎敌人 1.5 秒，咬不到你'],['聚焦','只打中一个时，伤害加五成'],['星火','技能有两成机会打出双倍'],['诱光','附近的小猎物会自己靠过来']]};
// 得到哪一个：只看这一段怎么选，和开头走哪条路线无关。11–30 级的 6 次选择定 30 级的，31–60 级的 9 次定 60 级的，61–90 级的 9 次定 90 级的。
// 每次进化选第几个，按顺序连起来，换算成 60 个里的一个：没有随机，同样的选法永远是同一个效果；任何一步换个选法，结果都会变
const SPP=Object.keys(SPECIAL),SEG=[[3,9],[9,18],[18,27]];
function specialAt(path,k){const[a,b]=SEG[k],d=digits(path.slice(0,b)).slice(a);let n=k*17;d.forEach((v,j)=>n+=v*3**(d.length-1-j));n%=60;return{p:SPP[n%12],i:(Math.floor(n/12)+n%12)%5}}
function specials(path){const r=[];for(let k=0;k<3&&path.length>=9*k+9;k++){const s=specialAt(path,k);while(r.some(x=>x.p===s.p&&x.i===s.i))s.i=(s.i+1)%5;const D=SPECIAL[s.p][s.i];r.push({...s,k:s.p+s.i,n:D[0],d:D[1],body:s.i===4})}return r}
// 4) 面板属性 → 技能。伤害 = 攻击 × 技能倍数 × 技能等级成长 × 副属性加成 × 重击。每个技能只有一个副属性
const SUB={'000':'crit','001':'crit','002':'hp','010':'crit','011':'crit','012':'crit','020':'crit','021':'hp','022':'hst'};for(let i=0;i<27;i++){const k=(i/9|0)+''+((i/3|0)%3)+i%3;if(k[0]==='1')SUB[k]='def';if(k[0]==='2')SUB[k]='spd'}
// x：副属性的加成每多 1%，技能伤害多百分之几。换算后，任何副属性的一份都约等于技能伤害 +7%
const SUBX={spd:1.6,hp:.8,def:1.8,reg:10,crit:1,hst:.8},SUBN={spd:'速度',hp:'血量',def:'防御',reg:'恢复',crit:'重击',hst:'技能恢复'};
const subMul=(p,k)=>1+V(p,SUB[k])*SUBX[SUB[k]],skillHit=(p,k,l)=>atk(p)*skillPow(SKILLS[k],l)*subMul(p,k)*(1+V(p,'crit')),shieldAmt=(p,l)=>p.mhp*Math.min(.8,.24+.05*(l-1));
// 5) 路线特长：第一步选的部位定下整条路线的特长。之后每次三选一，至少有一个加特长，而且加得多；其他属性加得少
const SIG={尖刺:'atk',甲片:'def',鞭毛:'spd'},OTHW=.6,sigGain=(S,f)=>Math.max(.85,(PV[S].cap-(f[S]||0))*.085); // 特长每次加的份数：开头多，越往后越少，但始终比其他属性多
// 特长能叠得更高，其他属性仍是原来的上限
const NCAP={};for(const k in PV)NCAP[k]=PV[k].cap;Object.assign(PV.atk,{cap:20});Object.assign(PV.def,{cap:26});Object.assign(PV.spd,{cap:15});
const sigOf=path=>path.length?SIG[path[0].p]:null,capOf=(k,S)=>k===S?PV[k].cap:NCAP[k];
const SPARE=['atk','hp','spd','hst','def','reg','crit','exe'],fxGive=(f,k,S)=>(f[k]||0)>=capOf(k,S)-.35?SPARE.find(x=>(f[x]||0)<capOf(x,S)-.35)||k:k;
const rawFx=c=>c.o===undefined?TREE[c.p].b:TREE[c.p].o[c.o].fx;
// 某一步的三个选项各加什么。没有一个是特长时，由步数决定哪一个改成特长，所以同一条路线永远一样
function stepFx(path){const L=treeOptions(path),S=sigOf(path),r=L.map(rawFx);if(S&&!r.includes(S)){let i=path.length*2%3;for(let k=0;k<3&&(!L[i]||L[i].o===undefined);k++)i=(i+1)%3;if(L[i])r[i]=S}return[L,r]}
// 选了 c 以后加哪个属性、加多少份；f 是当前份数
function gainOf(path,c,f){const S=sigOf(path.length?path:[c]),[L,r]=stepFx(path),i=L.findIndex(x=>x.p===c.p&&x.o===c.o),k=fxGive(f,i<0?rawFx(c):r[i],S);return{k,n:!path.length?2:k===S?Math.min(sigGain(S,f),PV[k].cap-(f[k]||0)):OTHW,main:k===S}}
const _tc=new Map();
tally=function(path){const key=path.map(c=>c.p+(c.o??'')).join();const hit=_tc.get(key);if(hit)return{...hit};let f={},from=0;const pk=path.slice(0,-1).map(c=>c.p+(c.o??'')).join(),pre=path.length>1&&_tc.get(pk);if(pre){f={...pre};from=path.length-1}for(let i=from;i<path.length;i++){const g=gainOf(path.slice(0,i),path[i],f);f[g.k]=(f[g.k]||0)+g.n}if(_tc.size>4000)_tc.clear();_tc.set(key,{...f});return f};
