// The print that opens each battle. A hall is painted for the room in its
// title, so a run shows the right one however its halls are drawn. The prints
// are cut in tools/prints/.
//
// The number is where the subject stands across the print, in percent of the
// room to spare, for a phone that shows only a quarter of the width.
const rooms={
 Cistern:52,Ossuary:69,Vestry:62,Stair:73,Nave:68,Tombs:73,Landing:62,
 'Casting Floor':67,Bellows:66,Crucible:67,Gantry:77,Forge:68,'Coal Hall':70,Chimney:78,
 Colonnade:66,Treasury:69,Tribunal:68,'Throne Walk':67,Gallery:66,Antechamber:67,Observatory:81
};
const names={'Casting Floor':'casting','Coal Hall':'coal','Throne Walk':'throne'};
const lords={5:['othrak',69],10:['cindermane',67],15:['hollow',68]};
const sieges={keep:78,gate:69,abbey:92,falls:70};
const plate=(folder,name,focus)=>({image:new URL('../'+folder+'/prints/'+name+'.webp',import.meta.url).href,crop:'50% 40%',portrait:focus+'% 40%'});
export function arrivalPrint({chapter,dungeon:{siege,place,floor}}){
 if(siege)return plate('siege',place,sieges[place]);
 if(lords[floor])return plate('dungeon',...lords[floor]);
 const room=Object.keys(rooms).find(r=>chapter.title.endsWith(' '+r));
 return room?plate('dungeon',names[room]||room.toLowerCase(),rooms[room]):null;
}
