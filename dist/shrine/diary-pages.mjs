// A page can circulate only after its own encounter. Locked index rows, search,
// related links and picture URLs all use the same spoiler-safe projection.
import {chapters,town} from './chronicle.mjs';
import {winterRoute,contracts} from './winter-story.mjs';
import {winterTown} from './winter-index.mjs';
import {bosses,patrol,unlockedPages} from './diary-progress.mjs';

export const sections=[
 {id:'cutscenes',name:'Cutscenes',sign:'play'},
 {id:'enemies',name:'Enemies',sign:'enemy'},
 {id:'bosses',name:'Bosses',sign:'crown'},
 {id:'biomes',name:'Biomes',sign:'leaf'}
];
const badges={mire:'spear',extra:'arrow',thorn:'charge'};
const roles={mire:'Vanguard',extra:'Archer',thorn:'Beast'};
const cities={glassfen:{id:'reedmarket',title:town.name,act:1},bell:{id:'loafbridge',title:winterTown.name,act:2}};
const art=name=>'./shrine/art/diary/'+name+'.webp';
export const actName=n=>'Act '+(n===2?'II':'I');

// Small notes on the obverse of the scene miniatures. The codas are
// independent pages. No line on an opening leaf assumes the battle is won.
const memories={
 'glassfen-in':'The boatman handed me the ash pole. He had cut a notch in it every year I grew. My thumb went straight to the last one.',
 'glassfen-out':'Tovin said my name, and for a moment I was on the quay again, counting the lights of Reedmarket with him.',
 'ford-in':'Once I stamped my seal on a heel of bread to make Tovin laugh. It looked just as much at home there as it does on those orders.',
 'ford-out':'Sera lent me her straightedge. From the tip of my signature to the first roof in the water was the breadth of a nail.',
 'ferry-in':'From the far bank the channel looks wide enough for a fleet. I drew it on Tovin’s palm. We have the width of his little finger.',
 'ferry-out':'The little girl took off her shoes and stood against the door. Tovin held the blade flat to mark her height beside her brother’s.',
 'archive-in':'Sera taught me to lift wet paper by its corners. This morning she gave me her dry gloves. I never thought to ask what she would wear.',
 'archive-out':'On the seventh line I found our house. I could smell the hot wax from the shop downstairs and hear the wick maker singing.',
 'kiln-in':'At school they let us speak into the clay. I said my name. I carried it home in my pocket and never dared break it.',
 'kiln-out':'Oran used to tap the desk twice before he gave us a sum. I heard both taps in the clay before he spoke.',
 'gate-in':'The wheel has two hundred teeth. I counted them one summer while Mother met the engineers. I was much too young to be invited in.',
 'gate-out':'I fell on the basilica steps when I was five. Mother put my little hand flat against hers and counted all my fingers.',
 'bell-in':'When I was ill, she would sit beside my bed and stir the broth until I opened my mouth. I know that hand. I know it even in stone.',
 'bell-out':'She drew one breath. I had a whole speech ready for her and in the space of that breath I was six years old again.',
 'scales-in':'I took the two deeds to the window and held them up together. One field. Two very different ways to go hungry.',
 'scales-out':'Ana showed me how to slip the point of a needle under the crown. Three stitches and the whole thing came away in her hand.',
 'furrow-in':'Every survey I ever signed put a blue wash over this valley. I have a grain of wheat in my boot.',
 'furrow-out':'I ran a finger over the cuts in the post. For each one I could name the town where I had spent that winter.',
 'orchard-in':'Ripe enough to split the skin, and a quiet orchard. Where I grew up you could hear the birds in the trees from three streets away.',
 'orchard-out':'Sera put her finger on Candle Row and mine on the granary. We followed the money until our hands met in the orchard.',
 'weir-in':'There’s a ring in the wall polished bare along one edge. Give a rope enough winters and it will draw you a map of the river.',
 'weir-out':'Tovin tied a knot for me the way his grandfather taught him. It settled into the groove so neatly I hated to undo it.',
 'mill-in':'I counted the turns between each glimpse of the red seal. On the fifth I caught myself holding my breath.',
 'mill-out':'Mother always closed the loops of her letters twice. Even with the ink running I could make out the little knot in the word famine.',
 'letter-in':'The paymaster keeps a clean desk. My first day as an apprentice I was told you could judge a man by that.',
 'letter-out':'I turned the page by the other corner. Sera had to remind me to breathe before I blew away the print in the flour.',
 'rope-in':'Ivo knows every perch along this gorge. He points out the clear shots with two fingers. I’ve seen that small gesture all winter.',
 'rope-out':'My mother’s death certificate was dated the day after the order for the mould. I made Sera read me both dates again.',
 'thresh-in':'The gears took up the slack one by one. Beside me Ivo folded the paper smaller and smaller until it fitted inside his fist.',
 'thresh-out':'I took the watch alone. At first light I cut a fresh nib and made two lines. His hand shook a little. Mine shook more.',
 'honey-in':'Borin took my mitten off and set my knuckles against the wood. I felt the bees answer long before I heard them.',
 'honey-out':'I asked Borin the going rate for a good latch. He held his hands a jar’s width apart and then, very slowly, moved them wider.',
 'saltroad-in':'Zora’s flags were still flying on the ridge. Down in the hollow the cart tracks were filling with snow as fast as we could walk.',
 'saltroad-out':'Six bakers, each with his own little shovel. I stood in the doorway and let the heat of the ovens melt the snow in my hair.',
 'gorge-in':'I tried to strike a match in the lee of my cloak. Tovin cupped his hands around mine and told me to count the gusts.',
 'gorge-out':'We sat with our boots over the edge. From up there you could see the two fires in the water come apart with every stroke of an oar.'
};

