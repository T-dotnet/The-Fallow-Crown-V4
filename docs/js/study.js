if(__place.study){
// These pages are studies. Give them their own drawer in local storage, so
// nothing played or changed here can reach the campaign's saves.
(()=>{
 const drawer='diorama:',{getItem,setItem,removeItem}=Storage.prototype;
 const name=(store,key)=>store===window.localStorage?drawer+key:key;
 Storage.prototype.getItem=function(key){return getItem.call(this,name(this,key))};
 Storage.prototype.setItem=function(key,value){return setItem.call(this,name(this,key),value)};
 Storage.prototype.removeItem=function(key){return removeItem.call(this,name(this,key))};
})();
// A company to try the studies with: a few victories, some job points and a
// case of gems. It is written once, into these pages' own drawer.
(()=>{
 try{
  if(localStorage.getItem('fallow.lantern.2'))return;
  const book={"fallow.varda.2":"{\"version\":1,\"edition\":\"2\",\"profile\":{\"job\":\"warden\",\"active\":\"lunge\",\"trait\":\"riposte\",\"weapon\":\"edict\",\"shield\":\"rainshield\",\"silver\":140,\"bag\":{\"tonic\":1,\"salt\":1,\"balm\":1},\"roster\":[\"archer\",\"mage\",\"guard\",\"healer\",\"scout\"],\"party\":[\"archer\",\"mage\"],\"cleared\":[\"glassfen\",\"bell\",\"thresh\"],\"learned\":[\"riposte\",\"fireproof\",\"rally\",\"longlight\",\"sunburst\",\"vault\",\"lunge\",\"grounded\",\"purity\",\"aftertone\",\"writ\"],\"trophies\":[\"bell\",\"thresh\"],\"xp\":{\"warden\":180,\"cantor\":80,\"duelist\":80,\"storm\":60,\"saint\":60,\"founder\":60,\"ranger\":0,\"censer\":0,\"scribe\":0,\"mender\":0,\"lancer\":0,\"corsair\":0,\"mason\":0,\"dancer\":0,\"stargazer\":0,\"regent\":60},\"jp\":{\"warden\":92,\"cantor\":44,\"duelist\":40,\"storm\":40,\"saint\":40,\"founder\":36,\"ranger\":0,\"censer\":0,\"scribe\":0,\"mender\":0,\"lancer\":0,\"corsair\":0,\"mason\":0,\"dancer\":0,\"stargazer\":0,\"regent\":28},\"varda\":[\"feast\",\"witness\",\"dye\",\"cistern\",\"glass\",\"hospice\",\"lastkey\",\"courier\",\"salvage\",\"toll\"],\"legacyHarvest\":true,\"workbench\":{\"shards\":6,\"spares\":[2,1,2,2],\"fine\":[]},\"materials\":{\"hide\":2,\"horn\":1,\"blade\":1,\"shield\":1},\"crafted\":[\"fenhide\"],\"branches\":[\"warden.0.1\",\"warden.1.1\"]},\"battles\":{},\"active\":\"\",\"ending\":\"\",\"updated\":1798068945804,\"revision\":1}","fallow.lantern.2":"{\"version\":1,\"edition\":2,\"profile\":{\"cleared\":[\"quarry\",\"rimeway\",\"stormlift\"],\"reached\":[\"quarry\",\"rimeway\",\"stormlift\"],\"prior\":[\"vesna\",\"harvest\",\"deluge\",\"veyrahour\"],\"relics\":{\"mara\":null,\"ivo\":null,\"sela\":null},\"gems\":{\"mara\":{\"weapon\":\"fire1\",\"armor\":null},\"ivo\":{\"weapon\":\"storm1\",\"armor\":null},\"sela\":{\"weapon\":\"ice1\",\"armor\":\"earth1\"}},\"callers\":{\"deluge\":\"mage\"},\"training\":{\"job\":\"warden\",\"active\":\"lunge\",\"trait\":\"riposte\",\"weapon\":\"edict\",\"shield\":\"rainshield\",\"xp\":{\"warden\":180,\"cantor\":80,\"duelist\":80,\"storm\":60,\"saint\":60,\"founder\":60,\"ranger\":0,\"censer\":0,\"scribe\":0,\"mender\":0,\"lancer\":0,\"corsair\":0,\"mason\":0,\"dancer\":0,\"stargazer\":0,\"regent\":60},\"jp\":{\"warden\":92,\"cantor\":44,\"duelist\":40,\"storm\":40,\"saint\":40,\"founder\":36,\"ranger\":0,\"censer\":0,\"scribe\":0,\"mender\":0,\"lancer\":0,\"corsair\":0,\"mason\":0,\"dancer\":0,\"stargazer\":0,\"regent\":28},\"learned\":[\"riposte\",\"fireproof\",\"rally\",\"longlight\",\"sunburst\",\"vault\",\"lunge\",\"grounded\",\"purity\",\"aftertone\",\"writ\"],\"cleared\":[\"glassfen\",\"bell\",\"thresh\"],\"trophies\":[\"bell\",\"thresh\"],\"varda\":[\"feast\",\"witness\",\"dye\",\"cistern\",\"glass\",\"hospice\",\"lastkey\",\"courier\",\"salvage\",\"toll\"],\"legacyHarvest\":true,\"materials\":{\"hide\":2,\"horn\":1,\"blade\":1,\"shield\":1},\"crafted\":[\"fenhide\"],\"branches\":[\"warden.0.1\",\"warden.1.1\"],\"workbench\":{\"shards\":6,\"spares\":[2,1,2,2],\"fine\":[]}},\"travellers\":[\"archer\",\"mage\",\"guard\",\"healer\",\"scout\"],\"fielded\":[\"archer\",\"mage\"],\"silver\":48,\"goods\":{\"flask\":0,\"grip\":0,\"lens\":0,\"boots\":0},\"roster\":[],\"party\":[],\"pursuit\":{\"phoenix\":false,\"rampart\":[],\"seedvault\":[],\"rescued\":0}},\"battles\":{},\"active\":\"\",\"ending\":\"\",\"screen\":\"\",\"updated\":1798068945808,\"revision\":1}"};
  for(const key in book)localStorage.setItem(key,book[key]);
 }catch{}
})();
// A heroic rematch opens only after its first victory. Grant that in the
// study's own drawer, never in the campaign's.
{const q=new URLSearchParams(window.location.search);
 if(q.get('heroic')==='1')try{
  const key='fallow.lantern.2',book=JSON.parse(localStorage.getItem(key)),done=book.profile.cleared,id=q.get('battle');
  if(!done.includes(id)){done.push(id);localStorage.setItem(key,JSON.stringify(book))}
 }catch{}}
}
