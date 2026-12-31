// 主动技能数据：12 元素 × 10 招式 = 120 个技能；66 种双元素反应 + 12 种同元素共鸣 + 三元素融合
// 元素：m 从第几张图起出现；c 主色 c2 副色；zh/en = 名字与打中后的效果
const EL={
 shock:{m:1,c:[1,.86,.2],c2:[1,1,.75],zh:['雷','麻痹'],en:['Shock','stuns']},
 vortex:{m:1,c:[.32,.72,1],c2:[.75,.95,1],zh:['水','拉向你'],en:['Tide','pulls in']},
 toxin:{m:1,c:[.45,1,.25],c2:[.85,1,.5],zh:['毒','持续中毒'],en:['Toxin','poisons']},
 slime:{m:2,c:[.95,.68,.2],c2:[1,.9,.5],zh:['黏','黏住变慢'],en:['Slime','slows a lot']},
 light:{m:2,c:[1,.95,.65],c2:[1,1,1],zh:['光','自己回血'],en:['Light','heals you']},
 crystal:{m:3,c:[.5,1,.88],c2:[.95,1,1],zh:['晶','伤害更高'],en:['Crystal','hits harder']},
 acid:{m:4,c:[.78,1,.1],c2:[1,1,.55],zh:['酸','之后受伤更重'],en:['Acid','weakens']},
 cold:{m:5,c:[.55,.85,1],c2:[1,1,1],zh:['冰','连中两次冻住'],en:['Frost','2 hits freeze']},
 blood:{m:7,c:[1,.16,.2],c2:[1,.6,.55],zh:['血','吸血'],en:['Blood','drains life']},
 sonic:{m:8,c:[1,.5,.85],c2:[1,.85,1],zh:['音','震飞'],en:['Sonic','knocks away']},
 heat:{m:9,c:[1,.45,.1],c2:[1,.85,.35],zh:['火','持续燃烧'],en:['Heat','burns']},
 ink:{m:11,c:[.5,.22,.85],c2:[.8,.6,1],zh:['墨','吓跑'],en:['Ink','scares off']}};
const ELS=Object.keys(EL);
// 招式：每个生物只有一个主动技能；cd 冷却；p(l) 总威力 = 相当于咬几口
// 技能成长：2 级 +30%，3 级 +25%……再往后每级稳定 +15% 以上；冷却每级短 5%，最短到六成
const GL=l=>{let g=1;for(let i=2;i<=l;i++)g*=1.15+.15*.7**(i-2);return g},CDF=l=>Math.max(.6,.95**(l-1));
const waves=l=>l>=8?3:l>=4?2:1,shots=l=>Math.min(12,4+l),pals=l=>Math.min(7,3+((l-1)>>1)); // 连爆次数、齐射发数、小伙伴数
const AC={
 rush:{s:'act',m:1,cd:2.5,p:l=>.5*GL(l),zh:'冲过去撞伤敌人',en:'Dash through enemies'},
 blink:{s:'act',m:4,cd:2.1,p:l=>1.92*GL(l),zh:'瞬移，两头爆开',en:'Teleport, blast both ends'},
 roll:{s:'act',m:8,cd:2.1,p:l=>2.16*GL(l),zh:'无敌翻滚碾过去',en:'Roll over enemies, unhurt'},
 nova:{s:'act',m:1,cd:5.5,p:l=>.8*GL(l)*(1+.35*(waves(l)-1)),zh:'向四周爆开',en:'Blast all around'},
 volley:{s:'act',m:1,cd:4,p:l=>2.08*GL(l)*(shots(l)/5)**.7,zh:'射出一排，自动瞄准',en:'Aimed volley'},
 beam:{s:'act',m:5,cd:7,p:l=>1.6*GL(l),zh:'向前持续喷射',en:'Sweeping beam ahead'},
 storm:{s:'act',m:8,cd:9,p:l=>3.2*GL(l),zh:'连续轰击附近敌人',en:'Strikes nearby enemies'},
 field:{s:'act',m:1,cd:9,p:l=>1.92*GL(l),zh:'原地留下一片区域',en:'Leaves a zone behind'},
 shield:{s:'act',m:3,cd:10,p:l=>Math.min(.8,.24+.05*(l-1)),sh:1,zh:'护盾，谁咬你谁遭殃',en:'Shield that strikes back'},
 swarm:{s:'act',m:6,cd:11,p:l=>2.88*GL(l)*(pals(l)/3)**.7,zh:'召唤小伙伴帮你打',en:'Summons helpers'}};
