// Stands in for the game's painter on the diorama pages, through each page's
// import map. It asks the real painter for everything, then re-surfaces the
// materials that belong to this page alone.
import {makePaint as original} from '/shrine/lacquer.mjs';
export * from '/shrine/lacquer.mjs';
import {photograph} from '../matter.mjs';
import {loadScans} from './scans.mjs';
import {surface,lampLimit} from './surface.mjs';
const looks={
 phoenix:{look:0,layers:['basalt','paving','ash','slabs','timber','walnut']},
 village:{look:1,layers:['limestone','paving','slate','plaster','moss','timber','walnut']},
 company:{look:2,layers:['travertine','limestone','paving','timber','walnut']}
};
export async function makePaint(canvas,finish){
 const page=document.documentElement.dataset.diorama;
 const plan=page==='acts'?(await import('../acts/themes.mjs')).plan:looks[page];
 if(!plan)throw Error('Diorama: unknown page');
 const [art,scans]=await Promise.all([original(canvas,finish),loadScans(plan.layers)]);
 const lamps={value:new Float32Array(4*lampLimit)};
 art.scans=scans;art.lensOpen={value:1};
 // x, y, z and strength. Strength above .9 also heats the stone at the gate.
 art.lamp=(i,p,power)=>{if(i<lampLimit)lamps.value.set([p[0],p[1],p[2],power],i*4)};
 surface(art.paint,scans,lamps,plan);
 // The post process belongs to the painter. Catch it on its first pass.
 const {gl}=art,render=gl.render.bind(gl);
 gl.render=(scene,camera)=>{
  if(scene!==art.stage){
   const quad=scene.children.find(o=>o.material?.fragmentShader?.includes('developLens'));
   if(quad){photograph(quad.material);quad.material.uniforms.bokeh=art.lensOpen;gl.render=render}
  }
  render(scene,camera);
 };
 return art;
}
