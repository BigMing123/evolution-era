// 生物的名字：由路线决定。颜色字（最近一次选的材质 × 花纹）+ 部位字（主要部位 × 形状）+ 动物字（次要部位 × 末端或分法）
const NM=(()=>{const P=t=>Object.fromEntries(t.trim().split('\n').map(l=>{const[k,z,e]=l.trim().split(' ');return[k,[z.split(','),e.split(',')]]}));
const A=P(`toxin 碧,翠,苔,藻 Jade,Moss,Fern,Kelp
shock 金,珀,曜,耀 Gold,Amber,Honey,Bright
crystal 晶,璃,玉,莹 Glass,Topaz,Opal,Prism
acid 黄,鎏,芥,杏 Lime,Brass,Lemon,Wax
cold 霜,雪,冰,寒 Frost,Snow,Ice,Rime
blood 赤,绯,朱,丹 Red,Ruby,Rust,Wine
vortex 青,蓝,湛,澜 Teal,Blue,Azure,Tide
slime 胶,蜜,脂,糯 Gel,Dew,Resin,Silk
light 珠,银,皎,辉 Pearl,Silver,Moon,Dawn
sonic 粉,樱,霞,蔷 Pink,Coral,Rose,Petal
heat 炎,橙,焰,赭 Ember,Copper,Flame,Ochre
ink 墨,玄,暗,影 Ink,Dusk,Shade,Onyx`),
B=P(`尖刺 棘,刺,矛 Thorn,Spine,Lance
钩爪 爪,钩,镰 Claw,Hook,Talon
吸盘 吻,吮,盘 Maw,Lip,Cup
甲片 甲,铠,盾 Plate,Mail,Guard
透明膜 膜,纱,翼 Film,Veil,Wing
再生泡 泡,芽,茸 Foam,Bud,Bulb
触须 须,腕,丝 Frond,Arm,Coil
毒腺 囊,露,壶 Sac,Drop,Urn
电囊 节,环,脊 Ring,Ridge,Knot
鞭毛 鞭,尾,梭 Whip,Tail,Dart
羽尾 羽,翎,扇 Plume,Crest,Fan
光器 灯,星,瞳 Lamp,Star,Eye`),
C=P(`尖刺 猬,鲀,龙 hog,puff,drake
钩爪 蟹,虾,蝎 crab,prawn,sting
吸盘 鳗,蛭,鲵 fin,leech,newt
甲片 鲎,龟,贝 bug,back,clam
透明膜 鳐,蝠,蝶 ray,bat,moth
再生泡 螈,参,螺 slug,polyp,snail
触须 蛸,鱿,葵 squid,kraken,hydra
毒腺 蛇,蟾,虺 snake,toad,viper
电囊 蜈,蚕,鳝 worm,grub,loach
鞭毛 鲛,鱼,鲤 shark,fish,carp
羽尾 雀,鸾,燕 wren,heron,swift
光器 萤,妖,灵 wisp,imp,glow`);
const REAL={cell:['纤毛虫','Ciliate'],pink:['草履虫','Paramecium'],purple:['鞭毛虫','Flagellate'],star:['星足虫','Star Amoeba'],gold:['甲纤虫','Plated Ciliate'],amoeba:['变形虫','Amoeba'],helio:['太阳虫','Sun Amoeba'],rotifer:['轮虫','Rotifer'],copepod:['剑水蚤','Copepod'],nauplius:['无节幼虫','Nauplius'],arrow:['箭虫','Arrow Worm'],jelly:['水母','Jellyfish'],poly:['沙蚕','Ragworm'],trilo:['三叶虫','Trilobite'],lobster:['龙虾','Lobster'],ammo:['菊石','Ammonite'],fish:['小鱼','Small Fish'],squid:['鱿鱼','Squid'],euryp:['板足鲎','Sea Scorpion'],placo:['盾皮鱼','Placoderm']};
const AN={海蛇:['蛇','snake'],海鳗:['鳗','eel'],鲨鱼:['鲨','shark'],礁鱼:['鲷','bass'],狮子鱼:['鲉','lion'],飞鱼:['燕','flyer'],鮟鱇:['鮟','angler'],刺鲀:['鲀','puffer'],鳐鱼:['鳐','ray'],魔鬼鱼:['鲼','manta'],海龟:['龟','turtle'],螃蟹:['蟹','crab'],龙虾:['虾','prawn'],鲎:['鲎','helm'],等足虫:['虫','louse'],沙蚕:['蚕','worm'],鱿鱼:['鱿','squid'],乌贼:['鲗','cuttle'],章鱼:['蛸','octo'],水母:['蜇','jelly'],海参:['参','cuke'],海蛞蝓:['蛞','slug'],海星:['星','star'],海胆:['胆','urchin']};
const last=(l,f)=>{for(let i=l.length-1;i>=0;i--)if(l[i].o!==undefined&&f(l[i]))return l[i]};
// i：0 中文，1 英文
function of(path,i=0){if(!path.length)return['初生体','Protocell'][i];const S=geneOf(path).parts.sort((a,b)=>b.o.length-a.o.length),m=S[0].id,s=(S[1]||S[0]).id,q=c=>c.o/3|0;
 const mt=last(path,c=>q(c)===2),pt=last(path,c=>q(c)===4),sh=last(path,c=>c.p===m&&q(c)===1),en=last(path,c=>c.p===s&&(q(c)===3||q(c)===0)),el=mt&&TREE[mt.p].o[mt.o].el||TREE[m].el;
 const a=A[el][i][pt?1+pt.o%3:0],b=B[m][i][sh?sh.o%3:0],c=C[s][i][en?en.o%3:0];if(typeof FIX!=='undefined'&&path.length>=FIX){const sh2=last(path,c=>c.p===s&&q(c)===1),b2=B[s][i][sh2?sh2.o%3:s===m&&en?en.o%3:0],n=AN[bodyOf(path).lin][i];return i?a+' '+b2+n:a+b2+n}return i?a+' '+b+c:a+b+c}
return{of,foe:(u,i)=>u.K.path?of(u.K.path,i):(REAL[u.K.spr]||['无名','Unknown'])[i]}})();
