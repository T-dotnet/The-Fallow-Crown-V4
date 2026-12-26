// What a line asks of a face and a free hand, and how open the mouth is at
// any instant of its recording. No renderer: these are read in tests too.
import {mouths,tones,rate} from './mouths.mjs';

export function mouthLevel(key,seconds){
 const track=mouths[key];
 if(!track||seconds<0)return 0;
 const at=seconds*rate,i=Math.floor(at),u=at-i;
 const a=Number(track[i]??0),b=Number(track[i+1]??0);
 return (a+(b-a)*u)/9;
}
// The recording is sampled at 30 Hz. Round the jaw's attack and release
// across neighbouring samples, then give the much heavier head a slower
// envelope. Absolute offsets keep playback, muted films and seeking in sync.
export function articulation(key,at){
 const step=1/rate;
 const sample=n=>mouthLevel(key,at+n*step);
 const level=(sample(-2)+3*sample(-1)+4*sample(0)+3*sample(1)+sample(2))/12;
 // Triangular 230 ms window. One stress carries into a nod without
 // vibrating the head at the recording's syllable rate.
 let accent=0;
 for(let i=0;i<7;i++)accent+=stress(key,at-i*step)*(4-Math.abs(3-i))/16;
 // Corners lead the jaw into a sound. Interpolate a short, symmetric
 // filter on the slower brightness track. Quiet frames tend to neutral.
 const track=tones[key],k=at*rate/2+.24,i=Math.floor(k),f=k-i;
 const tone=n=>(Number(track?.[i+n]??4)-4)*.25;
 const a=tone(-1),b=tone(0),c=tone(1),d=tone(2);
 const spread=((a+2*b+c)*(1-f)+(b+2*c+d)*f)*.25*Math.min(1,level*1.8);
 return {level,accent,spread};
}
// The part of a syllable that rises above the last half second. Heads and
// brows move on these, not on every frame of sound.
export function stress(key,seconds){
 let mean=0;
 for(let i=1;i<=5;i++)mean+=mouthLevel(key,seconds-i*.09);
 return Math.max(0,mouthLevel(key,seconds)-mean/5);
}
export function clipKey(url){
 const match=/([^/]+)\/([^/]+)\.mp3/.exec(url??'');
 if(!match)return '';
 const kind=url.includes('/heroic/')?'heroic':url.includes('/lantern/')?'lantern':'dialogue';
 return kind+'/'+match[2];
}

// Brow (knit above zero, lifted below), smile, and the gesture of a line.
const grave=/\b(dead|die[sd]?|drown\w*|lost|sorry|kill\w*|gone|grave|alone|afraid|buried|burn(ed|t))\b/i;
const warm=/\b(thank\w*|welcome|home|good|glad|love\w*|friend|safe|bless\w*|well done)\b/i;
const hard=/\b(no|never|stop|order|enough|liar|refuse|must|don[’']t|won[’']t)\b/i;
const urge=/^(stop|go|take|hold|stay|keep|get|move|look|listen|leave|come|run|wait|open|cut|light|bring|tell)\b/i;
const self=/(^I\b|^I[’']|\b(my|me|mine|myself)\b)/i;
export function reading(line=''){
 const text=line.trim();
 const asks=/\?[”"’']?$/.test(text),calls=/![”"’']?$/.test(text),urgent=calls||urge.test(text);
 let brow=0,smile=0;
 if(warm.test(text)){smile=.75;brow=-.18}
 if(grave.test(text)){brow=-.72;smile=-.55}
 if(hard.test(text)){brow=.82;smile=Math.min(smile,-.35)}
 if(asks){brow=Math.min(brow,-.45)}
 if(calls){brow=Math.max(brow,.7)}
 const gesture=asks?'ask':urgent?'insist':self.test(text)?'self':text?'explain':'';
 return {brow,smile,gesture,asks,urgent};
}
