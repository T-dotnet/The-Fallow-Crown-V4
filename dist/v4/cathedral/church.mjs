// The building, its furniture and the people in it. The model is a real cut
// section: brick shows wherever the saw went through.
import * as THREE from '/shrine/vendor/three.module.min.js';
import {pen,saint,seraph,face,star,ellipse,rng,TAU} from './painter.mjs';
import {niche} from './mosaic.mjs';
const {sin,cos,PI}=Math,r=rng(988);
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,pen(g));return c}
function tex(c,data=false){const t=new THREE.CanvasTexture(c);if(!data)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const speck=(g,w,h,n,a=.10)=>{for(let i=0;i<n;i++){g.fillStyle=r()<.5?`rgba(30,14,6,${a*r()})`:`rgba(255,240,205,${a*r()})`;g.beginPath();g.ellipse(r()*w,r()*h,2+r()*16,1+r()*7,r()*3,0,TAU);g.fill()}};
// Carved vine scrolls, used both as colour and as relief on the gilding.
function vine(){return canvas(512,512,g=>{
 g.fillStyle='#6d6d6d';g.fillRect(0,0,512,512);g.lineCap='round';
 for(const [c,k] of [['#2c2c2c',1.5],['#e8e8e8',1]])for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  g.save();g.translate(64+i*128,64+j*128);g.scale((i+j)%2?-1:1,1);g.strokeStyle=g.fillStyle=c;g.lineWidth=11*k;g.beginPath();
  for(let t=0;t<=44;t++){const a=t*.23,q=54-t*1.02;g.lineTo(q*cos(a),q*sin(a))}g.stroke();
  for(let n=0;n<9;n++){const a=n*.7;g.beginPath();g.ellipse(58*cos(a),58*sin(a),13*k,6*k,a+.7,0,TAU);g.fill()}
  g.beginPath();g.arc(0,0,10*k,0,TAU);g.fill();g.restore()}
})}
const vineColour=()=>{const c=vine(),g=c.getContext('2d');g.globalCompositeOperation='multiply';g.fillStyle='#fff';g.fillRect(0,0,512,512);g.globalCompositeOperation='lighter';g.fillStyle='#2c2620';g.fillRect(0,0,512,512);return c};
const band=(p,x,y,w,h,a='#8d2530',b='#f0be55')=>{p.fill(`M${x},${y}h${w}v${h}h${-w}Z`,b);p.fill(`M${x},${y+h*.1}h${w}v${h*.8}h${-w}Z`,a);const n=Math.max(1,Math.round(w/h));for(let i=0;i<n;i++){const X=x+w*(i+.5)/n,Y=y+h/2,q=h*.32;p.fill(`M${X},${Y-q}L${X+q},${Y}L${X},${Y+q}L${X-q},${Y}Z`,b);p.fill(ellipse(X,Y,q*.36),i%2?'#2a8f86':'#1f4b9c')}};
const windows=[-1.9,.55];
export function wallTop(z){return z<1.35?7.2:7.2-3.5*(1-(1-Math.min(1,(z-1.35)/2.9))**2)**.8}
function sideFresco(flip){const k=128,w=9.4*k,h=7.2*k;return canvas(w,h,(g,p)=>{
 const X=z=>(z+5)*k,Y=y=>h-y*k;
 g.fillStyle='#1d3f78';g.fillRect(0,0,w,h);speck(g,w,h,1700,.12);
 g.fillStyle='#b98d55';g.fillRect(0,Y(.95),w,.95*k);
 for(let i=0;i<15;i++){const x=i*.65*k;g.fillStyle=i%2?'#e9d9b4':'#d8c090';g.beginPath();g.moveTo(x,Y(.9));g.quadraticCurveTo(x+.32*k,Y(.45),x+.65*k,Y(.9));g.lineTo(x+.65*k,Y(.02));g.lineTo(x,Y(.02));g.fill();p.line(`M${x},${Y(.86)}Q${x+.32*k},${Y(.4)} ${x+.65*k},${Y(.86)}`,'#92323a',5);p.line(`M${x},${Y(.2)}h${.65*k}`,'#92323a',4)}
 band(p,0,Y(1.15),w,.24*k);
 for(let i=0;i<7;i++){const z=-4.45+i*1.3;p.fill(`M${X(z)-.56*k},${Y(1.2)}V${Y(2.95)}A${.56*k},${.56*k} 0 0,1 ${X(z)+.56*k},${Y(2.95)}V${Y(1.2)}Z`,'#e0a945');p.fill(`M${X(z)-.52*k},${Y(1.2)}V${Y(2.95)}A${.52*k},${.52*k} 0 0,1 ${X(z)+.52*k},${Y(2.95)}V${Y(1.2)}Z`,i%2?'#24599a':'#2d6f6a');p.at(X(z),Y(3.28),.40,()=>saint(p,i+(flip?4:2)))}
 band(p,0,Y(3.78),w,.22*k,'#1f4b9c');
 for(const z of windows){for(const [q,c] of [[.98,'#f0be55'],[.93,'#8d2530'],[.78,'#f0be55']])p.fill(`M${X(z)-q*k},${Y(3.95)}V${Y(5.75)}A${q*k},${q*k} 0 0,1 ${X(z)+q*k},${Y(5.75)}V${Y(3.95)}Z`,c)}
 for(const [z,n] of [[-4.0,3],[-.68,0],[2.2,5]]){p.fill(ellipse(X(z),Y(4.9),.62*k*.8),'#f0be55');p.fill(ellipse(X(z),Y(4.9),.56*k*.8),'#7a2335');p.at(X(z),Y(4.9),.42,()=>n?seraph(p):(p.fill(ellipse(0,0,92),'#f0bd4d'),face(p,{hair:'#4b2a17',beard:'#4b2a17',long:20})))}
 band(p,0,Y(7.16),w,.36*k);
 for(let i=0;i<46;i++){const x=r()*w,y=Y(6.65-r()*.35);star(p,x,y,5+r()*5)}
 speck(g,w,h,900,.10);
})}
function rearFresco(){const k=100,w=12*k,h=13.2*k;return canvas(w,h,(g,p)=>{
 const X=x=>(x+6)*k,Y=y=>h-y*k;g.fillStyle='#1b3c78';g.fillRect(0,0,w,h);speck(g,w,h,1800,.12);
 for(let i=0;i<70;i++){const a=PI*r(),q=4.95+r()*.9;star(p,X(q*cos(a)),Y(7+q*sin(a)),5+r()*8)}
 const ring=(q,c)=>p.fill(`M${X(-q)},${Y(0)}V${Y(7)}A${q*k},${q*k} 0 0,1 ${X(q)},${Y(7)}V${Y(0)}Z`,c);
 ring(4.86,'#f0be55');ring(4.81,'#8d2530');
 for(let i=0;i<48;i++){const a=PI*(i+.5)/48;p.fill(ellipse(X(4.6*cos(a)),Y(7+4.6*sin(a)),i%2?11:7),i%2?'#f0be55':'#2a8f86')}
 p.at(X(-3.98),Y(11.15),.36,()=>seraph(p),-.5);p.at(X(3.98),Y(11.15),.36,()=>seraph(p),.5);
 speck(g,w,h,700,.1);
})}
const vault=()=>canvas(1024,512,(g,p)=>{g.fillStyle='#16357a';g.fillRect(0,0,1024,512);speck(g,1024,512,900,.12);for(let i=0;i<13;i++)for(let j=0;j<6;j++)star(p,40+i*78+(j%2)*39,44+j*85,12+(i*j%3)*3)});
const paving=()=>{const k=110,w=12*k,h=9.4*k;return canvas(w,h,(g,p)=>{
 const tones=['#c9b695','#d8c8a8','#bba783','#e2d5ba'];
 for(let i=0;i<20;i++)for(let j=0;j<16;j++){const s=w/20;p.fill(`M${i*s},${j*s}h${s}v${s}h${-s}Z`,(i+j)%2?tones[r()*4|0]:['#4a5148','#5a2f33','#3f4a5c'][(i*3+j)%3]);if((i+j)%2)p.fill(`M${(i+.5)*s},${(j+.2)*s}l${s*.3},${s*.3}l${-s*.3},${s*.3}l${-s*.3},${-s*.3}Z`,'#8f2f33')}
 const cx=w/2,cy=6.7*k;for(const [q,c] of [[2.35,'#e6d6b0'],[2.22,'#7b2630'],[1.95,'#e6d6b0'],[1.88,'#274d7a'],[1.2,'#d9b45d'],[1.12,'#efe4c9']])p.fill(ellipse(cx,cy,q*k),c);
 for(let i=0;i<16;i++){const a=TAU*i/16;p.at(cx,cy,k,()=>{p.fill('M0,-1.86L.24,-1.5L0,-1.22L-.24,-1.5Z',i%2?'#d9b45d':'#efe4c9');p.fill('M0,-1.08L.17,-.55L0,0L-.17,-.55Z',i%2?'#7b2630':'#274d7a')},a);p.fill(ellipse(cx+2.085*k*cos(a),cy+2.085*k*sin(a),9),'#d9b45d')}
 speck(g,w,h,2600,.10);g.strokeStyle='rgba(40,24,14,.45)';g.lineWidth=2;for(let i=0;i<=20;i++){g.beginPath();g.moveTo(i*w/20,0);g.lineTo(i*w/20,h);g.stroke()}
})};
const brick=()=>canvas(256,256,g=>{g.fillStyle='#caa98a';g.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){g.fillStyle=['#8e3d2c','#9c4834','#7e3326','#a4533b'][r()*4|0];g.fillRect(i*64+(j%2)*32+2,j*32+2,60,28)}speck(g,256,256,240,.2)});
const leaded=n=>canvas(256,512,(g,p)=>{g.fillStyle='#0a0808';g.fillRect(0,0,256,512);const c=['#2f7fe0','#e0483a','#f7b93e','#35ab8d','#7fc6f5','#fbe6ae'];for(let j=0;j<8;j++)for(let i=0;i<4;i++){const x=i*64+32,y=j*64+32;p.fill(`M${x},${y-29}L${x+29},${y}L${x},${y+29}L${x-29},${y}Z`,c[(i+j*2+n)%6]);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])p.fill(`M${x+a*30},${y+b*30}h${-a*24}L${x+a*30},${y+b*6}Z`,c[(i*j+n+(a>0?1:3))%6])}p.at(128,150,.46,()=>{p.fill(ellipse(0,0,124),'#0a0808');p.fill(ellipse(0,0,116),'#c23630');p.fill(ellipse(0,0,96),'#f8c758');face(p,{hair:'#5a2c15',beard:n%2?'#5a2c15':''})})});
const icon=n=>canvas(256,420,(g,p)=>{const q=g.createLinearGradient(0,0,0,420);q.addColorStop(0,'#f6cd6b');q.addColorStop(1,'#c98c33');g.fillStyle=q;g.fillRect(0,0,256,420);p.line('M7,7H249V413H7Z','#7d2430',12);p.at(128,30,.62,()=>saint(p,n));speck(g,256,420,120,.1)});
const bust=n=>canvas(200,210,(g,p)=>{g.fillStyle='#edbd57';g.fillRect(0,0,200,210);p.at(100,18,.78,()=>saint(p,n));p.line('M4,4H196V206H4Z','#7d2430',9)});

