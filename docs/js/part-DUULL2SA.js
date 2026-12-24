import{goal,point,rune}from"./part-7KOBCOAK.js";import{cues,leaves}from"./part-OCLIUJZH.js";import{bronzeBell,fittingRoom,tileRoof}from"./part-CYYDSQG6.js";import"./part-BWQWAKRT.js";import"./part-KG2MYJYX.js";import{CLOTH,ENAMEL,Forge,GLOW,LEAF,METAL,PI,STONE,TAU,WOOD,arc,brass,clamp,cos,gilt,gold,ivory,lerp,mix,rng,shift,sin,smooth,spin,tint}from"./part-NJEMUQSR.js";import{Kn,Un,Yn,fc,gl,la,p}from"./part-F33OJNUO.js";import"./part-U56URMPM.js";import"./part-LLZBV6DD.js";var hearth=Object.freeze(shift(point(goal),.36,1.188,.35));var seal=Object.freeze(shift(point(rune),0,.033));var base=shift(hearth,0,-1.188);var zero=[0,0,0];var bronze="8a4118";var gold2="e09a32";var bright="ffda7a";var lapis="112941";var jade="256866";var red="9a201a";var honey="efaf4e";var ochre="bf691f";var up=(p2,h)=>shift(p2,0,h);function cut(m,b,l,t,r,peak,colors,finish=METAL){const p2=[b,r,t,l];for(let i=0;i<4;i++)m.tri(p2[i],p2[(i+1)%4],peak,colors[i%colors.length],finish)}function jewel(m,a,r,h,w,d,colors){const xy=(x,y,z=0)=>arc(zero,a+x,r+z,h+y);cut(m,xy(0,-d),xy(-w,0),xy(0,d),xy(w,0),xy(.01,.004,.012),colors)}function pedestal(m){const turn=PI/8;const mould=(profile,colors,mul=16,material=METAL)=>{m.lathe(zero,profile,(i,j)=>tint(colors[i%colors.length],j%4===0?.89:1),material,mul,turn,0,null,false)};mould([[-.025,.209],[.008,.226],[.033,.226],[.051,.207],[.058,.173]],[bronze,ochre,bright,gold2]);mould([[.056,.173],[.123,.133],[.149,.119]],["243938",jade],16,ENAMEL);mould([[.118,.135],[.13,.148],[.155,.145],[.168,.112],[.185,.1]],[ochre,gold2,bright,bronze]);mould([[.174,.101],[.254,.079],[.438,.069],[.547,.084],[.611,.107]],["69231f",red,"ba2820",red],8,ENAMEL);mould([[.251,.08],[.269,.093],[.284,.093],[.295,.077]],[ochre,honey,bright]);mould([[.511,.079],[.53,.1],[.553,.1],[.564,.085]],[bronze,gold2,bright]);mould([[.591,.097],[.612,.126],[.637,.126],[.648,.098],[.688,.084],[.71,.105],[.749,.138]],[ochre,gold2,bright,bronze,honey,ochre]);for(let i=0;i<8;i++){const a=i*TAU/8,spine=a+turn;const stroke=[[.175,.101],[.254,.08],[.438,.069],[.547,.084],[.603,.102]];m.tube(stroke.map(([h,r])=>arc(zero,spine,r,h)),.0085,i%2?gold2:honey,METAL,5);jewel(m,a,.07,.386,.267,.079,[gold2,bright,ochre,bronze]);jewel(m,a,.082,.39,.143,.05,[lapis,jade]);const leaf=(w,h)=>arc(zero,a+w,.229-h*.78,h);cut(m,leaf(0,.054),leaf(-.214,.078),leaf(0,.124),leaf(.214,.078),arc(zero,a,.18,.082),[gold2,bright,ochre,bronze])}}function crown(m){const n=8,sector=TAU/n;const mould=(profile,colors,finish=METAL)=>m.lathe(zero,profile,(i,j)=>tint(colors[i],j%4===2?.87:1),finish,24,0,0,null,false);mould([[.744,.133],[.763,.165],[.782,.166],[.821,.153],[.891,.203],[.917,.246]],[honey,bright,bronze,ochre,gold2]);mould([[.914,.245],[.931,.263],[.95,.262],[.959,.251]],[ochre,gold2,bright]);mould([[.954,.249],[1.048,.266]],[lapis],ENAMEL);mould([[1.042,.265],[1.058,.281],[1.073,.28],[1.082,.267],[1.079,.243],[1.058,.235],[1.02,.216]],[ochre,gold2,bright,honey,bronze,"593424"]);m.lathe(zero,[[1.015,.219],[1.034,.215]],"372529",STONE,24);const shade=[ochre,bright,gold2,bronze];for(let i=0;i<n;i++){const a=i*sector;const at=(d,r,h)=>arc(zero,a+d,r,h);cut(m,at(0,.159,.79),at(-.285,.198,.867),at(0,.245,.916),at(.285,.198,.867),at(.007,.229,.868),shade);jewel(m,a,.259,1.002,.171,.048,[bronze,bright,gold2,ochre]);jewel(m,a,.271,1.002,.093,.027,i%2?["1b6c71","5fb19c"]:["ad2619","ec4d25"]);for(const s of[-1,1]){const vine=[[.067,.963],[.187,.989],[.258,1.027],[.345,1.03],[.393,1.006],[.369,.981],[.314,.979]];m.tube(vine.map(([w,h])=>at(w*s,.25+.188*(h-.955)+.005,h)),.007,honey,METAL,4)}const peak=i%2?1.224:1.266;const sweep=Array.from({length:11},(_,j)=>{const u=j/10;return at(u*sector,.294-.025*sin(PI*u),1.165-.074*sin(PI*u))});m.tube(sweep,.013,i%2?honey:bright,METAL,5);m.rod(at(0,.265,1.071),at(0,.302,peak-.033),.022,.01,gold2,METAL,6,false);for(const s of[-1,1]){const p2=(w,r,h)=>at(s*w,r,h);cut(m,p2(.013,.281,1.116),p2(.082,.304,1.137),p2(.194,.317,1.178),p2(.117,.292,1.119),p2(.094,.316,1.144),shade)}jewel(m,a,.303,peak-.038,.074,.044,[honey,bright,gold2,ochre]);jewel(m,a+sector*.5,.27,1.112,.054,.031,[bronze,gold2,bright,honey])}const rand=rng(616);for(let i=0;i<22;i++){const p2=arc(zero,i*2.39,.17*Math.sqrt(i/22),rand(1.038,1.055));m.lathe(p2,[[-.018,.043],[.008,rand(.03,.052)],[.026,.018]],(k,j)=>k===1&&j%3===0?"5c3c32":rand.pick(["281f24","322632","493031"]),STONE,5,rand(0,PI),0,null,true)}}function rose(m,lit){const at=(a,r,h)=>arc(zero,a,r,h);m.lathe(zero,[[-.015,.429],[.006,.442],[.012,.43],[.014,.409]],i=>[bronze,gold2,lapis][i],METAL,48);m.ring(up(zero,.015),.013,.405,lapis,ENAMEL,48);m.ring(up(zero,.017),.386,.402,honey,METAL,48);m.ring(up(zero,.018),.292,.308,ochre,METAL,48);m.ring(up(zero,.02),.135,.145,bright,METAL,32);m.ring(up(zero,.018),.16,.268,jade,ENAMEL,32);for(let i=0;i<16;i++){const a=i*TAU/16,top=i%2?.28:i%4?.34:.381;const between=a+PI/16;const fan=(x,y)=>at(a+x,y,.021);cut(m,fan(0,.134),fan(.165,.23),fan(0,top),fan(-.165,.23),at(a,.213,.027),i%2?[bronze,gold2,ochre,honey]:[honey,bright,bronze,gold2]);for(let j=0;j<3;j++){const k=between-.13+j*.13;m.quad(at(k-.056,.38,.018),at(k+.056,.38,.018),at(k+.056,.316,.018),at(k-.056,.316,.018),[jade,"214e61","2f5660"][(i+j)%3],ENAMEL)}const dot=(x,r,h=.022)=>at(between+x,r,h);cut(m,dot(0,.318),dot(.074,.348),dot(0,.378),dot(-.074,.348),dot(0,.349,.029),[ochre,honey,bright,gold2]);lit.quad(dot(0,.32,.03),dot(-.056,.347,.03),dot(0,.373,.03),dot(.056,.347,.03),i%2?"37adbe":"8ee2cb",GLOW)}for(let i=-1;i<=1;i++){const wave=Array.from({length:11},(_,j)=>{const u=(j-5)/5;return[u*(i?.084:.11),.023,i*.052+.014*sin(u*PI*1.52+i*.37)]});m.tube(wave,.008,bright,METAL,4);lit.tube(wave.map(p2=>up(p2,.006)),.005,"97f4d8",GLOW,4)}lit.ring(up(zero,.024),.138,.144,"57dfd0",GLOW,32)}function fire(art){const m=new Forge,spines=[],rand=rng(273);for(let i=0;i<12;i++){const a=i*2.39,h=i?rand(.174,.393):.542;const p2=arc(zero,a,i?.054+.104*Math.sqrt(i/11):0,0);const w=i?rand(.038,.074):.1;const tones=i%3?["ff9022","ffba3c","fa8313","f9570d","db330a","ba2012"]:["fff5bf","fff99a","ffdc42","ffae1a","ff8015","f24c0d"];const start=m.tags.length;m.lathe(p2,[[0,w*.71],[h*.18,w],[h*.39,w*.737],[h*.61,w*.53],[h*.764,w*.287],[h*.896,w*.15],[h,.002]],(k,j)=>tint(tones[k],j%3===0?.85:1),GLOW,5,a,0,null,false);spines.push({start,end:m.tags.length,a,h,rate:rand(4.7,7.8)})}const bed=m.tags.length;m.lathe(zero,[[.008,.216],[.038,.171],[.066,.065]],k=>k?"ffbd21":"d63f0b",GLOW,16);for(let i=0;i<14;i++){const a=i*2.399,p2=arc(zero,a,rand(.084,.217),0);const start=m.tags.length;m.rod(p2,up(p2,rand(.022,.048)),rand(.006,.013),0,i%3?"ffd94b":"ff740e",GLOW,4);spines.push({start,end:m.tags.length,a,p:p2,rate:rand(.57,1.04)})}const mesh=m.bake(art.hidden||art.actors,art.paint,shift(hearth,0,-.153));mesh.name="K6 \xB7 Amber flame";mesh.geometry.boundingSphere.radius=1.5;const pos=mesh.geometry.attributes.position,rest=pos.array.slice();let last=-1;function animate(t){if(t===last)return;last=t;for(const s of spines){const{a,h,start,end,rate}=s;const beat=t*rate+a,scale=.938+.12*sin(beat)+.105*cos(1.742*beat);const v=beat-Math.floor(beat);const flying=start>bed;const sway=flying?v*v*.194+.047*sin(v*6+a):0;const ember=flying?.023+.977*sin(PI*v):0;for(let j=start*3;j<end*3;j+=3){const y=rest[j+1];if(flying){pos.array[j]=s.p[0]+(rest[j]-s.p[0])*ember+sway;pos.array[j+1]=y*ember+.037+v*.721;pos.array[j+2]=s.p[2]+(rest[j+2]-s.p[2])*ember+.057*sin(a+v*6)}else{const u=y/h,phase=beat-5.73*u;pos.array[j]=rest[j]+u*(.068*u+.058*sin(phase));pos.array[j+1]=y*scale;pos.array[j+2]=rest[j+2]+u*.048*cos(.8*phase+a*.331)}}}pos.needsUpdate=true}return{mesh,animate}}function build(art){const metal=new Forge,baseWork=new Forge,runeWork=new Forge,lit=new Forge;pedestal(baseWork);crown(baseWork);rose(runeWork,lit);metal.stamp(baseWork,base);metal.stamp(runeWork,point(rune));const lamp=metal.bake(art.solids,art.paint);const water=lit.bake(art.hidden||art.actors,art.paint,point(rune));const flame=fire(art);lamp.name="Glassfen \xB7 The crown and still water";water.name="F3 \xB7 Quiet tide";const{u}=art;function tick(time,view,reduce,state,clip){const e=clip?.event,ritual=e?.kind==="ring"?e.target:null;const p2=clamp(clip?.progress??0),t=reduce?2.45:time;const heat=state?.beacon?1:ritual==="beacon"&&p2>=.46?reduce?1:.16+.84*smooth(.46,.632,p2):0;water.visible=!!(state?.channelled||ritual==="channel"&&p2>=.46);flame.mesh.visible=heat>0;if(u?.flame)u.flame.value.set(...hearth);if(u?.beacon)u.beacon.value=heat*(reduce?1:.963+.062*sin(t*5.15)+.045*sin(t*9.41));if(!heat)return;flame.mesh.scale.y=heat;flame.animate(t)}tick(0,null,false);function dispose(){for(const m of[lamp,water,flame.mesh]){m.removeFromParent();m.geometry.dispose()}if(u?.beacon)u.beacon.value=0}return{tick,ready:Promise.resolve(),lamp,water,flame:flame.mesh,dispose}}var rock=["505769","786b64","777173","645e62","625f69","967e6a"];var iron="292733";var jade2="225d68";var hemp="aa8058";var sides=[-1,1];var path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));function relics(scene,paint){const art={solids:scene,paint};const apse=fittingRoom(art);apse.name="Vesna \xB7 Our Lady of the flooded road";apse.scale.setScalar(1.57);apse.rotation.y=.79;const[x,y,z]=spin([2.6,2.23,-3.95],apse.rotation.y);apse.position.set(-3.91-1.57*x,2.64-1.57*y,-2.32-1.57*z);const{lamp,water,flame}=build(art);water.geometry.dispose();flame.geometry.dispose();const a=lamp.geometry.attributes.position;let n=0;while(n<a.count&&Math.abs(a.getX(n)-hearth[0])<Math.abs(a.getX(n)-seal[0]))n++;lamp.geometry.setDrawRange(0,n);lamp.name="The east light \xB7 Cold charcoal";const k=2.54;lamp.scale.setScalar(k);lamp.position.set(2.79-k*hearth[0],1.135-k*(hearth[1]-1.188),4.4-k*hearth[2])}function belfry(m){const tower=new Forge;tower.box([0,.32,0],[1.101,1.445,1.101],"746663");for(const s of sides)for(const t of sides){const p2=[s*.447,0,t*.447];tower.lathe(p2,[[.92,.119],[1.21,.114],[1.24,.081],[1.806,.073],[1.848,.101],[1.982,.119]],i=>[ivory,gold,"b59779",gold,ivory][i],STONE,8)}for(let j=0;j<4;j++){const F=(a,r)=>spin([r*cos(a),1.574+r*sin(a),.513],j*PI*.5);for(let i=0;i<13;i++){const a=i*PI/13,b=(i+.983)*PI/13;for(const[l,h,c]of[[.301,.343,gold],[.343,.451,i%2?ivory:"b39a77"]])tower.quad(F(a,l),F(b,l),F(b,h),F(a,h),c,l<.31?METAL:STONE)}}for(const h of[.936,1.083,1.974,2.058])tower.box([0,h,0],[1.198,.084,1.198],h<1||h>2?brass:ivory);bronzeBell(tower,[0,0,0]);tileRoof(tower,[0,0,0]);m.stamp(tower,[-11.08,1.57,-3.52],.36,2.91)}function marker(m,p2,h,r,rand){const top=shift(p2,rand(-.07,.07),h,.041),F=t=>lerp(p2,top,t);m.rod(shift(p2,0,-.61),top,r,r*.847,rand.pick(["5e4035","352836","784a31"]),WOOD,7);m.rod(F(.87),F(.934),r*.937,r*.958,brass,METAL,7);m.rod(F(.931),F(.947),r*.966,r*.966,gold,METAL,7);for(let i=0;i<3;i++){const h2=.7+i*.043;m.rod(F(h2),F(h2+.04),r*1.11,r*1.09,hemp,WOOD,8,false)}return F(.761)}function willow(m,p2,size,rand){const at=(x,y,z)=>shift(p2,x*size,y*size,z*size);const neck=at(-.59,2.19,.11);const trunk="2e2431";m.tube([p2,at(.074,.5,-.03),at(-.5,1.28,.2),neck,at(-.47,2.74,.035)],[.47,.309,.238,.161,.061].map(n=>n*size),trunk,WOOD,7);for(let j=0;j<11;j++){const a=j*2.4,r=rand(1.18,2.74);const q=arc(neck,a,r*size,rand(-.26,1.16)*size);const elbow=shift(lerp(neck,q,.53),0,.59*size);m.tube([neck,elbow,q],[.146*size,.071*size,.023*size],trunk,WOOD,5);for(let i=0;i<12;i++){const b=i*2.4,root=lerp(elbow,q,rand(.23,1)),w=rand(.193,.496)*size;const c=rand.pick(["6b4320","a24620","73611f","bd4b1d","944221","94712c"]);const tip=arc(root,b,rand(.58,1.39)*size,rand(-.12,.45)*size);const h=rand(.89,2.28)*size;const lean=sin(3.671*i+.938*j)*size;const tilt=.22*cos(i*3.12+j*1.23);const line=(u,d)=>{const t=Math.min(1,u*4);const reach=lerp(root,tip,sin(t*PI*.5));return shift(reach,d*w*(.3+.7*sin(u*PI)),size*.163*sin(t*PI)-h*u**1.6,.116*size*sin(u*PI))};for(let k=0;k<6;k++){const s=k/6,t=(k+1)/6;const tex=[[0,s],[1,s],[1,t],[0,t]];m.quad(line(s,-1),line(s,1),line(t,1),line(t,-1),tint(c,.69+.126*k),25,null,tex)}}}}function reeds(m,p2,size,rand){for(let i=0;i<32;i++){const a=i*2.399,d=rand(.1,.7)*size,b=arc(p2,a,d,-.17);const w=rand(.016,.045)*size,top=arc(b,a,d*.6,rand(.64,1.34)*size+.1);const mid=shift(lerp(b,top,.54),0,.12*size),tone=rand.pick(["a98d34","896738","687346","65633b","44473c"]);m.quad(shift(b,-w),shift(b,w),shift(mid,w*.68),shift(mid,-w*.68),tone,LEAF);m.tri(shift(mid,-w*.68),shift(mid,w*.68),top,tint(tone,1.39),LEAF);if(!(i%6))m.rod(lerp(mid,top,.53),top,.033*size,.019*size,"a95626",LEAF,4,false)}}function quay(m,rand){for(let j=0;j<4;j++)for(let i=0;i<16;i++){const x=-13.58+i*1.018+j*.31;if(x>-.88&&j>1)continue;const z=.46-.401*j-.018*x*x;m.box([x,j*.481+.08,z],[1.012,.506,2.114],rand.pick(rock),STONE,rand(-.044,.044));if(!j||i%4===0)m.oval([x,.154,z+1.13],[.643,rand(.31,.64),.62],rand.pick(rock),STONE,6,3,.08)}for(let i=0;i<10;i++){const h=1.88-.21*i,z=.093+i*.417;m.box([-3.81,h-.293,z],[3.63,.586,.481],rand.pick(rock));m.box([-3.81,h,z+.216],[3.68,.058,.134],i%3===0?"b49562":"a89a81");for(const s of sides)m.box([-3.81+s*1.887,h-.052,z],[.384,.487,.428],"8c8176")}const base2=[2.79,0,4.4];m.lathe(base2,[[-.72,1.79],[.317,1.73],[.449,1.582],[.536,1.79],[.682,1.79],[.72,1.591]],(i,j)=>i===2?iron:tint(rock[(i+j)%rock.length],i===4?1.32:.97),STONE,8,PI/8);for(let i=0;i<8;i++){const a=i*PI/4,p2=arc(base2,a,1.558,.144);m.box(p2,[.14,.603,.102],"9a8767",STONE,a);const F=(x,y)=>shift(p2,x*cos(a)+.07*sin(a),y,-x*sin(a)+.07*cos(a));for(const s of sides)m.tri(F(s*.194,.21),F(s*.471,.214),F(s*.331,-.14),gold,METAL)}m.lathe(base2,[[.71,.99],[.851,.963],[.861,.831],[.946,.76],[1.013,.797],[1.117,.842],[1.14,.753]],i=>["ae976d",brass,jade2,brass,"d1b677",gold][i],STONE,12);for(let i=0;i<14;i++){m.box([2.01,.703,.149+i*.21],[2.03,.16,.202],rand.pick(["7f5437","755240","966343"]),WOOD,rand(-.014,.014))}for(const x of[1.16,2.89])for(const z of[.429,2.271])marker(m,[x,0,z],1.24,.098,rand)}function chain(m,posts){for(let i=1;i<posts.length;i++){const a=posts[i-1],b=posts[i];m.tube(path(9,t=>shift(lerp(a,b,t),0,-sin(t*PI)*.49)),.023,hemp,WOOD,4)}}function shore(m){const rand=rng(8365);belfry(m);quay(m,rand);willow(m,[-17.34,.81,.71],2.11,rand);willow(m,[14.96,.44,-2.61],1.48,rand);for(const s of sides)for(let i=0;i<28;i++){const x=s*(8.8+i*.58),z=rand(-1,2)-i*.083;m.oval([x,.012,z],[rand(.92,2.18),rand(.72,1.58),1.29],rand.pick(rock),STONE,6,3,.1)}for(const row of[[[-5.87,5.02,1.93],[-5.28,9.48,1.47],[-5.04,13.51,1.43],[-5.96,17.04,1.96]],[[4.56,5.74,1.82],[5.83,9.71,1.36],[6.73,14.2,1.68]],[[-6.95,24.1,1.61],[-7.25,28.53,2.18],[-7.73,33.4,1.39]],[[3.69,25.46,1.36],[2.58,30.73,2.11],[2.32,34.19,1.99]]]){const posts=row.map(([x,z,h],i)=>{if(i!==1)reeds(m,[x,.025,z],rand(.74,1.41),rand);return marker(m,[x,0,z],h,rand(.112,.182),rand)});chain(m,posts)}for(const[x,z]of[[-2,1.94],[-7.42,4.43],[4.72,2.09],[9.02,.85],[-5.34,23.1],[4.82,18.91]]){for(let j=0;j<3;j++)reeds(m,[x+rand(-.78,.78),0,z+rand(-.62,.62)],rand(.64,1.17),rand)}}var path2=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));var oak="78442d";var pitch="391e22";var rope="d2a56b";var lacquer="a12618";var green="1b5963";var sides2=[-1,1];function ferry(m){const gunwale=(s,t,d=0,h=0)=>[s*(1.146-.263*t-.854*t*t+d),.823+.246*t*t+.105*t**9+h,-.52-4.03*t];for(const s of sides2){const rail=(d,h)=>path2(20,t=>gunwale(s,t,d,h));let last=rail(-.21,-.693);for(const[d,h,c,mat]of[[-.108,-.412,oak,WOOD],[-.083,-.335,pitch,WOOD],[-.058,-.222,oak,WOOD],[-.075,-.188,gold,METAL],[-.084,-.058,"592722",WOOD],[-.107,-.041,brass,METAL],[-.102,.006,gold,METAL],[-.081,.026,oak,WOOD],[.063,.028,"b46c37",WOOD],[.076,.011,gold,METAL],[.041,-.557,pitch,WOOD]]){const next=rail(d,h);m.join(last,next,c,mat,false);last=next}for(let i=0;i<17;i++){const t=.037+i*.056,q=gunwale(s,t,-.084,-.112);m.oval(q,[.018,.023,.022],gold,METAL,6,3);const stripe=(z,h)=>gunwale(s,t+z,-.032,h);m.fan([stripe(-.019,.032),stripe(0,.038),gunwale(s,t,.039,.032),stripe(.02,.032)],i%3?brass:gold,METAL,gunwale(s,t,.002,.039))}for(let k=0;k<5;k++){const f=(d,h)=>gunwale(s,.16+k*.14,d,h);m.tube([f(-.095,-.096),f(-.16,-.246),f(-.215,-.494)],[.041,.078,.083],pitch,WOOD,6,true)}}const lining=s=>path2(20,t=>gunwale(s,t,-.04,-.426+.231*t));m.join(lining(-1),lining(1),"21131a",WOOD,false);for(let i=0;i<19;i++){const a2=i/19,b2=(i+.971)/19;const plank=(s,t)=>gunwale(s,t,-.132,-.371+.24*t);m.quad(plank(-1,a2),plank(1,a2),plank(1,b2),plank(-1,b2),tint(oak,.81+.13*cos(i*1.29)),WOOD)}for(let i=0;i<6;i++){const a2=.51+i*.08,b2=a2+.078;const P=(s,t)=>gunwale(s,t,-.072,-.094);m.quad(P(-1,a2),P(1,a2),P(1,b2),P(-1,b2),i%2?"915031":"87442b",WOOD)}const post=[0,.759,-3.237];m.lathe(post,[[0,.11],[.172,.105],[.206,.124],[.24,.084],[.421,.082],[.449,.127],[.478,.133],[.494,.115]],i=>[pitch,green,brass,oak,gold,"b07333",gilt][i],WOOD,10);for(let i=0;i<5;i++){m.tube(path2(19,t=>arc(post,t*TAU,.104,.233+.038*i)),.021,tint(rope,1-.065*i),WOOD,6)}for(const s of sides2){const p3=shift(post,s*.102,.309);const q=gunwale(s,.302,-.043,.042);const knot=(t,h=0)=>shift(lerp(p3,q,t),0,h-.212*sin(t*PI),0);m.tube(path2(28,knot),.024,"543627",WOOD,7);for(const turn of[0,PI]){const strand=t=>shift(knot(t),cos(t*102+turn)*.019,sin(t*102+turn)*.019,-cos(t*102+turn)*.012);m.tube(path2(124,strand),.021,turn?"d4ac73":"ab7540",WOOD,5)}m.tube([q,shift(q,.043*s,-.042,.016),shift(q,.148*s,-.39,.124)],.035,rope,WOOD,6)}const p2=[0,.827,-4.413];m.lathe(p2,[[0,.129,.151],[.294,.107,.184],[.366,.151,.174],[.422,.138,.154],[.531,.074,.106,.018,-.081],[.612,.077,.108,.061,-.115]],i=>[oak,green,gold,green,green][i],WOOD,9);const head=shift(p2,.068,.634,-.134);m.oval(head,[.107,.089,.133],green,WOOD,11,6);m.rod(shift(head,.013,-.029,0),shift(head,.267,-.049,-.076),.063,.005,gold,METAL,6);m.oval(shift(head,.071,.005,.085),[.029,.024,.014],gilt,METAL,7,4);m.oval(shift(head,.075,.005,.094),[.014,.014,.01],pitch,WOOD,7,4);for(const s of sides2){const line=[[.059,.609,.013],[.071,.529,.013],[.093,.404,.097],[.044,.344,.158],[0,.327,.169]];m.tube(line.map(([x,y,z])=>shift(p2,x*s,y,z)),.011,gilt,METAL,5)}for(let i=0;i<3;i++){const tip=shift(head,-.101-i*.031,.059-i*.038,.058);m.tri(shift(head,-.049,.055-i*.039,.095),tip,shift(head,.047,.051-i*.041,.114),i?gold:ivory,METAL)}const feather=[[.344,.154],[.393,.163],[.453,.13],[.537,.046],[.623,.002]];for(const s of sides2){for(let j=1;j<feather.length;j++){const[y,z]=feather[j],[v,w]=feather[j-1];m.quad(shift(p2,0,v,w),shift(p2,.023*s,v,w-.011),shift(p2,.023*s,y,z-.011),shift(p2,0,y,z),s>0?gilt:gold,METAL)}}m.oval(shift(p2,0,.41,.163),[.048,.057,.013],gold,METAL,8,4);m.oval(shift(p2,0,.41,.172),[.032,.042,.014],lacquer,CLOTH,8,4);for(const s of sides2)for(let j=0;j<4;j++){const a2=shift(p2,s*.036,.49,.011),b2=shift(p2,s*(.193-j*.026),.652-j*.064,.166);const c=shift(p2,s*.051,.359,.189);m.tri(a2,b2,c,j%2?"267689":brass,METAL);m.tri(shift(c,0,.014,.006),shift(b2,-s*.021,-.012,.006),shift(lerp(c,b2,.6),-.023*s,.017,.006),j?gold:ivory,METAL);m.tube([a2,b2,c],.007,gilt,METAL,4)}for(let i=0;i<4;i++){m.tube(path2(18,t=>arc(p2,t*TAU,.161,.225+.026*i)),.022,i===1?"da391a":lacquer,CLOTH,5)}for(const s of sides2){const ribbon=d=>path2(12,t=>shift(p2,s*(.124+t*.273)+d,.241-.22*t+.047*sin(t*8.9),.713*t));m.join(ribbon(-.042),ribbon(.042),lacquer,CLOTH,false);m.join(ribbon(-.033),ribbon(-.026),gold,METAL,false)}const a=[-1.14,.836,-.832],b=[-.397,1.174,-4.732],at=t=>lerp(a,b,t);m.rod(a,b,.049,.039,"c79657",WOOD,10);for(const t of[.254,.28,.306,.852,.871,.966])m.rod(at(t),at(t+.013),.052,.053,t>.83?brass:rope,t>.83?METAL:WOOD,9);m.rod(at(.98),at(1.028),.044,.026,gold,METAL,8)}var ground=`
float hash(vec2 p){
 vec3 r=fract(p.xyx*vec3(.1031,.11369,.13787));
 r+=dot(r,r.zyx+19.19);
 return fract((r.x+r.y)*r.z);
}
float wash(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
const vec2 sunrise=vec2(.437,.152);
const vec3 blue=vec3(.21,.338,.438);
const vec3 wine=vec3(.86,.438,.221);
const vec3 amber=vec3(1.,.794,.403);
float aureole(vec2 p){
 vec2 d=(p-sunrise)*vec2(.89,1.);
 return 1./(1.+dot(d,d)*12.);
}
vec3 fog(vec2 p){
 return mix(vec3(.354,.484,.543),vec3(.985,.712,.416),aureole(p));
}
float rays(vec2 p){
 vec2 d=p-sunrise;
 float a=atan(d.x,d.y);
 float shaft=wash(vec2(a*17.1,3.1))*.72+wash(vec2(a*64.,1.54))*.28;
 return .4+shaft*shaft;
}
`;function dawn(uniforms){const material=new Yn({uniforms,depthWrite:false,vertexShader:`
 varying vec3 direction;
 void main(){
  vec2 uv=(position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  direction=vec3(uv,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,1.,1.);
 }`,fragmentShader:`
 uniform float time;
 varying vec3 direction;
 ${ground}
 void main(){
  vec2 p=direction.xy/max(.2,-direction.z);
  vec2 d=p-sunrise;
  float h=max(0.,p.y),g=aureole(p);
  float low=exp(-h*5.1);
  vec3 base=mix(vec3(.054,.102,.212),blue,exp(-h*2.71));
  base=mix(base,vec3(.722,.526,.413),low*.856);
  base+=wine*g*.49;
  vec2 q=p*vec2(4.2,15.4)+vec2(.017*time,.0);
  float tuft=.51*wash(q)+.269*wash(q*2.21)+.155*wash(q*5.43)+.065*wash(q*16.);
  float cloud=smoothstep(.346,.658,tuft+.18*h)*smoothstep(.018,.227,h);
  vec3 bank=mix(vec3(.085,.136,.236),vec3(.53,.384,.346),g*.72+tuft*.23);
  bank+=amber*g*max(0.,.61-tuft)*1.5;
  vec3 c=mix(base,bank,cloud*.97);
  float streak=rays(p);
  c+=amber*g*(.084+.212*streak)*smoothstep(-.28,.15,d.y*-1.);
  c+=vec3(1.,.771,.43)*(.24/(1.+110.*dot(d,d))+.54*(1.-smoothstep(.032,.034,length(d))));
  // A wooded bank behind another, softer than the foreground roofs.
  for(int i=0;i<3;i++){
   float k=float(i);
   vec2 f=vec2(p.x*4.18+2.11*k,13.*k+.3);
   float ridge=.011+(.167-.048*k)*(.68*wash(f)+.224*wash(f*5.)+.073*wash(f*21.)+.042*wash(f*139.));
   float mask=1.-smoothstep(ridge-.0012,ridge+.0012,h);
   vec3 hill=mix(vec3(.091,.16,.227),fog(p),.77-.167*k);
   c=mix(c,hill,mask);
  }
  c=mix(c,fog(p),.69*exp(-h*43.));
  gl_FragColor=vec4(c,1.);
 }`});const mesh=new Un(new gl(2,2),material);mesh.frustumCulled=false;mesh.renderOrder=-2;return mesh}function enamel(uniforms){return new Yn({uniforms,side:p,vertexShader:`
 attribute vec3 pigment;
 attribute float surface;
 varying vec3 world,N,paint,local;
 varying vec2 tex;
 varying float tag;
 uniform float time;
 void main(){
  vec4 v=modelMatrix*vec4(position,1.);
  local=position;
  if(abs(surface-2.)<.5||surface>24.5)v.x+=.041*sin(v.x*1.73+v.z+time*1.26)*sin(v.y*1.78);
  world=v.xyz;
  tex=uv;
  tag=surface;
  N=mat3(modelMatrix)*normal;
  paint=pigment;
  gl_Position=projectionMatrix*viewMatrix*v;
 }`,fragmentShader:`
 varying vec3 world,N,paint,local;
 varying vec2 tex;
 varying float tag;
 uniform sampler2D queen;
 uniform float tesserae;
 ${ground}
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-world);
  n*=dot(n,v)<0.?-1.:1.;
  vec3 l=normalize(vec3(.681,.543,-.702));
  vec2 p=-v.xy/max(.18,v.z);
  float edge=pow(max(0.,1.-dot(n,v)),3.);
  float lit=max(0.,dot(n,l));
  float fill=max(0.,dot(n,vec3(-.28,.76,.571)));
  float gold=abs(tag-1.)<.5?1.:0.;
  vec2 cell=local.xy+vec2(.813,.523)*local.z;
  if(tag>24.5){
   // A fringe of near-parallel leaves on every descending switch.
   float u=tex.x+.058*sin(tex.y*9.+world.z)+.009*sin(39.*tex.y+local.x);
   float strand=floor(u*14.);
   float life=hash(vec2(strand,45.));
   float width=fract(u*14.+.08*sin(tex.y*38.+strand));
   if(width>.96-.46*tex.y||tex.y>.51+.48*life||tex.y<.087*(1.-life))discard;
  }
  float grain=wash(cell*11.47);
  float scribble=wash(cell*73.);
  vec3 c=paint*vec3(.254,.293,.372);
  c+=paint*(fill*vec3(.184,.204,.23)+lit*vec3(.579,.394,.174));
  c*=.726+.363*grain+.214*scribble;
  if(abs(tag-7.)<.5){
   c*=.76+.42*wash(vec2(local.x*107.+grain*3.,local.z*5.));
   c+=paint*vec3(.103,.051,.019);
  }
  if(gold>0.){
   vec3 r=reflect(-v,n);
   float shine=max(0.,dot(n,normalize(v+l)));
   float band=pow(.5+.5*sin(11.3*r.x+5.45*r.y),7.);
   c+=paint*(.057+.241*band);
   c+=vec3(.826,.614,.307)*(.569*pow(shine,27.)+.94*pow(shine,112.));
   c+=paint*.361*edge;
  }
  if(abs(tag-6.)<.5&&tesserae>.5){
   vec3 portrait=texture2D(queen,tex).rgb;
   float arch=1.-smoothstep(.419,.49,length((tex-vec2(.5,.446))*vec2(.966,.88)));
   float brush=.423+.284*arch+.107*grain+.087*tex.x;
   c=portrait*vec3(.958,.931,.907)*brush;
   c+=vec3(.026,.045,.076);
  }
  c+=vec3(.021,.037,.06);
  // Amber light grazes the upper edges. The cold flame socket remains
  // dark, even where the sun's radial shafts pass through the masonry.
  c+=vec3(.158,.091,.046)*edge*lit;
  float farMist=1.-exp(-.00072*pow(max(0.,length(cameraPosition-world)-5.),1.79));
  float mist=farMist*.548+.241*exp(-max(0.,world.y)*1.7)*smoothstep(4.,34.,cameraPosition.z-world.z);
  c=mix(c,fog(p),mist);
  c+=amber*.127*aureole(p)*rays(p)*smoothstep(7.,32.,cameraPosition.z-world.z);
  gl_FragColor=vec4(c,1.);
 }`})}var waves=`
uniform float time;
vec3 swell(vec2 at,vec2 k,float rate,float h){
 float phase=dot(at,k)+time*rate;
 return vec3(sin(phase),k*cos(phase))*h;
}
vec3 sea(vec2 at){
 return swell(at,vec2(.64,1.71),-1.42,.082)
  +swell(at,vec2(1.39,-.62),1.32,.046)
  +swell(at,vec2(-1.32,3.75),-2.16,.031)
  +swell(at,vec2(2.75,6.32),-2.82,.016);
}
`;function fen(uniforms){const mesh=new gl(2,2,82,92);const a=mesh.attributes.position;for(let i=0;i<a.count;i++){const t=(1-a.getY(i))*.5;const depth=1+t*16+t*t*41+125*t**16;a.setXYZ(i,a.getX(i)*(depth*1.26+1.1),0,-depth)}const material=new Yn({uniforms,side:p,vertexShader:`
 varying vec3 world;
 ${waves}
 void main(){
  world=position+vec3(cameraPosition.x,0.,cameraPosition.z);
  world.y=sea(world.xz).x;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,fragmentShader:`
 varying vec3 world;
 ${ground}
 ${waves}
 void main(){
  vec3 ray=normalize(world-cameraPosition);
  vec2 uv=world.xz;
  float distanceZ=cameraPosition.z-world.z;
  vec3 wave=sea(uv);
  float ripples=wash(uv*vec2(2.4,8.7)-vec2(time*.21,time*1.2));
  float flecks=wash(uv*vec2(5.7,31.46)+vec2(time*.46,-time*3.1));
  float jitter=ripples*.144+flecks*.081-.113;
  vec3 n=normalize(vec3(-wave.y+jitter,1.,-wave.z+jitter));
  vec3 refl=reflect(ray,n);
  vec2 p=vec2(ray.x,-ray.y)/max(.21,-ray.z);
  p+=vec2((refl.x-ray.x)*.74,.49*refl.y+jitter*.21);
  float g=aureole(p);
  vec3 c=mix(vec3(.023,.087,.132),vec3(.099,.294,.342),smoothstep(-.18,.24,wave.x));
  c+=vec3(.043,.085,.124)*ripples;
  float light=smoothstep(-.36,.51,-wave.z+jitter);
  c=mix(c,vec3(.361,.511,.563),light*light*.68);
  // A broken reflection of the apse and its two stair landings. The
  // analytic silhouette avoids rendering a second scene on phones.
  vec2 wall=(world.xy+vec2(p.x,p.y)*(world.z+2.));
  float arch=2.47+4.43*sqrt(max(0.,1.-pow(clamp(abs(wall.x+3.91)/3.79,0.,1.),2.)));
  float high=max(arch,10.2*(1.-smoothstep(1.2,2.,abs(wall.x+11.))));
  float shade=(1.-smoothstep(high-.21,high+.18,wall.y))*(1.-smoothstep(1.4,2.23,wall.x));
  shade*=smoothstep(-2.,2.,world.z);
  float lamp=(1.-smoothstep(.442,1.126,abs(world.x-2.79+p.x*(world.z-4.4))))*(1.-smoothstep(3.9,4.62,p.y*(world.z-4.4)));
  c=mix(c,vec3(.054,.112,.162)+vec3(.038,.053,.071)*ripples,max(shade,lamp)*.764);
  vec2 delta=p-sunrise;
  float track=exp(-abs(delta.x)*8.7);
  float sheet=pow(max(0.,1.-abs(delta.y)*2.64),4.);
  float shard=smoothstep(.43,.68,.64*ripples+.36*flecks);
  c+=wine*g*(.071+.156*sheet);
  c+=vec3(1.,.788,.432)*track*(.127+.804*sheet+.62*shard)*(.33+shard*.96)*(1.-.92*shade);
  c+=vec3(.241,.367,.402)*smoothstep(.188,.265,wave.x+jitter)*shard;
  c=mix(c,fog(p),smoothstep(22.,122.,distanceZ)*.926);
  gl_FragColor=vec4(c,1.);
 }`});const result=new Un(mesh,material);result.frustumCulled=false;return result}var[steer,,arrival,question]=cues.filter(c=>c.leaf==="home").slice(-4);var length=leaves.find(c=>c.id==="home").end-steer.start;function travel(camera,boat,t,aspect){const coast=arrival.start-steer.start+.76;const stop=question.start-steer.start+1.74;const settle=clamp((t-coast)/(stop-coast));const u=t<coast?t/(coast+(stop-coast)*.5):1-(1-settle)**2*(stop-coast)*.5/(coast+(stop-coast)*.5);const look=smooth(1,stop,t);const phone=1-smooth(.61,1.23,aspect);const narrow=1-smooth(.91,1.33,aspect);const z=mix(39.5,14.62+3.38*narrow,u)+.04*cos(1.58*t);const x=mix(-2.38,1.31,u)+.196*sin(t*.443);const y=1.721+.039*sin(1.46*t)+.012*cos(t*2.81);const yaw=Math.atan2(x-mix(-.162,.301,look),z-.7);const aim=mix(2.08,3.61,look)-.146*phone;const pitch2=Math.atan2(aim-y,z-.7)+.0029*sin(t*1.47+.84);const radius=Math.max(Math.tan(mix(36,33.7,look)*PI/360),.318/aspect);camera.fov=360/PI*Math.atan(radius);camera.position.set(x,y,z);camera.rotation.set(pitch2,yaw,.0041*sin(.94*t),"YXZ");camera.setViewOffset(aspect*1e3,1e3,0,58-13*phone,aspect*1e3,1e3);camera.updateMatrixWorld(true);boat.position.set(x,y-1.721,z);boat.rotation.set(.009*cos(t*1.61),yaw+.053-.038*phone+.021*sin(t*.681),.019*sin(t*1.11),"YXZ")}function crossing(){const camera=new Kn(36,1,.054,398);const scene=new la;const uniforms={time:{value:0},queen:{value:null},tesserae:{value:0}};const paint=enamel(uniforms);let disposed=false;const ready=new Promise(resolve=>{if(typeof document==="undefined")return resolve();uniforms.queen.value=new fc().load(new URL("../shrine/art/queen.webp",new URL("../prologue/crossing.mjs",document.baseURI).href).href,()=>{if(!disposed)uniforms.tesserae.value=1;resolve()},void 0,()=>resolve())});const sky=dawn(uniforms),water=fen(uniforms);sky.name="Rain breaking over the fen";water.name="The swollen channel";scene.add(sky,water);relics(scene,paint);const banks=new Forge;shore(banks);banks.bake(scene,paint).name="Drowned causeway \xB7 West belfry";const hull=new Forge;ferry(hull);const boat=hull.bake(scene,paint);boat.name="The school ferry \xB7 Kingfisher";function tick(absoluteSeconds,aspect=1,reduce=false){const t=reduce?length-.8:clamp(absoluteSeconds-steer.start,0,length);uniforms.time.value=t;travel(camera,boat,t,aspect);scene.updateMatrixWorld(true)}function dispose(){if(disposed)return;disposed=true;for(const obj of scene.children)obj.geometry.dispose();sky.material.dispose();water.material.dispose();paint.dispose();uniforms.queen.value?.dispose();scene.clear()}tick(steer.start,1);return{scene,camera,tick,ready,dispose}}export{crossing};
