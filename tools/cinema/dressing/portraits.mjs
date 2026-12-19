// Public catalogue. Both the browser and the export read this exact list.
export const jobs=[
 ['warden','Crown Warden','Rally','A scarlet scarf flies free of the blue shoulder plates. The gold sun on Mara’s shield faces the crossing.'],
 ['cantor','Vesper Cantor','Sunburst','A turquoise cord frames the opening of the ivory hood. Twin bands of enamel run from shoulder to waist.'],
 ['duelist','Ash Duelist','Lunge','Two lengths of silk trail from the knot in her hair. The sword arm is bare above the bracer.'],
 ['storm','Tempest Oracle','Tempest','Silver spires rise from a high indigo collar. A fork of lightning climbs each side of the coat.'],
 ['saint','Icon Saint','Sanctuary','A halo of fine gold rays crowns the white mantle. A miniature triptych hangs open at the heart.'],
 ['founder','Bellfounder','Vesna’s Reprieve','The peaked bronze headdress echoes a belfry. Plum silk shows through the split in the heavy apron.'],
 ['ranger','Fen Ranger','Reedshot','A quiver peeks over the left shoulder. Overlapping leaves sweep out from the clasps of a forest hood.'],
 ['censer','Censer Keeper','Processional Fire','A live coal burns in a tiny bronze bowl. Its chain hangs between two folds of vermilion silk.'],
 ['scribe','Rime Scribe','Whiteout','A quill sits in the band of a fur cap. Sealed pages of parchment cover the blue coat.'],
 ['mender','Field Mender','Lamplit Remedy','A leather strap crosses the ivory mantle. Two stoppered bottles hang within reach of the surgeon’s bag.'],
 ['lancer','Sun Lancer','Sun Pike','A high red crest rises over the helmet. The gilded rays on Mara’s breastplate meet at a ruby.'],
 ['corsair','Quay Corsair','Salt Ransom','Gold fringe hangs from sea-green shoulder boards. A little anchor sits between the braided fastenings.'],
 ['mason','Stone Mason','Bastion','Blue lenses rest above the brow. A pair of dividers marks the chest of a broad leather apron.'],
 ['regent','Hour Regent','Royal Writ','Seven strokes mark the crown of the hour. An hourglass hangs in a red enamel setting.']
].map(([id,name,detail,caption])=>({id,name,detail,caption}));

export const company=[
 ['mara','Mara Venn','Crown Warden','A scarlet scarf and a shield of blue and gold mark the woman at the head of the company.'],
 ['ivo','Ivo Ash','Ranger','Ivo once shot eviction notices across the water and pinned them to doors. He remembers the addresses.'],
 ['sela','Sela Rill','Tidecaller','Sela learned to call frost to keep her fish stall cold. Now she can feel a flood through her boots.'],
 ['guard','Tovin Reed','Ferryman','Reedmarket’s ferryman cut his shield from the hull of his first boat. He counts heads on both banks.'],
 ['healer','Ana Vale','Field Surgeon','Ana charged Mara one copper to stitch the cut on her cheek. Six years later, she is still waiting for payment.'],
 ['smith','Borin Flint','Millwright','Borin shod the mill wheels with iron. Last winter he found his father’s fish trap in one, miles from the river.'],
 ['scout','Zora Pike','Ice Scout','Before the flour carts leave, Zora walks the ice and sets out red flags to show the drivers where to cross.'],
 ['marshal','Marko Quay','Bridge Watch','Marko files a notch in each bridge penny so a child can pick out the fare for the return crossing by touch.'],
 ['torch','Lida Wick','Hospital Lamplighter','Lida moves her lamps from the bedsides to the hospital windows. Each light tells the boats a patient is waiting.']
].map(([id,name,detail,caption])=>({id,name,detail,caption}));

export const views={face:'Portrait',side:'Profile',gear:'Full kit',reverse:'Back'};
export const source=(item,angle)=>item.id+(angle?'-'+angle:'')+'.webp';
export const miniature=item=>item.id+'-medal.webp';

// A fitting link selects an outfit only. Hour Regent belongs to the Royal Vestry.
const game='https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site';
export function fittingHref(item){
 const id=jobs.find(j=>j===item)?.id;
 const route=id==='regent'?'/varda/?v=2&screen=jobs&battle=feast':'/v2/jobs/?battle=glassfen&back=menu';
 return game+route+(id?'#job-'+id:'');
}
