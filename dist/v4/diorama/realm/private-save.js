// These pages are studies. Give them their own drawer in local storage, so
// nothing played or changed here can reach the campaign's saves.
(()=>{
 const drawer='diorama:',{getItem,setItem,removeItem}=Storage.prototype;
 const name=(store,key)=>store===window.localStorage?drawer+key:key;
 Storage.prototype.getItem=function(key){return getItem.call(this,name(this,key))};
 Storage.prototype.setItem=function(key,value){return setItem.call(this,name(this,key),value)};
 Storage.prototype.removeItem=function(key){return removeItem.call(this,name(this,key))};
})();
