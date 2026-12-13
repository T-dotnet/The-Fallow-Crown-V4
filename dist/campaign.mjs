import {jobs,kits} from './study-engine.mjs';
const key='fallow-painted-campaign-v1';
export const initial=()=>({phase:'ford',job:'Warden',kit:'none',inventory:['none','mail'],route:null,completed:[]});
export function restore(){
 try{const p=JSON.parse(localStorage.getItem(key));return p&&jobs[p.job]&&kits[p.kit]&&['ford','choice','next','done'].includes(p.phase)?p:initial();}catch{return initial();}
}
export function persist(p){try{localStorage.setItem(key,JSON.stringify(p));return true;}catch{return false;}}
export function complete(p,mission){
 if(p.completed.includes(mission))return;
 p.completed.push(mission);
 if(mission==='ford'){p.phase='choice';p.inventory.push('blade');}
 else p.phase='done';
}
export function choose(p,route){
 if(p.phase!=='choice'||!['archive','ferry'].includes(route))return false;
 p.route=route;p.phase='next';p.inventory.push(route==='archive'?'seal':'boots');return true;
}
export const chapter=p=>p.phase==='next'||p.phase==='done'?p.route??'ford':'ford';
export const routeInfo={
 ford:{title:'The Flood Ledger',goal:'Defeat the patrols across all three areas.',brief:'Mara Venn designed the spillway that flooded her own street. Now a patrol carries the original orders. The seal is real, but the dates point to a second author.'},
 archive:{title:'A Copy in the Dark',goal:'Claim the ledger at the plinth, then return to the gate trail.',brief:'Sera can authenticate the ledger. The keeper’s seal buys a way into the gate, not a guarantee that any witness will survive the morning.'},
 ferry:{title:'Three Lanterns',goal:'Signal from the lantern before round 9.',brief:'Tovin can evacuate the low villages, but the sluice guards expect him. Reach the lantern before the ninth round so his boats know it’s safe.'}
};
export function campHTML(p,s,hero){
 const entry=routeInfo[chapter(p)],choice=p.phase==='choice',done=p.phase==='done';
 return '<button class="close-camp" type="button" data-camp="close" aria-label="Close camp">×</button><p class="kicker">✦ THE FALLOW CROWN / CHRONICLE</p><h2 id="camp-heading">'+(choice?'Who keeps the ledger?':done?'A valley changed':entry.title)+'</h2><p class="camp-copy">'+(choice?'The recovered ledger names the villages the Crown marked to drown. Sera asks for it so the names can be verified. Tovin asks for the gate route so people can leave tonight. You can’t do both before dawn.':done?(p.route==='archive'?'Sera’s copy survives. The names go public, and the Crown moves to silence the remaining witnesses.':'The villages empty before the gates open. Tovin’s boats save lives, but the Crown keeps the evidence.') :entry.brief)+'</p>'+
 '<div class="campaign-path" aria-label="Campaign route"><span>Alder Ford</span><i>›</i><span>Crown Lookout</span><i>›</i><span>Lantern Gate</span></div>'+
 (choice?'<div class="story-choice"><button type="button" data-camp="archive"><b>Give Sera the ledger</b><small>Unlock a recovery mission and the Keeper’s seal.</small></button><button type="button" data-camp="ferry"><b>Guide Tovin’s evacuation</b><small>Unlock a timed signal mission and the Ferryman’s boots.</small></button></div>':'')+
 '<section class="loadout"><h3>Mara’s next deployment</h3><div class="loadout-grid"><label>Job<select id="job-select">'+Object.entries(jobs).map(([n])=>'<option '+(p.job===n?'selected ':'')+'value="'+n+'">'+n+'</option>').join('')+'</select></label><label>Equipment<select id="kit-select">'+p.inventory.map(k=>'<option '+(p.kit===k?'selected ':'')+'value="'+k+'">'+kits[k].name+'</option>').join('')+'</select></label></div><p>'+jobs[p.job].desc+' '+kits[p.kit].desc+'</p><div class="allies-preview"><span>Ivo · Ranger</span><span>Sela · Tidecaller</span></div></section>'+
 '<div class="camp-actions">'+(!choice&&!done?'<button class="primary-camp" data-camp="deploy" type="button">'+(s.round===1&&!hero?.moved?'Deploy squad':p.phase==='next'&&s.mission!==chapter(p)?'Begin next mission':'Restart mission with loadout')+'</button>':'')+
 (!s.result?'<button type="button" data-camp="close">Return to battle</button>':'')+
 (done?'<button type="button" data-camp="replay">Start a new campaign</button>':'')+'</div><small>Campaign choices and equipment are saved in this browser. Loadout changes apply when you deploy.</small>';
}
