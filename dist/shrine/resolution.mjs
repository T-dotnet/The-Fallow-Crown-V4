// 3D surfaces are in physical pixels. Hit tests, HUD labels and camera
// projections stay in CSS pixels. A single budget applies to the whole stage.
const modes=new Set(['auto','high','balanced','low']);
const mobileHigh=4200000;
export function rasterSize(w,h,{ratio=1,coarse=false,mode='auto',scale=1,limit=8192}={}){
 const width=Math.max(2,Number(w)||2),height=Math.max(2,Number(h)||2);
 const native=Math.min(3,Math.max(1,Number(ratio)||1));
 const q=modes.has(mode)?mode:'auto';
 // Mobile limits include iPads with desktop-size viewports. High is fixed.
 // Auto starts at full 2× Retina density on a 16-inch MacBook Pro.
 const area=coarse?
   {high:mobileHigh,auto:2600000,balanced:1450000,low:870000}[q]:
   {high:5120*2880,auto:3840*2160,balanced:2560*1440,low:1920*1080}[q];
 const density=q==='low'?1:q==='balanced'?(coarse?1.8:1.5):q==='high'?3:coarse?2.35:2;
 const adaptive=q==='auto'?Math.max(.68,Math.min(1,scale||1)):1;
 const top=Math.max(2,Math.min(8192,limit||8192));
 const px=Math.min(native,density,top/width,top/height,Math.sqrt(area/(width*height)))*adaptive;
 const x=Math.max(2,Math.round(px*width)),y=Math.max(2,Math.round(px*height));
 // At large sizes use the native pixel grid. In particular avoid a second
 // multisample color + depth copy of an entire 5K screen on integrated GPUs.
 const samples=x*y>4400000?0:2;
 const detailed=q!=='low'&&(!coarse||q==='high'||adaptive>.75);
 return {x,y,px,samples,detailed,mode:q};
}
export function densityChanges(refresh){
 if(typeof window==='undefined'||typeof window.matchMedia!=='function')return ()=>{};
 let query;
 function watch(){
  query=window.matchMedia('(resolution: '+(window.devicePixelRatio||1)+'dppx)');
  query.addEventListener('change',change,{once:true});
 }
 function change(){watch();refresh()}
 watch();
 return ()=>query.removeEventListener('change',change);
}

// A desktop with a touch screen can also have a mouse. Conversely, an
// iPad can report MacIntel and a fine pointer when a trackpad is connected.
// Keep mobile memory limits on the latter, even with desktop-class input.
export function mobileDisplay(device=globalThis){
 const nav=device.navigator;
 if(nav?.userAgentData?.mobile||/Android|iPhone|iPad|iPod/i.test(nav?.userAgent)||
    nav?.platform==='MacIntel'&&nav.maxTouchPoints>1)return true;
 const matches=query=>device.matchMedia?.(query)?.matches;
 return !!matches('(pointer:coarse)')&&!(matches('(any-pointer:fine)')&&matches('(any-hover:hover)'));
}

export function qualityMode(preference,coarse=mobileDisplay()){
 return ['low','auto','high'].includes(preference)?preference:coarse?'auto':'high';
}

// Derive detail from the real framebuffer, including browser zoom, GPU
// limits and any adaptive downscaling. A low setting never pays for relief.
export function textureDetail({x,y,detailed,mode,px=1},coarse=false){
 if(coarse||!detailed||!['high','auto'].includes(mode))return 0;
 const megapixels=x*y*1e-6;
 const ramp=(a,b)=>Math.max(0,Math.min(1,(megapixels-a)/(b-a)));
 // High also supplies the detailed paint to a smaller desktop window.
 // The shader filters tool marks against their actual screen footprint.
 const base=mode==='high'&&px>=.75?.75:0;
 return Math.max(base,ramp(1.26,1.85))+ramp(3.5,6.6);
}

// The four-channel desktop plate is too large for a phone. At native touch
// densities we can still lift broad brushstrokes and the exposed rim of a
// ripple using the two samples the painter already took. Auto loses this
// pass as its physical backing store drops toward the performance preset.
export function surfaceDetail(setting,coarse=false){
 if(!coarse)return textureDetail(setting);
 const {mode,detailed,x,y,px}=setting;
 if(!detailed||!['high','auto'].includes(mode))return 0;
 const density=Math.min(1,(px-1)/.42);
 const coverage=Math.min(1,Math.max(0,(x*y-625000)/1250000));
 return mode==='high'?Math.max(.33,density*coverage*.57):Math.max(0,density)*coverage*.39;
}

// Town views animate at 22–23 fps with a fixed camera. A high-density phone
// can use the small engraved plate when its entire native viewport fits
// within High's mobile pixel budget. Keep larger tablets and low-memory
// devices on Auto, and leave the player's explicit quality setting alone.
export function villageQuality(w,h,choice,{coarse=mobileDisplay(),
 ratio=globalThis.devicePixelRatio||1,memory=globalThis.navigator?.deviceMemory}={}){
 if(choice==='low'||choice==='balanced'||choice==='high')return choice;
 if(!coarse)return qualityMode(choice,false);
 if(memory&&memory<4)return 'auto';
 const native=Math.max(1,Math.min(3,ratio));
 return native>1&&w*h*native*native<=mobileHigh?'high':'auto';
}