// 升一级除了伤害还变了什么
const upText=(ac,a,b)=>{const z=[],e=[],t=l=>(AC[ac].cd*CDF(l)).toFixed(1),r=()=>{z.push('范围更大');e.push('wider')};if(t(a)!==t(b)){z.push(`冷却 ${t(a)} → ${t(b)} 秒`);e.push(`cooldown ${t(a)} → ${t(b)}s`)}
 if(ac==='volley'&&shots(b)>shots(a)){z.push('多射 1 发');e.push('+1 shot')}if(ac==='swarm'&&pals(b)>pals(a)){z.push('多 1 个伙伴');e.push('+1 helper')}if(ac==='nova'){if(waves(b)>waves(a)){z.push(`连爆 ${waves(b)} 次`);e.push(`${waves(b)} blasts`)}else r()}if(['field','blink','storm','beam','shield'].includes(ac))ac==='shield'?(z.push('反击更疼'),e.push('hits back harder')):r();return{zh:z.join('，'),en:e.join(', ')}};
const ACN=Object.keys(AC),ASLOT=['act'],MOVES=['rush','blink','roll'];
// 头部器官决定咬出来的元素印记，主动技能打上去就会引发组合反应
const BITE_EL={claw:'blood',spike:'crystal',sucker:'vortex',sting:'toxin',pincer:'sonic',jawp:'heat'};
// 每个技能都有自己的名字，顺序同 AC
const SNAME={zh:{
 shock:'雷霆突刺,电光闪现,雷轮翻滚,环形放电,电针齐射,高压电束,雷暴降临,高压电网,静电护盾,电光浮游',
 vortex:'激流突进,水遁,漩涡翻滚,漩涡爆发,水弹连射,高压水柱,怒涛连击,吸积漩涡,水流护壁,水灵环绕',
 toxin:'毒刺突袭,毒雾遁,毒轮碾压,毒素爆散,毒针齐射,毒液喷流,毒雨,毒沼,毒棘外衣,毒孢子群',
 slime:'黏液滑行,黏身脱壳,黏球翻滚,黏液爆浆,黏弹连射,黏丝喷射,黏雨,黏液陷阱,胶质护甲,黏黏小球',
 light:'流光突进,光影闪现,光轮翻滚,闪光爆发,光弹齐射,生物光束,流星光雨,治愈光域,光之护罩,荧光伙伴',
 crystal:'晶锥突刺,晶格跃迁,碎晶旋轮,硅晶爆裂,晶刺齐射,棱镜射线,晶雨,晶簇丛,硅壳护盾,晶片飞环',
 acid:'蚀刻突进,酸雾遁,酸蚀滚轮,酸液爆破,酸弹连射,强酸水柱,酸雨,酸池,酸膜反噬,酸泡群',
 cold:'冰锥突进,寒影闪现,冰轮翻滚,极寒新星,冰针齐射,冷冻射线,冰雹,冰封领域,冰晶护盾,雪灵',
 blood:'血影突袭,血遁,绞肉旋轮,鲜血爆发,血刺齐射,汲血射线,血雨,血祭之地,凝血护甲,血蛭群',
 sonic:'音爆突进,回声闪现,共振翻滚,声波震荡,音刃连射,声呐炮,震波连击,共鸣力场,音障,回声水母',
 heat:'沸腾冲刺,热流闪现,熔火滚轮,热泉爆发,火泡连射,熔流喷射,岩浆雨,热泉口,熔岩外壳,余烬群',
 ink:'墨影突袭,墨遁,墨轮翻滚,墨汁爆发,墨弹连射,墨流喷射,黑雨,黑暗领域,墨雾斗篷,影子分身'},en:{
 shock:'Thunder Lunge,Spark Blink,Thunder Wheel,Discharge,Volt Needles,Arc Beam,Thunderstorm,Live Net,Static Shield,Spark Motes',
 vortex:'Riptide Rush,Water Step,Whirl Roll,Whirlpool Burst,Water Bolts,Hydro Jet,Raging Waves,Maelstrom,Current Wall,Water Sprites',
 toxin:'Venom Lunge,Miasma Step,Venom Wheel,Toxic Burst,Venom Darts,Venom Spray,Toxic Rain,Toxic Mire,Thorn Coat,Spore Cloud',
 slime:'Slime Slide,Shed Skin,Slime Ball,Goo Burst,Goo Shots,Sticky Thread,Goo Rain,Sticky Trap,Gel Armor,Gooey Pals',
 light:'Streak of Light,Flicker,Halo Wheel,Flash Burst,Light Bolts,Bio Beam,Starfall,Healing Light,Light Ward,Glow Friends',
 crystal:'Crystal Lunge,Lattice Shift,Shard Wheel,Silica Burst,Shard Volley,Prism Ray,Crystal Rain,Crystal Thicket,Silica Shell,Shard Ring',
 acid:'Etching Dash,Acid Mist Step,Acid Wheel,Acid Blast,Acid Shots,Acid Jet,Acid Rain,Acid Pool,Caustic Film,Acid Bubbles',
 cold:'Icicle Lunge,Cold Shadow,Ice Wheel,Frost Nova,Ice Needles,Freeze Ray,Hailstorm,Frozen Domain,Ice Shield,Snow Sprites',
 blood:'Blood Lunge,Blood Step,Grinder,Blood Burst,Blood Spikes,Leech Ray,Blood Rain,Blood Altar,Clot Armor,Leeches',
 sonic:'Sonic Boom,Echo Step,Resonant Roll,Shockwave,Sound Blades,Sonar Cannon,Tremors,Resonance Field,Sound Barrier,Echo Jellies',
 heat:'Boiling Dash,Heat Haze,Molten Wheel,Geyser Burst,Fire Bubbles,Lava Jet,Magma Rain,Hot Vent,Lava Shell,Embers',
 ink:'Ink Ambush,Ink Step,Ink Wheel,Ink Burst,Ink Shots,Ink Jet,Black Rain,Dark Domain,Ink Cloak,Shadow Clones'}};
