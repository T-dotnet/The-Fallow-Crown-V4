import {cadence as framePacing} from '../../shrine/frame-cadence.mjs';

// The browser already calls moving V5 scenes once per display refresh.
// Use the shared deadline for held frames and earlier players, so even
// the small timestamp variations on a 60 Hz screen keep an even rhythm.
export function filmClock(v5,staticRate){
 const due=framePacing();
 return (now,still)=>due(now,v5&&!still,still?staticRate:60);
}

// Auto already has a resolution budget in the field renderer. For film,
// evaluate a full shot at a time and only reallocate buffers at a cut.
// A slow shader compile, a scrub or one long frame cannot lower the detail.
export function filmScale(){
 const steps=[1,.84,.68];
 let tier=0,frames=0,late=0,fastShots=0;
 return {
  get value(){return steps[tier]},
  sample(ms){
   if(ms<=0||ms>150)return;
   frames++;
   if(ms>23)late++;
  },
  cut(){
   const before=tier;
   if(frames>=18){
    const fraction=late/frames;
    fastShots=fraction<.06?fastShots+1:0;
    if(fraction>.36)tier=Math.min(steps.length-1,tier+1);
    else if(fastShots>=2){tier=Math.max(0,tier-1);fastShots=0}
   }
   frames=late=0;
   return before!==tier;
  }
 };
}
