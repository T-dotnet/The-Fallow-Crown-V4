// The last pass over each figure: engraving, feathers, jewels and cloth.
// Every piece is pinned to a named part, so it moves with the pose.
import {line,wire,sides,night,stud,crystal,vane,seal,TAU,PI,sin,cos,zero,arc,shift,lerp,blend,tint,gold,gilt,brass,ivory,
 METAL,GLOW,CLOTH,ENAMEL,STEEL,HORN,bone,marrow,iron,rust,ember,fire,teal,frost,violet,bonePiece,taper,flame,chain,rope,band,claws,scroll,rivets,shingles,tassel,rosette} from './craft.mjs';

const lace=(m,p,r,n,l,c='fbf3dd')=>{for(let i=0;i<n;i++){const a=i*TAU/n,q=arc(p,a,r);m.oval(shift(q,0,-l*.4),[l*.42,l*.55,l*.42],c,CLOTH,7,4);m.oval(shift(q,0,-l*.95),[l*.16,l*.16,l*.16],gilt,METAL,5,3)}};
const fringe=(m,p,r,n,l,c,z=r)=>{for(let i=0;i<n;i++){const a=i*TAU/n,q=shift(p,r*sin(a),0,z*cos(a));m.rod(q,shift(q,.01*sin(a),-l,.01*cos(a)),.011,.004,i%2?c:tint(c,1.3),CLOTH,5)}};
const beads=(m,path,r,c)=>path.forEach((p,i)=>m.oval(p,[r,r,r],i%3?c:gilt,i%3?ENAMEL:METAL,7,5));
const plume=(m,p,n,len,cols,lean=-.2,wide=.7)=>{for(let i=0;i<n;i++){const a=(i-(n-1)/2)*wide/Math.max(1,n-1);vane(m,p,shift(p,len*sin(a),len*cos(a)*(.86+.14*cos(i*2)),lean*len),len*.13,[0,0,1],cols,[0,len*.08,-len*.1],gilt,CLOTH)}};

