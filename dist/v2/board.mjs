// The same carved terraces drive art, picking, movement and the flood.
export const plan = Object.freeze([
  '...hhhhhhh...',
  '..hhhhhhhhh..',
  '.hhhhhhhhhhh.',
  'ttsb.sss.bstt',
  'tttt.ttt.tttt',
  'twwBwrrrwBwwt',
  'rwwcwwwwwcwwr',
  'ccccccccccccc',
  '.ccccccccccc.',
  '..ccccccccc..',
  '...ccccccc...'
]);
const surfaces = {
  h: ['high',    1.24, 'Choir loft'],
  s: ['stair',    .93, 'Marble stairs'],
  t: ['terrace',  .62, 'Terrace'],
  b: ['bell',     .62, 'Bell wheel'],
  r: ['ramp',    .385, 'Gilt steps'],
  B: ['bridge',  .385, 'Plank bridge'],
  c: ['court',    .15, 'Sun court'],
  w: ['water',    .02, 'Shallows']
};

export const spawn = Object.freeze({
  mara:'G10', ivo:'H10', sela:'E9', knight:'G3', west:'D3', east:'J3'
});
export const bells = Object.freeze(['D4','J4']);
export const bridges = Object.freeze(['D6','J6']);
export const cells = [];
const table = Object.create(null);
const coord = (col,row) => String.fromCharCode(65+col)+(row+1);
export const cell = id => typeof id === 'string' ? table[id] : undefined;
export const point = id => cell(id)?.p;
export const dist = (a,b) => Math.abs(table[a].x-table[b].x) + Math.abs(table[a].z-table[b].z);
export const aim = (a,b) => Math.atan2(table[b].x-table[a].x,table[b].z-table[a].z);

for (const [row,line] of plan.entries()) {
  for (const [col,key] of [...line].entries()) {
    if (key === '.') continue;
    const [kind,y,name] = surfaces[key];
    const x = col-6, z = row-5, id = coord(col,row);
    const p = Object.freeze([x,y,z]);
    table[id] = Object.freeze({id,p,x,y,z,row,col,kind,name,links:[],edges:[]});
    cells.push(table[id]);
  }
}

// Edges carry spells. Links are the subset walkable in either direction.
// No stepping up a cliff or passing through the bronze wheels.
for (const tile of cells) {
  for (const [dc,dr] of [[0,-1],[-1,0],[1,0],[0,1]]) {
    const next = table[coord(tile.col+dc,tile.row+dr)];
    if (!next) continue;
    tile.edges.push(next.id);
    if (tile.kind !== 'bell' && next.kind !== 'bell' && Math.abs(next.y-tile.y) <= .37) {
      tile.links.push(next.id);
    }
  }
  Object.freeze(tile.edges);
  Object.freeze(tile.links);
}
Object.freeze(cells);
