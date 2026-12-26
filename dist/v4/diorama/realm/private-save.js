// Give studies their own saves. Only the battlefield scenery preference
// follows the player between the title screen, campaign and gallery.
(()=>{
 const drawer='diorama:',{getItem,setItem,removeItem}=Storage.prototype;
 const name=(store,key)=>store===window.localStorage&&key!=='fallow.v5.battleMaps'?drawer+key:key;
 Storage.prototype.getItem=function(key){return getItem.call(this,name(this,key))};
 Storage.prototype.setItem=function(key,value){return setItem.call(this,name(this,key),value)};
 Storage.prototype.removeItem=function(key){return removeItem.call(this,name(this,key))};
})();
