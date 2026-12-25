// The icon painter. Everything holy in the church is drawn here, with SVG
// paths in a small local space, so one hand serves the glass, the walls and
// the icon screen. A pen can also keep a region map: a flat colour for each
// shape, which tells the mosaicist where one piece of glass must stop.
export const TAU=Math.PI*2;
export function rng(seed){let a=seed>>>0;const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};return f}
export const ellipse=(x,y,a,b=a)=>`M${x-a},${y}a${a},${b} 0 1,0 ${2*a},0a${a},${b} 0 1,0 ${-2*a},0Z`;
export function pen(ctx,region=null){
 let id=1;const each=f=>{f(ctx);if(region)f(region)};
 const mark=()=>{id++;return `rgb(${id*67%251},${id*113%241},${id*31%239})`};
 const p={ctx,
  fill(d,c){const path=new Path2D(d);ctx.fillStyle=c;ctx.fill(path);if(region){region.fillStyle=mark();region.fill(path)}},
  line(d,c,w,seam=true){const path=new Path2D(d);each(g=>{g.lineWidth=w;g.lineCap='round';g.lineJoin='round'});ctx.strokeStyle=c;ctx.stroke(path);if(region&&seam){region.strokeStyle=mark();region.stroke(path)}},
  at(x,y,s,f,turn=0,sx=1){each(g=>{g.save();g.translate(x,y);g.rotate(turn);g.scale(s*sx,s)});f(p);each(g=>g.restore())},
  both(f){p.at(0,0,1,f);p.at(0,0,1,f,0,-1)},
  text(s,x,y,size,c){each(g=>{g.font=`700 ${size}px Georgia,"Times New Roman",serif`;g.textAlign='center';g.textBaseline='middle'});ctx.fillStyle=c;ctx.fillText(s,x,y);if(region){region.fillStyle=mark();region.fillText(s,x,y)}}};
 return p;
}
// A long Byzantine face, lit from the brow, about 120 wide and 170 tall.
export function face(p,{hair='',beard='',long=0,skin=['#d8a267','#b1743f','#f3d09c']}={}){
 const [base,shade,light]=skin;
 if(hair)p.fill('M0,-104C58,-104 84,-58 76,0C74,34 66,58 52,74L-52,74C-66,58 -74,34 -76,0C-84,-58 -58,-104 0,-104Z',hair);
 p.fill('M-34,56L-40,136L40,136L34,56Z',shade);
 p.fill('M0,-84C44,-84 62,-46 60,-4C58,40 34,84 0,88C-34,84 -58,40 -60,-4C-62,-46 -44,-84 0,-84Z',base);
 p.both(()=>p.fill('M60,-4C58,40 34,84 0,88C24,72 42,40 46,0C48,-30 44,-56 34,-72C52,-58 62,-34 60,-4Z',shade));
 p.fill(ellipse(0,-52,29,15),light);
 p.both(()=>{
  p.fill(ellipse(28,20,12,14),light);p.fill(ellipse(35,37,9,7),'#d47a55');
  p.fill(ellipse(26,-9,20,12),shade);
  p.fill('M7,-6C14,-17 34,-18 44,-5C34,4 16,5 7,-6Z','#fff6e0');
  p.fill(ellipse(25,-7,7.5,8.5),'#28120a');
  p.line('M5,-7C14,-20 34,-21 47,-5','#3a1c0e',4);
  p.line('M7,-27C18,-37 38,-36 51,-21','#4c2811',5);
 });
 p.fill('M-5,-24L5,-24L7,28L-7,28Z',light);
 p.line('M8,-26C6,-4 9,14 12,27C11,37 4,38 -1,38','#8b4f27',3.4);
 p.line('M-8,-24C-7,-4 -9,14 -11,28',shade,3);
 if(beard)p.fill(`M-60,-4C-62,40 -48,${84+long*.6} 0,${100+long}C48,${84+long*.6} 62,40 60,-4C52,26 40,42 18,43C8,40 -8,40 -18,43C-40,42 -52,26 -60,-4Z`,beard);
 p.fill('M-15,53C-8,47 -3,49 0,51C3,49 8,47 15,53C8,61 -8,61 -15,53Z','#b4372c');
 if(!beard)p.fill(ellipse(0,73,12,6),light);
}
export function star(p,x,y,r,c='#ffd86a'){let d='';for(let i=0;i<16;i++){const a=TAU*i/16-Math.PI/2,q=i%2?r*.38:r;d+=`${i?'L':'M'}${x+q*Math.cos(a)},${y+q*Math.sin(a)}`}p.fill(d+'Z',c)}
export function seraph(p,c=['#9d1f22','#d8452a','#f59a3a']){
 const wing=(turn,len,wide,n)=>p.at(0,0,1,()=>{
  p.fill(`M0,8C${wide},${-len*.2} ${wide*1.1},${-len*.72} 4,${-len}C${-wide*.5},${-len*.66} ${-wide*.45},${-len*.2} 0,8Z`,c[n]);
  p.fill(`M2,0C${wide*.6},${-len*.2} ${wide*.62},${-len*.56} 4,${-len*.72}C${-wide*.2},${-len*.5} ${-wide*.2},${-len*.2} 2,0Z`,c[(n+1)%3]);
  p.line(`M2,-8C${wide*.2},${-len*.3} ${wide*.2},${-len*.6} 4,${-len*.84}`,'#ffd77a',4);
 },turn);
 p.both(()=>{wing(2.55,150,52,0);wing(1.32,162,56,1);wing(.42,150,50,0)});
 p.fill(ellipse(0,0,66),'#f6c04c');p.at(0,4,.56,()=>face(p,{hair:'#5b2b14'}));
}
export const cast=[
 {hair:'#5a2c15',beard:'#5a2c15',long:14,robe:'#a02a2e',cloak:'#23539c',book:1,cross:1},
 {veil:'#6b1a34',robe:'#24579b',cloak:'#6b1a34'},
 {hair:'#4b2a17',beard:'#4b2a17',long:36,robe:'#8a6a35',cloak:'#46653a'},
 {hair:'#7a4320',robe:'#d9bd7b',cloak:'#b7402c',wings:1},
 {hair:'#e6dfcf',beard:'#eee7d8',long:20,robe:'#f0e6cb',cloak:'#7c2740',stole:1,book:1},
 {hair:'#6e3d1d',robe:'#e3cc92',cloak:'#2b7a6c',wings:1},
 {hair:'#cfc6b4',beard:'#d8cfbd',long:4,robe:'#31619c',cloak:'#c08a35'},
 {hair:'#38200f',beard:'#38200f',long:26,robe:'#4f7a50',cloak:'#93302c',book:1},
 {hair:'#6a3c1d',robe:'#b43a2c',cloak:'#2a5a8d'}
];
// A standing saint, 260 wide and 640 tall, feet at the origin's 640.
export function saint(p,n,{half=false}={}){
 const s=cast[n%cast.length],dark='rgba(20,8,14,.34)',lit='rgba(255,236,190,.42)';
 if(s.wings)p.both(()=>{p.fill('M40,190C110,120 138,220 120,420C108,470 92,500 84,520C70,420 50,300 40,190Z','#a8622c');for(let i=0;i<4;i++)p.line(`M${58+i*15},${230+i*16}L${84+i*8},${470-i*22}`,'#f0c66d',4)});
 p.fill(ellipse(0,92,88),'#8b4b1d');p.fill(ellipse(0,92,81),'#f0bd4d');
 p.fill('M-52,168C-96,186 -112,240 -108,330L-94,640L94,640L108,330C112,240 96,186 52,168Z',s.robe);
 for(const x of [-52,-24,4,32])p.line(`M${x},300C${x+8},420 ${x-8},520 ${x},636`,x%3?dark:lit,6);
 p.fill('M-52,166C-104,184 -120,250 -118,340L-112,600L-44,616C-58,480 -30,360 60,262L52,166C20,196 -20,196 -52,166Z',s.cloak);
 p.fill('M52,166C104,184 118,250 114,340L108,430C80,420 66,350 60,262Z',s.cloak);
 for(let i=0;i<5;i++)p.line(`M${-104+i*13},${600-i*8}C${-112+i*18},460 ${-90+i*24},330 ${-14+i*14},${236-i*6}`,i%2?lit:dark,5);
 if(s.stole){p.fill('M-26,180L26,180L22,560L-22,560Z','#f4ead2');for(const y of [240,340,440]){p.fill(`M-5,${y}h10v50h-10Z`,'#20130f');p.fill(`M-18,${y+16}h36v10h-36Z`,'#20130f')}}
 if(s.book){p.fill('M16,300L86,286L92,372L22,386Z','#d79a34');p.fill('M26,310L78,299L82,362L32,374Z','#8f2430')}
 p.fill('M-30,330C-34,300 -26,268 -16,262C-10,246 0,246 -2,268C8,276 8,320 -2,340Z','#d8a267');
 if(s.veil){p.fill('M0,-8C66,-8 84,50 80,110C78,150 92,180 104,210L-104,210C-92,180 -78,150 -80,110C-84,50 -66,-8 0,-8Z',s.veil);p.line('M-54,128C-66,60 -44,14 0,14C44,14 66,60 54,128','#f3c45a',6)}
 if(s.cross)p.both(()=>p.fill('M66,82L80,80L80,104L66,102Z','#8f2430'));
 p.at(0,s.veil?92:90,s.veil?.70:.74,()=>face(p,s));
 if(s.veil)star(p,0,22,10);
}
