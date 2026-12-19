import {test} from 'node:test';
import assert from 'node:assert/strict';
import {soldier} from './dist/shrine/figures.mjs';
import {animate} from './dist/shrine/motion.mjs';
import {Line3,Vector3} from './dist/shrine/vendor/three.module.min.js';
import {perform} from './dist/v2/performance.mjs';
import {dress} from './dist/varda/cast-regalia.mjs';
import {allGear} from './dist/varda/gear.mjs';

// The head can pass below the point during a wrist roll, so sample the
// actual transformed metal, including the side faces and ornaments.
function floor(mesh){
 const m=mesh.matrixWorld.elements,p=mesh.geometry.attributes.position.array;
 let low=Infinity;
 for(let i=0;i<p.length;i+=3)low=Math.min(low,m[1]*p[i]+m[5]*p[i+1]+m[9]*p[i+2]+m[13]);
 return low;
}

test('Mara keeps weapons and shields above the floor through both editions’ low swings',()=>{
 const tools=allGear.filter(g=>g.slot==='weapon'),shields=allGear.filter(g=>g.slot==='shield');
 const times={bash:[.14,.2,.24,.32,.46],frost:[.38,.46,.54,.56,.62],lunge:[.46,.59,.62,.64],strike:[.46,.62]};
 for(let i=0;i<Math.max(tools.length,shields.length);i++){
  const weapon=tools[i]?.id||'sword',shield=shields[i]?.id||'sun';
  const a=dress(soldier('mara',{}),{},{job:'warden',weapon,shield});
  for(const motion of [null,perform])for(const height of weapon==='mallet'?[-.36,0,.36]:[0]){
   for(const [kind,samples] of Object.entries(times))for(const t of samples){
    animate(a,2.15,{actor:'mara',kind,order:kind,hits:[]},t,{perform:motion,height,distance:1});
    a.root.updateMatrixWorld(true);
    const pose=`V${motion?2:1} ${kind} ${t} at rise ${height}`;
    assert.ok(floor(a.sword)>=-.0001,`${weapon} below floor at ${pose}`);
    assert.ok(floor(a.guard)>=-.0001,`${shield} below floor at ${pose}`);
    if(kind==='strike'&&t===.46){
     const grip=a.sword.getWorldPosition(new Vector3());
     const point=a.sword.localToWorld(new Vector3(0,.844,0));
     const target=new Vector3(0,.89+height,1);
     const contact=new Line3(grip,point).closestPointToPoint(target,true,new Vector3());
     assert.ok(contact.distanceTo(target)<.03,`${weapon} missed at ${pose}`);
    }
   }
  }
 }
});
