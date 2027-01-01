// 生物的名字（V3）：全是造出来的名字，由进化路线决定，同一路线永远同名。
// 中间的字由前 6 步定下来，以后不变；最后的字每 10 级换一次；最前面的字每次进化都换（跟着颜色材质走）。
const NM=(()=>{const W=t=>t.trim().split(/\s+/).map(x=>x.split(':')),M=t=>Object.fromEntries(t.trim().split('\n').map(l=>{l=l.trim();const i=l.indexOf(' ');return[l.slice(0,i),W(l.slice(i))]}));
// 最前面的字：每种材质 14 个
const A=M(`toxin 碧:Jade 苔:Moss 藓:Lichen 翡:Fern 瘴:Blight 荒:Wild 腐:Rot 莽:Briar 藤:Ivy 蛊:Venom 沼:Bog 萤:Lime 柏:Cedar 蕨:Kelp
shock 雷:Thunder 霆:Storm 金:Gold 曜:Bright 电:Volt 鸣:Hum 琥:Amber 迅:Swift 劈:Spark 耀:Blaze 昼:Noon 轰:Boom 铄:Flash 震:Quake
crystal 晶:Glass 璃:Prism 玉:Opal 琉:Topaz 钻:Gem 瑛:Quartz 璇:Facet 莹:Clear 琅:Beryl 瑶:Pearl 璧:Halo 琼:Lucent 珂:Agate 砂:Sand
acid 蚀:Acid 鎏:Brass 硫:Sulfur 柠:Lemon 芥:Musk 锈:Rust 杏:Apricot 溶:Melt 辛:Bitter 沸:Seethe 铜:Copper 焦:Char 浊:Murk 酸:Sour
cold 霜:Frost 雪:Snow 冰:Ice 凛:Rime 寒:Cold 朔:Winter 凝:Still 极:Polar 皑:White 冽:Chill 冻:Hoar 凌:Sleet 冬:Yule 白:Pale
blood 赤:Red 绯:Scarlet 朱:Ruby 血:Blood 丹:Crimson 殷:Wine 茜:Madder 戮:Gore 猩:Garnet 炽:Cherry 狂:Rage 枫:Maple 彤:Blush 怒:Wrath
vortex 沧:Azure 澜:Tide 潮:Surf 漩:Whirl 渊:Abyss 湛:Blue 溟:Deep 涛:Surge 靛:Indigo 浪:Billow 汐:Ebb 涡:Eddy 海:Sea 蓝:Teal
slime 蜜:Honey 胶:Gel 露:Dew 脂:Resin 糯:Silk 绒:Plush 绵:Velvet 软:Soft 融:Ooze 淌:Drip 醇:Mellow 沁:Balm 饴:Syrup 润:Lush
light 辉:Dawn 皎:Moon 银:Silver 晨:Morn 星:Star 曙:Aurora 朗:Shine 昭:Beacon 煌:Glory 烁:Glint 素:Ivory 霁:Calm 晓:Day 灿:Gleam
sonic 樱:Coral 霞:Rose 音:Echo 韵:Chime 粉:Pink 蔷:Petal 铃:Bell 吟:Chant 啸:Howl 桃:Peach 歌:Song 岚:Haze 颤:Tremor 虹:Iris
heat 炎:Ember 烬:Ash 焰:Flame 熔:Magma 燎:Flare 灼:Scorch 橙:Ochre 煅:Forge 暖:Warm 炙:Sear 烽:Pyre 炉:Kiln 暮:Sunset 燃:Burn
ink 墨:Ink 玄:Onyx 暗:Dark 夜:Night 冥:Nether 幽:Gloom 乌:Raven 影:Shade 晦:Umbra 寂:Hush 黯:Dusk 魇:Dream 煤:Coal 虚:Void`),
// 中间的字：由第一步的方向定大类
B=M(`尖刺 棘:thorn 刺:spine 牙:fang 爪:claw 锋:edge 刃:blade 戟:pike 镰:scythe 钩:hook 角:horn 矛:lance 獠:tusk 针:needle 芒:barb 喙:beak 锥:spike 剑:sword 斧:axe 箭:arrow 锯:saw 颚:jaw 齿:tooth 钺:hatch 钉:nail
甲片 甲:plate 鳞:scale 盾:shield 铠:mail 壳:shell 脊:ridge 冠:crown 岩:stone 骨:bone 铁:iron 堡:fort 磐:rock 盔:helm 壁:wall 钟:bell 碑:slab 柱:post 塔:tower 背:back 石:crag 垒:keep 鼎:anvil 棱:rib 瓦:tile
鞭毛 鞭:lash 尾:tail 翼:wing 羽:plume 鳍:fin 梭:dart 帆:sail 绫:sash 须:strand 鬃:mane 翎:quill 纱:veil 弦:string 旗:banner 风:gale 帘:drape 袖:sleeve 流:stream 烟:mist 索:cord 丝:thread 绸:silk 波:ripple 翅:flap`),
// “裂霜”这种：动作由第一步的方向定
V=M(`尖刺 裂:render 噬:eater 斩:slayer 破:breaker 穿:piercer 撕:ripper 猎:hunter 碎:crusher 啖:feeder 剖:cutter
甲片 镇:binder 负:bearer 守:keeper 御:warder 吞:gulper 藏:hider 铸:forger 撼:shaker 封:sealer 驮:porter
鞭毛 逐:chaser 掠:raider 追:seeker 踏:strider 舞:dancer 乘:rider 织:weaver 牧:herder 唤:caller 引:piper`),
O=M(`toxin 藤:Vine 林:Grove 毒:Venom 莽:Thicket 苔:Moss 沼:Marsh 叶:Leaf 根:Root 藻:Kelp 荫:Shade 草:Reed 瘴:Miasma 蛊:Hex
shock 雷:Thunder 电:Volt 金:Gold 昼:Day 霆:Storm 云:Cloud 光:Spark 曜:Sun 空:Sky 鼓:Drum 弧:Arc 磁:Pole 鸣:Hum
crystal 晶:Crystal 玉:Jade 镜:Mirror 璃:Glass 石:Gem 沙:Sand 塔:Spire 棱:Prism 璧:Halo 山:Peak 矿:Ore 窗:Pane 珀:Amber
acid 铜:Brass 锈:Rust 铁:Iron 蚀:Acid 锁:Lock 硫:Sulfur 雾:Fume 骨:Bone 链:Chain 尘:Dust 浆:Brine 釉:Glaze 铅:Lead
cold 霜:Frost 雪:Snow 冰:Ice 冬:Winter 寒:Cold 凌:Sleet 峰:Glacier 夜:Night 白:Rime 北:North 雹:Hail 川:Fjord 息:Breath
blood 血:Blood 心:Heart 赤:Red 魂:Soul 战:War 命:Life 火:Fury 颅:Skull 誓:Oath 髓:Marrow 罪:Sin 咒:Curse 枫:Maple
vortex 潮:Tide 渊:Abyss 浪:Wave 海:Sea 涡:Whirl 澜:Surge 礁:Reef 雨:Rain 岸:Shore 船:Ship 港:Haven 洋:Ocean 河:River
slime 露:Dew 蜜:Honey 泥:Mud 泉:Spring 胶:Gel 泡:Foam 茧:Cocoon 梦:Dream 雾:Mist 酒:Wine 蕊:Nectar 蜡:Wax 醇:Brew
light 月:Moon 星:Star 光:Light 晨:Dawn 日:Sun 辉:Glow 灯:Lamp 天:Heaven 昼:Noon 烛:Candle 霞:Aurora 银:Silver 彗:Comet
sonic 歌:Song 花:Bloom 霞:Rose 音:Echo 铃:Chime 樱:Petal 弦:Chord 珊:Coral 虹:Rainbow 诗:Verse 笛:Flute 香:Scent 岚:Haze
heat 火:Fire 焰:Flame 烬:Ash 炎:Ember 炉:Forge 熔:Magma 灰:Cinder 暮:Sunset 阳:Sun 焦:Char 烽:Pyre 沙:Dune 烟:Smoke
ink 夜:Night 影:Shadow 墨:Ink 暗:Dark 梦:Dream 冥:Nether 渊:Void 寂:Silence 鸦:Crow 名:Name 幕:Veil 蚀:Eclipse 忆:Memory`),
// 音译味的名字：两个音
P=W('伽:Ga 维:Ve 萨:Sa 洛:Lo 伊:I 阿:A 诺:No 卡:Ka 米:Mi 泽:Ze 罗:Ro 桑:Sa 兰:La 多:Do 贝:Be 塔:Ta 乌:U 赫:He 莫:Mo 费:Fe 奥:O 迦:Ja 瑟:Se 提:Ti 古:Gu 夏:Sha 鲁:Ru 尼:Ni 葛:Ge 蒂:Di'),
Q=W('尔:rl 恩:rn 斯:ss 克:kk 姆:mm 娜:na 拉:lar 顿:don 亚:ya 戈:go 图:tu 瓦:vax 德:rd 修:shu 莱:lai 翁:von 卢:lu 比:bix 琳:lin 托:to 菲:fi 迪:dis 巴:bar 里:rix'),
// 最后的字：50 级前通用；50 级后按体型分
Z=W('魅:Wraith 灵:Spirit 煞:Fiend 妖:Sprite 魔:Demon 兽:Beast 尊:Lord 使:Herald 卫:Warden 侯:Baron 姬:Maiden 魉:Imp 客:Nomad 隐:Hermit 狩:Hunter 僧:Monk 匠:Smith 将:Captain 徒:Pilgrim 裔:Scion 傀:Golem 偶:Idol 魂:Ghost 胎:Spawn 孽:Bane 巫:Witch 咒:Hex 蛮:Brute 仙:Fae 骸:Relic 主:Master 师:Sage 伶:Jester 盗:Thief 枷:Thrall 皇:Emperor 鬼:Ghoul 枭:Owl 影:Rogue 圣:Saint'),
ZB=M(`长 蛟:Wyrm 虬:Coil 螭:Drake 蟒:Python 虺:Viper 龙:Dragon 蟠:Serpent 夔:Kui 虹:Arch 鞭:Whip
鱼 鲲:Titan 兽:Beast 狼:Wolf 虎:Tiger 豹:Panther 狮:Lion 獒:Hound 犼:Howler 狩:Hunter 獠:Ravager
翼 鸢:Kite 鹏:Roc 蝠:Bat 鸾:Phoenix 鹰:Hawk 隼:Falcon 鸦:Raven 蝶:Moth 凰:Firebird 鹤:Crane
壳 鳌:Titan 犀:Rhino 象:Mammoth 熊:Bear 傀:Golem 卫:Warden 将:Captain 鼋:Tortoise 獾:Badger 麟:Kirin
软 魇:Dread 魅:Wraith 姬:Maiden 巫:Witch 灵:Spirit 妖:Sprite 蛛:Spider 幽:Phantom 仙:Fae 魂:Ghost`),
G7={海蛇:'长',海鳗:'长',沙蚕:'长',鲨鱼:'鱼',礁鱼:'鱼',狮子鱼:'鱼',飞鱼:'鱼',鮟鱇:'鱼',刺鲀:'鱼',鳐鱼:'翼',魔鬼鱼:'翼',海龟:'壳',螃蟹:'壳',龙虾:'壳',鲎:'壳',等足虫:'壳',鱿鱼:'软',乌贼:'软',章鱼:'软',水母:'软',海参:'软',海蛞蝓:'软',海星:'软',海胆:'软'},
Y=W('行者:Strider 领主:Lord 猎手:Hunter 祭司:Priest 骑士:Knight 先知:Seer 守卫:Watcher 游侠:Ranger 旅人:Rover 女王:Queen 暴君:Tyrant 隐士:Hermit 巨像:Giant 歌者:Singer 船长:Captain 织者:Weaver 信使:Herald 剑客:Duelist 幽魂:Phantom 末裔:Scion 工匠:Smith 梦魇:Terror 使徒:Apostle 浪人:Ronin 哨兵:Sentry 国王:King 学者:Scholar 舞者:Dancer 刺客:Shiv 将军:General');
const code=c=>c.p+(c.o??'x'),hash=(l,n,seed)=>{let h=2166136261^seed;for(let i=0;i<n;i++)for(const ch of code(l[i])+'|')h=Math.imul(h^ch.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return h>>>0};
const at=(l,i)=>l[i%l.length];
// 离上一个整十级走了几步、选的第几个：0，1–3，4–12，十三种都不同，所以同一条路分出去的兄弟不会重名
function fork(path,t){let k=0;for(let i=t;i<path.length;i++){const q=code(path[i]),j=Math.max(0,treeOptions(path.slice(0,i)).findIndex(c=>code(c)===q));k=k*3+j+1}return k}
const memo=new WeakMap();
function make(path,soft){const n=path.length,t=n-n%3,h6=hash(path,Math.min(6,n),7),ht=hash(path,t,31),f=fork(path,t),r=path[0].p;let el=TREE[r].el;for(let i=n-1;i>=0;i--){const c=path[i];if(c.o!==undefined&&(c.o/3|0)===2){el=TREE[c.p].o[c.o].el||el;break}}
 const a=A[el][(ht+f)%14],o=O[el][(ht+f)%13],b=at(B[r],h6>>>3),v=at(V[r],h6>>>5),p=at(P,h6>>>7),q=at(Q,h6>>>12);
 let z=at(Z,ht>>>8);if(!soft&&typeof FIX!=='undefined'&&n>=FIX)z=at(ZB[G7[bodyOf(path).lin]]||Z,ht>>>8);
 if(n<3)return[a[0]+b[0],a[1]+b[1]];const y=at(Y,ht>>>9),k=(h6>>>17)%4;
 return k===0?[a[0]+b[0]+z[0],a[1]+b[1]+' '+z[1]]:k===1?[v[0]+o[0]+z[0],o[1]+v[1]+' '+z[1]]:k===2?[a[0]+p[0]+q[0]+(n>=6?z[0]:''),a[1]+' '+p[1]+q[1]+(n>=6?' '+z[1]:'')]:[a[0]+b[0]+y[0],a[1]+b[1]+' '+y[1]]}
// i：0 中文，1 英文
function of(path,i=0,soft){if(!path||!path.length)return['初生体','Protocell'][i];let m=memo.get(path);if(!m||m.n!==path.length)memo.set(path,m={n:path.length,v:make(path,soft)});return m.v[i]}
return{of,foe:(u,i)=>u.K.path?of(u.K.path,i):u.K.rt?of(u.K.rt,i,1):['无名','Unknown'][i]}})();
