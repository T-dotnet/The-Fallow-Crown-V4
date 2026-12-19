// Orthogonal links across the terraces. Bridge access is restricted to the banks.
export const ranks=[
 ['west','crest','lookout','ledge','alcove'],
 ['slope0','slope1','slope2','slope3','steps'],
 ['stairs','bank1','bank2','bank3','bank4'],
 ['start','plank1','plank2','plank3','plank4','reeds']
];
export const additions={};
for(const [row,prefix] of [[1,'Heather'],[2,'Low bank']]){
 for(const [i,id] of ranks[row].entries())if(/^(slope|bank)/.test(id))
  additions[id]={label:prefix+' '+String.fromCharCode(65+i),kind:'ridge',to:[],xz:[-4.9+i*1.95,row===1?-1.35:.03]};
}
export function buildGrid(base){
 const grid=structuredClone({...base,...additions});
 for(const [r,row] of ranks.entries())for(const [c,id] of row.entries()){
  const across=row[c+1],down=r<2?ranks[r+1][c]:r===2&&c===4?'reeds':null;
  for(const other of [across,down])if(other&&!grid[id].to.includes(other)){
   grid[id].to.push(other);grid[other].to.push(id);
  }
 }
 return grid;
}
