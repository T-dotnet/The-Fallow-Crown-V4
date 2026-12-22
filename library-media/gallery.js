const $=s=>document.querySelector(s),nav=$('nav'),out=$('#results'),q=$('#q'),modal=$('dialog'),stage=$('#stage')
const local='http://127.0.0.1:8004/v4/',online='https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/'
const games=[['V4 campaign','','Campaign'],['Glassfen','glassfen/','Glassfen'],['V3 campaign',online+'v3/','Action'],['The Flood Ledger',online,'Feast'],['Mini site','visit/','Title'],['Battlefields','gallery/#Battlefields','Boards'],['Characters','show/?hero=mara','Mara'],['Summons','summons/','Firebird'],['Chapter selection','acts/','Acts'],['Map','map/','Orchard'],['Diary','diary/','Loading-Preview'],['Jobs','jobs/','Nine-Heroes'],['3D gallery','gallery/','Sunstone-Quarry'],['Online gallery',online+'screens/','Focus']].map(([name,url,img])=>[name,'Games',files.find(x=>x[0]==='outputs/v4/'+img+'.jpg')?.[2]||'outputs/v4/'+img+'.jpg',new URL(url,local).href])
const all=[...games,...files],category=([p,k])=>p.startsWith('outputs/job-study-04/game/')?'Study copy':p.startsWith('outputs/checkpoints/')?'Backups':['Games','Artwork','Films','Audio'].includes(k)?k:'Files'
const pick=s=>files.find(x=>x[0].endsWith(s)&&category(x)!=='Backups')
const featured=['Crown-Trailer/The-Fallow-Crown-Widescreen.mp4','Extended-Reel/The-Fallow-Crown-V4-Widescreen.mp4','/Reel/The-Fallow-Crown-V4-Widescreen.mp4','Crown-Trailer/The-Fallow-Crown-Diary.mp4'].map(pick)
const pictures=['Mara','Firebird','Glassfen','Nine-Heroes','Title','Action','Feast','Sunstone-Quarry'].map(n=>pick('outputs/v4/'+n+'.jpg'))
let tab='Highlights',limit=48,queue=[],pos=0
function add(parent,tag,text,cls){let e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;parent.append(e);return e}
function title([p,k]){
 if(k==='Games')return p
 let a=p.split('/'),n=a.pop().replace(/\.[^.]+$/,'')
 if(p.startsWith('outputs/v4/')&&k==='Films')return n.endsWith('Diary')?'The Diary':a.pop().replaceAll('-',' ')
 return n.replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase())
}
function section(name,rows,link){
 let block=add(out,'section','','block'),head=add(block,'div','','heading')
 add(head,'h2',name)
 if(link)add(head,'button','View all →').onclick=()=>select(link)
 let tiles=add(block,'div','','tiles')
 rows.slice(0,limit).forEach((r,i)=>{
 let [p,k,t,u]=r,view=['Artwork','Films','Audio'].includes(k),card=add(tiles,view?'button':'a','','tile')
 card.title=p
 if(view)card.onclick=()=>show(rows.filter(x=>['Artwork','Films','Audio'].includes(x[1])),r)
 else {card.href=u;card.target='_blank'}
 let frame=add(card,'span','','frame')
 if(t||k==='Artwork'){let img=add(frame,'img');img.alt='';img.loading='lazy';img.src=t||u;img.onerror=()=>frame.textContent=k}
 else frame.textContent=k==='Audio'?'♫':p.split('.').pop().toUpperCase()
 if(k==='Films')add(frame,'i','▶')
 add(card,'strong',title(r))
 add(card,'small',k==='Games'?(u.startsWith(local)?'On this Mac ↗':'Online ↗'):k==='Films'&&p.startsWith('outputs/v4/')?(p.includes('Diary')?'Short film':p.includes('Vertical')?'Vertical · 9:16':'Widescreen · 16:9'):p.split('/').slice(-2,-1).join('')+' · '+p.split('.').pop())
 })
 if(rows.length>limit)add(block,'button','Show more').onclick=function(){let y=scrollY;limit+=48;render();scrollTo(0,y)}
 if($('#results section:last-child > button'))$('#results section:last-child > button').id='more'
}
function render(){
 out.replaceChildren()
 let term=q.value.trim().toLowerCase()
 for(let b of nav.children)b.setAttribute('aria-pressed',b.textContent===tab)
 if(tab==='Highlights'&&!term){
 section('Trailers & reels',featured,'Films');section('Play & explore',games.slice(0,4),'Games');section('Artwork & screens',pictures,'Artwork');section('Audio',all.filter(r=>category(r)==='Audio').slice(0,4),'Audio')
 }else{
 let rows=all.filter(r=>(tab==='Highlights'?!['Backups','Study copy'].includes(category(r)):category(r)===tab)&&(r[0]+' '+title(r)).toLowerCase().includes(term))
 section((tab==='Highlights'?'Results':tab)+' · '+rows.length,rows)
 if(!rows.length)add(out,'p','No matches. Try another search or collection.')
 }
}
function select(name){tab=name;q.placeholder=name==='Highlights'?'Search assets':'Search '+name.toLowerCase();q.value='';limit=48;render();nav.scrollIntoView()}
for(let name of ['Highlights','Films','Games','Artwork','Audio','Files','Study copy','Backups'])add(nav,'button',name).onclick=()=>select(name)
q.oninput=()=>{limit=48;render()}
function show(list,row){
 queue=list;pos=list.indexOf(row)
 let [p,k,t,u]=row
 stage.replaceChildren()
 let m=add(stage,k==='Films'?'video':k==='Audio'?'audio':'img')
 if(k!=='Artwork'){m.controls=true;m.playsInline=true;m.autoplay=true;if(t)m.poster=t}else m.alt=title(row)
 m.src=u
 $('dialog h2').textContent=title(row);$('dialog p').textContent=p;$('dialog a').href=u
 if(!modal.open)modal.showModal()
}
const step=d=>show(queue,queue[(pos+d+queue.length)%queue.length])
$('dialog button').onclick=()=>step(-1);$('[aria-label=Next]').onclick=()=>step(1);$('[aria-label=Close]').onclick=()=>modal.close()
modal.onclose=()=>stage.replaceChildren()
$('#reel').onclick=()=>show(featured,featured[0])
document.onkeydown=e=>{if(modal.open){if(e.target.matches('audio,video'))return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}else if(e.key==='/'&&e.target!==q){e.preventDefault();q.focus()}}
render()
