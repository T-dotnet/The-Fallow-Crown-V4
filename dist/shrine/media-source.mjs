// Some game hosts return the entire MP3 for a byte range. WebKit can
// reject that response before it exposes buffered data. A full fetch and
// a local URL keep the existing, user-activated audio element seekable.
export function sourceRejected(node,error){
 if(!node||!error||error.name==='NotAllowedError'||error.name==='SecurityError'||error.name==='AbortError')return false;
 return error.code===4||error.name==='NotSupportedError'&&!!node.canPlayType?.('audio/mpeg');
}

export async function completeTrack(url,signal){
 const response=await fetch(url,{signal});
 if(!response.ok||response.status===206)throw Error('Incomplete audio response');
 const data=await response.blob();
 if(!data.size||data.type.startsWith('text/'))throw Error('Invalid audio response');
 return data;
}

// Menu music and illustrated scenes use one loop. Keep a single retry
// per source, and never restart a loop after a pause or a page change.
export function soundtrack(node){
 let turn=0,request,local,source,pending;
 function play(){
  if(pending)return pending;
  const start=attempt();
  pending=start;
  const done=()=>{if(pending===start)pending=null};
  start.then(done,done);
  return start;
 }
 async function attempt(){
  const current=++turn;
  try{await node.play();return}
  catch(error){
   if(current!==turn||local||!sourceRejected(node,error))throw error;
  }
  request?.abort();
  const controller=request=new AbortController();
  source=node.src;
  try{
   const data=await completeTrack(source,controller.signal);
   if(current!==turn||controller.signal.aborted||node.src!==source)return;
   local=URL.createObjectURL(data);
   node.src=local;
   await node.play();
  }finally{if(request===controller)request=null}
 }
 function pause(){
  turn++;pending=null;request?.abort();request=null;
  node.pause();
 }
 function release(){
  pause();
  if(!local)return;
  URL.revokeObjectURL(local);local=null;
  node.src=source;
 }
 return {play,pause,release};
}
