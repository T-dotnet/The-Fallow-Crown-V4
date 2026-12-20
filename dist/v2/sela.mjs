// Sela wears the same eight-point tide rose on staff, hairpin and mantle.
// Bake the pieces into the existing joints so the hands, glass and spell
// origin stay together through a high cast or a fall.
import {PI,TAU,sin,cos,shift,lerp,METAL,ENAMEL,STEEL,GLAZE} from '../shrine/forge.mjs';
import {direct,engrave,wire,line,bezel,sides} from './glassfen/foes-craft.mjs';

const gold='efb545',edge='ffea9e',shadow='ad582a',silver='cfecf9';
const pearl='fffae1',blue='13408e',lagoon='23c2db';

function setting(m,y){
 const hub=[0,y,0];
 const at=(a,r,z=0)=>[sin(a)*r,y+cos(a)*r,z];
 // A silver drum backs the alternating gilt and lapis cells. Leave
 // both faces of the original luminous crystal uncovered.
 const circle=(r,z)=>Array.from({length:32},(_,i)=>at(i*TAU/32,r,z));
 m.join(circle(.084,-.014),circle(.084,.014),silver,STEEL);
 m.join(circle(.068,-.014),circle(.068,.014),gold,METAL);
 for(const s of sides){
  m.join(circle(.068,s*.014),circle(.084,s*.014),blue,ENAMEL);
  for(const r of [.068,.084])m.ring(shift(hub,0,0,s*.015),r-.0024,r+.0024,edge,METAL,32,'xy');
  for(let i=0;i<16;i++){
   const a=i*TAU/16,P=(b,r,z)=>at(a+b,r,s*z);
   const base=P(0,.081,.015),tip=P(0,i%2?.111:i%4?.129:.146,.009);
   const peak=P(0,.098,.025);
   for(const h of sides){
    const wing=P(h*.138,.094,.017);
    m.tri(base,wing,peak,h===s?edge:gold,METAL);
    m.tri(peak,wing,tip,h===s?gold:shadow,METAL);
    if(i%2===0)m.tri(shift(peak,0,0,.001*s),shift(lerp(wing,peak,.59),0,0,.001*s),shift(lerp(tip,peak,.29),0,0,.001*s),h<0?blue:lagoon,ENAMEL);
   }
   const v=P(0,.076,.021);
   if(i%2===0)m.oval(v,[.0055,.0055,.0055],pearl,GLAZE,5,3);
   else m.quad(P(0,.07,.016),P(.089,.076,.016),P(0,.082,.016),P(-.089,.076,.016),gold,METAL);
  }
 }
 // Chased silver shoulders on the fork, pointed toward the stone.
 for(const s of sides){
  for(const d of sides){
   const p=(x,h,k)=>[x*s,h,d*k];
   const ridge=p(.135,.639,.026);
   bezel(m,[p(.107,.59,.017),p(.152,.63,.02),p(.156,.693,.022),p(.121,.658,.022)],ridge,blue,silver);
   wire(m,[p(.093,.569,.021),ridge,p(.155,.679,.024)],.002,edge);
   m.oval(p(.144,.654,.027),[.008,.01,.006],pearl,GLAZE,5,3);
  }
 }
 for(const h of [.408,.51]){
  m.lathe([0,h,0],[[-.016,.024],[-.011,.029],[.011,.029],[.016,.024]],i=>i===1?blue:gold,ENAMEL,12);
  for(let i=0;i<8;i++){
   const a=i*PI/4,p=(t,v)=>[.0306*sin(a+t),h+v,.0306*cos(a+t)];
   m.quad(p(0,.011),p(.28,0),p(0,-.011),p(-.28,0),i%2?edge:silver,STEEL);
  }
 }
}

function diadem(m){
 // A comb across the knot with pearls on the temples. All positions
 // are in the portrait mesh's own, slightly smaller coordinate system.
 for(const side of sides){
  const rail=line(9,u=>[side*(.018+.123*u),.209+.013*u+.019*sin(u*PI),-.164+.084*u*u]);
  wire(m,rail,.006,gold);
  wire(m,rail.map(p=>shift(p,0,.008,-.001)),.003,silver,STEEL);
  for(let i=2;i<=8;i+=2)m.oval(shift(rail[i],0,.003,-.005),[.007,.007,.007],pearl,GLAZE,6,3);
  const p=rail.at(-1);
  wire(m,[p,shift(p,0,-.042,.004)],.003,edge);
  m.oval(shift(p,0,-.046,.004),[.009,.013,.009],lagoon,ENAMEL,6,4);
 }
 const center=[0,.232,-.192];
 const point=(a,r,h)=>shift(center,r*sin(a),r*cos(a),-h);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  bezel(m,[point(a,.013,.004),point(a-.288,.032,.002),point(a,i%2?.049:.067,-.005),
   point(a+.288,.032,.002)],point(a,.032,.011),i%2?lagoon:blue,edge);
 }
 m.oval(center,[.026,.026,.014],gold,METAL,9,4);
 m.oval(shift(center,0,0,-.012),[.017,.017,.013],pearl,GLAZE,8,4);
}

// Stitch directly onto the personal cloth sheet before upload. This keeps
// every stitch on the same deforming triangles as the hand-cut pleats.
function brocade(texture){
 const ctx=texture?.image?.getContext?.('2d');
 if(!ctx)return;
 ctx.save();
 if(globalThis.document?.documentElement?.dataset?.edition==='v3'){
  // A new sheet may still have its drawing scale. Set it absolutely.
  const density=(texture.image.width||512)/512;
  ctx.setTransform(density,0,0,density,0,0);
 }
 ctx.translate(256,250);ctx.scale(1,.666);
 const thread=(shape,fill,stroke,w)=>{
  const p=new Path2D(shape);
  ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke(p);
  ctx.fillStyle=fill;ctx.fill(p);
 };
 for(let i=0;i<8;i++){
  ctx.save();ctx.rotate(i*PI/4);
  const length=i%2?173:i%4?195:242;
  thread('M-24 126 Q-10 147 0 '+length+' Q10 147 24 126 L0 143 Z','#f4b43f','#111934',9);
  thread('M0 143 L0 '+(length-3)+' Q10 147 24 126 Z','#fff3a4','#f6d57d',1);
  for(const side of sides){
   ctx.save();ctx.scale(side,1);
   thread('M26 147 Q67 156 78 212 Q32 199 26 147 Z','#2297bd','#ffdb7a',5);
   thread('M26 145 Q43 171 78 212 Q49 161 26 145','#ffdf8a','#bb702c',1);
   ctx.restore();
  }
  ctx.restore();
 }
 ctx.restore();texture.needsUpdate=true;
}

export function dressSela(actor,art){
 if(actor.id!=='mage'||actor.sword.userData.tideRose)return actor;
 engrave(actor.sword,m=>setting(m,actor.sword.userData.tipY));
 engrave(direct(actor.neck),diadem);
 const fabric=actor.cape.material;
 brocade(fabric.uniforms?.vesture?.value);
 // The renderer may first discover the high-density buffer after dressing.
 if(fabric.userData&&fabric.uniforms?.vesture&&globalThis.document?.documentElement?.dataset?.edition==='v3')
  fabric.userData.restitch=brocade;
 actor.sword.userData.tideRose=true;
 return actor;
}
