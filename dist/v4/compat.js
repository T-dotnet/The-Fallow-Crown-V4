// For older embedded WebKit views. Only add an API when the host lacks it.
// The game snapshots plain order and unit data, never scene or GPU objects.
(()=>{
 const provide=(object,name,value)=>{
  if(!(name in object)||object[name]===undefined)
   Object.defineProperty(object,name,{value,configurable:true,writable:true});
 };
 provide(Object,'hasOwn',(object,key)=>Object.prototype.hasOwnProperty.call(object,key));
 const at=function(index){
  const i=Math.trunc(Number(index))||0;
  return this[i<0?this.length+i:i];
 };
 provide(Array.prototype,'at',at);
 provide(String.prototype,'at',at);
 provide(globalThis,'structuredClone',value=>{
  const seen=new Map();
  function copy(v){
   if(!v||typeof v!=='object')return v;
   if(seen.has(v))return seen.get(v);
   if(v instanceof Date)return new Date(v);
   if(ArrayBuffer.isView(v)||v instanceof ArrayBuffer)return v.slice();
   const next=Array.isArray(v)?new Array(v.length):v instanceof Map?new Map():v instanceof Set?new Set():{};
   seen.set(v,next);
   if(v instanceof Set)for(const item of v)next.add(copy(item));
   else if(v instanceof Map)for(const [k,item] of v)next.set(copy(k),copy(item));
   else for(const [k,item] of Object.entries(v))Object.defineProperty(next,k,{value:copy(item),enumerable:true,writable:true,configurable:true});
   return next;
  }
  return copy(value);
 });
})();
