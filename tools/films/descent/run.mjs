// Plays a run with Auto until floor 9 is won and keeps its drawer, so the page
// between floors is photographed with a company that really got there.
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const game=pathToFileURL(path.resolve(process.env.GAME||'dist')+'/'),work=process.env.DESCENT||'/tmp/films/descent';
const at=f=>import(new URL(f,game));
const {openRun,offers}=await at('dungeon/run.mjs'),{rules}=await at('lantern/combat.mjs'),{nextOrder}=await at('lantern/auto.mjs');
const kept={},memory={getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=String(v)},removeItem:k=>{delete kept[k]}};
const run=openRun({memory});
run.begin({turnOrder:'party',weatherVersion:1,spiritVersion:1},{seed:28});
while(!(run.run.floor===9&&run.run.stage==='boon')){
 if(run.run.stage==='lost')throw Error('The run ended early.');
 if(run.run.stage==='boon'){const g=offers(run.run);run.choose((Object.values(run.run.hp).some(hp=>hp<22)?g[2]:g[0]).id);continue}
 run.enter();
 const engine=rules(run.board()),start=run.formation(),log=[];let s=engine.start(structuredClone(start));
 while(!s.result){const o=nextOrder(s,engine),a=engine.apply(s,o.order,o.to);if(!a.ok)throw Error(a.reason);log.push([o.order,o.to??null]);s=a.state}
 run.checkpoint(start,log,s);
}
kept['fallow.trials']=JSON.stringify({...JSON.parse(kept['fallow.trials']),completed:true});
fs.mkdirSync(work,{recursive:true});fs.writeFileSync(path.join(work,'run.json'),JSON.stringify(kept));
console.log(run.run.hp,run.run.vigour);