// These phrases replace undiscovered names and illustrations. They describe
// places on the road, never the character waiting there or a plot revelation.
const signs={
 glassfen:'An unlit beacon',ford:'A crossing of alder roots',ferry:'A gap in the wall',
 archive:'Salt on the tide',kiln:'Smoke above the steps',gate:'Teeth of the wheel',
 bell:'Below the rose windows',scales:'Tracks in the snow',furrow:'Over the stubble',
 orchard:'Branches heavy with fruit',weir:'A sheet of ice',mill:'The water runs red',
 letter:'A garden under glass',rope:'Bridges in the mist',thresh:'The turning floor',
 honey:'Almond blossom',saltroad:'A trail of chalk',gorge:'A light in the gorge',
 reedmarket:'A harbour on chains',loafbridge:'Chimneys in winter'
};
const stage=(act,index,contract)=>actName(act)+' · '+(contract?'Contract ':'Battle ')+(index+1);
const time=seconds=>{
 const t=Math.max(0,Math.floor(Number(seconds)||0));
 return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
};

export function catalogue(films=[]){
 const pages=[];
 const filmMap=new Map(films.map(f=>[f.id,f]));
 function add(chapter,index,act,contract=false){
  const {id:battle,title:site,location}=chapter;
  const route=stage(act,index,contract);
  const reach=contract?'Take contract '+(index+1)+' at The Crooked Loaf in Act II.':
   'Enter battle '+(index+1)+' of '+actName(act)+'.';
  const base={battle,act,route,site,location,reach,clue:signs[battle]};
  const boss=bosses.includes(battle);
  function movie(phase){
   const id=battle+'-'+phase,film=filmMap.get(id);
   if(!film)return;
   const after=phase==='out';
   pages.push({...base,id,section:'cutscenes',title:film.title,sign:'play',
    kind:after?'After the battle':boss?'Before the battle':'Opening scene',duration:time(film.duration),
    src:film.poster||art(battle),position:film.position||'50% 45%',lore:memories[id],
    reach:after?(contract?'Complete contract '+(index+1)+' at The Crooked Loaf in Act II.':'Win battle '+(index+1)+' of '+actName(act)+'.'):reach,
    clue:after?'After the battle':signs[battle]});
  }
  movie('in');
  movie('out');
  if(boss){
   pages.push({...base,id:battle+'-boss',section:'bosses',title:site,kind:'Boss',sign:'crown',src:art(battle)});
  }else for(const role of patrol){
   const id=battle+'-'+role;
   pages.push({...base,id,section:'enemies',kind:roles[role],sign:badges[role],
    clue:roles[role]+' · '+signs[battle],src:art(id)});
  }
  pages.push({...base,id:battle,section:'biomes',title:site,kind:contract?'Contract':'Battlefield',sign:'leaf',src:art(battle)});
  const city=cities[battle];
  if(city)pages.push({...city,battle,section:'biomes',kind:'Village',sign:'home',site:city.title,src:art(city.id),
   route:actName(city.act)+' · Village',clue:signs[city.id],
   reach:battle==='glassfen'?'Win the first battle at Glassfen.':'Win the last battle of Act I.'});
 }
 chapters.forEach((c,i)=>add(c,i,1));
 winterRoute.forEach((c,i)=>add(c,i,2));
 contracts.forEach((c,i)=>add(c,i,2,true));
 return pages;
}

// The separate New Game film precedes the chapter reels. It has no battle
// of its own and must never stand in for Glassfen's opening.
export function campaignPages(films){
 return [{
  id:'prologue',battle:'prologue',act:1,route:'Prologue',site:'Varda',section:'cutscenes',
  title:'A House in the Ring',kind:'Prologue',sign:'play',duration:'2:49',
  src:'/prologue/home.webp',position:'48% 50%',clue:'A mark in red ink',
  reach:'Watch the prologue in a new game or reach Glassfen.',
  lore:'His knife left a little hollow in the paper. I could shut my eyes and find my way home with just the tip of my finger.'
 },...catalogue(films)];
}

export function projectPages(pages,record,notes){
 const found=unlockedPages(record);
 return pages.map(page=>{
  const {id,battle,act,section,route,sign,kind,clue,reach}=page;
  if(!found.has(id))return {id,battle,act,section,route,sign,kind,title:clue,reach,found:false,unread:false,pinned:false};
  const annotation=section==='enemies'?notes.enemies[id]:
   section==='bosses'?notes.giants[battle]:section==='biomes'?notes.places[id]:null;
  return {...page,...annotation,title:annotation?.name||page.title,found:true,unread:!record.read.includes(id),
   pinned:record.pinned.includes(id),won:record.victories.includes(battle)};
 });
}

export function tally(pages){
 return {total:pages.length,found:pages.filter(p=>p.found).length,unread:pages.filter(p=>p.unread).length};
}

export function selectPages(pages,{section='all',act=0,filter='all',query=''}={}){
 const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return pages.filter(p=>{
  if(section!=='all'&&p.section!==section||act&&p.act!==act)return false;
  if(filter==='new'&&!p.unread||filter==='pinned'&&!p.pinned||
     filter==='found'&&!p.found||filter==='locked'&&p.found)return false;
  if(!words.length)return true;
  const text=[p.title,p.kind,p.route,p.site,p.biome,p.location,p.lore,p.tactic,p.reach,
   ...(p.parts||[]).flatMap(part=>[part.name,part.tactic])].join(' ').toLowerCase();
  return words.every(word=>text.includes(word));
 });
}
