// A transparent foreground for the illustrated player on devices without
// WebGL. Use the same timeline as captions and sound, with no second timer.
const snow=new Set(['rimeway','saltroad','gorge','mill','weir','scales','furrow','thresh','letter']);
const embers=new Set(['kiln','firebird','bell','stormlift']);
const leaves=new Set(['orchard','honey','ford','feast','valley','home']);
const rain=new Set(['flood','sluice','crossing','ferry','mooring','gate']);
const river=new Set(['glassfen','ferry','mooring','ford','sluice','flood','crossing','weir']);
const wrap=x=>x-Math.floor(x);
const {sin,cos,PI}=Math;

export function atmosphere(picture){
 const layer=document.createElement('canvas');
 let ctx;
 try{ctx=layer.getContext('2d')}catch{return null}
 if(!ctx)return null;
 layer.style.pointerEvents='none';
 layer.style.visibility='visible';
 picture.append(layer);
 // A fixed depth and starting phase for every particle. Faster foreground
 // pieces move through the frame while the finer particles hang in the air.
 const particles=Array.from({length:60},(_,i)=>({
  u:wrap(i*.618034),v:wrap(i*.414214),phase:i*3.71,depth:.26+.74*wrap(i*.754878)**2
 }));
 let aspect=0,last;
 function resize(){
  const ratio=picture.clientWidth/Math.max(1,picture.clientHeight);
  if(!ratio||ratio===aspect)return;
  aspect=ratio;
  layer.width=Math.round(1000*Math.min(1,ratio));
  layer.height=Math.round(1000/Math.max(1,ratio));
  if(last)draw(last.time,last.id);
 }
 function draw(time,id){
  // Reading layout after changing captions or the transport would force a
  // reflow on every frame. Let the player's own resize event do that work.
  if(!aspect){resize();if(!aspect)return}
  last={time,id};
  const {width:w,height:h}=layer;
  const cold=snow.has(id),fire=embers.has(id),autumn=leaves.has(id),storm=rain.has(id);
  const water=river.has(id);
  const gold=!cold&&!storm;
  const wind=sin(time*.67)+.38*sin(time*1.72);
  ctx.clearRect(0,0,w,h);
  // A soft moving pool of reflected light, below the caption shade.
  const x=w*(.36+.19*sin(time*.36)),y=h*(fire?.84:.2);
  const light=ctx.createRadialGradient(x,y,0,x,y,Math.max(w,h)*.54);
  light.addColorStop(0,fire?'#ffa3354a':gold?'#ffcd6920':'#b7dfff26');
  light.addColorStop(1,'#ffffff00');
  if(fire)ctx.globalAlpha=.78+.12*sin(time*4.52)+.07*sin(time*8.15);
  ctx.fillStyle=light;
  ctx.fillRect(0,0,w,h);
  // Shallow arcs of rippling light pass across the lower edge. The far
  // bank moves more slowly and has a shorter, finer reflection.
  if(water){
   ctx.strokeStyle=storm?'#b8e4ff':'#8bd9dd';
   for(let i=0;i<18;i++){
    const {phase,u,v}=particles[i],t=wrap(v+time*.41);
    const a=wrap(u+time*(.016+.026*v)),b=.62+.29*v+.014*sin(phase+time*1.1);
    ctx.globalAlpha=.28*sin(t*PI)**2*sin(a*PI);
    ctx.lineWidth=.6+1.6*v;
    ctx.beginPath();
    ctx.ellipse(a*w,b*h,w*(.025+v*.046)*(.6+t),h*(.003+.005*t),0,.22,2.88);
    ctx.stroke();
   }
  }
  const fall=storm?.92:cold?.154:autumn?.19:fire?-.24:-.072;
  for(const {u,v,phase,depth:d} of particles){
   const bob=sin(time*1.21+phase);
   const py=wrap(v+time*d*fall+(storm?0:.012*bob));
   const px=wrap(u+time*d*(storm?-.18:autumn?.16:.042)+d*(storm?0:.046*wind+.03*cos(phase+time)));
   const alpha=sin(PI*py)*sin(PI*px);
   const r=(.55+1.9*d)*Math.min(1,h/550);
   ctx.globalAlpha=alpha*(.32+d*.64)*(.78+.22*bob);
   ctx.fillStyle=fire?'#ffb139':gold?'#ffe199':'#e3f6ff';
   if(storm){
    ctx.strokeStyle='#c2e0f6';ctx.lineWidth=r*.46;
    ctx.beginPath();ctx.moveTo(w*px,h*py);ctx.lineTo(w*px-3*r,h*py+10*r);ctx.stroke();
   }else if(autumn&&d>.56){
    // A leaf rolls along its stem as it drops, showing the pale underside.
    const roll=sin(phase+time*3.4),angle=phase+time*1.7+.35*wind;
    const dx=r*4*cos(angle),dy=r*4*sin(angle),k=.19+.62*roll;
    const x=w*px,y=h*py;
    ctx.fillStyle=roll>0?'#d66926':'#ffc655';
    ctx.beginPath();ctx.moveTo(x-dx,y-dy);
    ctx.quadraticCurveTo(x-dy*k,y+dx*k,x+dx,y+dy);
    ctx.quadraticCurveTo(x+dy*k,y-dx*k,x-dx,y-dy);ctx.fill();
    ctx.strokeStyle='#ffdc88';ctx.lineWidth=.55;
    ctx.beginPath();ctx.moveTo(x-1.3*dx,y-1.3*dy);ctx.lineTo(x+.58*dx,y+.58*dy);ctx.stroke();
   }else if(fire){
    ctx.fillStyle='#ff9628';
    ctx.globalAlpha*=.68+.26*sin(phase+time*6.4);
    ctx.beginPath();ctx.ellipse(w*px,h*py,r*.66,r*(1.9+d),.2+.49*bob,0,2*PI);ctx.fill();
    ctx.fillStyle='#fff0bb';
    ctx.beginPath();ctx.arc(w*px,h*py,r*.53,0,2*PI);ctx.fill();
   }else{
    ctx.beginPath();ctx.arc(w*px,h*py,r,0,2*PI);ctx.fill();
    if(gold){
     ctx.globalAlpha*=.16;
     ctx.beginPath();ctx.arc(w*px,h*py,r*2.7,0,2*PI);ctx.fill();
    }
   }
  }
  ctx.globalAlpha=1;
 }
 return {draw,resize,remove:()=>layer.remove()};
}
