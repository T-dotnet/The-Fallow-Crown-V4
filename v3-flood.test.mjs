import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {crossing,level} from './dist/v2/glassfen/crossing.mjs';
import {cell} from './dist/v2/glassfen/board.mjs';
import {start,apply} from './dist/v2/glassfen/rules.mjs';
import {flood} from './dist/v3/glassfen/water.mjs';

function setup(t){
 const art={solids:new T.Group(),actors:new T.Group(),hidden:new T.Group(),
  u:{sea:{value:0},tide:{value:0},clockTime:{value:0}},paint:new T.ShaderMaterial(),
  water:new T.Mesh(new T.PlaneGeometry(90,90),new T.ShaderMaterial())};
 const court=crossing(art),units={mara:{root:new T.Group()}};
 units.mara.root.position.set(...cell('B6').p);
 const water=art.water.material,falls=court.falls.falls.material;
 const base={water:water.fragmentShader,curtain:falls.vertexShader,colors:falls.fragmentShader,
  map:water.uniforms.shore.value};
 const layer=flood(art,{court,units});
 const tick=(s,clip=null,reduce=false,time=3)=>{
  court.tick(time,{},reduce,s,clip);layer.tick(time,{},reduce,s,clip);
 };
 t.after(()=>court.dispose());
 assert.equal(layer.active,true);
 return {art,court,units,layer,water,falls,base,tick,u:water.uniforms};
}

test('V3 Glassfen · the original bank survey gains depth and curls in one texture sample',t=>{
 const {art,court,units,layer,water,falls,base,u}=setup(t);
 assert.equal(flood(art,{court,units}),layer);
 assert.equal(art.water.material,water);
 assert.notEqual(falls.fragmentShader,base.colors);
 assert.notEqual(falls.vertexShader,base.curtain);
 const reads=shader=>shader.match(/texture2D\(/g).length;
 assert.equal(reads(water.fragmentShader),reads(base.water));
 assert.equal(reads(falls.fragmentShader),reads(base.colors));
 const {data,width,height}=u.shore.value.image;
 assert.equal(data.byteLength,192*144*4);
 const at=(x,z)=>4*(Math.floor((z+6)*12)*width+Math.floor((x+8)*12));
 for(let i=0;i<width*height;i++){
  assert.ok(data[i*4]>=base.map.image.data[i]);
  if(i<width||i>=width*(height-1))assert.equal(data[i*4+3],0);
 }
 assert.ok(data[at(5.74,3.38)+3]>218,'shallow landing');
 assert.equal(data[at(7.69,4.73)+3],0,'open water');
 const shelf=at(-5.3,-.8);
 assert.ok(data[shelf]>224&&base.map.image.data[shelf/4]<12,'willow well meets the tide');
 const whirl=at(1.53,.38);
 assert.ok(Math.abs(data[whirl+1]-128)+Math.abs(data[whirl+2]-128)>56,'cascade stirs the pool');
 assert.equal(layer.wakes.geometry.index.count,6);
 assert.ok(layer.wakes.geometry.isInstancedBufferGeometry);
 assert.equal(layer.wakes.parent,art.hidden);
});

test('V3 Glassfen · tide, chime, bridge collapse, repair and reduced motion use the original clock',t=>{
 const {tick,art,u,falls}=setup(t);
 const s=start(),prior=structuredClone(s);
 for(const tide of [0,1,2])for(const progress of [0,.2,.64,1]){
  const clip={event:{kind:'tide',tide},progress};
  tick(s,clip);
  assert.equal(art.u.sea.value,level(s,clip));
  assert.equal(u.sea,art.u.sea);
  assert.equal(falls.uniforms.sea,art.u.sea);
 }
 tick(s,{event:{kind:'break',to:'E6'},progress:.54});
 assert.ok(u.bridgeSplash.value.z>0&&u.bridges.value.x>.6);
 tick({...s,broken:['E6']},{event:{kind:'repair',to:'E6'},progress:1});
 assert.equal(u.bridges.value.x,0);
 tick(s,{event:{kind:'ring',to:'F3'},progress:.69});
 assert.ok(u.voice.value.z>0);
 tick(s,null,true,1);
 const first=u.riverClock.value.toArray();
 tick(s,null,true,29);
 assert.deepEqual(u.riverClock.value.toArray(),first);
 assert.equal(u.waterTime.value,2.45);
 assert.equal(falls.uniforms.time.value,2.45);
 tick(s,null,false,29);
 assert.notDeepEqual(u.riverClock.value.toArray(),first);
 assert.deepEqual(s,prior);
});

test('V3 Glassfen · wet feet follow the posed character, never dry steps, ice or a hidden actor',t=>{
 const {tick,layer,units}=setup(t);
 const s=start(),a=units.mara.root,wakes=layer.wakes;
 const {footprint,facing}=wakes.geometry.attributes;
 const move=apply(s,'move','E5'),clip={event:move.events[0],progress:.81};
 assert.ok(move.ok);
 tick(s);
 assert.equal(wakes.visible,false);
 a.position.set(-1,.016,1.17);a.rotation.y=Math.PI/2;
 tick(s,clip);
 assert.equal(wakes.geometry.instanceCount,1);
 assert.ok(Math.abs(footprint.getY(0)-1.17)<.0001);
 assert.ok(footprint.getW(0)>.8&&facing.getX(0)>.99);
 tick(s,clip,true);
 assert.equal(footprint.getW(0),0);
 tick({...move.state,ice:{E5:1}});
 assert.equal(wakes.visible,false);
 a.position.set(...cell('F6').p);
 tick(s);
 assert.equal(wakes.visible,false);
 tick({...s,tide:2});
 assert.ok(wakes.visible);
 a.visible=false;tick({...s,tide:2});
 assert.equal(wakes.geometry.instanceCount,0);
});

test('V3 Glassfen · teardown and a changed source shader leave the V2 crossing intact',t=>{
 const {art,court,water,base,layer,falls,units}=setup(t);
 layer.dispose();layer.dispose();
 assert.equal(layer.wakes.parent,null);
 assert.equal(water.uniforms.shore.value,base.map);
 assert.equal(water.fragmentShader,base.water);
 assert.equal(falls.vertexShader,base.curtain);
 assert.equal(falls.fragmentShader,base.colors);
 assert.equal(water.uniforms.riverClock,undefined);
 falls.fragmentShader='void main(){}';
 assert.equal(flood(art,{court,units}).active,false);
 assert.equal(water.fragmentShader,base.water);
 assert.equal(water.uniforms.shore.value,base.map);
 falls.fragmentShader=base.colors;
 const fresh=flood(art,{court,units});
 assert.ok(fresh.active);
 court.dispose();
 assert.equal(fresh.wakes.parent,null);
 assert.equal(water.fragmentShader,base.water);
});
