// Mara tells this on the crossing home. Keep Vesna's last order for the
// Warden. This memory ends a few moments before “No Farther” begins.
export const chapters=[
 ['lesson','The map',[
  ['Mara','The first time I ruined a map, I was seven.'],
  ['Mara','I painted a little red house in the empty ring around the capital.'],
  ['Mara','Our teacher took out his knife and scraped it off.'],
  ['Mara','That night I drew it back in. With a garden.']
 ]],
 ['valley','The Fallow Crown',[
  ['Mara','In Varda, the river spends the winter asleep in the mountains.'],
  ['Mara','Come spring, all that snow has to go somewhere.'],
  ['Mara','So we leave a belt of earth around the city. No houses. No seed.'],
  ['Mara','The families who keep it bare draw grain from the palace.'],
  ['Mara','And the day we crown a queen, we put a little of that earth in her hair.']
 ]],
 ['vesna','The promise',[
  ['Mara','My mother, Queen Vesna, took me out there the spring I turned twelve.'],
  ['Vesna','Tell me, Mara. What do you see?'],
  ['Mara','Mud. As far as the eye could see.'],
  ['Vesna','There are ten thousand people asleep behind those walls.'],
  ['Vesna','That mud is keeping a promise to every one of them.'],
  ['Mara','We call it the Fallow Crown.']
 ]],
 ['engineer','Candle Row',[
  ['Mara','My name is Mara Venn. I was to be the next queen of Varda.'],
  ['Mara','What I wanted was to build things.'],
  ['Mara','I took a room on Candle Row, above a shop that sold lamp wicks.'],
  ['Mara','We were six apprentices to a stove. We ate like wolves.'],
  ['Mara','At twenty, I became the youngest engineer ever to sign a royal spillway.'],
  ['Mara','I made them let me turn the key myself.']
 ]],
 ['flood','The first night',[
  ['Mara','On the first night, the river came down Candle Row.'],
  ['Mara','I remember a bed floating past me, with the blankets still tucked in.'],
  ['Mara','I needed both hands for the bell rope. I held the key in my teeth.'],
  ['Mara','I can still taste the iron.'],
  ['Mara','I don’t remember hearing the bell.']
 ]],
 ['exile','Six winters',[
  ['Ana','Easy. Hold still for me. Just one more stitch.'],
  ['Mara','The court read out my sentence while the bandage was still wet.'],
  ['Mara','Exile.'],
  ['Mara','My mother died before I reached the frontier.'],
  ['Mara','For six winters, I drew that spillway from memory.'],
  ['Mara','Every time I put the water through it, Candle Row stayed dry.']
 ]],
 ['home','The crossing',[
  ['Mara','This morning I paid my fare on the boat that used to take me to school.'],
  ['Boatman','Still drawing houses where you shouldn’t?'],
  ['Mara','Just the one.'],
  ['Mara','You can see the east light at Glassfen from halfway across the fen.'],
  ['Mara','Every boat on the river steers by it.'],
  ['Boatman','There’s the shrine.'],
  ['Mara','Where’s the light?']
 ]]
];
export const lines=chapters.flatMap(([leaf,,parts])=>parts.map(([speaker,line],i)=>({
 id:'prologue-'+leaf+'-'+(i+1),leaf,speaker,line
})));