export const finery={
 ploughman(on){
  on('Trunk',m=>{
   for(let i=0;i<7;i++){m.oval([0,.1+i*.105,-.12-.012*i],[.052,.036,.05],i%2?bone:marrow,HORN,8,5);m.rod([0,.11+i*.105,-.15],[0,.14+i*.105,-.24],.022,.004,bone,HORN,5)}
   for(const s of sides){m.lathe([s*.33,.72,0],[[-.06,.13],[-.01,.135],[.05,.1],[.1,.035]],'6b2f52',ENAMEL,14);band(m,[s*.33,.665,0],.133,gilt,.016);rivets(m,[s*.33,.7,0],.13,8,.013);m.rod([s*.33,.8,0],[s*.36,.93,-.02],.032,.002,gilt,METAL,7);tassel(m,[s*.42,.64,.05],.13,'b2394f')}
   m.tube([[-.24,.02,.13],[0,-.05,.2],[.24,.02,.13]],.034,'6b2f52',CLOTH,8);rosette(m,[0,-.045,.225],.075,'b2394f',teal);
   m.panel([[-.09,-.07,.2],[-.13,-.42,.22],[0,-.55,.23],[.13,-.42,.22],[.09,-.07,.2]],'6b2f52',CLOTH,.015,gilt);scroll(m,[-.045,-.24,.232],1,.045,gilt,teal);scroll(m,[.045,-.24,.232],-1,.045,gilt,teal);
  });
  on('Ox skull',m=>{for(const s of sides){for(let i=0;i<5;i++){const u=.2+i*.13;m.oval([s*(.2+.36*u*1.2),.13+.2*u*u,0],[.02,.075-.055*u,.075-.055*u],i%2?gilt:'9a7340',METAL,9,6)}chain(m,[s*.5,.27,.05],[s*.47,.05,.07],4,.016,gilt);m.lathe([s*.47,-.05,.07],[[0,.045],[.05,.035],[.085,.012]],brass,METAL,10)}band(m,[0,.28,-.02],.13,gilt,.014)});
  on('Rib plough',m=>{for(let i=0;i<8;i++){const a=i*TAU/8;m.rod([0,-.38,.08],shift([0,-.38,.08],.165*sin(a),.165*cos(a),0),.012,.012,brass,METAL,5)}rivets(m,[0,-.38,.1],.05,6,.012);for(const s of sides){for(let i=0;i<3;i++)band(m,[s*(.275-.06*i),.2-.13*i,-.02+.12*i],.043,gilt,.011);m.oval([s*.33,.72,-.42],[.05,.05,.05],gilt,METAL,9,6);wire(m,[[s*.06,-.44,.35],[s*.1,-.37,.56],[s*.07,-.23,.76]],.012,gilt)}for(let i=0;i<4;i++)stud(m,[0,-.44+.05*i*i*.6,.56+.1*i],.022,.04,teal,true)});
  on('Leg',(m,s)=>{m.lathe([s*.03,-.58,.0],[[0,.055],[.1,.075],[.2,.06]],'6b2f52',ENAMEL,12);band(m,[s*.03,-.57,0],.06,gilt,.012);band(m,[s*.03,-.39,0],.066,gilt,.012);stud(m,[s*.03,-.48,.078],.026,.045,teal,true)});
 },
 candleHound(on){
  on('Wax body',m=>{
   shingles(m,[0,.02,.0],[[.12,.15,.34,.03],[.05,.2,.44,.035],[-.03,.2,.44,.02]],15,['b97a3c','e8c285','fff0c6'],{len:.15,w:.046,tag:HORN});
   for(const z of [.33,-.24]){band(m,[0,.01,z],.215,'7c1f2b',.032,.05);band(m,[0,.01,z+.03],.22,gilt,.009,.04);band(m,[0,.01,z-.03],.22,gilt,.009,.04)}
   m.tube([[0,.215,.33],[0,.235,.05],[0,.215,-.24]],.022,'7c1f2b',CLOTH,7);rivets(m,[0,.235,.05],.02,1,.03,gilt);
   for(const s of sides){rosette(m,[s*.0,-.09,.52],.055,'7c1f2b',fire);chain(m,[s*.2,-.02,.32],[s*.2,-.02,-.22],8,.018,gilt,.06);tassel(m,[s*.22,-.06,.05],.12,'c4303a')}
  });
  on('Head',m=>{for(const s of sides){m.tube([[s*.02,.15,.2],[s*.08,.145,.21],[s*.14,.1,.16]],[.014,.028,.01],'b97a3c',HORN,7,true);m.tube([[s*.05,-.01,.36],[s*.09,-.02,.28],[s*.12,-.05,.12]],[.012,.018,.01],'8a4a26',HORN,6,true);band(m,[s*.125,.2,-.01],.05,gilt,.01);for(let i=0;i<3;i++)m.tube([[s*(.1+.02*i),.02-.03*i,.05],[s*(.15+.03*i),-.09-.04*i,-.01],[s*(.14+.03*i),-.18-.03*i,-.03]],[.03,.025,.004],i%2?'e8c285':'c98d4d',HORN,6,true)}m.oval([0,.045,.415],[.042,.032,.03],'3a1c18',ENAMEL,9,6);stud(m,[0,.17,.185],.034,.055,fire,true);taper(m,[0,.19,.02],.13,.032);flame(m,[0,.32,.02],.13,.042)});
  on('Leg',(m,s,i)=>{const k=i%2?1:-1;m.oval([k*.02,-.05,0],[.1,.15,.12],'dcb478',HORN,12,8);band(m,[k*.05,-.4,.01],.056,gilt,.014);band(m,[k*.05,-.36,.01],.058,'7c1f2b',.012);m.tube([[k*.08,-.2,.05],[k*.09,-.3,.05],[k*.085,-.38,.05]],[.012,.017,.022],'fff0c6',HORN,6,true)});
 },
 tearGlass(on){
  on('Glass drop',m=>{
   for(let i=0;i<10;i++){const a=i*TAU/10;wire(m,line(12,u=>arc(zero,a,[.03,.13,.27,.302,.2,.08][Math.min(5,Math.floor(u*5.99))]*1.02,-.52+u*.95)),.007,i%2?gilt:'9befff',i%2?METAL:GLOW)}
   m.lathe(zero,[[.33,.14],[.36,.17],[.41,.12],[.45,.07]],gold,METAL,16);rivets(m,[0,.37,0],.165,10,.014);
   m.tube([[-.1,.17,.31],[-.07,.13,.335],[-.02,.11,.34]],[.006,.017,.005],'1a5e88',ENAMEL,6);m.tube([[.1,.17,.31],[.07,.13,.335],[.02,.11,.34]],[.006,.017,.005],'1a5e88',ENAMEL,6);m.tube([[0,.09,.335],[0,-.01,.365],[0,-.04,.35]],[.01,.017,.006],'ffffff',ENAMEL,7,true);
   crystal(m,[0,-.5,0],[0,-.78,0],.07,['1a5e88','5fc3e4','eafdff'],1,true);band(m,[0,-.47,0],.075,gilt,.016);
  });
  on('Iron corona',m=>{
   for(let i=0;i<8;i++){const a=(i+.5)*TAU/8,p=arc(zero,a,.47);m.tube([p,arc(zero,a,.56,.05),arc(zero,a,.55,.16),arc(zero,a,.49,.14)],[.018,.017,.014,.006],gilt,METAL,6);stud(m,arc(zero,a,.47,-.005),.045,.07,i%2?'5fc3e4':violet,true);chain(m,arc(zero,a,.46,-.03),arc(zero,a+TAU/8,.46,-.03),7,.013,gilt,.1);crystal(m,arc(zero,a,.42,-.11),arc(zero,a,.42,-.3),.03,['1a5e88','5fc3e4','eafdff'],i,true)}
   band(m,[0,.09,0],.25,brass,.022);for(let i=0;i<4;i++)m.rod(arc(zero,i*TAU/4,.25,.09),arc(zero,i*TAU/4,.46),.01,.01,gilt,METAL,5);
  });
 },
 graveHeron(on){
  on('Shroud',m=>{
   shingles(m,[0,-.02,-.02],[[.17,.12,.17,.05],[.1,.165,.26,.05],[.02,.19,.3,.045],[-.07,.17,.28,.03]],15,['5c6a94','bccbe4','ffffff'],{len:.16,w:.045,tag:CLOTH});
   m.tube([[-.18,.12,.12],[-.1,-.02,.3],[0,-.08,.33],[.1,-.02,.3],[.18,.12,.12]],.024,gold,METAL,8);for(let i=-2;i<=2;i++)stud(m,[i*.07,-.075+.016*i*i,.35-.014*i*i],.024,.045,i%2?teal:'2f79c4',true);
   plume(m,[0,.02,-.27],5,.42,['2d3f72','6f8fc8','eef4ff'],-1.2,1.5);
  });
  on('Winding sheet',(m,s)=>{for(let i=0;i<7;i++){const a=.3+i*.2;vane(m,[s*.02,.02,.02],[s*(.17+.2*sin(a)),-.13+.36*cos(a*.8)-.05*i,-.1-.03*i],.055,[0,0,1],['26406f','4e8bc4','c6ecff'],[s*.04,.03,.01],i%3===0?gilt:false,CLOTH)}seal(m,[s*.05,.03,.055],.055,teal,8,true)});
  on('Neck',m=>{const pts=[[0,.02,.02],[0,.13,.11],[0,.25,.12],[0,.37,.085],[0,.48,.02]];pts.forEach((p,i)=>shingles(m,p,[[.06,.075-.008*i,.075-.008*i,.018]],9,['45557f','a7b8d8','f7fbff'],{len:.13,w:.028,tag:CLOTH}))});
  on('Head',m=>{m.lathe([0,.03,-.01],[[0,.088,.115],[.04,.075,.1],[.075,.03,.04]],'26406f',ENAMEL,14);band(m,[0,.035,-.01],.09,gilt,.009,.118);for(const s of sides){m.tube([[s*.05,-.005,.1],[s*.075,-.0,.04],[s*.06,-.02,-.07]],[.007,.014,.004],night,ENAMEL,6);m.oval([s*.066,.028,.085],[.011,.012,.01],'ffffff',GLOW,5,3)}});
  on('Burial lantern',m=>{band(m,[0,-.34,0],.09,gilt,.012);band(m,[0,-.17,0],.08,gilt,.012);for(let i=0;i<4;i++)m.rod(arc(zero,i*TAU/4+.4,.088,-.34),arc(zero,i*TAU/4+.4,.078,-.17),.009,.009,gilt,METAL,5);tassel(m,[0,-.38,0],.12,'2f79c4')});
  on('Stilt',(m,s)=>{for(const y of [-.12,-.2,-.52,-.6])band(m,[s*.02*(-y),y,y>-.4?-.1*(-y/.4):-.1+.12*(-y-.4)/.4],.029,gilt,.009);shingles(m,[0,0,0],[[.02,.03,.03,.02]],7,['5c6a94','bccbe4','ffffff'],{len:.17,w:.03,tag:CLOTH})});
 },
 ropePenitent(on){
  on('Sackcloth',m=>{
   const P=[[-.22,1.0,.12],[-.12,.86,.26],[0,.78,.29],[.12,.86,.26],[.22,1.0,.12]];m.tube(P,.03,gold,METAL,9);beads(m,line(15,u=>[(-.2+.4*u),.98-.24*sin(PI*u),.15+.15*sin(PI*u)]),.018,'a62f3c');
   for(const [x,y] of [[-.13,.3],[.14,.27],[.02,.2]]){m.oval([x,y,.36],[.05,.05,.018],'b3222f',ENAMEL,10,5);stud(m,[x,y,.38],.022,.03,gilt);m.panel([[x-.03,y-.03,.362],[x-.035,y-.16,.37],[x+.03,y-.14,.37],[x+.03,y-.03,.362]],'efe0b8',CLOTH,.005,'8d6d3f')}
   chain(m,[-.27,.5,.1],[.05,.36,.32],8,.024,iron,.07);
  });
  on('Hood',m=>{for(let i=0;i<6;i++){const y=.0+.075*i,a=PI;rivets(m,[0,y,0],.215-.02*i,1,.014,gilt,.2-.015*i,a)}const rim=line(20,u=>{const a=u*TAU;return [.15*sin(a),.13+.175*cos(a),.205-.02*cos(a)]});wire(m,rim,.017,gilt);wire(m,rim.map(p=>shift(p,p[0]*.14,(p[1]-.13)*.14,-.02)),.01,'a62f3c',CLOTH)});
  on('Sleeve',(m,s)=>{lace(m,[s*.13,-.33,.27],.105,10,.035,'d9c79c');rope(m,line(14,u=>shift([s*.13,-.22,.18],.105*sin(u*TAU),.06*cos(u*TAU),.1*cos(u*TAU))),.018)});
  on('Bell weight',m=>{for(const [y,q] of [[-.52,.143],[-.44,.118],[-.35,.09]])band(m,[0,y,0],q,gilt,.012);for(let i=0;i<6;i++)scroll(m,arc([0,-.53,0],i*TAU/6,.15),i%2?1:-1,.026,gilt,ember);m.tube([[-.03,-.3,0],[0,-.25,0],[.03,-.3,0]],.014,gilt,METAL,6)});
 },
 drownedBell(on){
  on('Bell',m=>{
   for(let i=0;i<8;i++){const a=(i+.5)*TAU/8,P=(y,q)=>arc(zero,a,q,y);m.tube([P(.2,.375),P(.34,.325),P(.48,.3),P(.6,.262)],.014,gilt,METAL,6);scroll(m,arc(zero,i*TAU/8,.345,.46),1,.045,gilt,teal);scroll(m,arc(zero,i*TAU/8,.4,.2),-1,.035,gilt,'e7c36a')}
   rivets(m,[0,.085,0],.415,20,.017);rivets(m,[0,.51,0],.292,14,.013);
   // Coral has taken the crown, weed hangs from the shoulder.
   for(let i=0;i<6;i++){const a=i*1.05,b=arc(zero,a,.13,.68),t=arc(zero,a,.24+.05*(i%2),.9+.08*(i%3));m.tube([b,lerp(b,t,.5).map((v,j)=>v+(j===0?.03:0)),t],[.034,.027,.012],'e8604d',HORN,7,true);for(const s of sides)m.tube([lerp(b,t,.55),shift(lerp(b,t,.8),s*.06,.03,.02),shift(t,s*.09,.02,.03)],[.02,.016,.007],'ff9a7c',HORN,6,true)}
   for(let i=0;i<9;i++){const a=2.2+i*.42,l=.18+.1*sin(i*2);m.tube([arc(zero,a,.29,.55),arc(zero,a+.05,.37,.4),arc(zero,a,.42,.42-l)],[.022,.028,.005],i%2?'2f8f5b':'58b86d',CLOTH,6,true)}
  });
  on('Clapper eye',m=>{for(const s of sides)m.tube(line(8,u=>[.17*cos(PI*u)*s,.05+.1*sin(PI*u),.08+.09*sin(PI*u)]),line(8,u=>.012+.03*sin(PI*u)),'8a4a34',HORN,7,true);for(let i=0;i<5;i++)wire(m,[[.15*sin(i*1.25),.15*cos(i*1.25),.04],[.1*sin(i*1.25+.2),.1*cos(i*1.25+.2),.13]],.005,'c9414a',ENAMEL);m.oval([-.03,.055,.18],[.02,.02,.012],'ffffff',GLOW,7,4)});
  on('Crab leg',(m,s,i)=>{const k=i%2?1:-1,row=(i>>1)-1,a=[k*.27,.2,row*.1],e=[k*.43,-.42,row*.2];for(const u of [.2,.4,.6])m.rod(lerp(a,e,u),shift(lerp(a,e,u),k*.07,.035,0),.02,.002,ivory,HORN,6);band(m,lerp(a,e,.12),.06,gilt,.012);for(const u of [.35,.7])m.oval(lerp(zero,a,u),[.066,.05,.066],'9c4a2f',HORN,9,6)});
 },
 sexton(on){
  on('Coat',m=>{for(const s of sides){m.panel([[s*.03,.38,.2],[s*.17,.44,.13],[s*.16,.2,.2],[s*.04,.05,.235]].sort(()=>0)[s>0?'slice':'reverse'](),'2b3a37',CLOTH,.015,gilt);m.lathe([s*.21,.4,.02],[[-.06,.1],[0,.105],[.06,.05]],'2b3a37',CLOTH,12);band(m,[s*.21,.345,.02],.1,gilt,.011);for(let i=0;i<4;i++)m.oval([s*.05,.02-.09*i,.235+.012*i],[.017,.017,.01],gilt,METAL,7,4)}
   m.box([0,.24,-.375],[.05,.55,.02],gilt,METAL);m.box([0,.34,-.375],[.26,.05,.02],gilt,METAL);m.box([0,.24,-.142],[.035,.4,.02],gilt,METAL);for(const y of [-.3,0,.3,.55])for(const s of sides)m.oval([s*.2,y,-.14],[.016,.016,.012],gilt,METAL,6,4);
   m.tube([[-.17,-.02,.12],[0,-.06,.2],[.17,-.02,.12]],.026,'6d4030',CLOTH,8);m.box([0,-.05,.215],[.075,.065,.02],gilt,METAL);for(let i=0;i<3;i++)m.rod([.1+.03*i,-.07,.2],[.1+.035*i,-.2-.02*i,.21],.008,.008,brass,METAL,5)});
  on('Skull',m=>{plume(m,[.13,.2,.02],3,.3,['20322e','3f7d5c','b8f0b0'],-.35,.6);m.box([0,.2,.137],[.06,.05,.02],gilt,METAL);m.tube([[-.16,-.17,-.02],[0,-.2,.12],[.16,-.17,-.02]],.03,'9d2f38',CLOTH,8)});
  on('Spade arm',m=>{for(const y of [-.45,-.1,.3])band(m,[.06,y,.36],.029,gilt,.009);wire(m,[[-.03,-.66,.375],[.06,-.9,.375],[.15,-.66,.375]],.008,gilt);stud(m,[.06,-.72,.375],.024,.045,'9dff9a',true)});
  on('Corpse light',m=>{for(let i=0;i<4;i++)m.rod(arc([-.13,0,.36],i*TAU/4,.068,-.5),arc([-.13,0,.36],i*TAU/4,.07,-.33),.008,.008,gilt,METAL,5);band(m,[-.13,-.33,.36],.075,gilt,.012);band(m,[-.13,-.49,.36],.07,gilt,.012)});
 },
 crawlingHand(on){
  on('Palm',m=>{lace(m,[0,.13,-.38],.13,12,.055);for(let i=0;i<9;i++){const a=i*TAU/9,z=-.36;m.tube([[.12*sin(a),.12*cos(a)+.02,z],[.16*sin(a),.16*cos(a)+.02,z-.1],[.2*sin(a),.2*cos(a)+.0,z-.22-.04*(i%2)]],[.05,.055,.01],i%2?'5a2748':'7d3a63',CLOTH,8,true)}band(m,[0,.02,-.345],.0,gilt,.0);for(let i=0;i<5;i++){const a=i*TAU/5;stud(m,[.165*sin(a),.06+.02*0+.145*cos(a)*0+.0,-.3+.142*cos(a)],.022,.035,'ff5a3c',true)}
   for(const [x,z,l] of [[-.12,-.05,.16],[.1,-.1,.18],[-.02,.1,.14]])wire(m,[[x,.095,z],[x+.03,.108,z+l*.5],[x-.01,.09,z+l]],.007,'5f8a86',HORN);for(const s of sides)m.tube([[s*.1,.1,.02],[s*.06,.135,.03],[0,.15,.03]],[.02,.025,.02],'8f9e8c',HORN,7,true)});
  on('Finger',(m,s,i)=>{const t=i===4?1:0,p1=[t*.17,.13,t?.05:.17],p2=[t*.27,.02,t?.14:.33],tip=[t*.28,-.36,t?.2:.38];for(const u of [.34,.62])m.oval(lerp(p2,tip,u),[.05,.02,.05],'7d8c7b',HORN,9,4);if(i<4){band(m,lerp(p1,p2,.45),.068,i%2?gilt:brass,.016);stud(m,shift(lerp(p1,p2,.45),0,.075,.03),.026,.034,['ff5a3c','6fe6ff',violet,'8ff28a'][i],true)}m.lathe(shift(tip,0,-.02),[[-.05,.028],[.03,.036]],'5a1f30',ENAMEL,8)});
 },
 anvilBeetle(on){
  on('Carapace',m=>{m.lathe([0,.16,.27],[[-.12,.25,.13],[0,.24,.14],[.08,.12,.08]],'7c2417',ENAMEL,18);wire(m,[[-.24,.1,.32],[0,.24,.42],[.24,.1,.32]],.017,gilt);rosette(m,[0,.17,.42],.06,'c0673a',fire);for(const s of sides)for(let i=0;i<5;i++)m.rod([s*.33,.02,.2-.14*i],[s*.43,-.02,.17-.14*i],.026,.002,gilt,METAL,6)});
  on('Wing case',(m,s)=>{for(let i=1;i<5;i++){const u=i/5.5,k=sin(PI*(.16+.8*u)),h=sin(PI*(.12+.74*u));scroll(m,[s*(.02+.37*sin(.75)*k),.31*cos(.75)*h+.045,-.78*u],s,.05,gilt,i%2?fire:'ff5a1c',i);m.oval([s*(.02+.37*sin(1.2)*k),.31*cos(1.2)*h+.03,-.78*u-.05],[.02,.02,.02],gilt,METAL,7,4)}});
  on('Anvil head',m=>{rivets(m,[0,.265,.04],.12,8,.012,gilt,.17);for(const s of sides){m.box([s*.121,.31,.04],[.008,.05,.22],gilt,METAL);stud(m,[s*.128,.31,.04],.02,.03,fire,true);m.tube([[s*.05,.1,.17],[s*.13,.12,.15],[s*.18,.08,.08]],[.012,.025,.01],'7c2417',ENAMEL,7,true)}wire(m,[[-.03,.345,.25],[0,.36,.4],[0,.345,.53]],.007,fire,GLOW)});
  on('Leg',(m,s,i)=>{const k=i%2?1:-1,z=((i>>1)-1)*-.26,a=[k*.21,.14,z*.3],e=[k*.36,-.38,z*.5];for(const u of [.25,.5,.72])m.rod(lerp(a,e,u),shift(lerp(a,e,u),k*.06,.03,0),.016,.001,gilt,METAL,5);band(m,lerp(zero,a,.5),.056,gilt,.012);band(m,lerp(a,e,.13),.052,'c0673a',.012)});
 },
 bellowsGolem(on){
  on('Furnace',m=>{
   rivets(m,[0,.13,0],.405,20,.018,gilt,.36);rivets(m,[0,.58,0],.425,20,.018,gilt,.365);rivets(m,[0,.78,0],.325,14,.016,gilt,.285);
   for(const s of sides){m.tube([[s*.3,.62,.22],[s*.36,.5,.28],[s*.33,.3,.3],[s*.38,.16,.2]],.028,'c0673a',METAL,8);m.lathe([s*.2,.7,.27],[[-.02,.06],[.02,.06]],gilt,METAL,12);m.oval([s*.2,.7,.3],[.045,.045,.018],ivory,ENAMEL,10,5);m.rod([s*.2,.7,.32],[s*.225,.735,.32],.005,.003,'c42e27',ENAMEL,4);m.panel([[s*.05,.02,.32],[s*.05+.14*s,.0,.29],[s*.16,-.2,.3],[s*.06,-.24,.32]][s>0?'slice':'reverse'](),'5a3324',CLOTH,.02,gilt)}
   m.panel([[-.12,.09,.37],[-.15,-.24,.35],[0,-.32,.36],[.15,-.24,.35],[.12,.09,.37]],'6d3d29',CLOTH,.02,gilt);seal(m,[0,-.1,.38],.065,ember,8,true);for(let i=0;i<10;i++){const a=i*TAU/10;m.rod([.29*sin(a),.34+.29*cos(a),.395],[.35*sin(a),.34+.35*cos(a),.37],.022,.002,i%2?gilt:'c0673a',METAL,5)}
  });
  on('Chimney',m=>{rivets(m,[0,.09,0],.18,10,.014);rivets(m,[0,.445,0],.217,12,.014);for(let i=0;i<8;i++)m.box(arc([0,.51,0],i*TAU/8,.18),[.07,.07,.035],'c0673a',METAL,i*TAU/8);for(const s of sides)m.tube([[s*.16,.08,.06],[s*.24,.12,.05],[s*.25,.28,.0],[s*.17,.34,-.02]],.022,gilt,METAL,7);m.tube([[-.1,.045,.165],[0,.03,.185],[.1,.045,.165]],.017,gilt,METAL,7)});
  on('Hammer arm',(m,s)=>{m.lathe([s*.02,.02,0],[[-.1,.17],[-.02,.18],[.08,.12],[.13,.04]],rust,ENAMEL,14);band(m,[s*.02,-.07,0],.172,gilt,.017);rivets(m,[s*.02,-.03,0],.178,9,.015);m.rod([s*.02,.13,0],[s*.05,.25,0],.035,.002,gilt,METAL,7);for(const x of [-.1,.1])for(const y of [-.41,-.59])m.oval([s*.05+x,y,.46],[.018,.018,.012],gilt,METAL,6,4);m.box([s*.05,-.5,.2],[.27,.05,.05],'c0673a',METAL);m.box([s*.05,-.5,.32],[.27,.26,.025],gilt,METAL)});
  on('Bellows',(m,s)=>{for(let i=0;i<5;i++)rivets(m,[s*(.04+i*.05),0,0],.0,1,.0);rosette(m,[s*.325,0,.0],.0001,ember,ember,4);band(m,[s*.33,0,0],.0001,gilt,.0001);m.oval([s*.35,0,0],[.03,.09,.09],gilt,METAL,11,7);m.oval([s*.375,0,0],[.02,.04,.04],ember,GLOW,8,5)});
  on('Iron boot',m=>{rivets(m,[0,-.25,.05],.15,8,.014,gilt,.19);m.box([0,-.2,.18],[.12,.05,.06],'c0673a',METAL)});
 },
 crucibleEye(on){
  on('Crucible',m=>{rivets(m,[0,.17,0],.402,22,.016);for(let i=0;i<7;i++){const a=.45+i*TAU/7;m.oval(arc(zero,a,.335,-.05),[.05,.07,.05],'c0673a',METAL,11,7);for(const s of sides)m.oval(arc(zero,a+s*.055,.38,-.03),[.012,.01,.01],fire,GLOW,5,3);m.rod(arc(zero,a,.37,-.1),arc(zero,a,.31,-.2),.025,.003,gilt,METAL,6)}m.lathe([0,-.4,0],[[-.14,.012],[-.08,.05],[0,.13]],gilt,METAL,12);stud(m,[0,-.58,0],.035,.055,ember,true);for(let i=0;i<8;i++)chain(m,arc(zero,i*TAU/8,.38,.14),arc(zero,(i+1)*TAU/8,.38,.14),6,.015,gilt,.08)});
  on('Yoke',m=>{for(let i=0;i<7;i++){const u=(i+1)/8,a=(u-.5)*PI*1.12;m.oval([.44*sin(a),.02+.46*cos(a),0],[.052,.052,.052],i%2?gilt:'c0673a',METAL,9,6)}for(const s of sides){chain(m,[s*.2,.42,0],[s*.17,.14,.1],6,.017,iron);scroll(m,[s*.33,.38,.045],s,.06,gilt,fire)}m.oval([0,.53,0],[.07,.05,.07],gilt,METAL,12,7)});
  on('Eye in the melt',m=>{for(let i=0;i<14;i++){const a=i*TAU/14;wire(m,[[.045*sin(a),.02+.045*cos(a),.262],[.1*sin(a),.02+.1*cos(a),.225]],.006,i%2?'fff3b8':'d8360f',GLOW,4)}m.oval([-.05,.09,.25],[.022,.022,.012],'ffffff',GLOW,7,4)});
  on('Tong',(m,s)=>{band(m,[s*.1,-.13,.06],.05,gilt,.013);band(m,[s*.1,-.3,.22],.045,gilt,.012);stud(m,[s*.22,-.22,.1],.03,.045,ember,true)});
 },
 wireDancer(on){
  on('Spool skirt',m=>{for(let i=0;i<16;i++){const a=i*TAU/16;m.tube(line(10,u=>{const q=.33+.13*sin(PI*u);return arc(zero,a+(u-.5)*.6,q,.12+.05*cos(TAU*u))}),.007,i%2?gilt:'f0a86c',METAL,5);stud(m,arc(zero,a,.375,-.06),.018,.028,i%2?'5ed8ff':gilt,!!(i%2));scroll(m,arc([0,.092,0],a,.22),1,.028,gilt,'9ef0ff')}rivets(m,[0,.09,0],.29,16,.011)});
  on('Bodice',m=>{for(const s of sides){vane(m,[s*.06,.3,-.05],[s*.34,.5,-.17],.055,[0,0,1],['a3501f','e59b61','fff0cf'],[s*.03,.05,0],gilt);vane(m,[s*.06,.27,-.05],[s*.36,.34,-.18],.045,[0,0,1],['1b5d86','5ed8ff','ffffff'],[s*.03,.03,0],gilt)}beads(m,line(8,u=>[.09*cos(PI*u),.335-.05*sin(PI*u),.03+.07*sin(PI*u)]),.013,'5ed8ff')});
  on('Mask',m=>{band(m,[0,.07,-.01],.083,gilt,.013);for(const s of sides){m.oval([s*.05,-.035,.082],[.015,.01,.008],'e98a7a',ENAMEL,6,4);m.oval([s*.09,-.03,.0],[.014,.022,.014],'5ed8ff',GLOW,6,4)}stud(m,[0,.085,.088],.018,.03,'5ed8ff',true)});
 },
 titheTaker(on){
  on('Purse',m=>{
   for(let i=0;i<10;i++){const a=(i+.5)*TAU/10;m.tube([arc(zero,a,.25,-.03),arc(zero,a,.452,.09),arc(zero,a,.512,.32),arc(zero,a,.412,.6),arc(zero,a,.205,.77)],[.012,.02,.024,.018,.01],i%2?'8d6488':gilt,i%2?CLOTH:METAL,6)}
   for(let i=0;i<10;i++)if(i!==0&&i!==9){const a=i*TAU/10;scroll(m,arc(zero,a,.485,.24),1,.05,gilt,'d63c2a');scroll(m,arc(zero,a,.455,.5),-1,.04,gilt,'6fe6ff')}
   for(let i=0;i<20;i++)m.oval(arc([0,.82,0],i*TAU/20,.225,.025*(i%2)),[.052,.04,.052],i%3?'f3e8d0':'d8c6a4',CLOTH,8,5);
   for(const s of sides){tassel(m,arc(zero,s*.32,.24,.8),.2,'c4303a');for(let i=0;i<5;i++)m.lathe(arc(zero,s*(.5+.1*i),.47,.13+.05*i),[[-.01,.045],[.01,.045]],i%2?gilt:gold,METAL,10,i)}
  });
  on('Collector’s mask',m=>{for(let i=0;i<9;i++){const a=(i-4)*.27;vane(m,[.12*sin(a),.15,.0],[.33*sin(a),.17+.24*cos(a),-.05],.033,[0,0,1],['4c2145',i%2?'c4303a':'9a5b93',i%2?'ffd9a0':ivory],zero,gilt,CLOTH)}for(const s of sides){scroll(m,[s*.115,-.04,.07],s,.035,gilt,'d63c2a');m.oval([s*.07,.05,.082],[.05,.003,.02],gilt,METAL,8,3)}wire(m,[[-.15,.02,.05],[-.13,-.12,.05],[0,-.19,.05],[.13,-.12,.05],[.15,.02,.05]],.01,gilt)});
  on('Weighing beam',m=>{for(const s of sides){for(const u of [.3,.55,.8])band(m,[s*.66*u,.115-.04*u,0],.034,brass,.009);scroll(m,[s*.18,.17,.0],s,.055,gilt,'d63c2a');stud(m,[s*.69,.1,0],.03,.06,'d63c2a',true)}plume(m,[0,.12,0],3,.26,['4c2145','c4303a','ffd9a0'],0,.7)});
  on('Pan',m=>{band(m,[0,-.335,0],.166,gilt,.013);tassel(m,[0,-.42,0],.12,'c4303a')});
  on('Glove',(m,s)=>{lace(m,[s*.06,.02,.3],.06,9,.03);stud(m,[s*.05,.09,.38],.018,.025,'6fe6ff',true)});
 },
 sootWraith(on){
  on('Smoke',(m,s,i)=>{const q=.1+.034*i;for(let j=0;j<2;j++)m.tube(line(9,u=>arc(zero,j*PI+u*2.3+i,q*(1.18+.28*u),.04+.07*u)),line(9,u=>.028*(1-u)+.003),i%2?'6a6578':'35313f',CLOTH,6,true);if(i>2){for(let j=0;j<2;j++)m.oval(arc(zero,j*2.9+i*.9,q*1.27,.03),[.012,.012,.012],j?fire:ember,GLOW,5,3)}});
  on('Face of smoke',m=>{for(const s of sides){m.tube([[s*.02,.05,.21],[s*.1,.125,.18],[s*.2,.13,.1]],[.014,.03,.006],'15131a',CLOTH,7,true);m.tube([[s*.16,-.03,.12],[s*.25,-.08,.04],[s*.31,.0,-.08],[s*.28,.09,-.13]],[.05,.045,.03,.005],'4b4656',CLOTH,8,true)}for(let i=0;i<5;i++)m.tube([[(i-2)*.06,-.13,.14],[(i-2)*.075,-.22,.12],[(i-2)*.05,-.3-.03*(i%2),.08]],[.028,.022,.003],i%2?'5d5768':'3c3846',CLOTH,6,true)});
  on('Chimney pot',m=>{for(let j=0;j<4;j++)for(let i=0;i<9;i++)m.box(arc([0,.085+.062*j,0],(i+(j%2)*.5)*TAU/9,.158),[.086,.045,.02],['a85a3e','8d4632','74382a'][(i+j)%3],HORN,(i+(j%2)*.5)*TAU/9);band(m,[0,.06,0],.176,'7c1f2b',.026);m.box([0,.06,.19],[.07,.065,.02],gilt,METAL);band(m,[0,.35,0],.205,gilt,.013);vane(m,[.13,.07,.09],[.3,.36,.0],.05,[0,0,1],['2b2930',ember,fire],zero,gilt)});
  on('Ash hand',m=>{band(m,[0,0,-.06],.07,gilt,.013,.03)});
 },
 crownlessKnight(on){
  on('Empty plate',m=>{
   for(const s of sides){for(let i=0;i<4;i++)wire(m,[[s*(.07+.045*i),.14,.145-.01*i],[s*(.11+.05*i),.32,.2-.02*i],[s*(.08+.045*i),.5,.18-.015*i]],.009,i%2?gilt:'eef3ff',METAL);scroll(m,[s*.17,.37,.175],s,.05,gilt,violet)}
   for(let r=0;r<2;r++)for(let i=0;i<8;i++){const a=(i+r*.5)*TAU/8,p=arc(zero,a,.17+.02*r,.07-.1*r);m.panel([[-.055,.05,0],[.055,.05,0],[.06,-.06,.02],[0,-.11,.025],[-.06,-.06,.02]].map(([x,y,z])=>[p[0]+x*cos(a)+z*sin(a),p[1]+y,p[2]-x*sin(a)+z*cos(a)]),r?'8e9cc4':silverC,STEEL,.012,gilt)}
   m.tube(line(20,u=>[.2*sin(u*TAU),.1,.165*cos(u*TAU)]),.026,'3a2246',CLOTH,8);m.box([0,.1,.17],[.09,.07,.025],gilt,METAL);stud(m,[0,.1,.19],.024,.03,violet,true);rivets(m,[0,.6,0],.165,12,.013,gilt,.145);
  });
  on('Pauldron arm',(m,s)=>{for(let i=0;i<3;i++){m.lathe([s*(.03+.015*i),-.05-.06*i,0],[[-.045,.158-.018*i],[0,.165-.018*i],[.03,.12]],i%2?silverC:'8e9cc4',STEEL,16);band(m,[s*(.03+.015*i),-.093-.06*i,0],.158-.018*i,gilt,.01)}rosette(m,[s*.05,.0,.155],.055,'8e9cc4',violet);m.lathe([s*.02,-.38,.2],[[-.02,.07],[.06,.085]],silverC,STEEL,10)});
  on('Greave',(m,s)=>{stud(m,[0,-.3,.12],.035,.055,violet,true);for(const y of [-.12,-.45,-.52])band(m,[0,y,0],y>-.2?.103:.088,gilt,.011);wire(m,[[0,-.36,.09],[0,-.5,.095]],.012,gilt);m.panel([[s*.09,-.24,.0],[s*.2,-.2,-.04],[s*.14,-.33,-.02]][s>0?'slice':'reverse'](),gilt,METAL,.015,gilt)});
  on('Hanging crown',m=>{for(let i=0;i<7;i++){const a=i*TAU/7;stud(m,arc([0,.035,0],a,.165),.02,.028,i%2?'ff7a88':'6fe6ff',true);scroll(m,arc([0,.085,0],a,.163),1,.018,gilt,violet)}for(let i=0;i<5;i++)chain(m,arc(zero,i*TAU/5,.15,-.01),arc(zero,i*TAU/5,.13,-.13-.04*(i%2)),3,.013,gilt)});
  on('Reaping sword',m=>{for(let i=0;i<4;i++)stud(m,[-.005+.004*i,.3+.2*i,.012],.018,.05,violet,true);for(const s of sides){m.tube([[s*.1,.14,0],[s*.2,.19,0],[s*.23,.28,0]],[.028,.022,.005],gilt,METAL,7,true)}for(let i=0;i<6;i++)band(m,[0,-.27+.06*i,0],.028,gilt,.007);seal(m,[0,.15,.03],.05,violet,7,true);tassel(m,[0,-.36,0],.16,violet)});
 },
 winterRook(on){
  const stone=['8fb2d0','b9d3e6','d9ebf5','7596bd'];
  on('Tower',m=>{
   for(let j=0;j<7;j++)for(let i=0;i<12;i++){const a=(i+(j%2)*.5)*TAU/12;if(Math.abs(((a+PI)%TAU)-PI)<.62&&j<6)continue;const q=.352-.04*(j/6);m.box(arc([0,.16+.08*j,0],a,q),[.165,.066,.03],stone[(i*3+j)%4],HORN,a)}
   for(const a of [.95,-.95,2.3,-2.3]){const p=arc(zero,a,.41,.62);m.lathe(p,[[-.16,.01],[-.05,.09],[.14,.095],[.17,.12],[.2,.12]],stone[1],HORN,12);m.lathe(shift(p,0,.2),[[0,.13],[.1,.075],[.27,.004]],'2f64b5',ENAMEL,12);band(m,shift(p,0,.2),.13,gilt,.012);m.oval(shift(p,0,.49),[.022,.022,.022],gilt,METAL,7,5);const w=arc(p,a,.093,.06);m.oval(w,[.025,.05,.025],'9ff4ff',GLOW,8,5)}
   for(let i=0;i<14;i++){const a=i*TAU/14;m.rod(arc(zero,a,.395,.74),arc(zero,a,.4,.6-.05*(i%3)),.026,.001,frost,ENAMEL,7)}
   rivets(m,[0,.81,0],.4,18,.018);wire(m,[[-.21,.1,.36],[-.21,.38,.35],[-.12,.51,.34],[0,.555,.34],[.12,.51,.34],[.21,.38,.35],[.21,.1,.36]],.024,gilt);seal(m,[0,.6,.345],.055,frost,8,true);for(const s of sides){m.box([s*.24,.3,.32],[.045,.4,.05],stone[2],HORN);chain(m,[s*.19,.45,.36],[s*.15,.16,.42],6,.02,iron)}
  });
  on('Pier',m=>{band(m,[0,-.2,0],.122,gilt,.013);for(let i=0;i<4;i++)m.oval(arc([0,-.285,0],i*TAU/4,.13),[.05,.035,.05],stone[2],HORN,8,5)});
  on('Pennant',m=>{fringe(m,[.01,0,0],.0001,1,.0001,gilt);seal(m,[.12,.49,.03],.045,frost,7,true);band(m,[0,.0,0],.04,gilt,.014)});
 },
 choirOfTeeth(on){
  on('Shared gown',m=>{
   for(let i=0;i<14;i++){const a=i*TAU/14;scroll(m,arc(zero,a,.4,.15).map((v,j)=>j===2?v*.88:v),i%2?1:-1,.035,gilt,'ff5d6c')}
   shingles(m,[0,0,0],[[.93,.21,.16,.13],[.87,.3,.215,.1]],20,['4d1025','a62b4c','f3a0a4'],{len:.15,w:.05,tag:CLOTH});lace(m,[0,.95,0],.18,16,.05);
   for(const s of sides){tassel(m,[s*.2,.6,.26],.22,'e8487c');beads(m,line(12,u=>[s*(.3-.3*u),.7-.22*sin(PI*u*.6),.17+.14*u]),.015,'ff5d6c')}
  });
  on('Singing mask',(m,s,i)=>{const k=[1.12,.86,.86,.78,.78][i];
   for(let j=0;j<9;j++){const a=(j-4)*.3,l=(j%2?.2:.27)*k;vane(m,[.12*k*sin(a),.12*k+.05*k*cos(a),-.01],[(.12*k+l)*sin(a),.12*k+(.06*k+l)*cos(a),-.05],.026*k,[0,0,1],j%2?['5c1029','c4303a','ffd0b0']:[brass,gold,'fff0b4'],zero,false,j%2?CLOTH:METAL)}
   m.lathe([0,.155*k,0],[[0,.15*k,.105*k],[.03*k,.155*k,.11*k],[.05*k,.12*k,.09*k]],gold,METAL,16);stud(m,[0,.18*k,.115*k],.026*k,.04*k,'ff5d6c',true);
   for(const q of sides){m.tube([[q*.09*k,.03*k,.115*k],[q*.125*k,-.0,.09*k],[q*.1*k,-.05*k,.09*k]],[.004,.009*k,.003],gilt,METAL,5);m.tube([[q*.06*k,.045*k,.13*k],[q*.062*k,-.02*k,.125*k]],[.007*k,.002],'c4303a',ENAMEL,5);m.oval([q*.15*k,.02*k,.01],[.02*k,.03*k,.02*k],gilt,METAL,7,5)}});
  on('Folded hand',(m,s)=>{lace(m,[s*.02,.02,.0],.08,10,.035);stud(m,[0,.05,.06],.02,.026,'ff5d6c',true)});
 },
 starReader(on){
  on('Star chart gown',m=>{
   const star=(a,y,q)=>arc(zero,a,q,y),con=[[-.5,.62,.205],[-.25,.7,.21],[.05,.6,.205],[.3,.68,.21],[.18,.45,.2],[-.2,.4,.215]];for(let i=0;i<5;i++)wire(m,[star(con[i][0],con[i][1],con[i][2]+.015),star(con[i+1][0],con[i+1][1],con[i+1][2]+.015)],.005,'b9c6ff',GLOW);con.forEach(([a,y,q],i)=>stud(m,star(a,y,q+.018),.018,.03,i%2?gilt:'ffffff',true));
   m.lathe([0,.74,0],[[0,.27],[.05,.25],[.13,.14]],'1d2d6b',CLOTH,20,0,.6);band(m,[0,.745,0],.272,gilt,.014);fringe(m,[0,.74,0],.27,26,.07,gilt);for(let i=0;i<10;i++)stud(m,arc([0,.79,0],i*TAU/10,.25),.02,.032,i%2?'67d9d0':violet,true);
   for(const s of sides)tassel(m,[s*.05,.52,.2],.2,'67d9d0');m.tube(line(18,u=>arc(zero,u*TAU,.205,.5)),.02,gold,METAL,7);rosette(m,[0,.5,.215],.05,'c86bff','ffffff');
  });
  on('Telescope',m=>{for(const s of sides){m.lathe([s*.12,0,0],[[-.045,.045],[.045,.045]],gilt,METAL,12);m.rod([s*.1,0,0],[s*.17,0,0],.05,.05,brass,METAL,12);stud(m,[s*.18,0,0],.02,.03,violet,true)}for(let i=0;i<10;i++){const a=i*TAU/10;m.oval([.147*sin(a),.142+.147*cos(a),.4],[.015,.015,.015],gilt,METAL,6,4)}for(let i=0;i<3;i++)scroll(m,[0,.17+.0*i,-.02+.08*i],1,.02,gilt,'67d9d0')});
  on('Orrery',m=>{for(let i=0;i<24;i++){const a=i*TAU/24;m.rod(arc(zero,a,.56),arc(zero,a,i%6?.585:.62),.007,.004,i%6?brass:gilt,METAL,4)}for(let i=0;i<4;i++)stud(m,arc(zero,i*TAU/4,.64),.025,.045,violet,true)});
  on('Sleeve',(m,s)=>{lace(m,[s*.13,-.2,.31],.09,10,.03);scroll(m,[s*.2,-.12,.2],s,.03,gilt,violet)});
 },
 hollowUsher(on){
  on('Door frame',m=>{
   for(const s of sides){m.box([s*.31,.42,.075],[.055,.8,.03],'31455e',ENAMEL);for(let i=0;i<5;i++)m.oval([s*.31,.12+.16*i,.095],[.018,.03,.012],i%2?gilt:teal,i%2?METAL:GLOW,8,5);m.lathe([s*.31,.86,.05],[[-.03,.06],[.01,.075],[.05,.05]],gold,METAL,12);m.lathe([s*.33,.74,0],[[-.03,.09],[.02,.1],[.05,.05]],gold,METAL,14);fringe(m,[s*.33,.715,0],.092,12,.07,gilt);scroll(m,[s*.14,1.1,.075],s,.05,gilt,teal);scroll(m,[s*.24,.98,.075],-s,.035,gilt,teal);m.panel([[s*.05,.02,-.13],[s*.26,.02,-.13],[s*.24,-.16,-.17],[s*.1,-.2,-.19]][s>0?'reverse':'slice'](),'26364a',CLOTH,.02,gilt)}
   m.oval([0,1.19,.02],[.07,.07,.05],gold,METAL,12,7);seal(m,[0,1.19,.07],.055,teal,8,true);for(const s of sides)vane(m,[s*.04,1.2,.03],[s*.22,1.3,-.01],.045,[0,0,1],[brass,gold,gilt],[0,.03,0]);
   for(let i=0;i<7;i++){const a=-.9+i*.3;m.rod([.1*sin(a),.8+.115*cos(a),.08],[.16*sin(a),.8+.19*cos(a),.08],.01,.001,'d9fff2',GLOW,4)}
  });
  on('Door',m=>{for(const y of [-.24,.14]){for(const s of sides)scroll(m,[.25+s*.075,y,.03],s,.05,gilt,teal);stud(m,[.25,y+.06,.03],.02,.035,teal,true)}for(const y of [-.38,.3]){m.box([.09,y,.02],[.17,.03,.015],brass,METAL);m.oval([.18,y,.03],[.02,.03,.012],gilt,METAL,7,4)}for(let i=0;i<8;i++){const a=i*TAU/8;m.oval([.25+.105*sin(a),.37+.12*cos(a),.02],[.035,.035,.025],'8d5f2c',METAL,8,5)}m.oval([.25,.345,.085],[.025,.018,.02],'a9742f',METAL,8,5);stud(m,[.25,.17,.045],.018,.022,gilt)});
  on('Long arm',(m,s)=>{m.lathe([s*.01,.0,0],[[-.05,.075],[.02,.08],[.06,.03]],'31455e',CLOTH,12);for(let i=0;i<3;i++)m.oval([s*(.1-.012*i),-.33-.02*i,.18+.035*i],[.012,.012,.012],gilt,METAL,6,4);lace(m,[s*.06,-.41,.3],.045,8,.026)});
 },
 glassLeviathan(on){
  on('Glass mantle',m=>{
   for(let j=0;j<5;j++)for(let i=0;i<7;i++){const a=(i-3)*.36,z=.3-.13*j-.02*(i%2),w=.25-.035*Math.abs(j-1),y=.045+.13*cos(a);vane(m,[w*sin(a)*.95,y+.02,z+.06],[w*sin(a)*1.02,y+.035,z-.08],.042,[sin(a),cos(a),0],['176d86',i%2?'5fd3d8':'8ff0e6','ffffff'],[0,.012,0],false,ENAMEL)}
   for(let i=0;i<4;i++)m.oval([.05*sin(i*2),-.02,.2-.16*i],[.05,.045,.06],i%2?'ff8fb0':'ffe08a',GLOW,9,6);
   for(const s of sides){m.tube(line(10,u=>{const a=u*TAU;return [s*.19+s*.0,.05+.06*cos(a),.36+.062*sin(a)]}),.012,gilt,METAL,6);for(let i=0;i<3;i++)m.tube([[s*(.05+.03*i),-.05,.4],[s*(.07+.05*i),-.17,.42],[s*(.05+.06*i),-.27-.03*i,.34]],[.016,.013,.002],'b8fff4',ENAMEL,6,true)}
   stud(m,[0,.12,.42],.035,.06,'ffe08a',true);
  });
  on('Fin',(m,s)=>{for(let i=0;i<6;i++){const u=i/5,e=lerp([s*.24,.045,.27],[s*.6,.1,-.12],u);stud(m,lerp([s*.05,.07,0],e,.8),.022,.034,i%2?'ffe08a':'ffffff',true);vane(m,lerp([s*.05,.06,.02],e,.3),e,.03,[0,1,0],['176d86','5fd3d8','ffffff'],zero,gilt)}});
  on('Ribbon',(m,s,i)=>{m.oval([0,.012,-.1],[.018,.012,.03],i%2?'ffe08a':'b8fff4',GLOW,7,4)});
 },
 royalGuard(on){
  on('Tabard',m=>{
   for(const s of sides){for(let i=0;i<3;i++)m.lathe([s*(.27+.012*i),.8-.055*i,0],[[-.05,.16-.012*i],[0,.165-.012*i],[.03,.1]],i%2?gold:'f3dd9a',METAL,16);rosette(m,[s*.285,.8,.15],.045,gilt,fire);scroll(m,[s*.1,.32,.285],s,.05,gilt,fire);scroll(m,[s*.11,.16,.295],-s,.045,gilt,violet);tassel(m,[s*.17,.08,.27],.11,gilt)}
   for(let r=0;r<3;r++)for(let i=0;i<18;i++){const a=(i+(r%2)*.5)*TAU/18;m.ring(arc([0,.94-.04*r,0],a,.17+.03*r,0),.012,.02,silverC,STEEL,8,'xy')}m.tube(line(20,u=>[.21*sin(u*TAU),.5,.175*cos(u*TAU)]),.024,gold,METAL,8);
   for(let i=0;i<6;i++){const u=i/5;m.panel([[(-.3+.12*i),.83,-.17],[(-.4+.16*i),.03,-.36],[(-.4+.16*(i+1)),.03,-.36],[(-.3+.12*(i+1)),.83,-.17]].map(p=>[p[0]*.8,p[1],p[2]]),i%2?'3f2f86':'5947b5',CLOTH,.014,gilt)}
  });
  on('Sun helm',m=>{for(let i=0;i<16;i++){const a=(i+.5)*TAU/16;m.oval([.2*sin(a),.2*cos(a),.03],[.018,.018,.014],i%2?'fff3b8':fire,GLOW,6,4)}for(const s of sides){m.tube([[s*.02,.075,.115],[s*.075,.1,.105],[s*.14,.06,.08]],[.007,.016,.004],brass,METAL,6);scroll(m,[s*.115,-.085,.085],s,.028,gilt,ember)}stud(m,[0,.12,.115],.025,.045,ember,true);plume(m,[0,.17,-.05],5,.36,['7a1c22','e0483a','ffd08a'],-.3,.9)});
  on('Tower shield',m=>{for(const s of sides){scroll(m,[s*.1,.24,.02],s,.045,gilt,fire);scroll(m,[s*.1,-.17,.02],-s,.045,gilt,fire);for(let i=0;i<6;i++)m.oval([s*.182,-.33+.12*i,.01],[.014,.014,.01],gilt,METAL,6,4)}for(let i=0;i<12;i++){const a=i*TAU/12;m.rod([.14*sin(a),.05+.14*cos(a),.015],[.185*sin(a)*.95,.05+.2*cos(a),.01],.013,.001,gilt,METAL,5)}});
  on('Halberd arm',m=>{tassel(m,[.02,.42,.33],.2,'e0483a');for(const s of sides)scroll(m,[.02+s*.12,.68,.325],s,.035,gilt,fire);stud(m,[.02,.68,.335],.03,.05,fire,true)});
 },
 royalHerald(on){
  on('Livery',m=>{for(const s of sides){for(let i=0;i<4;i++)wire(m,[[s*.02,.14+.07*i,.13+.02*i],[s*(.1+.01*i),.16+.07*i,.1+.02*i]],.011,gilt);m.lathe([s*.2,.38,0],[[-.09,.06],[-.02,.12],[.05,.1],[.09,.03]],'a93559',CLOTH,14,0,.6);for(let i=0;i<5;i++)m.tube([[s*.2+.05*sin(i*1.25),.46,.05*cos(i*1.25)],[s*.2+.122*sin(i*1.25),.37,.122*cos(i*1.25)],[s*.2+.06*sin(i*1.25),.29,.06*cos(i*1.25)]],.012,gilt,METAL,5)}for(let i=0;i<4;i++)m.oval([0,.13+.08*i,.135+.018*i],[.016,.016,.012],gilt,METAL,7,4);for(let i=0;i<14;i++){const a=i*TAU/14;stud(m,arc([0,-.035,0],a,.315),.022,.034,i%2?gilt:'ff7a88',!(i%2));tassel(m,arc([0,-.045,0],a,.32),.08,i%2?'a93559':gilt)}rosette(m,[0,.36,.18],.045,'ff7a88','ffffff')});
  on('Triple horn',m=>{for(const [a,s] of [[0,1],[-.75,.76],[.75,.76]])for(let i=0;i<10;i++){const d=[sin(a),.12,cos(a)],x=[cos(a),0,-sin(a)],t=i*TAU/10,k=.59*s,q=.19*s;m.oval([d[0]*k+x[0]*q*sin(t),d[1]*k+.02+q*cos(t),d[2]*k+x[2]*q*sin(t)],[.015,.015,.015],i%2?gilt:'ff7a88',i%2?METAL:GLOW,6,4)}for(const s of sides)tassel(m,[s*.27,-.02,.27],.16,'a93559')});
  on('Banner',(m,s)=>{for(let i=0;i<5;i++)tassel(m,[s*(.11+.075*i),.2+.05*(i%2),-.02],.07,gilt);scroll(m,[s*.26,.6,-.03],s,.045,gilt,'ff7a88');m.oval([s*.135,.78,-.05],[.03,.03,.03],gilt,METAL,8,5)});
  on('Stocking',m=>{band(m,[0,-.12,.02],.06,gilt,.011);stud(m,[0,-.33,.1],.022,.03,gilt)});
 }
};
const silverC='b9c2d8';
export function adorn(r,id){
 const add=finery[id];if(!add)return r;
 const on=(name,build)=>{const found=[];r.root.traverse(o=>{if(o.name===name)found.push(o)});
  if(!found.length)throw new Error(id+': no part called '+name);
  found.forEach((o,i)=>r.part(o,name+' finery',zero,m=>build(m,i%2?1:-1,i)))};
 add(on);return r;
}
