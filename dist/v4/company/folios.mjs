import {icon} from '../../shrine/icons.mjs'


// Gilded folios and painted stones shared by all three campaign books.
const parts=[[95,23,244,355],[462,42,319,316],[884,22,310,363],[54,398,322,396],[434,365,375,445],[881,420,286,362],[23,812,389,417],[396,813,410,403],[806,796,424,435]]
function paint(i,size,style='',cls=''){
 const [x,y,w,h]=parts[i],scale=size/Math.max(w,h)
 return '<span aria-hidden="true" class="paint '+cls+'" style="width:'+w*scale+'px;height:'+h*scale+'px;background-size:'+1254*scale+'px;background-position:-'+x*scale+'px -'+y*scale+'px;'+style+'"></span>'
}
const corners=(size=60,offset=-4)=>['top','bottom'].map((v,j)=>['left','right'].map((h,i)=>paint(6,size,v+':'+offset+'px;'+h+':'+offset+'px;transform:scale('+(i?-1:1)+','+(j?-1:1)+')','corner')).join('')).join('')
const seal=(name,size=70)=>'<div class="seal" style="--size:'+size+'px">'+icon(name)+paint(7,size)+'</div>'
const rule='<div class="division"></div>'


const ids=['vestry','skills','merge','shatter','create','avenger','ashguard','setup']
function nav(tabs,index){
 return '<nav>'+tabs.map(([id,text])=>'<a href="#'+id+'" '+(id===ids[index]?'class="on" aria-current="page"':'')+'>'+text+'</a>').join('')+'</nav>'
}

function page(i,content,note){
 const tree=i===1||i>4
 return '<section id="'+ids[i]+'">'+corners(108,5)+'<header><a href="stone.html" class="back">←　Characters</a>'+
 '<div class="book-title">'+paint(8,66)+'<h2>'+(tree?'Skill trees':'Gem forge')+'</h2></div>'+
 '<div class="row">'+(tree?icon('warden')+'<b>20 JP</b>':paint(5,37)+'<b>4 shards</b>')+'</div></header><main>'+content+
 '</main><footer><a href="stone.html">←　Characters</a><span>'+note+'</span><a href="#'+(tree?'merge':'skills')+'">'+(tree?'Gem forge':'Skill trees')+'　→</a></footer></section>'
}
export {seal,paint,corners}
function tree(n){
 return page([1,5,6][n],'<div class="school"></div><aside class="detail"></aside>','')
}

function forge(n){
 return page(n+2,`<div class="case"><small></small></div>
 <div class="forge">${nav([['merge','Merge'],['shatter','Shatter'],['create','Create']],n+2)}${rule}
 <small>${['Two matching gems','One loose gem','Four universal shards'][n]}</small><div class="recipe">${n===2?paint(5,55)+' + '+paint(5,55):''}</div>
 <div class="relic">${paint(4,224)}</div><h1></h1><p></p></div><aside></aside>`,
 'Equipped and unique gems are protected.')
}

const jewel=['Root Jasper','Rime Pearl','Violet Bell','Lamp Garnet'].map((name,i)=>({name,art:paint([2,1,3,0][i],49),element:['Earth','Ice','Storm','Fire'][i]}))
export function jewelArt(id,size){
 const sheet={earth1:2,ice1:1,storm1:3,fire1:0}
 return paint(sheet[id],size)
}
const equipment='<section id="equipment" class="book-page">'+corners(108,5)+
 '<header><a class="back"></a><div class="book-title"></div><div class="row"></div></header><main></main><footer class="skill-note"></footer></section><dialog></dialog>'
export const stones=jewel,badge=paint(4,34),ornaments=corners(70,1)
export const pages=equipment+page(7,'','Changes apply to the next battle.')+tree(0)+tree(1)+tree(2)+forge(0)+forge(1)+forge(2)
