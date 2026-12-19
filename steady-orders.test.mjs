import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tacticalBeat} from './dist/v2/framing.mjs';
import {issue,start} from './dist/shrine/encounter.mjs';
import {autoOrder} from './dist/shrine/autoplay.mjs';
import {arrival,cinematic,headings,direction,resetView,samplePose,tactical} from './dist/shrine/director.mjs';

test('Glassfen Auto keeps the original angle and only pushes for a finisher or beacon',()=>{
 let s=start(),heads=headings(),holds=0,beats=0;
 for(let i=0;i<80&&!s.result;i++){
  const order=autoOrder(s),out=issue(s,order.id,order.tile);
  for(const e of out.events){
   const wide=tactical(resetView(1055,979),1055,979,{top:90,bottom:138},s.at);
   const finishing=e.defeated.length||e.kind==='beacon';
   let peak=1;
   for(let n=0;n<=80;n++){
    const t=n/80,poses=samplePose(s,e,t,heads);
    const v=cinematic(wide,s,e,poses,t,1055/979,1,false,{auto:true});
    assert.equal(v.yaw,wide.yaw);assert.equal(v.pitch,wide.pitch);
    if(!finishing||n===0||n===80)assert.deepEqual(v,arrival(wide,s,e,t));
    peak=Math.max(peak,wide.span/v.span);
    assert.ok(peak<=1.14001);
   }
   if(peak>1.01)beats++;else holds++;
   heads=direction(e,heads);s=e.frame;
  }
  s=out.state;
 }
 assert.equal(s.result,'win');
 assert.ok(beats>0&&holds>=beats*4);
});

test('The restrained V1 Varda camera finishes on the exact chosen frame, with no zoom out or spin',()=>{
 const e={hits:[{dead:false}]},kill={hits:[{dead:true}]};
 const base={look:[1.23,.7,-.8],span:17.1,yaw:2.63,pitch:.6};
 for(const auto of [true,false])for(const zoom of [1,1.65,2.8]){
  const sample=(ev,t)=>tacticalBeat(base,ev,t,[-2,1,4],[3,.4,-2],16/9,{auto,zoom,enemy:false});
  for(const ev of [e,kill]){
   assert.equal(sample(ev,0),base);
   assert.equal(sample(ev,1),base);
   let last=base;
   for(let i=1;i<=120;i++){
    const v=sample(ev,i/120);
    assert.ok(v.span<=base.span);
    assert.equal(v.yaw,base.yaw);
    assert.equal(v.pitch,base.pitch);
    assert.ok(base.span/v.span<=(auto?1.14001:2.03001));
    if(zoom>2.35)assert.equal(v.span,base.span);
    if(auto&&ev===e)assert.equal(v,base);
    assert.ok(Math.abs(v.span/last.span-1)<.025);
    last=v;
   }
  }
 }
});
