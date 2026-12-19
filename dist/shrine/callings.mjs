// Every school has a limited signature and two trainable techniques.
// Target one enemy, its cross, the caster, or enemies within two tiles.
// Motion is a renderer alias only. The journal keeps the original order.
export const rites={
 reedshot:{range:6,cost:2,uses:2,area:'enemy',motion:'lightning',power:8},
 pyre:{range:4,cost:2,uses:2,area:'cross',motion:'ember',power:7,splash:4},
 whiteout:{range:4,cost:2,uses:2,area:'cross',motion:'frost',power:5,splash:3},
 poultice:{range:0,cost:2,uses:2,area:'self',motion:'rally',heal:12,cure:true,light:3},
 sunpike:{range:3,cost:2,uses:2,area:'enemy',motion:'lightning',power:9},
 ransom:{range:3,cost:2,uses:2,area:'enemy',motion:'lightning',power:7,heal:5},
 masonward:{range:0,cost:2,uses:2,area:'self',motion:'sanctuary',ward:true,light:4},
 nightreel:{range:0,cost:3,uses:1,area:'ring',motion:'sunburst',power:9,ward:true},
 polestar:{range:6,cost:3,uses:1,area:'cross',motion:'tempest',power:12,splash:6}
};
export const rite=id=>Object.hasOwn(rites,id)?rites[id]:null;
export const selfRite=id=>['self','ring'].includes(rite(id)?.area);
export function ritePower(id,{primary=true,distance=0,wounded=false,wet=false}={}){
 const c=rite(id);
 if(!c)return 0;
 if(!primary&&c.area==='cross')return c.splash;
 return (c.power||0)+(id==='reedshot'&&wounded?4:id==='sunpike'&&distance===3?5:id==='whiteout'&&wet?4:0);
}

// Call once per enemy damaged by Mara's attack (including counterattacks and
// her signature). Hazards and damage from other fighters are never scaled.
export function addForce(kit,{kind,distance,hp,max,targetHP,targetMax,ward,light}={}){
 if(!kit)return 0;
 const ember=kind==='ember'||kind==='pyre',frost=kind==='frost'||kind==='whiteout';
 const wounded=targetHP<targetMax,half=targetHP*2<=targetMax;
 let n=0;
 switch(kit.job){
  case 'ranger':if(distance>=4)n+=2;break;
  case 'censer':if(ember)n+=3;break;
  case 'scribe':if(frost)n+=3;break;
  case 'lancer':if(distance===2||distance===3)n+=2;break;
  case 'corsair':if(wounded)n+=2;break;
  case 'dancer':if(distance===1)n+=3;break;
  case 'stargazer':if(light||ward)n+=4;break;
 }
 switch(kit.trait){
  case 'keeneye':if(distance>=3)n+=2;break;
  case 'skirmish':if(!wounded&&targetMax>0)n+=2;break;
  case 'incense':if(ember)n+=2;break;
  case 'coalheart':if(hp*2<=max)n+=3;break;
  case 'rimebite':if(frost)n+=2;break;
  case 'fervour':if(hp===max&&max>0)n+=2;break;
  case 'pointblank':if(distance===1)n+=2;break;
  case 'cutpurse':if(half)n+=3;break;
  case 'mortar':if(kind==='bash'||kind==='counter')n+=3;break;
  case 'crescent':if(distance===2)n+=3;break;
  case 'conjunction':if(ward)n+=4;break;
  case 'axis':if(kind==='lightning'||kind==='storm'||kind==='polestar')n+=2;break;
 }
 return n;
}
// Direct enemy blows only, before guard halves incoming damage.
export function armour(kit,{ranged,hp,max,light}={}){
 if(!kit)return 0;
 let n=kit.job==='mender'&&hp*2<=max?3:kit.job==='mason'&&!ranged?3:0;
 switch(kit.trait){
  case 'snowblind':if(ranged)n+=2;break;
  case 'vigilance':if(hp===max)n+=4;break;
  case 'phalanx':if(!ranged)n+=2;break;
  case 'brine':if(hp*2<=max)n+=2;break;
  case 'highwall':if(light)n+=3;break;
  case 'veilstep':if(!light)n+=1;break;
 }
 return n;
}