for(const L in SNAME)for(const e in SNAME[L])SNAME[L][e]=SNAME[L][e].split(',');
// 双元素反应：类型决定效果，名字和双色特效各不相同
const RX={};`
shock vortex chain 感电漩涡 Storm Eye|shock toxin freeze 神经毒素 Neurotoxin|shock slime field 电浆黏池 Plasma Goo|shock light blind 闪光雷 Flashbang|shock crystal shards 压电爆裂 Piezo Blast|shock acid shatter 电解 Electrolysis|shock cold chain 超导 Superconduct|shock blood freeze 心脏骤停 Cardiac Arrest|shock sonic quake 雷鸣 Thunderclap|shock heat boom 等离子爆炸 Plasma Blast|shock ink chain 黑色闪电 Black Lightning
vortex toxin plague 毒漩涡 Toxic Maelstrom|vortex slime pull 泥石流 Mudslide|vortex light heal 彩虹棱流 Rainbow Tide|vortex crystal shards 晶体风暴 Crystal Storm|vortex acid field 酸潮 Acid Tide|vortex cold freeze 冰封漩涡 Frozen Whirl|vortex blood heal 血色漩涡 Crimson Whirl|vortex sonic quake 海啸 Tsunami|vortex heat boom 蒸汽爆炸 Steam Blast|vortex ink pull 深渊漩涡 Abyss Whirl
toxin slime field 毒胶 Toxic Glue|toxin light plague 光敏中毒 Phototoxin|toxin crystal shards 毒晶迸射 Venom Shards|toxin acid shatter 剧毒腐蚀 Corrosion|toxin cold freeze 冻结毒素 Cryotoxin|toxin blood plague 败血症 Sepsis|toxin sonic quake 眩晕毒波 Nausea Wave|toxin heat boom 毒气爆燃 Toxic Blaze|toxin ink plague 黑死雾 Black Plague
slime light freeze 琥珀封存 Amber Trap|slime crystal boom 晶泥地雷 Crystal Mine|slime acid shatter 溶胶 Dissolve|slime cold freeze 冰胶 Frost Gel|slime blood heal 血痂 Blood Clot|slime sonic quake 果冻震荡 Jelly Quake|slime heat field 沥青燃烧 Burning Tar|slime ink pull 焦油陷阱 Tar Pit
light crystal shards 棱镜折射 Prism Burst|light acid shatter 光解 Photolysis|light cold heal 极光 Aurora|light blood heal 圣血 Radiant Blood|light sonic blind 声光炸弹 Sensory Bomb|light heat boom 日珥 Solar Flare|light ink pull 日食 Eclipse
crystal acid shatter 蚀晶 Etched Crystal|crystal cold shards 冰晶碎裂 Ice Shatter|crystal blood shards 血晶 Blood Crystal|crystal sonic shatter 共振碎裂 Resonant Shatter|crystal heat boom 玻璃爆裂 Vitrify|crystal ink shards 黑曜石 Obsidian
acid cold field 酸霜 Acid Frost|acid blood shatter 溶血 Hemolysis|acid sonic boom 空泡侵蚀 Cavitation|acid heat plague 沸酸 Boiling Acid|acid ink blind 黑酸 Black Acid
cold blood freeze 冻血 Frozen Blood|cold sonic quake 雪崩 Avalanche|cold heat shatter 热冲击 Thermal Shock|cold ink blind 极夜 Polar Night
blood sonic chain 心跳共振 Heartbeat|blood heat boom 沸血 Boiling Blood|blood ink heal 血月 Blood Moon
sonic heat boom 爆燃波 Blast Wave|sonic ink blind 深海低鸣 Deep Hum
heat ink field 黑烟囱 Black Smoker`.trim().split(/[|\n]/).forEach(t=>{const[a,b,k,z,...e]=t.trim().split(' ');RX[a+'+'+b]={k,zh:z,en:e.join(' '),a,b}});
// 反应的效果说明，显示在名字下面
const RXT={boom:['大爆炸','Big blast'],chain:['电弧连跳，定住敌人','Chains and stuns'],freeze:['冻住附近敌人','Freezes nearby foes'],pull:['把附近敌人吸过来','Pulls foes in'],plague:['附近敌人都中毒','Poisons nearby foes'],heal:['你回血','Heals you'],shatter:['对这个敌人重创','Massive hit'],shards:['碎片四射','Shards fly out'],blind:['闪瞎敌人，吓得逃跑','Blinds foes, they flee'],quake:['震飞并定住敌人','Knocks foes away'],field:['留下伤人的区域','Leaves a harmful zone']};
const rxOf=(a,b)=>a===b?{k:'boom',zh:EL[a].zh[0]+'之共鸣',en:EL[a].en[0]+' Resonance',a,b}:RX[a+'+'+b]||RX[b+'+'+a];
// 吃什么物种，更容易进化出什么元素
const EDIET={cell:['light','vortex'],star:['slime','toxin'],pink:['blood','toxin'],purple:['shock','vortex'],gold:['crystal','shock'],amoeba:['slime','acid'],helio:['light','crystal'],rotifer:['vortex','acid'],copepod:['shock','cold'],nauplius:['light','cold'],arrow:['cold','blood'],jelly:['toxin','shock'],poly:['acid','toxin'],trilo:['crystal','sonic'],lobster:['sonic','heat'],ammo:['vortex','ink'],fish:['sonic','light'],squid:['ink','shock'],euryp:['toxin','heat'],placo:['blood','sonic']};
