import {isV5} from './film/edition.mjs';
import {tabletopPreferred} from './graphics.mjs';
import {hasWebGL} from './webgl.mjs';

// A scene or asset error should not silently switch to the tabletop.
export async function battleView(makeScene,canvas,state,step,redraw){
 if(isV5()){
  const doc=canvas.ownerDocument;
  const url=doc?.URL?new URL(doc.URL):null;
  if(tabletopPreferred(url)||!hasWebGL(canvas)){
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
