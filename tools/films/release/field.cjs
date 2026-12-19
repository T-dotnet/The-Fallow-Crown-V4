// North on the Crown Road. One camera move through each actual playable field.
const capture=require('../homecoming/field.cjs');
const yaw={scales:-.31,furrow:.294,orchard:-.398,weir:-.384,mill:.356,letter:-.255,rope:-.327,honey:.397,saltroad:-.361,gorge:-.266};
const takes={};
for(const [id,y] of Object.entries(yaw)){
 const high=['letter','weir','rope','gorge'].includes(id);
 const pair=[[[0,1.52,-.41],high?19.1:17.65,y*1.52,.553],[[y*1.8,1.47,-.15],high?14.12:12.77,y*.44,.358]];
 takes[id]=[{key:id,n:72,cam:y<0?pair:pair.reverse()}];
}
const route='move-scout.J4 art-scout.K3 move-smith.F6 move.G6 lightning.E3 end art-scout.J3 move-scout.M7 move-smith.F5 art-smith.F4';
for(const [key,n,event,to] of [['rush',25,'move','J4'],['scout',30,'spear','K3'],['mara',21,'move','G6'],['bolt',54,'lightning','E3'],['charge',34,'charge','J4'],['hammer',26,'strike','F4']]){
 takes.scales.push({key,n,route,event,to,hold:event!=='move'});
}
capture({takes,folder:'release',party:['smith','scout']}).catch(e=>{console.error(e);process.exitCode=1});
