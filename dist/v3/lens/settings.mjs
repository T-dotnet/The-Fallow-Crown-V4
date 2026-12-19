// The menu, campaign and portable encounter use the same V3 lens choice.
const key='fallow.v3.lens';
const modes=['action','diorama','sharp'];
let session;

export function readLens(){
 if(session)return session;
 try{
  const saved=localStorage.getItem(key);
  if(modes.includes(saved))return saved;
 }catch{}
 return 'action';
}
export function nextLens(mode){
 return modes[(modes.indexOf(mode)+1)%modes.length];
}
export function storeLens(mode){
 if(!modes.includes(mode))return false;
 try{
  localStorage.setItem(key,mode);
  session=undefined;
  return true;
 }catch{
  session=mode;
  return false;
 }
}