function school(id,name,description,perk,need,art,first,second,secret){
 const [key,title,cost,text]=art;
 const technique=([id,name,cost,description])=>({id,name,cost,description,type:'trait'});
 return {id,name,description,perk,need,secret,skills:[
  {id:key,name:title,cost,description:text,type:'active',uses:rites[key].uses},technique(first),technique(second)
 ]};
}
export const schools=[
 school('ranger','Fen Ranger','Watch the far bank. Pick off a wounded enemy before it reaches the crossing.',
  'Deal 2 extra damage from 4 or more tiles away.',[['warden',2]],
  ['reedshot','Reedshot',20,'Shoot a foe within 6 tiles for 8 damage, or 12 if wounded.'],
  ['keeneye','Keen Eye',24,'Deal 2 extra damage from at least 3 tiles away.'],
  ['skirmish','Opening Volley',16,'Deal 2 extra damage against foes at full HP.']),
 school('censer','Censer Keeper','Carry live coals through the shrine. Burn a hole in a tight formation.',
  'Ember and Processional Fire deal 3 extra damage.',[['cantor',2]],
  ['pyre','Processional Fire',26,'Hit a foe within 4 tiles for 7 damage and adjacent foes for 4. Ignite the target tile.'],
  ['incense','Sweet Incense',20,'Ember and Processional Fire deal 2 extra damage.'],
  ['coalheart','Last Coal',30,'At half HP or less, deal 3 extra damage.']),
 school('scribe','Rime Scribe','Write in frost across the channel. Stop a patrol in shallow water.',
  'Frost and Whiteout deal 3 extra damage.',[['cantor',2],['ranger',2]],
  ['whiteout','Whiteout',26,'Freeze a cross within 4 tiles. Deal 5 to the target, 9 if wet, and 3 to adjacent foes.'],
  ['rimebite','Rimebite',20,'Frost and Whiteout deal 2 extra damage.'],
  ['snowblind','Snow Blind',26,'Take 2 less damage from ranged attacks.']),
 school('mender','Field Mender','Bind your wounds and raise a lamp to guide the next spell.',
  'At half HP or less, take 3 less damage from attacks.',[['warden',3]],
  ['poultice','Lamplit Remedy',20,'Recover 12 HP, cure venom and light the lantern for 3 turns.'],
  ['fervour','Fervour',16,'Deal 2 extra damage at full HP.'],
  ['vigilance','Vigilance',32,'Take 4 less damage from attacks at full HP.']),
 school('lancer','Sun Lancer','Measure the length of the stair. Strike at the very end of your reach.',
  'Deal 2 extra damage at a distance of 2 or 3 tiles.',[['duelist',2]],
  ['sunpike','Sun Pike',28,'Strike within 3 tiles for 9 damage, or 14 at exactly 3 tiles.'],
  ['pointblank','Close Quarters',24,'Deal 2 extra damage to adjacent foes.'],
  ['phalanx','Phalanx',24,'Take 2 less damage from melee attacks.']),
 school('corsair','Quay Corsair','Find the gap in a shield line. Live to fight another tide.',
  'Deal 2 extra damage against wounded foes.',[['ranger',3],['duelist',2]],
  ['ransom','Salt Ransom',28,'Hit a foe within 3 tiles for 7 damage and recover 5 HP.'],
  ['cutpurse','Cutpurse',24,'Deal 3 extra damage against foes at half HP or less.'],
  ['brine','Brine',20,'At half HP or less, take 2 less damage from attacks.']),
 school('mason','Stone Mason','Raise the keystone. Stand at the mouth of the bridge.',
  'Take 3 less damage from melee attacks.',[['warden',4]],
  ['masonward','Bastion',28,'Ward against the next attack and light the lantern for 4 turns.'],
  ['mortar','Mortar',22,'Bash and counterattacks deal 3 extra damage.'],
  ['highwall','High Wall',32,'While the lantern is lit, take 3 less damage from attacks.']),
 school('dancer','Veil Dancer','Step between the bell strokes. Let the enemy close the circle.',
  'Deal 3 extra damage to adjacent foes.',[['duelist',4],['founder',2]],
  ['nightreel','Midnight Reel',40,'Deal 9 damage to every foe within 2 tiles. Ward yourself against the next attack.'],
  ['veilstep','Veiled Step',26,'Take 1 less damage from attacks while the lantern is dark.'],
  ['crescent','Crescent',32,'Deal 3 extra damage at a distance of exactly 2 tiles.'],
  {clue:'Hear the Drowned Bell fall.',trophy:'bell',verse:'At the broken bell, the duelist learns a second step.'}),
 school('stargazer','Star Witness','Align the brass circles. Call a fallen star to a far shore.',
  'While warded or carrying a lit lantern, deal 4 extra damage.',[['storm',3],['scribe',3]],
  ['polestar','Pole Star',44,'Hit a foe within 6 tiles for 12 damage and adjacent foes for 6.'],
  ['conjunction','Conjunction',36,'While warded, deal 4 extra damage.'],
  ['axis','Brass Axis',28,'Deal 2 extra damage with lightning and Pole Star.'],
  {clue:'Silence the Gilded Thresher.',trophy:'thresh',verse:'The oracle and the scribe read the same winter sky.'})
];
