// Only committed orders are stored. Replay through the same resolver so
// progress cannot restore bad tile IDs or stale snapshots after a rules update.
export function journal(id,rules,memory){
 const key='fallow.v2.orders.'+id,completed='fallow.v2.victories',last='fallow.v2.last';
 let orders=[];
 const storage=()=>memory||globalThis.localStorage;
 function read(k){
  const value=JSON.parse(storage().getItem(k)||'[]');
  return Array.isArray(value)?value:[];
 }
 function reset(){
  orders=[];
  try{
   storage().removeItem(key);
   if(storage().getItem(last)===id)storage().removeItem(last);
  }catch{}
 }
 function restore(){
  const start=rules.start();
  let state=start;
  try{
   const list=read(key);
   if(list.length>1024)throw Error('Order limit');
   for(const item of list){
    if(!Array.isArray(item)||typeof item[0]!=='string'||(item[1]!=null&&typeof item[1]!=='string'))throw Error('Bad order');
    const next=rules.apply(state,item[0],item[1]||undefined);
    if(!next.ok||next.state.result)throw Error('Old order');
    state=next.state;
   }
   orders=list;
   return state;
  }catch{reset();return start}
 }
 function record(order,target,state){
  try{
   if(state.result){
    if(state.result==='win'){
     let saved=[];
     try{saved=read(completed)}catch(err){if(!(err instanceof SyntaxError))throw err}
     const ids=new Set(saved.filter(x=>typeof x==='string'));
     ids.add(id);storage().setItem(completed,JSON.stringify([...ids]));
    }
    reset();
   }else{
    // Keep the last restorable checkpoint if replay would exceed its budget.
    if(orders.length>=1024)return false;
    orders.push([order,target||null]);
    storage().setItem(key,JSON.stringify(orders));
    try{storage().setItem(last,id)}catch{}
   }
   return true;
  }catch{return false}
 }
 return {restore,record,reset,get resumed(){return orders.length>0}};
}

// Discovery outlives campaign resets and manual save changes. Keep the
// diary separate from both the battle journals and V1's adventure book.
export function discover(id,memory){
 if(typeof id!=='string'||!id)return false;
 try{
  const store=memory||globalThis.localStorage,key='fallow.v2.seen';
  let old=[];
  try{old=JSON.parse(store.getItem(key)||'[]')}catch(err){if(!(err instanceof SyntaxError))throw err}
  const seen=new Set(Array.isArray(old)?old.filter(v=>typeof v==='string'):[]);
  if(!seen.has(id)){
   seen.add(id);store.setItem(key,JSON.stringify([...seen]));
  }
  return true;
 }catch{return false}
}
