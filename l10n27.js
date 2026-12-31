// 新内容的英文
const EN27={
'000':['Burrow Spin','Roll up and grind through everything; untouchable while rolling'],'001':['Spike Burst','Fire long spikes in every direction'],'002':['Crushing Embrace','Drag nearby enemies in and squeeze them'],
'010':['Piercing Charge','Dash straight, skewering every enemy'],'011':['Javelin','Launch one huge, far-reaching spear'],'012':['Triple Thrust','Three quick stabs, steer each one'],
'020':['Homing Quills','Back spines fly off and chase enemies'],'021':['Saw Spin','Spin and saw everything around you'],'022':['Thorn Field','Plant spikes that hurt whoever steps in'],
'100':['Curl Counter','Curl up for 2.5s; attackers get hurt instead'],'101':['Plow','Shove enemies ahead of you'],'102':['Shed Shell','Leave a decoy, slip away and heal'],
'110':['Shell Shield','A shield that blocks damage, then bursts'],'111':['Tail Sword','Sweep your tail and fling enemies'],'112':['Shell Bash','Short ram that stuns'],
'120':['Constrict','Wrap one enemy so it cannot move'],'121':['Hundred Legs','Sprint for 3s, trampling enemies'],'122':['Deep Inhale','Suck enemies in and heal'],
'200':['Twin Tail Lash','Whip both sides at once'],'201':['Maelstrom','A whirlpool that drags enemies in'],'202':['Wave Fan','Push enemies back with waves'],
'210':['Fluke Slam','Slam your tail and stun everything near'],'211':['Slingshot','Launch yourself and explode on landing'],'212':['Split Off','Small copies of you help fight'],
'220':['Encircle','Race a ring; all inside get hurt'],'221':['Backstab','Appear behind an enemy and stab'],'222':['Water Jet','Spray a long, powerful jet']};
const ESP={尖刺:'Pierce:Hits enemies behind too|Bleed:Wounds bleed for 4s|Splinter:Shards hurt nearby enemies|Drill Through:Ignores shells and defense|Thorn Body:Biters take half the damage back',
钩爪:'Tear:Repeat hits hurt more and more|Hook:Pulls the target to you|Execute:Finishes targets below 20% health|Hold:Pins the target for 1s|Hunter:30% faster for 4s after a kill',
吸盘:'Leech:Heals 20% of damage dealt|Feed:Each kill cuts 2s of cooldown|Drain:Steals speed for 3s|Goo:Leaves slowing goo|Fatten:+1 max health per kill, up to 30 per map',
甲片:'Knockback:Sends targets flying|Aftershock:Strikes again after 1s at 40%|Harden:Half damage for 2s after the skill|Overpower:+50% damage to lower levels|Unbroken:Survive one deadly hit per map',
透明膜:'Vanish:Invisible for 2s after the skill|Echo:Your afterimage repeats it at 30%|Ink Cloud:Scares nearby enemies away|Ambush:+50% damage when unseen|Film:A shield every 10s, 20% of health',
再生泡:'Renewal:Heals 3% per enemy hit|Spores:Targets burst 3s later|Symbiosis:Heals for 5s after the skill|Contagion:Kills pass effects to two others|Regrow:Heals 40% near death, every 40s',
触须:'Numb:Stops the target for 0.6s|Linked:Two neighbours take half damage|Flank:+40% damage from behind|Extend:30% more range|Guard Tentacles:Whip enemies behind you',
毒腺:'Venom:Poisons for 6s|Acid Pool:Leaves acid for 3s|Toxic Burst:Kills explode|Sedate:Target bites 30% weaker|Toxic Cloud:Nearby enemies keep losing health',
电囊:'Chain Bolt:Jumps to 3 more enemies|Charge Up:Swim to charge, up to +60%|Overload:Every third use is doubled|Live Ring:Leaves electricity for 2s|Static:Shocks the nearest enemy every 3s',
鞭毛:'Eddy:Pulls targets together|Double Cast:Use it twice in a row|Swift:40% faster for 3s after the skill|Flow:Cooldown 25% shorter|Slipstream:20% faster when not hit',
羽尾:'Frost:Two hits freeze for 1s|Boom:Interrupts and stuns|Boomerang:Comes back at half power|Feather Blades:Fires 3 extra feathers|Tail Fan:Half damage from behind',
光器:'Scorch:Burns for 3s and spreads|Flash:Blinds enemies for 1.5s|Focus:+50% when only one is hit|Spark:20% chance to double|Lure:Small prey swims to you'};
for(const k in ESP)ESP[k]=ESP[k].split('|').map(x=>x.split(':'));
const skT=(k,zh)=>zh?[SKILLS[k][0],SKILLS[k][4]]:EN27[k],spT=(k,zh)=>(zh?SPECIAL:ESP)[k.slice(0,-1)][+k.slice(-1)];
// 英文选项名里的“毒、电”等也换成材质名
{const M={toxin:'Algal',shock:'Amber',crystal:'Silica',acid:'Waxy',cold:'Frosted',blood:'Rusty',vortex:'Teal',slime:'Gelatinous',light:'Pearly',sonic:'Rosy',heat:'Ochre',ink:'Inky'};for(const P of PARTS)P.o.forEach((o,i)=>{if((i/3|0)===2&&P.id!=='光器')o.en=M[o.el]});const R={'Discharge Hairs':'Fine Threads','Grounded Tip':'Trailing Tip','Lightning Marks':'Branched Marks','Skull Marks':'Eye Marks'};for(const P of PARTS)for(const o of P.o)if(R[o.en])o.en=R[o.en];TREE.毒腺.en='Fluid Sacs';TREE.电囊.en='Segment Sacs'}
