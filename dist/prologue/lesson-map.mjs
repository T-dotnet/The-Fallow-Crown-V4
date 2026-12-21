// A painted survey of Varda. Coordinates are hundredths of a scene unit.
// Everything within the two ruled circles is bare vellum except the river.
import {rng,sin,cos,TAU,PI} from '../shrine/forge.mjs';

const ink='#452823',lake='#174655',gilt='#e6ab43',light='#ffe393',ivory='#fff0bd',red='#a62e1f';
const ellipse=(c,x,y,a,b,fill,line=null,w=1)=>{
 c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
};
function path(c,points,fill,line=null,w=1){
 c.beginPath();c.moveTo(...points[0]);
 for(const p of points.slice(1))c.lineTo(...p);
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
}
function curve(c,d,fill,line=null,w=1){
 const p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
}
function band(c,x,y,a,b,color){
 c.fillStyle=color;c.fillRect(x,y,a,b);
}
function metal(c,x0,x1){
 const g=c.createLinearGradient(x0,0,x1,0);
 for(const [u,h] of [[0,'#7a411d'],[.19,gilt],[.31,'#fff3b1'],[.44,'#ffce64'],[.8,'#b3621a'],[1,'#ffe297']])g.addColorStop(u,h);
 return g;
}
export function surface(width,height){
 const a=document.createElement('canvas');
 a.width=width;a.height=height;
 const c=a.getContext('2d');
 c.lineCap=c.lineJoin='round';
 return c;
}

// Hand-laid fibres and flecks are shared by the ink, leaf and vellum.
function tooth(c,r){
 const tile=surface(384,384),data=tile.createImageData(384,384);
 let streak=0;
 for(let i=0;i<data.data.length;i+=4){
  streak=.84*streak+.16*r(-.5,.5);
  const v=r(-.49,.49)+streak;
  data.data.fill(v>0?255:0,i,i+3);
  data.data[i+3]=Math.abs(v)*85;
 }
 tile.putImageData(data,0,0);
 c.save();c.resetTransform();c.globalCompositeOperation='overlay';
 c.fillStyle=c.createPattern(tile.canvas,'repeat');
 c.fillRect(0,0,c.canvas.width,c.canvas.height);
 c.restore();
}
function parchment(c,r){
 const g=c.createRadialGradient(4,51,20,0,0,550);
 g.addColorStop(0,'#f0d39c');g.addColorStop(.57,'#d9b279');g.addColorStop(1,'#996a3a');
 band(c,-500,-350,1000,700,g);
 c.save();
 for(let i=0;i<2000;i++){
  const a=r(1,35);
  c.globalAlpha=r(.009,.058);
  ellipse(c,r(-500,500),r(-350,350),a,a*r(.3,1),r.pick(['#f8dc9c','#9a692a','#ffeedd','#845329']));
 }
 for(let i=0;i<9200;i++){
  const x=r(-500,500),y=r(-350,350);
  c.globalAlpha=r(.018,.23);
  path(c,[[x,y],[x+r(-2,3),y+r(-.8,.8)]],null,r.pick(['#9b6d28','#69411d',ivory]),r(.13,.5));
 }
 c.restore();
}