export function buildChurch(scene,U){
 const bins=new Map(),candles=[],lamps=[],white=new THREE.Color();
 const relief=tex(vine(),true),bricks=tex(brick());
 const std=(color,roughness=.7,metalness=0,o={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...o});
 const M={gilt:std('#e0a640',.30,.95),carved:std('#ffd070',.40,.85,{bumpMap:relief,bumpScale:1.6,map:tex(vineColour())}),bronze:std('#8a5a2a',.38,.9),brick:std('#fff',.95,0,{map:bricks}),plaster:std('#efe6d6',.9),wood:std('#3b2116',.45),walnut:std('#1d120e',.4),
  marble:std('#e9ddc8',.28),porphyry:std('#6f2230',.25),green:std('#2f6a5b',.4,.3),snow:std('#eef4ff',.85),wax:std('#f5dfae',.6,0,{emissive:'#7a3b12',emissiveIntensity:.5}),carpet:std('#8d1f2c',.95),black:std('#17120f',.7),
  skin:std('#d3a27a',.7),lapis:std('#1c3f93',.35,.2),cloth1:std('#d8ab4b',.42,.55),cloth2:std('#5a2434',.9),cloth3:std('#2e4a62',.9),cloth4:std('#5b5140',.9),cloth5:std('#e9dfcd',.9),cloth6:std('#a53a34',.9)};
 for(const k in M)M[k].name=k;
 for(const t of [M.carved.bumpMap,M.carved.map])t.repeat.set(1.15,1.15);
 const at=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
 function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){const o=g.index?g.toNonIndexed():g.clone();const S=Array.isArray(s)?s:[s,s,s];at.compose(new THREE.Vector3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),new THREE.Vector3(...S));o.applyMatrix4(at);
  // A mirrored piece needs its triangles turned, or it shows its inside.
  if(S[0]*S[1]*S[2]<0)for(const [k,n] of [['position',3],['normal',3],['uv',2]]){const b=o.attributes[k].array;for(let i=0;i<b.length;i+=n*3)for(let j=0;j<n;j++){const t=b[i+n+j];b[i+n+j]=b[i+2*n+j];b[i+2*n+j]=t}}
  if(!bins.has(m))bins.set(m,[]);bins.get(m).push(o)}
 const box=(m,x,y,z,w,h,d,ry=0,rz=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(m===M.carved||m===M.brick){const u=g.attributes.uv,k=m===M.carved?2:1;for(let i=0;i<24;i++){const f=i>>2;u.setXY(i,u.getX(i)*(f<2?d:w)*k,u.getY(i)*(f===2||f===3?d:h)*k)}}add(m,g,x,y,z,0,ry,rz)};
 const lathe=(pts,n=24,a=0,b=TAU)=>new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),n,a,b);
 const rod=(m,x,y,z,q,h,n=10)=>add(m,new THREE.CylinderGeometry(q,q,h,n),x,y+h/2,z);
 const mesh=(g,m,cast=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;scene.add(o);return o};
 const candle=(x,y,z,h=.3,q=.022)=>{candles.push([x,y+h,z,q]);add(M.wax,new THREE.CylinderGeometry(q*.86,q,h,7),x,y+h/2,z)};
 const cross=(x,y,z,s=1,m=M.gilt)=>{box(m,x,y+.7*s,z,.09*s,1.4*s,.07*s);box(m,x,y+1.18*s,z,.34*s,.07*s,.07*s);box(m,x,y+.94*s,z,.66*s,.08*s,.07*s);box(m,x,y+.44*s,z,.42*s,.07*s,.07*s,0,-.38);for(const [a,b] of [[0,1.42],[-.35,.94],[.35,.94]])add(m,new THREE.SphereGeometry(.065*s,10,8),x+a*s,y+b*s,z)};
 const arch=(q,y0,ys)=>{const s=new THREE.Shape();s.moveTo(-q,y0);s.lineTo(q,y0);s.lineTo(q,ys);s.absarc(0,ys,q,0,PI,false);s.lineTo(-q,y0);return s};
 const cut=(shape,depth,faceMat,sideMat)=>{const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:48});return mesh(g,[faceMat,sideMat])};

 // Plinth.
 box(M.walnut,0,-.95,-.55,14.6,1.0,11.2);box(M.wood,0,-.36,-.55,14.2,.2,10.8);box(M.gilt,0,-.5,-.55,14.68,.05,11.28);box(M.gilt,0,-1.36,-.55,14.7,.07,11.3);box(M.walnut,0,-1.52,-.55,15,.26,11.6);
 box(M.brick,0,-.14,-.55,13.3,.26,9.9);
 const plate=canvas(1024,128,g=>{g.fillStyle='#c4913e';g.fillRect(0,0,1024,128);g.strokeStyle='#4a2c12';g.lineWidth=5;g.strokeRect(12,12,1000,104);g.fillStyle='#2f1a0b';g.font='700 56px Cinzel,Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ЦЕРКОВЬ ЗНАМЕНИЯ',512,68)});
 mesh(new THREE.BoxGeometry(4.2,.52,.06),std('#fff',.35,.75,{map:tex(plate)})).position.set(0,-.93,5.08);

 // Floor. The reflection is laid over the marble by the page.
 const marble=std('#fff',.34,.05,{map:tex(paving())});
 const floor=mesh(new THREE.PlaneGeometry(12,9.4),marble,false);floor.rotation.x=-PI/2;floor.position.set(0,.001,-.3);
 floor.userData.floor=true;
 // Solea, ambon and carpet.
 for(const [z,y,h] of [[-1.55,.0,.16],[-1.9,.16,.16]])box(M.marble,0,y+h/2,(z-5)/2,12,h,z+5);
 add(M.marble,lathe([[1.75,0],[1.75,.16],[1.72,.17],[0,.17]],48,-PI/2,PI),0,0,-1.55);add(M.marble,lathe([[1.35,.16],[1.35,.32],[1.32,.33],[0,.33]],48,-PI/2,PI),0,0,-1.72);
 box(M.gilt,0,.162,-1.552,12,.018,.02);box(M.gilt,0,.322,-1.902,12,.018,.02);
 box(M.carpet,0,.012,2.35,1.36,.02,4.0);for(const s of [-1,1])box(M.gilt,s*.6,.024,2.35,.04,.006,4.0);

 // Rear wall, its great opening, and the shell behind the glass.
 const rear=tex(rearFresco());rear.repeat.set(1/12,1/13.2);rear.offset.set(.5,0);
 const back=new THREE.Shape();back.moveTo(-6,0);back.lineTo(6,0);back.lineTo(6,7.2);back.absarc(0,7.2,6,0,PI,false);back.lineTo(-6,0);
 const mouth=new THREE.Path();mouth.moveTo(-niche.half,niche.bottom);mouth.lineTo(niche.half,niche.bottom);mouth.lineTo(niche.half,niche.spring);mouth.absarc(0,niche.spring,niche.half,0,PI,false);mouth.lineTo(-niche.half,niche.bottom);back.holes.push(mouth);
 cut(back,.5,std('#fff',.85,0,{map:rear}),M.gilt).position.z=-5;
 {const q=new THREE.Shape();q.moveTo(-6.5,0);q.lineTo(6.5,0);q.lineTo(6.5,7.2);q.absarc(0,7.2,6.5,0,PI,false);q.lineTo(-6.5,0);cut(q,.4,M.brick,M.plaster).position.z=-6.6;for(const s of [-1,1])box(M.plaster,s*6.34,3.6,-5.8,.4,7.2,1.6)}
 // Moulded gilt frame around the glass.
 const line=[];for(let i=0;i<=8;i++)line.push(new THREE.Vector3(-niche.half,niche.bottom+(niche.spring-niche.bottom)*i/8,0));for(let i=1;i<=40;i++){const a=PI-PI*i/40;line.push(new THREE.Vector3(niche.half*cos(a),niche.spring+niche.half*sin(a),0))}for(let i=1;i<=8;i++)line.push(new THREE.Vector3(niche.half,niche.spring-(niche.spring-niche.bottom)*i/8,0));
 const path=new THREE.CatmullRomCurve3(line);
 add(M.gilt,new THREE.TubeGeometry(path,150,.085,10),0,0,-4.46);
 for(let i=0;i<=74;i++){const p=path.getPointAt(i/74),k=1.046;add(M.gilt,new THREE.SphereGeometry(.052,8,6),p.x*k,niche.spring+(p.y-niche.spring)*(p.y>niche.spring?k:1),-4.46)}

 // Side walls with their frescoes, panes and plaster outside.
 const panes=[];
 for(const s of [-1,1]){
  const profile=()=>{const q=new THREE.Shape();q.moveTo(-5,0);q.lineTo(4.4,0);for(let i=0;i<=26;i++){const z=4.4-3.05*i/26;q.lineTo(z,wallTop(z))}q.lineTo(-5,7.2);q.lineTo(-5,0);
   for(const z of windows){const w=new THREE.Path();w.moveTo(z-.62,4.15);w.lineTo(z+.62,4.15);w.lineTo(z+.62,5.75);w.absarc(z,5.75,.62,0,PI,false);w.lineTo(z-.62,4.15);q.holes.push(w)}return q};
  const t=tex(sideFresco(s>0));t.repeat.set(1/9.4,1/7.2);t.offset.set(5/9.4,0);
  const inner=cut(profile(),.45,std('#fff',.86,0,{map:t}),M.brick);inner.rotation.y=-PI/2;inner.position.x=s>0?6.45:-6;
  const outer=cut(profile(),.16,M.plaster,M.brick);outer.rotation.y=-PI/2;outer.position.x=s>0?6.61:-6.45;
  windows.forEach((z,i)=>{
   const g=new THREE.ShapeGeometry(arch(.62,4.15,5.75),24),P=g.attributes.position,uv=g.attributes.uv;for(let j=0;j<P.count;j++)uv.setXY(j,(P.getX(j)+.62)/1.24,(P.getY(j)-4.15)/2.22);
   const c=leaded(i+(s>0?2:0)),m=new THREE.MeshStandardMaterial({color:'#222',roughness:.15,emissive:'#fff',emissiveMap:tex(c),side:THREE.DoubleSide});panes.push(m);
   const o=mesh(g,m,false);o.rotation.y=-s*PI/2;o.position.set(s*6.2,0,z);
   add(M.gilt,new THREE.TorusGeometry(.66,.04,8,30,PI),s*5.98,5.75,z,0,PI/2);for(const e of [-1,1])rod(M.gilt,s*5.98,4.12,z+e*.66,.04,1.63);box(M.marble,s*5.9,4.08,z,.34,.1,1.6);
   // Shaft of coloured light.
   const w=new THREE.BufferGeometry(),dx=-s*4.3,dy=-4.05,a=[],b=[];for(const [e,f] of [[-.55,4.3],[.55,4.3],[.55,6.2],[-.55,6.2]]){a.push([s*5.95,f,z+e]);b.push([s*5.95+dx,Math.max(.03,f+dy-(f-4.3)*.35),z+e*1.5+.9])}
   const v=[],h=[];const quad=(A,B,C,D)=>{for(const q of [A,B,C,A,C,D]){v.push(...q);h.push(a.includes(q)?1:0)}};for(let k=0;k<4;k++)quad(a[k],a[(k+1)%4],b[(k+1)%4],b[k]);
   w.setAttribute('position',new THREE.Float32BufferAttribute(v,3));w.setAttribute('aT',new THREE.Float32BufferAttribute(h,1));
   const beam=new THREE.Mesh(w,new THREE.ShaderMaterial({uniforms:{...U,uTint:{value:new THREE.Color(i?'#ffd9a0':'#a9cfff')}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'attribute float aT;varying float t;varying vec3 q;void main(){t=aT;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float t;varying vec3 q;uniform float uShaft,uTime;uniform vec3 uTint,uSun;void main(){float n=.72+.28*sin(q.z*9.+q.y*2.+uTime*.3);gl_FragColor=vec4(uTint*uSun*uShaft*n*(.012+.10*t*t),1.);}'}));beam.renderOrder=5;beam.userData.air=true;scene.add(beam);
   const pool=new THREE.Mesh(new THREE.PlaneGeometry(2.1,1.7),new THREE.ShaderMaterial({uniforms:{...U,map:{value:tex(c)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D map;uniform float uShaft;uniform vec3 uSun;void main(){vec2 e=smoothstep(0.,.22,u)*smoothstep(0.,.22,1.-u);vec3 c=vec3(0.);for(int i=-2;i<3;i++)for(int j=-2;j<3;j++)c+=texture2D(map,u.yx+vec2(i,j)*.018).rgb;gl_FragColor=vec4(c/25.*c/25.*e.x*e.y*uSun*uShaft*.42,1.);}'}));
   pool.rotation.x=-PI/2;pool.position.set(s*1.65,z+.9<-1.3?.34:.03,z+.9);pool.userData.air=true;scene.add(pool);
  });
  // Marble column with a gilded capital, before the apse.
  const x=s*5.22,z=-4.35;
  add(M.porphyry,lathe([[.52,.32],[.52,.6],[.44,.66],[.46,.76],[.36,.86],[.34,.95],[.30,6.1],[.33,6.16]],28),x,0,z);
  add(M.gilt,lathe([[.31,6.1],[.38,6.16],[.31,6.22],[.34,6.4],[.48,6.86],[.55,6.92]],28),x,0,z);for(let i=0;i<10;i++){const a=TAU*i/10;add(M.gilt,new THREE.SphereGeometry(.1,8,6),x+.43*cos(a),6.72,z+.43*sin(a),0,0,0,[1,1.7,1])}
  box(M.marble,x,7.02,z,1.15,.2,1.15);box(M.gilt,s*5.93,7.2,-1.8,.2,.1,6.3);
 }
 // Star vault, and the section through it.
 const sky=tex(vault());sky.repeat.set(1,1);
 const shell=new THREE.CylinderGeometry(6,6,4,72,1,true,-PI/2,PI);shell.rotateX(PI/2);
 const inner=mesh(shell,std('#fff',.85,0,{map:sky,side:THREE.BackSide}),false);inner.position.set(0,7.2,-3);inner.rotation.z=0;
 // The cylinder's half turn has to stand above the springing line.
 {const P=shell.attributes.position;let low=0;for(let i=0;i<P.count;i++)low=Math.min(low,P.getY(i));if(low<-1)shell.rotateZ(PI)}
 const ringShape=(a,b)=>{const q=new THREE.Shape();q.absarc(0,0,b,0,PI,false);q.lineTo(-a,0);q.absarc(0,0,a,PI,0,true);q.lineTo(b,0);return q};
 cut(ringShape(6.02,6.55),4.55,M.brick,M.green).position.set(0,7.2,-5.55);
 const rib=new THREE.ExtrudeGeometry(ringShape(5.72,6.03),{depth:.34,bevelEnabled:false,curveSegments:64});add(M.gilt,rib,0,7.2,-1.36);
 for(let i=0;i<=44;i++){const a=PI*i/44;add(i%2?M.porphyry:M.lapis,new THREE.OctahedronGeometry(.095),5.875*cos(a),7.2+5.875*sin(a),-1.0)}
 for(const z of [-2.5,-3.8])add(M.gilt,new THREE.TorusGeometry(5.96,.05,8,64,PI),0,7.2,z);

 // Roof: snow, kokoshniks and cupolas.
 const cap=new THREE.CylinderGeometry(6.64,6.64,4.5,60,8,true,-PI*.23,PI*.46);{cap.rotateX(PI/2);const P=cap.attributes.position;let y=0;for(let i=0;i<P.count;i++)y+=P.getY(i);if(y<0)cap.rotateZ(PI);for(let i=0;i<P.count;i++){const k=1+.012*sin(P.getX(i)*3.1+P.getZ(i)*2)+.006*sin(P.getX(i)*7);P.setX(i,P.getX(i)*k);P.setY(i,P.getY(i)*k)}cap.computeVertexNormals()}M.snow.side=THREE.DoubleSide;add(M.snow,cap,0,7.2,-3.3);
 const onion=(q,mat,twist)=>{const pts=[[.62,0],[.74,.1],[.95,.35],[1,.62],[.94,.92],[.76,1.22],[.5,1.5],[.28,1.74],[.13,1.98],[.06,2.25],[.03,2.45]],curve=new THREE.SplineCurve(pts.map(a=>new THREE.Vector2(...a))).getPoints(44),g=new THREE.LatheGeometry(curve,96),P=g.attributes.position;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(z,x),k=1+.055*Math.abs(sin(a*7+y*twist))*Math.min(1,Math.hypot(x,z)*2);P.setXYZ(i,x*k,y,z*k)}g.computeVertexNormals();g.scale(q,q,q);return [mat,g]};
 const cupola=(x,y,z,q,h,mat,twist)=>{
  add(M.plaster,lathe([[q*1.12,0],[q*1.12,.18],[q*.76,.26],[q*.76,h-.2],[q*.9,h-.12],[q*.9,h]],36),x,y,z);add(M.gilt,new THREE.TorusGeometry(q*.86,.05,8,40),x,y+h,z,PI/2);
  for(let i=0;i<8;i++){const a=TAU*(i+.5)/8,X=x+q*.765*sin(a),Z=z+q*.765*cos(a);add(M.glow,new THREE.ShapeGeometry(arch(q*.12,0,h*.42),10),X,y+.4,Z,0,a);add(M.gilt,new THREE.TorusGeometry(q*.16,.022,6,14,PI),X,y+.4+h*.42,Z,0,a);
   }
  const [m,g]=onion(q,mat,twist);add(m,g,x,y+h,z);cross(x,y+h+q*2.4,z,q*.72);
 };
 M.glow=new THREE.MeshStandardMaterial({color:'#000',emissive:'#ffb347',emissiveIntensity:2,side:THREE.DoubleSide});
 cupola(0,13.45,-3.3,1.45,1.7,M.gilt,2.2);cupola(-4.05,12.2,-3.3,.86,1.45,M.lapis,3);cupola(4.05,12.2,-3.3,.86,1.45,M.green,-3);
 // Snow banked around the outside.
 for(let i=0;i<54;i++){const s=i%2?1:-1,z=-5.6+r()*10,q=.22+r()*.34;add(M.snow,new THREE.SphereGeometry(1,14,8),s*(6.72+r()*.32),-.24,z,0,r()*3,0,[q,q*.42,q*1.5])}

 // Icon screen: local tier, feast tier, royal doors, cresting.
 const zf=-3.05,base=.32;
 box(M.carved,0,base+.2,zf,11.9,.4,.3);box(M.wood,0,base+1.45,zf-.06,11.9,2.1,.12);box(M.wood,0,3.28,zf-.06,11.9,.85,.12);
 for(const [y,h,d] of [[2.72,.16,.46],[2.83,.05,.54],[3.72,.13,.44],[3.81,.05,.54]])box(h>.1?M.carved:M.gilt,0,y,zf,11.95,h,d);
 const picture=(c,x,y,w,h)=>{const o=mesh(new THREE.PlaneGeometry(w,h),std('#fff',.42,.12,{map:tex(c)}),false);o.position.set(x,y,zf+.075);for(const [X,Y,A,B] of [[0,h/2,w+.1,.07],[0,-h/2,w+.1,.07],[-w/2,0,.07,h],[w/2,0,.07,h]])box(M.gilt,x+X,y+Y,zf+.09,A,B,.09)};
 [[1.62,1,0],[2.83,3,5],[4.04,2,4],[5.22,7,6]].forEach(([x,a,b])=>{picture(icon(a),-x,1.66,.98,1.6);picture(icon(b),x,1.66,.98,1.6);for(const s of [-1,1])add(M.gilt,new THREE.TorusGeometry(.5,.045,8,26,PI),s*x,2.44,zf+.13,0,0,0,[1,.42,1])});
 for(let i=-6;i<=6;i++)picture(bust(Math.abs(i)===0?0:(i+9)*2+1),i*.88,3.28,.66,.68);
 const post=(x,y,h,q)=>{const g=new THREE.CylinderGeometry(q,q,h,16,40),P=g.attributes.position;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i)),k=1+.22*sin(a*2+P.getY(i)*17);P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k)}g.computeVertexNormals();add(M.gilt,g,x,y+h/2,zf+.2);for(const Y of [y,y+h])add(M.gilt,new THREE.SphereGeometry(q*1.7,12,8),x,Y,zf+.2)};
 for(const x of [1,2.23,3.44,4.63,5.82])for(const s of [-1,1])post(s*x,.78,1.86,.062);for(let i=-7;i<7;i++)post((i+.5)*.88,2.9,.76,.036);
 // Royal doors, pierced so the lamp behind shows through.
 for(const s of [-1,1]){const d=new THREE.Shape();d.moveTo(0,0);d.lineTo(.82,0);d.lineTo(.82,1.35);d.quadraticCurveTo(.70,1.86,0,2.0);d.lineTo(0,0);for(const y of [.62,1.12]){const o=new THREE.Path();o.absarc(.41,y,.17,0,TAU,false);d.holes.push(o)}
  add(M.carved,new THREE.ExtrudeGeometry(d,{depth:.08,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2}),s*.02,.72,zf+.1,0,0,0,[s,1,1]);
  for(const [y,n] of [[1.34,8],[1.84,2]]){const o=mesh(new THREE.CircleGeometry(.165,28),std('#fff',.4,0,{map:tex(bust(s>0?n+1:n))}),false);o.position.set(s*.43,y,zf+.16);add(M.gilt,new THREE.TorusGeometry(.175,.024,8,30),s*.43,y,zf+.2)}
 }
 add(M.gilt,new THREE.TorusGeometry(.93,.06,10,36,PI),0,1.98,zf+.14,0,0,0,[1,.78,1]);
 for(let i=0;i<=26;i++){const x=-5.7+i*11.4/26,c=Math.abs(x)<1.3?0:1;if(c){add(M.gilt,new THREE.TorusGeometry(.15,.032,6,18,PI),x,3.84,zf+.05);add(M.gilt,new THREE.OctahedronGeometry(.07),x,4.08,zf+.05,0,0,0,[.8,1.5,.8])}}
 {const q=new THREE.Shape();q.moveTo(-1.35,0);q.bezierCurveTo(-1.1,.1,-.95,.55,-.5,.62);q.bezierCurveTo(-.25,.66,-.12,.8,0,.98);q.bezierCurveTo(.12,.8,.25,.66,.5,.62);q.bezierCurveTo(.95,.55,1.1,.1,1.35,0);add(M.carved,new THREE.ExtrudeGeometry(q,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03}),0,3.82,zf-.05);cross(0,4.72,zf,.55)}
 // Oil lamps on chains before the icons.
 const cup=[M.ruby=std('#a5131f',.12,0,{emissive:'#ff2a1a',emissiveIntensity:1.6}),M.sea=std('#134fa5',.12,0,{emissive:'#2a6dff',emissiveIntensity:1.6})];
 [-5.22,-4.04,-2.83,-1.62,0,1.62,2.83,4.04,5.22].forEach((x,i)=>{const y=2.56,z=zf+.46;rod(M.gilt,x,y+.08,z,.007,.12,5);add(cup[i%2],lathe([[0,-.08],[.05,-.06],[.082,.02],[.07,.09]],14),x,y,z);add(M.gilt,new THREE.TorusGeometry(.082,.012,6,18),x,y+.06,z,PI/2);candles.push([x,y+.08,z,.018])});

 // Hanging choroi.
 const choros=(x,y,z,q)=>{rod(M.bronze,x,y+.9,z,.018,Math.sqrt(36-x*x)+7.2-y-1);
  [[q,0,12],[q*.56,.42,8]].forEach(([a,b,n],k)=>{add(M.gilt,new THREE.TorusGeometry(a,.038,8,48),x,y+b,z,PI/2);add(M.gilt,new THREE.CylinderGeometry(a,a,.13,48,1,true),x,y+b,z);for(let i=0;i<n;i++){const t=TAU*(i+k*.5)/n,X=x+a*cos(t),Z=z+a*sin(t);add(M.gilt,lathe([[.01,0],[.05,.03],[.06,.06]],10),X,y+b+.05,Z);candle(X,y+b+.09,Z,.2,.018);if(i%2===0){const e=new THREE.Vector3(x-X,.9-b,z-Z),l=e.length(),g=new THREE.CylinderGeometry(.008,.008,l,5);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),e.normalize()));add(M.gilt,g,(x+X)/2,y+(b+.9)/2,(z+Z)/2)}}});
  add(M.gilt,new THREE.SphereGeometry(.13,16,12),x,y-.12,z);add(M.gilt,new THREE.ConeGeometry(.05,.2,10),x,y-.32,z,PI);lamps.push([x,y+.4,z])};
 choros(-4.72,6.35,-.75,.78);choros(4.72,6.35,-.75,.78);
 // Round candle stands, crowded with thin tapers.
 const stand=(x,z,s=1)=>{add(M.gilt,lathe([[.34,0],[.35,.05],[.2,.1],[.08,.18],[.055,.4],[.1,.46],[.05,.54],[.045,.9],[.1,.96],[.14,1.0],[.46,1.04],[.48,1.1],[.44,1.12],[0,1.1]].map(([a,b])=>[a*s,b*s]),32),x,0,z);
  for(const [a,n] of [[.40,16],[.28,11],[.16,6]])for(let i=0;i<n;i++)if(r()<.88){const t=TAU*i/n+a*9;candle(x+a*s*cos(t),1.1*s,z+a*s*sin(t),.16+r()*.22,.014)}candle(x,1.1*s,z,.5,.03);lamps.push([x,1.75*s,z])};
 stand(-3.15,-.62);stand(3.15,-.62);stand(-4.55,1.5,.95);stand(4.55,1.5,.95);
 // Lectern with the feast icon.
 box(M.wood,1.95,.5,1.2,.52,1,.4);box(M.carpet,1.95,.74,1.42,.5,.55,.02);add(M.gilt,new THREE.BoxGeometry(.66,.05,.54),1.95,1.1,1.2,.42);{const o=mesh(new THREE.PlaneGeometry(.4,.44),std('#fff',.4,0,{map:tex(bust(1))}),false);o.position.set(1.95,1.135,1.21);o.rotation.x=-PI/2+.42}

 // The faithful. Small robed figures keep the glass enormous.
 const person=(x,z,o)=>{const {y=0,turn=0,h=1,robe,cape,scarf,hair,light,kneel}=o,at=(m,g,X,Y,Z,rx=0,ry=0,rz=0,s=1)=>{const c=cos(turn),q=sin(turn);const e=g.index?g.toNonIndexed():g.clone();const S=Array.isArray(s)?s:[s,s,s];e.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(X,Y,Z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(...S)));add(m,e,x,y,z,0,turn,0,h)};
  const fold=(pts,n,k)=>{const g=lathe(pts,48),P=g.attributes.position;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),a=Math.atan2(Z,X),f=1+k*sin(a*n+Y*2)*Math.max(0,1-Y/1.25);P.setXYZ(i,X*f,Y,Z*f*.82)}g.computeVertexNormals();return g};
  const d=kneel?-.42:0;
  at(robe,fold([[0,0],[.31,0],[.29,.1],[.22,.7+d],[.17,.98+d],[.21,1.2+d],[.18,1.34+d],[.07,1.4+d],[0,1.41+d]],9,.07),0,0,0);if(kneel)at(robe,new THREE.SphereGeometry(.24,18,12),0,.16,-.3,0,0,0,[1,.7,1.5]);
  if(cape)at(cape,fold([[.34,.22],[.3,.5],[.26,.95],[.245,1.2],[.2,1.36],[.09,1.44]],7,.05),0,0,-.02);
  at(M.skin,new THREE.SphereGeometry(.105,20,16),0,1.55+d,.02,0,0,0,[.9,1.16,1]);
  if(scarf){at(scarf,new THREE.SphereGeometry(.135,20,14,0,TAU,0,PI*.62),0,1.565+d,-.022,-.42);at(scarf,new THREE.ConeGeometry(.19,.3,20,1,true),0,1.38+d,-.03)}
  if(hair)at(hair,new THREE.SphereGeometry(.119,20,14,0,TAU,0,PI*.56),0,1.575+d,-.012,-.4);
  if(o.beard)at(o.beard,new THREE.SphereGeometry(.075,14,10),0,1.46+d,.075,.2,0,0,[.95,1.5,.6]);
  for(const s of [-1,1])at(cape||robe,new THREE.CapsuleGeometry(.055,.3,5,10),s*.17,1.08+d,.13,-.95,0,-s*.42);
  at(M.skin,new THREE.SphereGeometry(.045,10,8),0,1.03+d,.29);
  if(light){const X=x+.29*h*sin(turn),Z=z+.29*h*cos(turn);candle(X,y+(1.03+d)*h,Z,.24,.012)}
  if(o.cross)cross(x+.17*sin(turn),y+1.12,z+.17*cos(turn)+.06,.14);
 };
 person(0,-1.25,{y:.33,turn:PI,robe:M.cloth5,cape:M.cloth1,hair:M.black,beard:M.cloth5,h:1.06});
 person(-1.15,-1.0,{y:.17,turn:PI-.5,robe:M.cloth1,hair:M.wood,light:1});
 person(-1.6,1.3,{turn:PI-.1,robe:M.cloth3,cape:M.cloth2,scarf:M.cloth5,light:1,h:.97});person(-2.35,1.75,{turn:PI-.3,robe:M.cloth4,scarf:M.cloth6,light:1,h:.94});person(-1.95,2.35,{turn:PI-.1,robe:M.cloth6,scarf:M.cloth1,h:.66,light:1});
 person(1.85,2.25,{turn:PI+.1,robe:M.cloth4,cape:M.black,hair:M.wood,beard:M.wood,h:1.04,light:1});person(2.75,1.9,{turn:PI+.3,robe:M.cloth2,scarf:M.cloth3,h:.97,light:1});person(3.4,.35,{turn:PI-.15,robe:M.cloth3,scarf:M.cloth5,kneel:1,h:.97});
 person(-3.75,.35,{turn:PI-.6,robe:M.black,scarf:M.black,h:.98,light:1});

 for(const [m,list] of bins){let n=0;for(const g of list)n+=g.attributes.position.count;const o=new THREE.BufferGeometry();
  for(const [k,s] of [['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*s);let i=0;for(const g of list){const b=g.attributes[k];if(b)a.set(b.array,i);i+=g.attributes.position.count*s}o.setAttribute(k,new THREE.BufferAttribute(a,s))}
  list.forEach(g=>g.dispose());mesh(o,m,m!==M.wax&&m!==M.glow)}
 // Flames.
 const tear=lathe([[0,0],[.5,.35],[.62,.8],[.4,1.6],[.14,2.5],[0,3.1]],8),fire=new THREE.InstancedMesh(tear,new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying float h;varying float f;uniform float uTime;void main(){h=position.y/3.1;vec4 o=instanceMatrix*vec4(0.,0.,0.,1.);float s=o.x*17.+o.z*31.;f=.86+.14*sin(uTime*9.+s)*sin(uTime*5.3+s*2.);vec3 p=position;p.y*=f;p.x+=h*h*.7*sin(uTime*3.1+s);gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(p,1.);}',fragmentShader:'varying float h;varying float f;uniform float uFire;void main(){gl_FragColor=vec4(mix(vec3(6.,3.6,1.5),vec3(6.,1.7,.3),smoothstep(.15,1.,h))*f*uFire,1.);}'}),candles.length);
 const m4=new THREE.Matrix4();candles.forEach(([x,y,z,q],i)=>{const s=.030+q*.28;fire.setMatrixAt(i,m4.makeScale(s,s*1.15,s).setPosition(x,y+.005,z))});fire.frustumCulled=false;scene.add(fire);
 return {floor,panes,lamps,glow:M.glow,candles:candles.length};
}
