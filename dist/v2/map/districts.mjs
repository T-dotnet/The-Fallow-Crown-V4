// The fog normally opens along the road. When a real save lies beyond
// that frontier, these bounds open only its own painted landmark. The
// dimensions include the victory seal and space below it for the pin.
export const districts={
 ford:[965,553,1363,807],ferry:[1207,298,1544,556],
 archive:[711,288,1066,575],kiln:[109,269,478,554],
 gate:[456,71,750,411],bell:[864,46,1291,391],
 furrow:[1171,574,1616,894],orchard:[1193,306,1606,596],
 weir:[759,325,1134,622],mill:[438,309,764,580],
 letter:[71,334,467,581],rope:[153,61,652,343],thresh:[835,48,1296,356]
};

// The scallops follow each landmark's proportions. Keep the centre
// clear and the gold hem below the painted compass and border.
export function districtCuts(ids){
 return ids.map(id=>{
  const [l,t,r,b]=districts[id];
  const x=(l+r)/2,y=(t+b)/2,w=(r-l)/2,h=(b-t)/2;
  const n=Math.round((w+h)/26);
  function point(i,radius){
   const a=i*Math.PI*2/n;
   return Math.round(x+Math.cos(a)*w*radius)+' '+Math.round(y+Math.sin(a)*h*radius);
  }
  let path='M'+point(0,1);
  for(let i=0;i<n;i++)path+=' Q'+point(i+.46,1.197+.032*Math.sin(x+i*4.29))+' '+point(i+1,1);
  return path+' Z';
 });
}
