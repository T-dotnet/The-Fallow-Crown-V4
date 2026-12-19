// Picture coordinates are world anchors or rig sockets, then a rise, width
// at 16:9, yaw, pitch and optional offset from the optical centre. Follow
// the moving parts themselves, even while the two machines recoil.
const bell={
 title:'The Mouth of Bronze',
 cast:{mara:['F7',3.08]},
 shots:[
  {duration:3.4,from:[[.32,.37,.31],0,6.1,-.28,.19],to:[[0,2.88,-1.62],0,12.7,-.08,.14],machine:'rise',cue:'weather'},
  {duration:3.9,line:0,from:['mara',1.04,2.63,2.58,.08,-.09],to:['mara',1.23,1.32,2.78,.045,-.06],act:{mara:'reach'}},
  {duration:5.7,line:1,from:['face',.23,4.95,-.35,.105],to:['face',.06,2.49,.045,.04],machine:'toll',cue:'toll',ring:'halo'},
  {duration:2.55,from:['hammer',.1,4.74,-.62,.31],to:[[-1.59,1.27,1.58],.18,7.2,-.18,.216],machine:'slam',cue:'slam',ring:'impact',act:{mara:'guard'}},
  {duration:2.5,from:['censer',.65,5.74,-.45,.29],to:['flame',-.12,4.94,-.157,.13],machine:'incense',cue:'incense',ring:'flame'},
  {duration:5.4,line:2,from:['halo',-.52,6.4,.15,.148],to:['heart',.1,3.98,-.19,.17],machine:'judgment',cue:'judgment',ring:'heart'},
  {duration:3.45,from:[[.1,2.25,-.11],0,8.35,-.67,.106],to:[[0,2.91,-.86],0,13.7,-.211,.159],act:{mara:'guard'},cue:'guard',fit:.78}
 ]
};
const breath={
 title:'A Single Breath',
 cast:{mara:['F6',3.08]},
 shots:[
  {duration:3.6,from:[[.09,2.22,-1.86],0,6.12,.34,.199],to:[[0,.16,.29],0,4.17,-.23,.43],machine:'ruin',ring:'water',cue:'ruin'},
  {duration:4.4,from:['mara',1.16,1.61,3.59,.05,.106],to:['mara',1.24,1.16,3.34,.04,.05],
   line:['Mara','Six years. I’d forgotten the sound of her drawing breath.'],act:{mara:'lower'}},
  {duration:4.8,line:0,from:[[0,1.06,.08],0,6.4,-1.03,.1],to:['icon',.08,3.62,-.528,.075],relic:'ascend',ring:'icon',cue:'lantern',fit:.622},
  {duration:3.85,line:1,from:['mara',1.02,2.72,2.1,.07,-.12],to:['mara',1.19,1.55,2.62,.09,-.08],act:{mara:'reach'},relic:'icon'},
  {duration:4.68,line:2,from:['icon',.11,2.73,.145,.05],to:['icon',.1,1.82,-.091,.02],relic:'icon',hide:['mara']},
  {duration:4.55,from:[[0,1.51,.91],0,5.35,-1.14,.127],to:[[0,.74,.66],0,7.29,-.47,.533],relic:'sink',act:{mara:'bow'},ring:'water',cue:'wade'}
 ]
};
const thresh={
 title:'The Hungry Wheel',
 cast:{mara:['H10',3.02],archer:['G10',1.97]},
 shots:[
  {duration:3.37,from:[[.19,.21,1],0,4.52,.46,.58],to:['heart',.03,5.51,-.196,.128],cue:'plank'},
  {duration:4.03,line:0,from:['archer',.93,2.5,2.82,.12,.143],to:['archer',1.158,1.35,2.206,.071,.061],act:{archer:'lower'},relic:'slip',clip:2.2},
  {duration:4.1,line:1,from:['mara',1.226,1.521,3.69,.048,.095],to:['mara',1.065,2.66,3.97,.108,.12],act:{mara:'turn'},cue:'guard'},
  {duration:2.94,from:['face',.08,3.93,.167,.16],to:['face',-.59,9.78,-.108,.04],machine:'toll',ring:'face',cue:'toll'},
  {duration:2.53,from:[[-4,2.07,-.73],0,4.95,-.565,.236],to:[[-.67,1.39,.38],0,9.49,-.103,.258],machine:'slam',ring:'impact',cue:'slam'},
  {duration:2.35,from:['censer',.06,3.46,.301,.188],to:['censer',.07,5.73,.008,.23],machine:'incense',ring:'censer',cue:'incense'},
  {duration:6.62,line:2,from:[[0,3.41,-3.49],0,15.1,-.126,.165],to:['heart',.175,3.75,.285,.215],machine:'judgment',ring:'heart',cue:'judgment'},
  {duration:3.48,from:[[.218,2.94,-1.21],0,10.48,.523,.171],to:[[0,3.18,-2.16],0,15.18,.124,.195],act:{mara:'guard',archer:'draw'},cue:'arrow',fit:.83}
 ]
};
const ink={
 title:'Under My Name',
 cast:{mara:['H9',-1.11],archer:['F9',1.17]},
 shots:[
  {duration:3.8,from:['heart',.04,4.65,.294,.175],to:[[0,1.068,-1.52],0,11.06,-.164,.357],machine:'ruin',ring:'water',cue:'ruin'},
  {duration:5.61,line:0,from:['archer',.97,3.38,.14,.123,-.168],to:['archer',1.15,1.52,.788,.056,-.065],act:{archer:'lower'},relic:'slip'},
  {duration:3.46,from:['rope',-.19,2.41,.577,.232],to:['rope',.268,2.73,.13,.166],relic:'warning',cue:'arrow',ring:'rope'},
  {duration:4.02,line:1,from:['mara',1.065,2.34,-.099,.116,.167],to:['mara',1.26,1.05,-.534,.039,.096],act:{mara:'scar'}},
  {duration:4.77,line:2,from:['archer',1.175,1.49,.993,.129,-.054],to:['archer',1.08,2.32,.47,.235,-.119],act:{archer:'bow'}},
  {duration:3.65,line:3,from:[[-1,1.53,3],0,5.11,.073,.118],to:['mara',1.07,3.59,-.34,.22,.11],act:{mara:'turn',archer:'bow'},fit:.79},
  {duration:4.24,from:['mara',1.072,2.86,2.03,.22,-.06],to:[[0,1.159,.27],0,10.87,.275,.267],hide:['archer'],cast:{mara:['H9',3.05]},act:{mara:'watch'},relic:'watch',cue:'weather'},
  {duration:3.41,line:4,from:['ledger',.09,1.587,-.619,.413],to:['ledger',.056,1.139,-.161,.795],relic:'page',cue:'plank'},
  {duration:4.12,line:5,from:['mara',1.236,1.34,-.676,.073,.06],to:['mara',1.14,2.27,-.119,.129,.15],act:{mara:'nod',archer:'lower'},relic:'dawn'},
  {duration:5.56,from:['ledger',.04,.968,.193,1.225],to:['ledger',.039,1.76,-.123,1.068],relic:'sign',cue:'lantern'}
 ]
};
export const bossFilms={'bell-in':bell,'bell-out':breath,'thresh-in':thresh,'thresh-out':ink};
