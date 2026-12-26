import {isV5} from './film/edition.mjs';

// Probe the real canvas with the same attributes as makePaint. A successful
// context is reused by THREE. Do not turn a scene or asset error into a
// silent switch to the tabletop.
export async function battleView(makeScene,canvas,state,step,redraw){
 if(isV5()){
  const doc=canvas.ownerDocument;
  const url=doc?.URL?new URL(doc.URL):null;
  let gl;
  try{
   if(url?.searchParams.get('tabletop')!=='1')
    gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
  }
  catch{/* Some embedded browsers throw instead of returning null. */}
  if(!gl){
   const {tabletop}=await import('./tabletop.mjs');
   return tabletop(canvas,state,step,redraw);
  }
  // A device may return a context but fail on a large scene. Offer a
  // one-battle recovery without changing the graphics setting or save.
  const rescue=doc?.getElementById('rescue');
  if(rescue&&url&&!rescue.querySelector('.play-tabletop')){
   const link=doc.createElement('a');
   url.searchParams.set('tabletop','1');
   link.className='play-tabletop';link.href=url.href;link.textContent='Play in 2D';
   rescue.append(link);
  }
 }
 return makeScene(canvas,state,step);
}
