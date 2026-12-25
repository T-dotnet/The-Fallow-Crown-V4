// The great glass: Our Lady of the Sign, set in separate tesserae. The
// drawing is painted once, then tiled the way a mosaicist works, in rows
// that run beside the nearest contour. Small glass keeps the faces.
import * as THREE from '/shrine/vendor/three.module.min.js';
import {pen,face,star,seraph,ellipse,rng,TAU} from './painter.mjs';
export const niche={half:4.3,bottom:2.8,spring:7,depth:1.35};
const K=1.6,W=860,H=850;
function paint(){
 const make=()=>{const c=document.createElement('canvas');c.width=W*K;c.height=H*K;const g=c.getContext('2d',{willReadFrequently:true});g.scale(K,K);g.translate(W/2,0);return g};
 const ctx=make(),region=make(),p=pen(ctx,region);
 region.fillStyle='#000';region.fillRect(-W/2,0,W,H);
 const arch=q=>`M${-q},${H}L${-q},430A${q},${q} 0 0,1 ${q},430L${q},${H}Z`;
 p.fill(arch(430),'#7c1f2b');p.fill(arch(420),'#f0b63e');p.fill(arch(410),'#12357f');p.fill(arch(372),'#f0b63e');p.fill(arch(362),'#d9992c');
 // Jewels in the lapis border.
 const jewel=(x,y,a,i)=>p.at(x,y,1,()=>{p.fill('M0,-17L13,0L0,17L-13,0Z',['#e2453a','#2fa98e','#f7e2ae'][i%3]);p.fill(ellipse(0,0,5),'#ffe9a8')},a);
 for(let i=0;i<=26;i++){const a=Math.PI*i/26;jewel(-391*Math.cos(a),430-391*Math.sin(a),a+Math.PI/2,i)}
 for(let i=1;i<9;i++)for(const s of [-1,1])jewel(s*391,430+i*48,0,i);
 // Light leaves the halo in long, alternating rays.
 region.save();ctx.save();const clip=new Path2D(arch(360));ctx.clip(clip);region.clip(clip);
 for(let i=0;i<40;i++){const a=TAU*(i+.5)/40,b=.040;p.fill(`M${150*Math.cos(a-b)},${235+150*Math.sin(a-b)}L${760*Math.cos(a-b)},${235+760*Math.sin(a-b)}L${760*Math.cos(a+b)},${235+760*Math.sin(a+b)}L${150*Math.cos(a+b)},${235+150*Math.sin(a+b)}Z`,i%2?'#e9b244':'#d6952c')}
 for(const [s,t] of [[-1,'ΜΡ'],[1,'ΘΥ']]){p.fill(ellipse(s*246,190,46),'#8d1f2c');p.fill(ellipse(s*246,190,39),'#17428f');p.text(t,s*246,192,44,'#ffe7a6');p.line(`M${s*246-22},162L${s*246+22},162`,'#ffe7a6',5)}
 p.at(-292,640,.80,()=>seraph(p));p.at(292,640,.80,()=>seraph(p));
 // Halo.
 p.fill(ellipse(0,235,156),'#a3222d');p.fill(ellipse(0,235,146),'#fbd673');p.fill(ellipse(0,235,128),'#f3b640');
 for(let i=0;i<24;i++){const a=TAU*i/24;p.fill(ellipse(137*Math.cos(a),235+137*Math.sin(a),5.5),i%2?'#d93a35':'#2a9f92')}
 // The raised arms carry the veil out on both sides.
 const blue='#1c4bb0',deep='#0f2a70',sky='#3f86e0',pale='#8cc4f5';
 p.both(()=>{
  p.fill('M118,404C176,440 214,430 236,374L284,392C300,470 268,560 214,640C196,700 190,770 196,850L96,850L80,420Z',deep);
  p.fill('M96,392C160,420 204,410 228,360L276,376C288,440 252,520 196,586C166,640 158,740 164,850L60,850L60,400Z',blue);
  p.fill('M222,372L232,326L282,342L278,392Z','#a3222d');p.fill('M224,362L227,349L281,366L279,380Z','#ffd260');
  p.line('M274,388C284,448 250,520 198,584C170,640 160,740 166,850','#ffd260',7);
  for(const [d,c,w] of [['M262,398C262,450 226,510 176,560',sky,8],['M244,398C240,444 206,492 160,532',pale,6],['M226,404C216,440 186,476 148,502',sky,8],['M150,580C132,650 128,750 132,850',sky,8],['M128,560C108,640 104,750 106,850',pale,6],['M186,470C166,492 150,502 132,508',deep,7],['M170,560C148,640 144,750 148,850',deep,7]])p.line(d,c,w);
  // Open palm.
  p.fill('M234,332C222,300 226,268 238,254L236,196C238,186 248,186 250,196L254,242L262,184C264,174 275,176 274,187L270,244L284,196C288,187 298,191 295,201L284,256L302,228C308,221 317,227 312,236L294,284C292,308 288,326 282,342Z','#c98a52');
  p.fill('M246,308C244,284 252,268 266,270C278,274 280,292 272,314Z','#f3d09c');
  p.line('M240,322C236,300 236,280 244,262','#7c4522',5);
  for(const d of ['M252,246L254,280','M268,246L267,280','M283,258L279,288'])p.line(d,'#7c4522',4);
 });
 // Hood, shoulders and breast.
 p.fill('M0,102C82,102 116,166 112,244C110,300 132,346 176,376C166,470 150,520 142,850L-142,850C-150,520 -166,470 -176,376C-132,346 -110,300 -112,244C-116,166 -82,102 0,102Z',blue);
 p.both(()=>{
  for(const [d,c,w] of [['M88,190C100,236 92,300 120,346',sky,8],['M70,140C96,170 100,210 100,250',pale,6],['M98,300C108,336 130,366 158,386',deep,7],['M60,330C84,372 112,398 148,412',sky,8],['M44,352C70,400 100,428 140,444',pale,6],['M30,372C52,424 88,456 132,476',deep,8],['M150,700C120,716 60,730 0,734',sky,8],['M140,742C100,758 50,768 0,770',pale,6],['M140,776C100,790 50,800 0,802',deep,8],['M140,812C100,824 50,832 0,834',sky,8]])p.line(d,c,w);
 });
 p.fill('M0,128C58,128 84,176 78,240C76,290 60,320 0,372C-60,320 -76,290 -78,240C-84,176 -58,128 0,128Z','#a3222d');
 p.fill('M0,142C52,142 72,184 68,240C66,280 50,310 0,350C-50,310 -66,280 -68,240C-72,184 -52,142 0,142Z','#2a8fa8');
 p.line('M0,366C-64,316 -84,288 -84,240C-88,172 -60,121 0,121C60,121 88,172 84,240C84,288 64,316 0,366','#ffd260',8);
 p.at(0,238,1,()=>face(p));
 p.fill('M-46,316C-24,338 24,338 46,316L76,346L0,424L-76,346Z',blue);p.line('M-48,314C-24,338 24,338 48,314','#ffd260',8);
 star(p,0,126,19);star(p,-128,392,20);star(p,128,392,20);
 // Emmanuel in the glory.
 p.fill(ellipse(0,562,146),'#a3222d');p.fill(ellipse(0,562,137),'#ffd260');p.fill(ellipse(0,562,126),'#0f2a70');p.fill(ellipse(0,562,108),'#2d73cf');p.fill(ellipse(0,562,90),'#9fd6f7');
 for(let i=0;i<20;i++){const a=TAU*i/20;star(p,117*Math.cos(a),562+117*Math.sin(a),7,'#fff0b8')}
 p.fill(ellipse(0,520,52),'#a3222d');p.fill(ellipse(0,520,47),'#ffd05a');for(const d of ['M-7,473h14v20h-14Z','M-47,513h17v14h-17Z','M30,513h17v14h-17Z'])p.fill(d,'#a3222d');
 p.fill('M-26,560C-62,570 -74,606 -70,628C-40,654 40,654 70,628C74,606 62,570 26,560Z','#f2a83a');
 for(const x of [-44,-22,0,22,44])p.line(`M${x*.6},574L${x},640`,x%4?'#fff0b8':'#b5541f',5);
 p.fill('M-26,560L6,642L-30,640L-62,590Z','#c8432c');
 p.both(()=>p.fill('M58,590C70,574 74,556 72,544C80,540 86,552 84,566C82,586 76,602 66,610Z','#d8a267'));
 p.at(0,523,.44,()=>face(p,{hair:'#5e2d15'}));
 ctx.restore();region.restore();
 return {ctx,region};
}
function lay({ctx,region}){
 const w=ctx.canvas.width,h=ctx.canvas.height,n=w*h,r=rng(1551);
 const px=ctx.getImageData(0,0,w,h).data,id=region.getImageData(0,0,w,h).data;
 // Distance from every point to the nearest seam in the drawing.
 const d=new Float32Array(n).fill(1e4);
 for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){const i=y*w+x,j=i*4;for(const o of [4,w*4])if(Math.abs(id[j]-id[j+o])+Math.abs(id[j+1]-id[j+1+o])+Math.abs(id[j+2]-id[j+2+o])>14)d[i]=0}
 const D=Math.SQRT2;
 for(let y=1;y<h;y++)for(let x=1;x<w-1;x++){const i=y*w+x;d[i]=Math.min(d[i],d[i-1]+1,d[i-w]+1,d[i-w-1]+D,d[i-w+1]+D)}
 for(let y=h-2;y>=0;y--)for(let x=w-2;x>0;x--){const i=y*w+x;d[i]=Math.min(d[i],d[i+1]+1,d[i+w]+1,d[i+w+1]+D,d[i+w-1]+D)}
 const taken=new Uint8Array(n),tiles=[];
 const inside=(x,y)=>{const u=(x/K-W/2)/430,v=(430-y/K)/430;return Math.abs(u)<.998&&y>1&&y<h-2&&(v<0||u*u+v*v<.996)};
 const grain=(x,y)=>{const u=x/K-W/2,v=y/K;
  if((u/66)**2+((v-240)/98)**2<1)return 5;if((u/36)**2+((v-522)/44)**2<1)return 4.2;
  if(Math.hypot(Math.abs(u)-292,v-641.6)<42)return 3.3;if(Math.abs(Math.abs(u)-268)<50&&v>172&&v<342)return 7;
  if(Math.hypot(u,v-562)<92||Math.hypot(Math.abs(u)-246,v-190)<46)return 7;return 10.5};
 const test=(x,y,s,a,write)=>{const c=Math.cos(a),q=Math.sin(a),e=s*.5,R=Math.ceil(s*.72);let bad=0,all=0;
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){if(Math.abs(i*c+j*q)>e||Math.abs(j*c-i*q)>e)continue;const k=(y+j|0)*w+(x+i|0);if(write)taken[k]=1;else{all++;bad+=taken[k]}}
  return write||bad<=all*.06};
 const slope=(x,y)=>{const i=(y|0)*w+(x|0),e=3;return [d[i+e]-d[i-e],d[i+e*w]-d[i-e*w]]};
 const place=(x,y,s)=>{if(x<8||y<8||x>w-9||y>h-9||!inside(x,y))return null;const [gx,gy]=slope(x,y),a=Math.atan2(gy,gx)+Math.PI/2;if(!test(x,y,s,a))return null;test(x,y,s,a,true);const k=((y|0)*w+(x|0))*4;tiles.push({x,y,s,a,c:[px[k],px[k+1],px[k+2]]});return a};
 for(const size of [1,.72,.46])for(let y=8;y<h-8;y+=size<1?2:1)for(let x=8;x<w-8;x+=size<1?2:1){
  const i=y*w+x;if(taken[i])continue;
  const s=grain(x,y)*size,row=d[i]/s%1;if(size===1&&Math.abs(row-.5)>.12)continue;
  if(size<1){place(x,y,s);continue}
  // Follow the row for as long as the glass fits.
  let X=x,Y=y,a=place(X,Y,s);for(let step=0;a!==null&&step<400;step++){
   X+=Math.cos(a)*s*1.05;Y+=Math.sin(a)*s*1.05;if(X<8||Y<8||X>w-9||Y>h-9||Math.abs(grain(X,Y)-s)>.1)break;
   const [gx,gy]=slope(X,Y),l=Math.hypot(gx,gy)||1,off=(Math.floor(d[(Y|0)*w+(X|0)]/s)+.5)*s-d[(Y|0)*w+(X|0)];X+=gx/l*off*.8;Y+=gy/l*off*.8;const b=place(X,Y,s);if(b===null)break;a=Math.cos(b-a)<0?b+Math.PI:b}
 }
 return {tiles,r};
}
export const hollow=(x,y)=>{const u=x/niche.half,v=Math.max(0,y-niche.spring)/niche.half;return -niche.depth*Math.max(0,1-u*u-v*v*.9)};
export function buildMosaic(uniforms){
 const art=paint(),{tiles,r}=lay(art),geo=new THREE.BoxGeometry(1,1,1),mesh=new THREE.InstancedMesh(geo,null,tiles.length);
 const gold=new Float32Array(tiles.length),seed=new Float32Array(tiles.length),M=new THREE.Matrix4(),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),c=new THREE.Color(),unit=1/(K*100);
 tiles.forEach((t,i)=>{
  const x=(t.x/K-W/2)/100,y=niche.bottom+(H-t.y/K)/100,z=hollow(x,y),e=.02,s=t.s*unit*.92;
  // Hand-set glass never sits quite flat, which is where the glitter lives.
  Z.set(-(hollow(x+e,y)-hollow(x-e,y))/(2*e)+(r()-.5)*.20,-(hollow(x,y+e)-hollow(x,y-e))/(2*e)+(r()-.5)*.24,1).normalize();
  X.set(Math.cos(t.a),-Math.sin(t.a),0);Y.crossVectors(Z,X).normalize();X.crossVectors(Y,Z);
  M.makeBasis(X.multiplyScalar(s*(.94+r()*.1)),Y.multiplyScalar(s*(.94+r()*.1)),Z.multiplyScalar(.05)).setPosition(x,y,z+(r()-.5)*.012);mesh.setMatrixAt(i,M);
  const [R,G,B]=t.c,k=.74+r()*.40;c.setRGB(R/255,G/255,B/255,THREE.SRGBColorSpace);c.offsetHSL((r()-.5)*.022,.04,0);mesh.setColorAt(i,c.multiplyScalar(k));
  gold[i]=R>205&&G>138&&G<232&&B<125?1:0;seed[i]=r();
 });
 geo.setAttribute('aGold',new THREE.InstancedBufferAttribute(gold,1));geo.setAttribute('aSeed',new THREE.InstancedBufferAttribute(seed,1));
 const m=new THREE.MeshStandardMaterial({roughness:.26,metalness:0,envMapIntensity:.6});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aGold,aSeed;varying float vGold,vSeed;varying vec3 vAt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGold=aGold;vSeed=aSeed;vAt=(instanceMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGold,vSeed;varying vec3 vAt;uniform float uGlass,uTime;uniform vec3 uSun;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=vGold*.72;')
   .replace('#include <emissivemap_fragment>',`
    // Daylight stands behind the wall and drifts across as clouds pass.
    float cloud=.80+.20*sin(vAt.x*.55+vAt.y*.32-uTime*.22)*sin(vAt.y*.4+uTime*.13);
    float glow=.55+.45*exp(-dot(vAt.xy-vec2(0.,8.4),vAt.xy-vec2(0.,8.4))*.045);
    float spark=pow(max(0.,sin(vSeed*160.+uTime*(.5+vSeed))),40.)*.9;
    totalEmissiveRadiance+=diffuseColor.rgb*uSun*uGlass*cloud*glow*(.62+vSeed*.62+spark)*mix(1.,.42,vGold);`)};
 mesh.material=m;mesh.frustumCulled=false;mesh.name='Tesserae';
 const back=new THREE.PlaneGeometry(8.7,8.6,40,40),P=back.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i)+7.05;P.setXYZ(i,x,y,hollow(x,y)-.03)}back.computeVertexNormals();
 const group=new THREE.Group();group.add(mesh,new THREE.Mesh(back,new THREE.MeshStandardMaterial({color:'#1a1310',roughness:1})));
 return {group,count:tiles.length,image:art.ctx.canvas};
}