function rose(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 for(const [a,f] of [[30,ink],[29,gilt],[27,lake],[23,light],[21,'#813321'],[20,lake]])ellipse(c,0,0,a,a,f);
 for(let i=0;i<16;i++){
  const h=i%2?18:i%4?27:34;
  path(c,[[0,-h],[-4,-7],[0,-4],[4,-7]],i%2?'#c56934':gilt,ink,.7);
  path(c,[[0,-h],[0,-7],[-3,-7]],light);
  ellipse(c,-4.9,-24.4,.92,.92,ivory);
  c.rotate(PI/8);
 }
 ellipse(c,0,0,7,7,metal(c,-7,7),ink);
 ellipse(c,0,0,4.6,4.6,red,ink);
 ellipse(c,-1.5,-1.8,1.4,1.1,light);
 c.restore();
}
function border(c){
 c.save();
 for(const [a,color,w] of [[15,ink,2],[18,gilt,3],[30,ink,20],[30,lake,18],[40,ink,2],[42,light,1.2],[45,ink,.85]]){
  c.lineWidth=w;c.strokeStyle=color;c.strokeRect(-500+a,-350+a,1000-2*a,700-2*a);
 }
 for(const k of [-1,1])for(const side of [0,1]){
  c.save();c.rotate(side*PI/2+(k<0?PI:0));
  const n=side?22:32;
  c.translate(side?-319:-464,side?-470:-320);
  for(let i=0;i<n;i++){
   const y=i%2?1:-1;
   for(const d of [-1,1]){
    c.save();c.scale(1,d*y);
    curve(c,'M 0 0 Q 14.5 -16 29 0',null,'#371b17',4);
    curve(c,'M 0 0 Q 14.5 -16 29 0',null,d===1?gilt:'#ffdc83',2);
    curve(c,'M 1 0 Q 13 0 7 5 Q 6 2 1 0','#b88c43');
    c.restore();
   }
   ellipse(c,14.5,0,4.85,4.85,red,light,.9);
   ellipse(c,13,-1.7,1.45,1.45,light);
   c.translate(29,0);
  }
  c.restore();
 }
 for(const x of [-458,458])for(const y of [-308,308])rose(c,x,y,1.14);
 c.restore();
}

function hill(c,x,y,s,hue,r){
 c.save();c.translate(x,y);c.scale(s,s);
 const lower=[[-35,1],[-25,-12],[-20,-26],[-9,-31],[-3,-49],[5,-41],[12,-36],[18,-21],[35,0],[9,4],[-11,-1]];
 path(c,lower,hue,ink,.9);
 path(c,[[-35,1],[-20,-26],[-1,-44],[-12,-10]],'#b3965c');
 path(c,[[-3,-49],[5,-41],[12,-36],[16,-24],[7,-29],[11,-19],[1,-28],[-2,-19],[-5,-30],[-19,-19],[-9,-31]],'#f7e2ac',ink,.58);
 path(c,[[-1,-27],[12,-14],[22,-2],[5,-14]],'#8d6444');
 for(let i=0;i<8;i++){
  const z=r(0,15);
  path(c,[[z-24,-3],[z-17,-12],[z-15,-17]],null,'#574132',.7);
 }
 c.restore();
}
function pine(c,x,y,h,hue){
 c.save();c.translate(x,y);c.scale(h,h);
 ellipse(c,0,.45,5.5,1.72,'#80613366');
 band(c,-.88,-6,1.9,7,ink);
 const side=[[0,-20],[-3.96,-12],[-2,-13],[-5.42,-7.35],[-2.9,-8.6],[-6.43,-2.4],[0,-4]];
 path(c,[...side,...side.slice(1,-1).reverse().map(([a,b])=>[-a,b])],hue,ink,.73);
 path(c,side,'#88a069');
 path(c,[[0,-19],[0,-4]],null,'#c7aa62',.66);
 c.restore();
}

