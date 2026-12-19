import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,PI,cos,sin,clamp,mix,smooth} from '../shrine/forge.mjs';
import {cues,leaves} from './cues.mjs';
import {shore,relics} from './crossing-shore.mjs';
import {ferry} from './crossing-ferry.mjs';
import {dawn,enamel,fen} from './crossing-light.mjs';

const [steer,,arrival,question]=cues.filter(c=>c.leaf==='home').slice(-4);
const length=leaves.find(c=>c.id==='home').end-steer.start;

function travel(camera,boat,t,aspect){
 // The pole is laid down as the shrine is called out. Let the remaining
 // momentum carry the boat a little farther, then hold for Mara's question.
 const coast=arrival.start-steer.start+.76;
 const stop=question.start-steer.start+1.74;
 const settle=clamp((t-coast)/(stop-coast));
 const u=t<coast?t/(coast+(stop-coast)*.5):
  1-(1-settle)**2*(stop-coast)*.5/(coast+(stop-coast)*.5);
 const look=smooth(1.,stop,t);
 const phone=1-smooth(.61,1.23,aspect);
 // Back the stopping mark away on phones instead of pulling the zoom
 // out under the viewer. The same ash pole stays beside us all the way.
 const narrow=1-smooth(.91,1.33,aspect);
 const z=mix(39.5,14.62+3.38*narrow,u)+.04*cos(1.58*t);
 const x=mix(-2.38,1.31,u)+.196*sin(t*.443);
 const y=1.721+.039*sin(1.46*t)+.012*cos(t*2.81);
 const yaw=Math.atan2(x-mix(-.162,.301,look),z-.7);
 const aim=mix(2.08,3.61,look)-.146*phone;
 const pitch=Math.atan2(aim-y,z-.7)+.0029*sin(t*1.47+.84);
 const radius=Math.max(Math.tan(mix(36.,33.7,look)*PI/360),.318/aspect);
 camera.fov=360/PI*Math.atan(radius);
 camera.position.set(x,y,z);
 camera.rotation.set(pitch,yaw,.0041*sin(.94*t),'YXZ');
 camera.setViewOffset(aspect*1000,1000,0,58-13*phone,aspect*1000,1000);
 camera.updateMatrixWorld(true);
 boat.position.set(x,y-1.721,z);
 boat.rotation.set(.009*cos(t*1.61),yaw+.053-.038*phone+.021*sin(t*.681),.019*sin(t*1.11),'YXZ');
}

export function crossing(){
 const camera=new T.PerspectiveCamera(36,1,.054,398);
 const scene=new T.Scene();
 const uniforms={time:{value:0},queen:{value:null},tesserae:{value:0}};
 const paint=enamel(uniforms);
 let disposed=false;
 const ready=new Promise(resolve=>{
  if(typeof document==='undefined')return resolve();
  uniforms.queen.value=new T.TextureLoader().load(new URL('../shrine/art/queen.webp',import.meta.url).href,
   ()=>{if(!disposed)uniforms.tesserae.value=1;resolve()},undefined,()=>resolve());
 });
 const sky=dawn(uniforms),water=fen(uniforms);
 sky.name='Rain breaking over the fen';water.name='The swollen channel';
 scene.add(sky,water);
 relics(scene,paint);
 const banks=new Forge();shore(banks);
 banks.bake(scene,paint).name='Drowned causeway · West belfry';
 const hull=new Forge();ferry(hull);
 const boat=hull.bake(scene,paint);
 boat.name='The school ferry · Kingfisher';
 function tick(absoluteSeconds,aspect=1,reduce=false){
  const t=reduce?length-.8:clamp(absoluteSeconds-steer.start,0,length);
  uniforms.time.value=t;
  travel(camera,boat,t,aspect);
  scene.updateMatrixWorld(true);
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  for(const obj of scene.children)obj.geometry.dispose();
  sky.material.dispose();water.material.dispose();paint.dispose();
  uniforms.queen.value?.dispose();
  scene.clear();
 }
 tick(steer.start,1);
 return {scene,camera,tick,ready,dispose};
}
