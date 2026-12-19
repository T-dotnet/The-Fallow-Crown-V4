// One signal across four workshops. The final three fields are a single pursuit.
export const acts=[
 {act:4,name:'The Uncounted Ward',numeral:'IV',text:'The men who cut the palace out of white rock have no bell. When the river rises, no one will hear them.'},
 {act:5,name:'The Fallow Crown',numeral:'V',text:'One man still holds the river. Follow Dask from the granary bridge to the hinges of the dam.'}
];
const places=[
 ['quarry','Sunstone Quarry','The mason’s mark','earth','Break the three faults in order.',
  'Follow the numbered gold seams uphill. From a neighbouring tile, fracture the lit stone. The shock runs along its terrace. Shelter behind a buttress.',[
   ['Tovin','We counted every stone that left this pit. We never counted the people who stayed.'],
   ['Mara','There’s an aqueduct on this map. Right under us.'],
   ['Petar','We took it out last winter. Laid a speaking tube in the old bed.'],
   ['Mara','Can you get me to it?'],
   ['Petar','Three seams in the chalk. Break the low one first.']
  ]],
 ['rimeway','The Rimeway','Under the blue ice','ice','Open both sluices and reach the cutters.',
  'The two crossings freeze in turn. Opening a sluice holds that ice and frees the cutter on its bank. Reach each cutter before the thaw.',[
   ['Sela','Listen. Two taps on the west bank. Someone is still under there.'],
   ['Mara','What about the east bank?'],
   ['Sela','One. There it is again. I can hold the ice if you open the sluices.'],
   ['Mara','I’ll go first. Tap back so they know we’re coming.']
  ]],
 ['stormlift','Stormlift','A wire in the sky','storm','Charge three relays and ground the hoist.',
  'The copper spans conduct lightning. Prime all three relays, then touch the grounded hoist. Guard or leave the sparking wires before the pulse.',[
   ['Ivo','I can run a wire from the lift to the wheel.'],
   ['Mara','In range of those bows?'],
   ['Ivo','See the white stone? Their arrows fall a yard short of it.'],
   ['Mara','You’re sure?'],
   ['Ivo','I used to stand where they’re standing. Give me the coil.']
  ]],
 ['firebird','Lantern Gate','The keeper of the flame','fire','Defeat the phoenix of Lantern Gate.',
  'Break the wings to stop the burning wind. Guard to brace. While the phoenix circles, leave its dive path and strike the nests. A whole egg can bring the bird back.',[
   ['Petar','Look at the shadows. That isn’t the wheel turning.'],
   ['Mara','A firebird. She’s made a nest in the gate.'],
   ['Tovin','I watched her burn to ash when I was a boy. Right there on the stones.'],
   ['Petar','How long did she stay dead?'],
   ['Tovin','Long enough for an egg to crack.'],
   ['Mara','I count three. Get to the nests when she takes wing.'],
   ['Petar','Hurry. I’ve only got two knots left.']
  ]],
 ['rampart','Granary Bridge','I · The last account','earth','Break both shields. Drive Dask back.',
  'Shatter both supports and force Dask down to 88 HP. The damage will follow him inside the granary. The mark of the phoenix can be called once on this field.',[
   ['Dask','I brought you the hospital rolls. Every child who ate that bread. I know their names.'],
   ['Mara','Then tell me who lives in the quarry.'],
   ['Dask','The quarry is Crown land.'],
   ['Mara','You taught me to rule a page. A name on the left. A measure of grain on the right.'],
   ['Dask','I remember. You used to get ink on your chin.'],
   ['Mara','Find me a line for Petar. He cut the stone you’re standing on.'],
   ['Dask','I have no book for that.']
  ]],
 ['seedvault','The Seed Vault','II · A river of grain','ice','Pursue Dask. Send the ferries to safety.',
  'Cut both ferry ropes before Dask falls back at 39 HP. Each crew you save will help at the dam. The water rises through the low aisles.',[
   ['Tovin','If we cut the lines now, we can get them out with the seed corn.'],
   ['Dask','Leave the grain. You’ll swamp both boats.'],
   ['Tovin','I know what my boats will carry. How many sacks in that row?'],
   ['Dask','Thirty. The dry ones are on top.'],
   ['Mara','Get the crews aboard. Take what you can before the water reaches the ropes.']
  ]],
 ['daybreak','The Crown Dam','III · The open river','storm','Free the keystones and make Dask yield.',
  'Loosen the west and east keystones, then strip the Crown from Dask. Break an arm to silence its attacks. Watch for the flood beneath the central arch.',[
   ['Dask','Where will you put the river, Mara? I have nowhere left.'],
   ['Mara','The palace gardens. The ovens. Every street that answered.'],
   ['Dask','Add them up. You’re still six feet short.'],
   ['Sera','Mara, look down at the granary. They’re taking stones out of the foundations.'],
   ['Mara','I know those women. They were at the winter scales.'],
   ['Dask','Do they know how much wheat is in there?'],
   ['Sera','They counted it. They sent you the tally and asked for a hammer.'],
   ['Mara','Give me one too. We’re giving the river back its bed.']
  ]]
];
export const chapters=places.map(([id,title,subtitle,element,goal,tip,opening],i)=>({
 id,title,subtitle,element,goal,tip,act:i<4?4:5,number:i<4?i+1:i-3,opening,next:places[i+1]?.[0]
}));
// Village requests have their own seals. A contract cannot advance the
// story or change the health carried between the three battles with Dask.
export const contracts=[
 {id:'kiln',contract:true,act:4,number:0,element:'earth',title:'The Broken Kiln',subtitle:'Chalk Hollow',
  goal:'Rescue two apprentices and open the high vent.',
  tip:'Reach two of the three apprentices before the rockfalls. Watch the marked ground and vent the kiln by the end of round six.',
  opening:[['Sela','Three knocks. One from each of the stones.'],['Mara','They’re answering each other. Keep tapping, Sela. I’ll go in.']]},
 {id:'mooring',contract:true,act:5,number:0,element:'storm',title:'The Last Ferry',subtitle:'Ferry Steps',
  goal:'Load both carts and cast off.',
  tip:'Load the first cart by round three and both by round five. Release the ferry before the end of round six.',
  opening:[['Ivo','Katya’s turned the ferry round. She’s coming back for the families.'],['Mara','Those carts hold everything they own. Get them down to the quay.']]}
];
export const byId=id=>chapters.find(c=>c.id===id)??contracts.find(c=>c.id===id);
export const colours={earth:'#ecba76',ice:'#a0f1ff',storm:'#ceb7ff',fire:'#ff9465'};
export const names={earth:'Earth',ice:'Ice',storm:'Storm',fire:'Fire'};
export const title=id=>byId(id)?.title;
export const limits={rampart:88,seedvault:39,daybreak:1};
export const ending={
 kiln:[['Sela','I can hear them counting. Anya, Dima, Fedya.'],['Mara','Give Zlata her hammer. There’s a roof to put back on.']],
 mooring:[['Ivo','The last cart had an apple tree in it. Roots tied up in a shirt.'],['Mara','Ask Katya to save a cutting for Candle Row.']],
 quarry:[
  ['Petar','There. Hollow bronze. The sound goes all the way to the lift.'],
  ['Mara','Who’s at the other end?'],
  ['Petar','Two of my cutters. One on each bank of the millrace.'],
  ['Mara','When did you last hear from them?'],
  ['Petar','Just before the ice came down.']
 ],
 rimeway:[
  ['Sela','That was both of them. I can feel their feet on the ice.'],
  ['Petar','Have you got a book on you?'],
  ['Sela','It’s full of recipes for frostbite.'],
  ['Petar','Turn it over. We’ll start the bell roll at the back.'],
  ['Sela','Go on, then. Give me their names.']
 ],
 stormlift:[
  ['Ivo','One thread of copper and the whole cliff can hear us.'],
  ['Mara','Your hand’s bleeding.'],
  ['Ivo','I cut the rope at Candle Row. It took one arrow.'],
  ['Mara','And how many times have you spliced this wire?'],
  ['Ivo','Four. There’s one bare hook on the wheel. I can make it five.']
 ],
 firebird:[
  ['Petar','Six. When that wheel strikes again, the water comes for us.'],
  ['Mara','Ivo’s got the wire on. Where’s the bell?'],
  ['Tovin','Little Hen, old girl. One more crossing.'],
  ['Petar','You’re giving us your shield?'],
  ['Tovin','Hang her by the rim, right in the mouth of the tube.'],
  ['Mara','Now, Petar.'],
  ['Sera','Up at the palace, every cup on the council table jumped.'],
  ['Petar','It’s been a long time since the sixth stroke.'],
  ['Mara','You stopped the wheel.'],
  ['Tovin','Look at the water on the steps. The river’s still rising.']
 ],
 rampart:[
  ['Dask','They came to me with empty bowls. What would you have told them?'],
  ['Mara','That the people in the pit were hungry too.'],
  ['Dask','I have enough flour to feed this city till harvest.'],
  ['Mara','Then help me find somewhere else for the water.'],
  ['Dask','You had the crown for an hour. You could have taken any street in Varda.'],
  ['Mara','Sera, get me a slate for every ward.'],
  ['Sera','What do I put on them?'],
  ['Mara','How much ground can you clear by dawn? Leave room for an answer.']
 ],
 seedvault:[
  ['Sera','The palace gave us the gardens. The bakers offered the ovens. Three streets said no.'],
  ['Mara','Then strike those streets off the list.'],
  ['Sera','The orchard wants an hour to take cuttings.'],
  ['Mara','How long until the water reaches them?'],
  ['Sera','An hour, if we open the palace gates first.'],
  ['Mara','Send word. Tell them to start with the pears.']
 ],
 daybreak:[
  ['Dask','How many sacks did we lose?'],
  ['Mara','I can’t see the granary doors.'],
  ['Sera','At dawn the doors went downstream. For one bright hour the river ran gold with wheat.'],
  ['Mara','The hospital beds. How close did it come?'],
  ['Sera','Two steps. Ana’s sitting on the top one with her shoes off.'],
  ['Dask','Here. Take my book.'],
  ['Sera','It’s all flour and barley. There’s half a page left.'],
  ['Mara','Turn it over. We’ll start at the back.'],
  ['Sera','What shall I put down?'],
  ['Mara','Write down every house. Start in the quarry.']
 ]
};
