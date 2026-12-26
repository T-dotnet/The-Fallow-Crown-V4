import {isV5} from './film/edition.mjs';

// A browser can expose the WebGL 2 interface while denying context creation.
// Use the real surface and makePaint's attributes so THREE reuses the context.
export function hasWebGL(canvas){
 try{
  return !!canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
 }catch{return false}
}

export function filmWebGL(canvas){
 return !!window.WebGL2RenderingContext&&(!isV5()||hasWebGL(canvas));
}
