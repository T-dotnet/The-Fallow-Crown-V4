import test from 'node:test'
import assert from 'node:assert/strict'
import {openCampaign} from './dist/varda/save.mjs'
import {jobs} from './dist/varda/gear.mjs'
import {board} from './dist/varda/maps.mjs'
import {rules} from './dist/varda/combat.mjs'
import {learn,tree,forge} from './dist/v4/company/progress.mjs'
const memory=new Map(),store={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}
const game=()=>openCampaign('',store)
test('all job trees have eight nodes and start from their own skill',()=>{
 for(const j of jobs)for(let i=0;i<3;i++){
  const {rows}=tree({...game().profile,job:j.id},i)
  assert.equal(rows.length,8)
  assert.equal(rows[0].name,j.skills[i].name)
 }
})
test('spending, locked paths, saves and battle bonuses',()=>{
 const c=game(),p=c.profile,r=rules(board('feast'),'2')
 p.xp.warden=120;p.jp.warden=120
 p.gems={mara:{weapon:'fire1'}}
 const start=r.start(p)
 assert.equal(learn(p,0,4),p)
 const q=learn(p,0,2)
 assert.equal(q.jp.warden,104)
 assert.equal(learn(q,0,2),q)
 const upgraded=forge(q,'merge',3)
 assert.equal(forge(upgraded,'merge',3),upgraded)
 assert.equal(forge(upgraded,'shatter',3),upgraded)
 const spent=forge(forge(upgraded,'shatter',1),'create',0)
 assert.equal(spent.workbench.shards,2)
 assert.equal(c.save(spent),true)
 const next=game().profile,after=r.start(next)
 assert.equal(next.jp.warden,104)
 assert.equal(after.units[0].power,start.units[0].power+1)
 assert.equal(after.units[1].hp,start.units[1].hp+2)
})

import {company} from './dist/v4/company/campaign.mjs'
import {navigation} from './dist/v4/company/routes.mjs'
import {deploy} from './dist/v2/acts/kit.mjs'
import {encounter} from './dist/lantern/roster.mjs'
import {board as lateBoard} from './dist/lantern/maps.mjs'
import {formation} from './dist/lantern/book.mjs'

function journey(){
 const memory=new Map()
 const storage={getItem:key=>memory.get(key)??null,setItem:(k,v)=>memory.set(k,v)}
 return room=>company(new URLSearchParams({room}),storage)
}
test('chapter rosters and training stay with their own book',()=>{
 const visit=journey()
 const early='/v4/jobs/?battle=bell',city='/v4/varda/?screen=jobs&v=3'
 const first=visit(early),p=first.profile
 const start=deploy(board('feast'),p)
 const rich={...p,xp:{...p.xp,warden:120},jp:{...p.jp,warden:120}}
 assert.ok(first.save(learn(rich,0,2)))
 const trained=visit(early).profile
 assert.equal(deploy(board('feast'),trained).units[1].hp,start.units[1].hp+2)
 const third=visit(city)
 assert.deepEqual(third.profile.branches,trained.branches)
 assert.ok(third.save({...third.profile,party:['mage','archer']}))
 assert.deepEqual(visit(early).profile.party,['archer','mage'])
 assert.deepEqual(visit(city).profile.party,['mage','archer'])
})
test('camp forge and training are saved without altering a held formation',()=>{
 const visit=journey()
 const third=visit('/v4/varda/?screen=jobs'),p=third.profile
 p.xp.warden=p.jp.warden=120
 assert.ok(third.save({...p,gems:{mara:{weapon:'fire1'}}}))
 const room='/v4/lantern/?screen=jobs&battle=quarry'
 const {camp}=visit(room),field=lateBoard('quarry')
 const held=formation(camp.profile,'quarry',2)
 const before=encounter(field,held).units
 assert.ok(camp.learn(0,2))
 assert.ok(camp.forge('merge',3))
 const after=encounter(field,visit(room).camp.profile).units
 assert.equal(after[0].power,before[0].power+1)
 assert.equal(after[1].hp,before[1].hp+2)
 assert.deepEqual(encounter(field,held).units,before)
 assert.equal(visit('/v4/varda/').profile.workbench,undefined)
})
test('company navigation keeps battle context and disallows external destinations',()=>{
 const room='/v4/varda/?v=3&screen=jobs&battle=feast&back=battle#gear-sun'
 const nav=navigation(new URLSearchParams({room,back:room}))
 assert.equal(nav.native({shield:'sun'},'armour'),room)
 const menu=new URL(nav.menu('ivo','party'),'https://example.org')
 assert.equal(navigation(menu.searchParams).home,room)
 const invalid=navigation(new URLSearchParams({room:'https://example.org',back:'//example.org'}))
 assert.equal(invalid.home,'/v4/varda/?v=3&screen=atlas')
})