// A succession of walled courts rises in shallow, icon-like perspective.
function church(c,x,y,s,dome=0){
 c.save();c.translate(x,y);c.scale(s,s);
 band(c,-9,-24,18,24,ink);
 band(c,-7.9,-24,15.8,22.9,'#d8b477');
 band(c,-7.9,-24,10.4,22.9,'#fbe6ad');
 for(const u of [-5,0,5]){
  ellipse(c,u,-20,3.2,4,ivory,ink,.66);
  band(c,u-3,-20,6,5,u<4?'#f2d197':'#d9b679');
  ellipse(c,u,-18.5,.88,2,lake);
  band(c,u-.83,-18,1.66,4.6,lake);
 }
 ellipse(c,0,-6,2.4,4,ink);
 band(c,-2.4,-6,4.8,6,ink);
 for(const u of [-7.8,-3.1,3.1,7.8])band(c,u,-13,.83,11,'#915232');
 band(c,-10,-14,20,1.07,'#a05229');
 band(c,-9,-1,18,.81,'#8a4023');
 if(!dome){
  path(c,[[-11,-21],[-2,-33],[10,-25],[12,-21]],red,ink);
  path(c,[[-11,-21],[-2,-33],[1,-21]],'#da6634');
  path(c,[[-12,-21],[12,-21]],null,ink);
 }else{
  band(c,-6,-32,12,8,ink);band(c,-5,-32,10,8,ivory);
  for(const u of [-3,0,3])band(c,u-.72,-30,1.44,4,lake);
  const gold=dome===1;
  curve(c,'M -5.6 -31 C -16 -40 -3 -44 0 -54 C 2 -44 16 -40 5.6 -31 Z',gold?metal(c,-9,9):'#227375',ink,1.17);
  curve(c,'M -4 -32 Q -9 -40 0 -51 M 4 -32 Q 9 -40 0 -51',null,gold?'#965527':light,.8);
  curve(c,'M -1 -32 Q -4 -40 0 -51',null,light,1.19);
  band(c,-6.5,-32,13,1.7,gilt);
  for(const [tone,w] of [[ink,2.4],[light,1]]){
   path(c,[[0,-53],[0,-63]],null,tone,w);
   path(c,[[-3.2,-59],[3.2,-59]],null,tone,w);
   path(c,[[-2,-56],[2,-54.5]],null,tone,w);
  }
 }
 c.restore();
}

function world(c,r){
 c.save();
 c.beginPath();c.rect(-453,-303,906,606);c.arc(-60,-28,188,0,TAU,true);c.clip('evenodd');
 // Ochre and moss on the tilled strips outside the fallow band.
 for(let i=0;i<180;i++){
  c.save();c.translate(r(-460,460),r(-317,317));c.rotate(r(-.8,.8));
  c.globalAlpha=r(.16,.32);
  const h=r(14,32),w=r(24,70);
  path(c,[[0,0],[w,3],[w-7,h],[-4,h]],r.pick(['#8a9d60','#ba6826','#cfa649','#758553']),ink,.6);
  for(let k=4;k<h;k+=3)path(c,[[-3,k],[w-k*.24,k+1]],null,ink,.44);
  c.restore();
 }
 for(let j=0;j<15;j++){
  const x=r(-500,500),y=r(-300,310);
  c.save();c.translate(x,y);c.rotate(r(0,TAU));
  for(const [color,w] of [['#9d5b33',2.1],['#eed89d',1.05]]){
   curve(c,'M -33 5 Q -8 -8 37 -2 T 122 0 T 257 -27 T 427 21',null,color,w);
  }
  c.restore();
 }
 const trees=[];
 for(let i=0;i<29;i++){
  const x=r(-440,423),y=r(-204,282);
  for(let j=0;j<14;j++)trees.push([x+r(-37,37),y+r(-22,22),r(.61,1.06)]);
 }
 for(const [x,y,s] of trees.sort((a,b)=>a[1]-b[1]))pine(c,x,y,s,r.pick(['#285754','#376856','#4a643f']));
 for(let i=0;i<47;i++)hill(c,(i%16-7.5)*62+r(-18,18),-258+Math.floor(i/16)*28+r(-10,10),r(.71,1.46),r.pick(['#46736f','#77795e','#97664a']),r);
 for(let i=0;i<28;i++){
  const x=r(-414,391),y=r(-171,256);
  if(Math.hypot(x+60,y+28)<216)continue;
  church(c,x,y,r(.45,.79),i%3);
  for(let j=0;j<3;j++)church(c,x+r(-16,16),y+r(4,9),r(.26,.43),0);
 }
 c.restore();
}

