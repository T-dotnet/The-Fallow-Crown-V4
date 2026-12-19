// One signal across four workshops. The final three fields are a single pursuit.
export const acts=[
 {act:4,name:'The Uncounted Ward',numeral:'IV',text:'The men who cut the palace out of white rock have no bell. When the river rises, no one will hear them.'},
 {act:5,name:'The Fallow Crown',numeral:'V',text:'One man still holds the river. Follow Dask from the granary bridge to the hinges of the dam.'}
];
const places=[
 ['quarry','Sunstone Quarry','The mason’s mark','earth','Break the three faults in order.',
  'Follow the numbered gold seams uphill. From a neighbouring tile, fracture the lit stone. The shock runs along its terrace. Shelter behind a buttress.',
  'Tovin','We counted every stone that left this pit. We never counted the people who stayed.',
  'Petar','If you mean to give us a voice, start with the wire buried under there.'],
 ['rimeway','The Rimeway','Under the blue ice','ice','Open both sluices and reach the cutters.',
  'The two crossings freeze in turn. Opening a sluice holds that ice and frees the cutter on its bank. Reach each cutter before the thaw.',
  'Sela','Listen. Two taps on the west bank. Someone is still under there.',
  'Mara','Turn the sluice. Give me a moment on the ice.'],
 ['stormlift','Stormlift','A wire in the sky','storm','Charge three relays and ground the hoist.',
  'The copper spans conduct lightning. Prime all three relays, then touch the grounded hoist. Guard or leave the sparking wires before the pulse.',
  'Ivo','The wire runs straight to the high wheel. For once I wish the sky were empty.',
  'Petar','Three hooks. Take the charge off each one, then bring the lift home.'],
 ['firebird','Lantern Gate','The keeper of the flame','fire','Defeat the phoenix of Lantern Gate.',
  'Break the wings to stop the burning wind. Guard to brace. While the phoenix circles, leave its dive path and strike the nests. A whole egg can bring the bird back.',
  'Petar','Look at the shadows. That isn’t the wheel turning.',
  'Mara','The firebird has a nest in the gate. Three eggs. No one stand beneath those wings.'],
 ['rampart','Granary Bridge','I · The last account','earth','Break both shields. Drive Dask back.',
  'Shatter both supports and force Dask down to 88 HP. The damage will follow him inside the granary. The mark of the phoenix can be called once on this field.',
  'Dask','I brought you the hospital rolls. Every child who ate that bread. I know their names.',
  'Mara','Then tell me who lives beneath the quarry.'],
 ['seedvault','The Seed Vault','II · A river of grain','ice','Pursue Dask. Send the ferries to safety.',
  'Cut both ferry ropes before Dask falls back at 39 HP. Each crew you save will help at the dam. The water rises through the low aisles.',
  'Tovin','If we cut the lines now, we can get them out with the seed corn.',
  'Mara','People first. We still have time.'],
 ['daybreak','The Crown Dam','III · The open river','storm','Free the keystones and make Dask yield.',
  'Loosen the west and east keystones, then strip the Crown from Dask. Break an arm to silence its attacks. Watch for the flood beneath the central arch.',
  'Dask','Where will you put the river, Mara? I have nowhere left.',
  'Mara','The gardens. The ovens. Every street that answered. Let it have its bed.']
];
export const chapters=places.map(([id,title,subtitle,element,goal,tip,one,line,two,reply],i)=>({
 id,title,subtitle,element,goal,tip,act:i<4?4:5,number:i<4?i+1:i-3,opening:[[one,line],[two,reply]],next:places[i+1]?.[0]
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
 quarry:[['Petar','There. Hollow bronze. The sound goes all the way to the lift.'],['Mara','Bring me the end of it.']],
 rimeway:[['Sela','That was both of them. I can feel their feet on the ice.'],['Petar','Until today there were no names on the bell roll. Start with theirs.']],
 stormlift:[['Ivo','One thread of copper and the whole cliff can hear us.'],['Mara','Keep the line open. I’ll take it across the gate.']],
 firebird:[['Tovin','Put the rim of my shield against the tube. Strike it, Petar.'],['Sera','At the palace every cup on the council table jumps. The wheel stops. The river keeps rising.']],
 rampart:[['Dask','They came to me with empty bowls. What would you have told them?'],['Mara','That the people in the pit were hungry too.']],
 seedvault:[['Sera','The palace gave us the gardens. The bakers offered the ovens. Three streets said no.'],['Mara','Then strike those streets off the list.']],
 daybreak:[['Sera','At dawn the doors went downstream. For one bright hour the river ran gold with wheat.'],['Mara','Write down every house. Start in the quarry.']]
};
