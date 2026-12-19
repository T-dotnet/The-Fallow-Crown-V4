// The Price of Bread. Seven discoveries and three separate commissions.
// Dialogue lives with the chapter. Cuts can be moved around a finished
// performance without moving a subtitle or splitting a word.
import {takes} from './winter-timing.mjs';

const pause=(duration,from,to,action={})=>({duration,from,to,...action});
const over=(line,from,to,action={})=>({line,from,to,...action});
const heights={mara:1.18,archer:1.16,healer:1.09,guard:1.24,smith:1.16,scout:1.13};
// A close single is always taken from the same side of the two actors.
// Leave looking room on the opposite third. Avoid the other actor's
// shoulder crossing the face in a narrow phone crop.
function face(line,who,yaw,verb,opening,closing,side,opts={}){
 const h=heights[who],out=closing>opening;
 return over(line,[who,h-(out?.012:.092),opening,yaw-.125*side,.114,side*.117],
  [who,h-(out?.138:0),closing,yaw+.12*side,.063,side*.078],
  {act:{[who]:verb},clip:1.28,fit:.6,...opts});
}
function film(id,title,cast,shots){
 const dialogue=takes[id];
 for(const shot of shots)if(shot.line!=null)shot.duration=dialogue[shot.line];
 return [id,{title,cast,shots}];
}
const pan=[-1.026,2.52,-5.711],press=[3.715,2.932,-5.956],seal=[4,2.063,-4.292];
const ring=[5.5,1.749,-4.76],wheel=[0,1.761,-5.258],river=[-.898,2.107,-5.466];
const decree=[-5.338,1.546,-3.286],rents=[5.338,1.546,-3.286],bell=[3.746,4.77,-6.474];
const sail=[-7.613,.994,4.223];
const cuts=[
 film('scales-out','Unpicked Stitches',{healer:['F7',-.86],mara:['G8',-1.744]},[
  pause(2.38,[pan,.12,3.64,-.46,.27],[pan,0,1.57,-.13,.42],{cue:'plank'}),
  face(0,'healer',-.33,'lower',2.66,1.54,-1),
  face(1,'mara',-.96,'turn',1.94,1.64,1),
  face(2,'healer',-.63,'nod',1.52,2.48,-1),
  pause(2.18,['E7',.26,2.43,.49,.31],['F7',.68,5.44,.21,.48],{act:{mara:'lower'}})
 ]),
 film('furrow-out','The Sixth Cut',{mara:['H3',.89],healer:['I3',-.95]},[
  pause(2.42,['H2',.78,6.63,.31,.19],['H2',.2,3.41,-.14,.35],{cue:'weather'}),
  face(0,'mara',.35,'reach',2.56,1.63,-1),
  face(1,'healer',-.48,'lower',1.81,2.66,1),
  pause(2.63,['H3',.8,4.56,.33,.21],[[-.38,2.48,-5.66],0,10.36,.08,.36])
 ]),
 film('orchard-out','Where the River Ran',{mara:['K3',.69]},[
  pause(2.26,[seal,.012,1.17,.37,.39],[seal,.08,2.12,.17,.25],{cue:'plank'}),
  over(0,[press,-.15,2.55,.29,.21],[press,.19,6.22,-.18,.16]),
  face(1,'mara',.26,'turn',2.4,1.45,-1),
  pause(2.73,['K3',.88,3.82,.08,.37],['K3',.21,9.83,-.63,.71],{act:{mara:'watch'},cue:'weather'})
 ]),
 film('weir-out','A Place to Tie a Boat',{guard:['M3',1.03],mara:['N3',-.87]},[
  pause(2.18,[river,.36,8.52,-.23,.29],[river,0,5.41,.25,.16],{cue:'wade'}),
  face(0,'guard',.65,'lower',2.62,1.74,-1),
  pause(1.66,[ring,.06,2.07,.32,.2],[ring,.02,1.24,-.23,.12],{cue:'plank'}),
  face(1,'mara',-.46,'watch',1.5,2.66,1),
  pause(2.92,['M3',.56,4.2,.19,.44],['F8',.11,8.71,-.25,.59],{cue:'wade'})
 ]),
 film('mill-out','Vesna’s Hand',{mara:['E3',-.38]},[
  pause(2.23,[wheel,.12,4.63,.41,.12],[wheel,0,2.85,.08,.15],{cue:'plank'}),
  over(0,[[-2.612,1.553,-5.033],0,3.4,-.3,.17],[[-3.974,4.389,-5.554],-.4,6.77,.13,.27]),
  face(1,'mara',-.05,'reach',2.86,1.52,1),
  pause(2.16,['E3',1.12,1.39,-.33,.08],['E3',.93,3.2,-.72,.24],{act:{mara:'lower'}})
 ]),
 film('letter-out','A Thumbprint of Flour',{mara:['L3',.41]},[
  pause(1.88,[decree,.07,2.8,.34,.46],[decree,0,1.17,.02,.62],{cue:'plank'}),
  over(0,[decree,.12,1.45,-.15,.49],[decree,.24,4.85,.13,.2]),
  face(1,'mara',.02,'lower',2.32,1.55,-1),
  over(2,[rents,.047,2.27,-.27,.49],[rents,.027,1.12,.09,.78],{cue:'plank'}),
  pause(2.22,['L3',1.11,1.71,.29,.085],['L3',1.16,2.11,.53,.067],{act:{mara:'turn'}})
 ]),
 film('rope-out','The Next Day',{mara:['M3',-.66],archer:['L3',.18]},[
  pause(2.21,[bell,.12,2.5,.2,.08],[bell,.21,5.86,-.13,.16],{cue:'weather'}),
  over(0,['L3',.43,5.48,-.33,.32],['archer',1.02,2.64,-.47,.096],{act:{archer:'lower'}}),
  face(1,'mara',-.13,'turn',2.18,1.65,1),
  face(2,'mara',-.36,'lower',1.58,2.81,1,{act:{mara:'lower',archer:'turn'}}),
  pause(2.56,[bell,.04,1.93,-.12,.19],[bell,-.33,6.9,.31,.15])
 ]),
 film('honey-in','The Ones That Answer',{smith:['F10',.96],mara:['G10',-.94]},[
  pause(2.72,['G2',1.14,7.86,.42,.23],['G2',.55,2.42,-.22,.18],{cue:'weather'}),
  face(0,'smith',.47,'nod',3.12,1.96,-1),
  face(1,'mara',-.42,'watch',2.03,1.66,1),
  face(2,'smith',.7,'warn',1.92,2.7,-1),
  pause(2.4,['C5',.33,1.61,.25,.24],['C5',.45,4.42,.57,.5],{cue:'plank'})
 ]),
 film('honey-out','A Very Good Latch',{smith:['D6',1.04],mara:['E6',-.92]},[
  pause(1.97,['C5',.24,3.61,.34,.39],['D6',.68,4.88,.17,.27]),
  face(0,'smith',.38,'watch',2.83,1.91,-1),
  face(1,'mara',-.37,'turn',2.36,1.71,1),
  face(2,'smith',.61,'nod',1.84,2.23,-1),
  pause(2.08,['D6',.84,4.13,.33,.16],['E6',.95,5.76,.08,.23],{act:{mara:['walk','F6'],smith:'turn'},cue:'move'})
 ]),
 film('saltroad-in','Flags in the Salt',{scout:['C8',-.74],mara:['B8',.78]},[
  pause(2.76,['B7',.53,2.79,-.3,.29],['F7',.19,9.36,.19,.47],{cue:'plank'}),
  face(0,'scout',-.28,'warn',3.18,1.75,1),
  face(1,'mara',.44,'nod',1.59,2.46,-1),
  pause(2.33,['B7',.65,4.81,-.26,.18],['C8',.54,5.13,-.64,.32],{act:{scout:['walk','D8'],mara:'turn'},cue:'move'})
 ]),
 film('saltroad-out','The Ovens Are Lit',{scout:['N5',-.29],mara:['O5',-.95]},[
  pause(2.32,['O4',.37,4.54,-.57,.26],['O4',.64,2.46,-.22,.13],{cue:'lantern'}),
  face(0,'scout',.26,'turn',2.04,1.65,-1),
  face(1,'mara',-.5,'nod',1.71,2.34,1),
  pause(3.46,['N5',.86,4.3,-.32,.24],['N4',1.15,10.99,.34,.39],{cue:'weather'})
 ]),
 film('gorge-in','Five Turns of the Watch',{guard:['G10',.89],mara:['H10',-.96]},[
  pause(2.96,['D4',1.78,4.67,.28,.22],['D4',.79,9.27,-.23,.45],{cue:'weather'}),
  over(0,['L4',1.72,5.33,-.33,.24],['H7',1.2,13.56,.12,.47]),
  face(1,'mara',-.46,'turn',2.13,1.61,1),
  face(2,'guard',.54,'warn',2.78,1.91,-1),
  pause(2.14,[sail,.23,3.06,-.39,.09],[sail,0,5.78,.22,.28],{cue:'wade'})
 ]),
 film('gorge-out','Leave the Lights Burning',{archer:['D5',.93],mara:['E5',-.72]},[
  pause(2.38,['D4',1.69,2.7,.3,.15],['D4',1.43,5.83,-.37,.23],{cue:'lantern'}),
  face(0,'archer',.42,'watch',2.81,1.78,-1),
  face(1,'mara',-.28,'nod',1.51,2.25,1),
  pause(3.92,[sail,.14,3.75,.34,.29],[sail,.18,8.32,-.24,.36],{cue:'wade'})
 ])
];
export const winterFilms=Object.freeze(Object.fromEntries(cuts));
