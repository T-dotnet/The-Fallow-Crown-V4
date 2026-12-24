// What a line asks of a body, and where its recording is stressed. No
// renderer: these are read in tests too.
import {voices,rate} from './voices.mjs';

export function voiceLevel(key,seconds){
 const track=voices[key];
 if(!track||seconds<0)return 0;
 const at=seconds*rate,i=Math.floor(at),u=at-i;
 const a=Number(track[i]??0),b=Number(track[i+1]??0);
 return (a+(b-a)*u)/9;
}
// The part of a syllable that rises above the last half second. Heads and
// shoulders move on these, not on every frame of sound.
export function stress(key,seconds){
 let mean=0;
 for(let i=1;i<=5;i++)mean+=voiceLevel(key,seconds-i*.09);
 return Math.max(0,voiceLevel(key,seconds)-mean/5);
}
export function clipKey(url){
 const match=/([^/]+)\/([^/]+)\.mp3/.exec(url??'');
 if(!match)return '';
 const kind=url.includes('/heroic/')?'heroic':url.includes('/lantern/')?'lantern':'dialogue';
 return kind+'/'+match[2];
}

// The mood of a line, and the kind of gesture that goes with it.
const grave=/\b(dead|die[sd]?|drown\w*|lost|sorry|kill\w*|gone|grave|alone|afraid|buried|burn(ed|t))\b/i;
const warm=/\b(thank\w*|welcome|home|good|glad|love\w*|friend|safe|bless\w*|well done)\b/i;
const hard=/\b(no|never|stop|order|enough|liar|refuse|must|don[’']t|won[’']t)\b/i;
const denial=/\b(no|not|never|nothing|nobody|none|refuse|won[’']t|don[’']t|can[’']t|cannot|isn[’']t|wasn[’']t|didn[’']t)\b/i;
const urge=/^(stop|go|take|hold|stay|keep|get|move|look|listen|leave|come|run|wait|open|cut|light|bring|tell)\b/i;
const self=/(^I\b|^I[’']|\b(my|me|mine|myself)\b)/i;
export function reading(line=''){
 const text=line.trim();
 const asks=/\?[”"’']?$/.test(text),urgent=/![”"’']?$/.test(text)||urge.test(text);
 const kind=asks?'ask':urgent?'insist':grave.test(text)?'grave':denial.test(text)?'negate':
  warm.test(text)?'warm':self.test(text)?'self':'explain';
 return {kind,asks,firm:!asks&&hard.test(text),kindly:kind==='warm'};
}
