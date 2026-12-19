import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3,Group,MeshBasicMaterial} from './dist/shrine/vendor/three.module.min.js';
import {soldier} from './dist/shrine/figures.mjs';
import {makePhoenix} from './dist/lantern/phoenix.mjs';
import {stonework} from './dist/shrine/stonework.mjs';
import {finishes} from './dist/shrine/finishes.mjs';
import {courtFinish} from './dist/varda/land-finish.mjs';

const painter=readFileSync(new URL('./dist/shrine/lacquer.mjs',import.meta.url),'utf8');
const brush=stonework.slice(stonework.indexOf('vec3 facetBrush'),stonework.indexOf('float incised'));
const bias=Number(/float major=([\d.]+)\*max/.exec(brush)?.[1]);

test('the shared brush uses unposed coordinates before discard and retains authored portrait UVs',()=>{
 assert.match(painter,/st=uv;[\s\S]+restPoint=position;[\s\S]+modelMatrix\*vec4\(position,1\.\)/);
 assert.match(painter,/vec3 brush=facetBrush\(restPoint\);[\s\S]+discard;/);
 assert.match(brush,/cross\(dFdx\(p\),dFdy\(p\)\)/);
 assert.match(brush,/area\.y>=major\?p\.xz:area\.z>=major\?p\.xy:p\.zy/);
 assert.ok(bias>.98&&bias<1);
 // Alternate road and cliff shaders still consume the vertex projection.
 assert.match(painter,/varying vec3 world,norm,col,brush,restPoint;/);
 assert.match(painter,/brush\.xy=abs\(normal\.y\)/);
 assert.doesNotMatch(brush+finishes,/\btexture(?:2D|Grad)?\s*\(/);
 assert.equal(courtFinish.match(/\btexture(?:2D|Grad)?\s*\(/g)?.length,1);
});

function plane(area){
 const x=Math.abs(area.x),y=Math.abs(area.y),z=Math.abs(area.z);
 const threshold=bias*Math.max(x,y,z);
 return y>=threshold?1:z>=threshold?2:0;
}

// Screen derivatives are two different linear combinations of the same
// original edges, including at grazing angles and on a reflected rig.
for(const [label,make] of [['Mara',art=>soldier('mara',art)],['Firebird',makePhoenix]]){
 test(label+' keeps brush density through oblique views, motion and mirrors',()=>{
  const art={solids:new Group(),paint:new MeshBasicMaterial(),actors:new Group()};
  const actor=make(art);
  let mixed=0,checked=0;
  const a=new Vector3(),u=new Vector3(),v=new Vector3(),area=new Vector3();
  const dx=new Vector3(),dy=new Vector3();
  actor.root.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const {position:p,normal:n}=mesh.geometry.attributes;
   const prior=i=>Math.abs(n.getY(i))>.68?1:Math.abs(n.getZ(i))>.66?2:0;
   for(let i=0;i+2<p.count;i+=3){
    a.fromBufferAttribute(p,i);
    u.fromBufferAttribute(p,i+1).sub(a);
    v.fromBufferAttribute(p,i+2).sub(a);
    area.crossVectors(u,v);
    if(area.lengthSq()<1e-22)continue;
    checked++;
    if(prior(i)!==prior(i+1)||prior(i)!==prior(i+2))mixed++;
    const k=plane(area);
    // Retain at least the diagonal projection, with no stretch on any edge.
    assert.ok(Math.abs(area.getComponent(k))>=area.length()*bias/Math.sqrt(3)-1e-14);
    for(const e of [u,v,dx.subVectors(u,v)]){
     const span=Math.hypot(e.getComponent((k+1)%3),e.getComponent((k+2)%3));
     assert.ok(span<=e.length()+1e-14);
    }
    dx.copy(u).multiplyScalar(-.031).addScaledVector(v,.064);
    dy.copy(v).multiplyScalar(1.71).addScaledVector(u,.33);
    assert.equal(plane(area.crossVectors(dx,dy)),k);
   }
  });
  assert.ok(checked>10000&&mixed>100,'include curved and offset facets');
 });
}
