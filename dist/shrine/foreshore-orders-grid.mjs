// The stage modules pass their landings to the rules. No scene objects or
// projections cross this boundary, so replays can also run under Node.
export const distance=(a,b)=>Math.abs(a.charCodeAt(0)-b.charCodeAt(0))+
 Math.abs(Number(a.slice(1))-Number(b.slice(1)));

const graphs=new WeakMap();
function graph(board){
 if(graphs.has(board))return graphs.get(board);
 const links=new Map();
 for(const {id,p} of board.cells){
  links.set(id,board.cells.filter(c=>distance(id,c.id)===1&&Math.abs(c.p[1]-p[1])<=.7).map(c=>c.id));
 }
 graphs.set(board,links);
 return links;
}

// Insertion order is shortest path first, with ties in board reading order.
// The origin is a valid zero-step destination for the patrol planner.
export function paths(board,from,steps,blocked){
 const links=graph(board),seen=new Map([[from,[from]]]);
 for(const [at,path] of seen){
  if(path.length>steps)continue;
  for(const id of links.get(at)){
   if(!seen.has(id)&&!blocked.has(id))seen.set(id,[...path,id]);
  }
 }
 return seen;
}
