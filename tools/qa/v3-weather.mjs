// node tools/qa/v3-weather.mjs [natural rain storm clear heat snow legacy] [--starter] [--heroic] [--trace]
// With no arguments, play the normal forecast and every fixed sky. All
// saves are simulated in memory. A fixed sky never enters a real journal.
import {pathToFileURL} from 'node:url';
import {weather} from '../../dist/v3/weather.mjs';
import {autoOrder} from '../../dist/v2/autoplay.mjs';
import {initiative} from '../../dist/v2/acts/initiative.mjs';
import {campaignIds,campaignBoard} from '../../dist/v2/acts/boards.mjs';
import {roadRules} from '../../dist/v2/acts/roads.mjs';
import {bossRules} from '../../dist/v2/acts/bosses.mjs';
import {freshCompany} from '../../dist/v2/acts/profile.mjs';
import {board as demoBoard,rules as demoRules} from '../../dist/v3/glassfen/field.mjs';
import * as fen from '../../dist/v2/glassfen/board.mjs';
import * as glassfen from '../../dist/v2/glassfen/rules.mjs';
import {autoOrder as capitalOrder} from '../../dist/varda/auto.mjs';
import {rules as capitalRules} from '../../dist/varda/combat.mjs';
import {board as capitalMap,ids as districts} from '../../dist/varda/maps.mjs';
import {restoreCompany,summons} from '../../dist/varda/gear.mjs';
import {formation,award} from '../../dist/lantern/book.mjs';
import {ids,villageIds} from '../../dist/lantern/maps.mjs';
import {finalIds} from '../../dist/lantern/finale-maps.mjs';
import {survey} from '../../dist/lantern/survey.mjs';
import {rules as lateRules} from '../../dist/lantern/combat.mjs';
import {nextOrder} from '../../dist/lantern/auto.mjs';
import {legend} from '../../dist/v3/heroic/legend.mjs';

export const skies=['natural','rain','storm','clear','heat','snow','legacy'];

export function play(key,board,game,profile,sky,choose=autoOrder){
 if(!skies.includes(sky))throw new Error('Unknown sky '+sky);
 const log=[],seen=new Set();
 // Match the exact flags on a new V3 deployment. A legacy save predates
 // both weather and friendly spirits. Heroic had weather from its debut.
 const fresh=sky!=='legacy';
 let s=game.start({...profile,weatherVersion:Number(fresh),spiritVersion:Number(fresh)});
 let error='',frozen=0,boosted=0,wild=0,allied=0,attacks=0;
 if(fresh&&s.spiritVersion!==1)throw Error(key+' lost the elemental bond flag');
 while(!s.result&&log.length<150){
  if(!['natural','legacy'].includes(sky))s.sky=sky;
  const now=weather(s,board);
  if(sky==='legacy'?!!now:sky==='natural'?!now:now!==sky){
   error='Expected '+sky+', got '+(now||'legacy');break;
  }
  seen.add(now||'legacy');
  const q=choose(s,game,board);
  const id=q?.id||q?.order,to=q?.tile||q?.to;
  log.push([s.round,s.active,now,id,to].join(' '));
  if(!id||['undo','tonic','balm','salt'].includes(id)){error='Unexpected order '+id;break}
  if((now==='rain'||now==='storm')&&['ember','pyre'].includes(id)){error='Drenched Fire';break}
  const out=game.apply(s,id,to);
  if(!out.ok){error=out.reason;break}
  for(const e of out.events){
   if(e.kind==='spiritSpawn')e.spirit.friendly?allied++:wild++;
   if(e.kind==='spiritStrike'){
    attacks++;
    if(e.spirit.friendly&&!s.units.some(u=>u.id===e.target&&u.side==='enemy'))throw Error(key+' friendly spirit struck '+e.target);
   }
   if(e.actor===s.active)for(const h of e.hits||[]){
    if(h.frozen)frozen++;
    if(h.bonus>0)boosted++;
   }
  }
  s=out.state;
 }
 return {key,win:s.result==='win'&&!error,state:s,log,seen:[...seen],frozen,boosted,wild,allied,attacks,error};
}

export function campaign(sky,{starter=false,heroic=false}={}){
 const reports=[],won=[],city=[];
 const run=(...args)=>{const a=play(...args);reports.push(a);return a.state};
 run('demo',demoBoard,demoRules,freshCompany(),sky);
 run('glassfen',fen,initiative(glassfen),freshCompany(),sky);won.push('glassfen');
 for(const id of campaignIds){
  const b=campaignBoard(id),g=initiative((b.boss?bossRules:roadRules)(b));
  run(id,b,g,freshCompany(starter?[]:won),sky);won.push(id);
 }
 const training=()=>restoreCompany(freshCompany(starter?[]:won),starter?[]:city);
 for(const id of districts){
  const b=capitalMap(id);
  run('varda/'+id,b,capitalRules(b,'2'),training(),sky,capitalOrder);city.push(id);
 }
 let profile={cleared:[],training:training(),prior:summons(training())};
 for(const id of [...ids,...villageIds,...finalIds]){
  const b=survey(id);
  const s=run('lantern/'+id,b,lateRules(b),starter?{}:formation(profile,id,2),sky,nextOrder);
  if(!starter)profile=award(profile,s);
 }
 if(heroic&&sky!=='legacy')for(const id of Object.keys(legend)){
  const b=survey(id,true);
  if(!b.heroic)throw Error('Missing Heroic field for '+id);
  const kit=starter?{}:formation(profile,id,2);
  run('heroic/'+id,b,lateRules(b),kit,sky,nextOrder);
 }
 return reports;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const flags=new Set(process.argv.slice(2)),args=[...flags].filter(k=>!k.startsWith('--'));
 for(const sky of args.length?args:skies){
  const results=campaign(sky,{starter:flags.has('--starter'),heroic:flags.has('--heroic')});
  const [demo,...road]=results;
  const wins=road.filter(x=>x.win).length;
  const totals=field=>results.reduce((n,x)=>n+x[field],0);
  const seen=[...new Set(results.flatMap(x=>x.seen))];
  console.log(sky,wins+'/'+road.length,'campaign wins · demo',demo.win?'win':'failed',
   '·',seen.join(', '),'·',totals('frozen'),'freezes ·',totals('boosted'),'bonus hits ·',
   totals('wild'),'neutral,',totals('allied'),'friendly spirits ·',totals('attacks'),'spirit attacks');
  for(const result of results){
   if(!result.win)process.exitCode=1;
   if(!result.win||flags.has('--trace')){
    const {state:s,log,key,error}=result;
    console.log(key,error||s.result||'order limit','· round',s.round,'· heroes',
     s.units.filter(u=>u.side==='hero').map(u=>u.hp).join('/'),'HP');
    console.log(log.join(' | '));
   }
  }
 }
}