function river(c,r){
 const d='M -253 -304 C -265 -258 -117 -281 -140 -206 S -98 -143 -120 -86 C -184 38 -104 26 -120 105 S 28 149 -9 217 S 57 300 48 305';
 c.save();
 for(const [color,w] of [[ink,33],['#d9a54f',31],[ivory,28.5],[lake,25.5],['#468f89',21],['#2d7779',17]])curve(c,d,null,color,w);
 for(let j=0;j<13;j++){
  c.save();c.translate(r(-9,9),r(-7,7));c.globalAlpha=r(.22,.69);curve(c,d,null,j%2?ivory:lake,r(.46,1.51));c.restore();
 }
 c.restore();
}
function capital(c){
 c.save();c.translate(-60,-28);
 ellipse(c,0,2,92,92,'#78432077');
 ellipse(c,0,0,91,91,metal(c,-95,90),ink,1.4);
 ellipse(c,0,0,86,86,'#27676a',ink);
 ellipse(c,0,0,82,82,'#709788',light,.8);
 for(let i=0;i<16;i++){
  const a=TAU*i/16;
  curve(c,'M -3 -81 Q 0 -88 3 -81 L 1 -74 Z',gilt,ink,.8);
  c.rotate(TAU/16);
 }
 ellipse(c,0,14,76,51,'#784226',ink,1.7);
 ellipse(c,0,8,76,51,'#c18446',ink,1.2);
 for(let i=0;i<11;i++)church(c,-61+i*12.2,18-26*sin(i*PI/10),.67,i%3);
 church(c,-21,-3,1.13,2);
 church(c,24,1,1.22,1);
 church(c,1,12,1.57,1);
 for(let i=0;i<10;i++)church(c,-54+i*12,42-12*Math.abs(i-4.5)/4.5,i%3?.64:.8,i%3===1?0:2);
 curve(c,'M -75 12 Q 0 68 75 12 L 75 31 Q 0 89 -75 31 Z',ivory,ink,1.4);
 for(let j=-13;j<=13;j++){
  const x=5.31*j,y=39.6-.00494*x*x;
  band(c,x-1.84,y-2.7,3.68,3.8,ivory);band(c,x-1.52,y-2.15,3.2,1.1,ink);
  if(j%2)band(c,x-.7,y+4.1,1.41,6.5,ink);
  band(c,x-2.2,y+14.8,5.15,1.7,'#ab5932');
 }
 for(const x of [-68,-44,44,68,0])church(c,x,58-.0049*x*x,x===0?1:.71,0);
 curve(c,'M -64 60 L -57 68 L -66 77 L -43 75 L -43 58 Z M 64 60 L 57 68 L 66 77 L 43 75 L 43 58 Z',red,ink);
 curve(c,'M -48 56 Q 0 52 48 56 L 48 75 Q 0 72 -48 75 Z',lake,ink,1.5);
 curve(c,'M -46 58 Q 0 54 46 58 M -46 73 Q 0 70 46 73',null,light,.82);
 c.fillStyle=light;c.font='bold 13px Georgia,serif';c.textAlign='center';c.fillText('V A R D A',0,69);
 c.restore();
}
// The quill close-up sees only the central 30% of the sheet. Draw those
// paths again at their projected size without allocating a 10000px map.
export function mapCanvas(detailWidth=0){
 const width=detailWidth||2800;
 const c=surface(width,width*.7),r=rng(442061);
 const scale=width/(detailWidth?300:1000);
 c.scale(scale,scale);
 if(detailWidth)c.translate(110,77); // centre on (40,28) in the survey
 else c.translate(500,350);
 parchment(c,r);world(c,r);
 for(const [radius,color,w] of [[188,ink,1.48],[185,light,2],[182,ink,.72],[177,'#ac6b36',.63],[98,'#af7041',.65],[95,ink,.91]])
  ellipse(c,-60,-28,radius,radius,null,color,w);
 for(let i=0;i<96;i++){
  const a=i*TAU/96,x=-60+179.5*cos(a),y=-28+179.5*sin(a);
  ellipse(c,x,y,i%4?.77:1.52,i%4?.77:1.52,i%4?ink:red);
 }
 river(c,r);capital(c);
 rose(c,299,170,2.02);
 border(c);tooth(c,r);
 return c.canvas;
}