import {commands} from './dist/varda/combat-company.mjs'
import {honours} from './dist/lantern/honours.mjs'
test('assigned summons follow the recruit, with a captain fallback while in reserve',()=>{
 const visit=journey(),room='/v4/varda/?screen=jobs'
 const c=visit(room),p=c.profile
 p.trophies=['bell','thresh']
 p.varda=['glass','lastkey']
 const callers={vesna:'archer',harvest:'mage',deluge:'mage'}
 assert.ok(c.save({...p,callers:{...callers,bogus:'guard',veyrahour:'invalid'}}))
 assert.deepEqual(visit(room).profile.callers,callers)
 const start=party=>rules(board('feast'),'2').start({...p,callers,party}).units
 const [mara,sela,ivo]=start(['mage','archer'])
 assert.equal(ivo.uses.vesna,1)
 assert.equal(mara.uses.vesna,undefined)
 for(const id of ['harvest','deluge']){
  assert.equal(sela.uses[id],1)
  assert.ok(commands(sela).some(card=>card.id===id))
  assert.equal(mara.uses[id],undefined)
 }
 assert.equal(start(['mage'])[0].uses.vesna,1)
})
test('a shared camp call may be reserved for a fielded hero and released again',()=>{
 const visit=journey(),room='/v4/lantern/?screen=jobs&battle=quarry'
 const {camp}=visit(room),field=lateBoard('quarry')
 assert.ok(camp.write({...camp.profile,callers:{vesna:'archer'}}))
 const p={...visit(room).camp.profile,prior:['vesna']}
 assert.deepEqual(p.callers,{vesna:'archer'})
 const battle=profile=>honours(encounter(field,profile),profile).units.slice(0,3)
 const [mara,ivo,sela]=battle(p)
 assert.ok(mara.reservedCalls.includes('vesna'))
 assert.ok(!ivo.reservedCalls.includes('vesna'))
 assert.ok(sela.reservedCalls.includes('vesna'))
 assert.ok(battle({...p,callers:{}}).every(u=>!u.reservedCalls.includes('vesna')))
})

import {formation as companyLine} from './dist/v4/company/formation.mjs'
import {composition} from './dist/v4/company/theatre.mjs'
test('the top shelf holds the captain and both places at every window shape',()=>{
 for(const party of [[],['ivo'],['guard','sela']])for(const [w,h] of [[390,844],[1055,979],[1440,810]]){
  const {stations}=composition(true,w,h,party)
  const y=Math.max(...stations.map(s=>s.p[1]))
  assert.deepEqual(stations.filter(s=>s.p[1]===y).map(s=>s.id),[party[0]||'open1','mara',party[1]||'open2'])
  const figures=stations.filter(s=>!s.id.startsWith('open'))
  assert.equal(figures.length,9)
  assert.equal(new Set(figures.map(s=>s.id)).size,9)
 }
})
test('shelf changes are drafts until saved and preserve the hero and socket mapping',()=>{
 for(const room of ['/v4/jobs/?battle=bell','/v4/varda/?screen=jobs','/v4/lantern/?battle=quarry']){
  const visit=journey(),c=visit(room),line=companyLine(c)
  assert.deepEqual(line.party,['ivo','sela'])
  line.seat('guard',0)
  assert.equal(line.changed,false)
  line.seat('sela',0)
  assert.deepEqual(c.profile.party,['archer','mage'])
  line.reset()
  assert.deepEqual(line.party,['ivo','sela'])
  assert.ok(line.hire('guard'))
  line.seat('guard',0)
  assert.ok(line.save())
  assert.deepEqual(visit(room).profile.party,['guard','mage'])
  line.bench('guard')
  line.seat('ivo',1)
  assert.ok(line.save())
  assert.deepEqual(visit(room).profile.party,['mage','archer'])
 }
})

test('the diorama only creates pedestals for the active party, open places and recruited reserves',()=>{
 for(const [w,h] of [[320,670],[1280,908]]){
  const initial=composition(true,w,h,['ivo','sela'],['mara','ivo','sela'])
  assert.equal(initial.levels,1)
  assert.deepEqual(initial.stations.map(s=>s.id),['ivo','mara','sela'])
  const partial=composition(true,w,h,['sela'],['mara','ivo','sela','guard'])
  assert.equal(partial.levels,2)
  assert.deepEqual(partial.stations.map(s=>s.id),['ivo','guard','sela','mara','open2'])
  assert.ok(partial.stations[0].p[1]<partial.stations[2].p[1])
 }
})
test('village and map destinations survive the trip through a character and the company tools',()=>{
 for(const [room,back,title] of [
  ['/v4/jobs/?battle=glassfen','/v4/town/?battle=glassfen&back=map','Village'],
  ['/v4/varda/?v=3&screen=jobs','/v4/varda/?v=3&screen=town&battle=feast','Village'],
  ['/v4/lantern/?battle=quarry','/v4/lantern/?v=3&screen=village&battle=quarry','Village'],
  ['/v4/varda/?screen=jobs','/v4/varda/?v=3&screen=atlas&battle=feast','Map']
 ]){
  const nav=navigation(new URLSearchParams({room,back}))
  for(const screen of ['bag','merge','skills','supports','']){
   const target=new URL(nav.menu('mara',screen),'https://game.invalid')
   const next=navigation(target.searchParams)
   assert.equal(next.home,back)
   assert.equal(next.title,title)
  }
 }
})
