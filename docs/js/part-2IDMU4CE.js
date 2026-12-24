import{CHALK,ENAMEL,PEAK,bone,dust,forge,jewel,pewter,radial,sides,star,stud,teal}from"./part-DQLAA5H4.js";import{local,slab,strut}from"./part-BWQWAKRT.js";import"./part-KG2MYJYX.js";import{CLOTH,Forge,GLAZE,GLOW,LEAF,METAL,PI,SKIN,TAU,WOOD,add,arc,brass,clamp,cos,gilt,gold,group,lerp,max,min,mix,rng,shift,sin,smooth,spin,sub,tint,zero}from"./part-NJEMUQSR.js";import{Ai,Ch,Da,In,Un,Xo,Yn,_t,g,p,pt,wn,wt}from"./part-F33OJNUO.js";import"./part-LLZBV6DD.js";var leather="522b1f";var cloth="f0d7a2";var bark="774027";var hide="bb7344";var hair="361f1d";function helm(m,p2,c){const v=(x,y,z=0)=>shift(p2,x,y,z);m.lathe(p2,[[-.081,.047,.056,.034],[.009,.079,.076,0],[.09,.071,.061]],hide,SKIN,10);m.oval(v(.082,-.008,.013),[.018,.017,.024],"d2885f",SKIN,5,3);m.oval(v(.056,.013,.043),[.016,.005,.008],hair,CLOTH,5,3);m.oval(v(-.03,-.014),[.062,.081,.085],hair,CLOTH,8,4);m.lathe(p2,[[.029,.109,.094],[.048,.108,.096],[.085,.087,.081],[.124,.057,.058],[.129,.032,.028],[.16,.009,.009]],(j,i)=>j===0||j===3?gilt:i%2?brass:gold,METAL,12);m.rod(v(.033,.035,.086),v(.028,-.071,.078),.021,.014,brass,METAL,5);const plume=[v(0,.141),v(-.026,.185),v(-.086,.2),v(-.157,.177),v(-.201,.147)];m.tube(plume,[.012,.024,.028,.023,.004],c,CLOTH,5)}function cloak(m,c){const edge=(x,t)=>[-.059-.47*t+.143*x*t+.084*x-.108*sin(PI*t),.783-.089*x*t-.521*t+.061*sin(PI*t-.846*x),.118*x+.143*t*x+.078*t*sin(11*x+2*t)];for(let i=0;i<8;i++){const a=i/4-1,b=a+.25;for(let j=0;j<7;j++){const u=j/7,v=u+1/7;m.quad(edge(a,u),edge(b,u),edge(b,v),edge(a,v),tint(c,i%2?1.048:.799),CLOTH)}strut(m,edge(a,1),edge(b,1),.01,gold,METAL,4)}for(const s of sides){const u=Array.from({length:8},(_,i)=>edge(s,i/7));m.tube(u,.01,gold,METAL,4)}const p2=edge(.91,.437);star(m,shift(p2,.033,.026,.043),.069,gilt,gold,6)}function frame(m,c,lining){for(const s of sides){const a=[.046*s,.467,0],foot=[.193*s,.042,-s*.057];const knee=[s*.093+.048,.244+.021*s,foot[2]];m.rod(a,knee,.071,.061,"663a2c",CLOTH,8);m.rod(knee,foot,.061,.041,leather,WOOD,8);m.oval(shift(foot,.041,0),[.089,.042,.054],hair,WOOD,7,4);m.rod(lerp(knee,foot,.008),lerp(knee,foot,.196),.067,.062,brass,METAL,7);for(let i=0;i<2;i++){const t=.42+i*.241;m.rod(lerp(knee,foot,t),lerp(knee,foot,t+.084),.056,.054,leather,WOOD,7)}}m.lathe(zero,[[.304,.193,.146],[.337,.199,.157],[.521,.115,.084],[.741,.151,.117],[.786,.137,.107],[.834,.065,.069]],(j,i)=>j?i%3?lining:c:gold,CLOTH,12);m.lathe(zero,[[.431,.173,.129],[.465,.162,.126],[.543,.121,.094],[.696,.155,.119],[.754,.169,.121],[.797,.147,.117]],(j,i)=>j===2?i%2?brass:"a66028":gold,METAL,12);m.lathe(zero,[[.489,.154,.122],[.531,.141,.114]],leather,WOOD,11);m.rod([-.077,.786,.118],[.082,.511,.123],.02,.022,leather,WOOD,5);m.lathe(zero,[[.754,.181,.126],[.801,.163,.149],[.843,.119,.09]],c,CLOTH,10);cloak(m,c)}function draw(m,c,t){const palm=[.529,.837+.717*t,-.041],nock=[-.064,.873,.054];for(const[a,b,d]of[[[.096,.753,-.073],lerp([.096,.754,-.134],palm,.54),palm],[[-.029,.758,.095],[-.278,.813,.11],nock]]){m.rod(a,b,.065,.043,c,CLOTH,7);m.oval(a,[.079,.07,.073],gold,METAL,8,4);m.rod(b,d,.042,.024,cloth,CLOTH,7);m.rod(lerp(b,d,.249),lerp(b,d,.872),.041,.029,leather,WOOD,7);m.rod(lerp(b,d,.686),lerp(b,d,.774),.036,.033,gold,METAL,7);m.oval(d,[.037,.034,.031],hide,SKIN,7,3)}const shaft=lerp(nock,palm,1.361);strut(m,nock,shaft,.009,"d6aa59",WOOD,5);m.rod(shaft,lerp(nock,shaft,1.096),.026,.001,gilt,METAL,4);for(const s of sides){const a=shift(nock,.017,.021*s);m.tri(a,shift(a,.093,-.012*s),shift(a,-.032,.02*s),cloth,CLOTH)}for(const s of sides){const bend=[[0,0],[.041,.091],[.028,.187],[-.033,.301],[-.126,.434],[-.121,.496]];const path=bend.map(([x,y])=>shift(palm,x-s*t*y,s*y+x*t,.002));m.tube(path,[.02,.018,.016,.013,.01,.006],bark,WOOD,6);m.rod(path[3],path[4],.014,.011,gold,METAL,5);strut(m,path.at(-1),nock,.005,"e5c992",CLOTH,3)}}function archer(m,p2,h,front){const batch=new Forge;const c=front?"841f18":"154664",lining=front?"c68745":"b4af99";frame(batch,c,lining);helm(batch,[.028,.914,.006],c);draw(batch,c,front?.033:-.064);m.stamp(batch,p2,front?-.035:-.294,h)}var rock=["b9b1b1","dfd4cc","c8c0b9","c7beb4","b3acb0","d9d4c9","a7a5a9"];var ledge=["d1c2ae","b3a08d","c3b2a0","e1cdb6"];var planks=["714431","854c2b","935532","794c39","86532b","7e4f37"];var wood="583829";var bark2="613723";function bluff(m,r,p2,w,d,h,n=8){const yaw=r(-.264,.264);const border=Array.from({length:n},(_,i)=>{const a=(i+r(-.163,.169))*TAU/n+yaw;const x=sin(a),z=cos(a),q=.491/max(.01,Math.abs(x),Math.abs(z));return[x*w*q*r(.911,1.12),z*d*q*r(.909,1.091)]});const shiftX=r(-.16,.16)*w,shiftZ=r(-.16,.16)*d;const ring=(k,f,j,bias)=>border.map(([x,z])=>shift(p2,x*k+f*shiftX+r(-j,j),-h*f+r(-bias,bias),z*k+f*shiftZ+r(-j,j)));const lip=min(w,d,h)*.081;const crown=ring(.895,0,.017,.007);const edge=ring(1,lip/h,.036,lip*.381);const waist=ring(.99,.48,.083,h*.126);const foot=ring(1.038,1,.047,h*.034);m.fan(crown,r.pick(rock),CHALK,p2);m.join(crown,edge,()=>r.pick(ledge),CHALK);for(let i=0;i<n;i++){const j=(i+1)%n;const c=r.pick(rock);for(const[a,b]of[[edge,waist],[waist,foot]]){m.tri(a[i],a[j],b[i],c,CHALK);m.tri(b[j],b[i],a[j],tint(c,r(.81,1.051)),CHALK)}if(h>1.3&&i%3===0){const f=r(.16,.71),tip=lerp(edge[i],waist[i],f);const v=shift(tip,border[i][0]*.131,-.167,border[i][1]*.135);m.tri(edge[i],v,waist[i],r.pick(rock),CHALK);m.tri(edge[i],v,lerp(waist[i],waist[j],.293),r.pick(rock),CHALK)}}}function rail(m,r,a,b,h=.324,n=2){const c=shift(a,0,h),d=shift(b,0,h);for(let i=0;i<=n;i++){const p2=lerp(a,b,i/n);const top=shift(p2,0,h+.053);strut(m,p2,top,.048,wood,WOOD,4);m.rod(top,shift(top,0,.041),.045,.027,gold,METAL,5)}strut(m,c,d,.031,bark2,WOOD,4);strut(m,shift(c,0,-.151),shift(d,0,-.151),.021,"965b33",WOOD,4)}function lantern(m,p2,h=.53){const v=local(p2);m.rod(p2,v(0,h),.042,.024,wood,WOOD,5);m.lathe(v(0,h),[[0,.079],[.131,.092],[.162,.109]],"ffae25",GLOW,6);for(let i=0;i<4;i++){const a=i*PI/2;strut(m,v(.074*sin(a),h,.074*cos(a)),v(.091*sin(a),h+.145,.091*cos(a)),.009,brass,METAL,4)}m.lathe(v(0,h),[[.139,.114],[.19,.068],[.243,.016]],gold,METAL,6)}function trestle(m,r,a,b,w=.693,arch=false,entry={}){const len=Math.hypot(...sub(a,b));const z=(a[2]-b[2])/len,x=(b[0]-a[0])/len;const at=(u,h=0,f=0)=>shift(lerp(a,b,u),z*f,h,x*f);const n=Math.ceil(len/.216);const yaw=Math.atan2(z,x);for(let i=0;i<n;i++){const p2=at((i+.5)/n,-.038);m.box(p2,[len/n*.963,.071,w*r(.977,1.046)],r.pick(planks),WOOD,yaw)}const segments=Math.max(1,Math.round(len/1.364));for(const side of sides){const f=side*w*.427;const A=at(0,-.109,f),B=at(1,-.109,f);strut(m,A,B,.077,bark2,WOOD,4);const gap=(entry[side]||0)/len;rail(m,r,at(gap,0,f),at(1,0,f),w>.95?.193:.296,Math.ceil(len*(1-gap)/.787));for(let i=0;i<=segments;i++){const t=i/segments,p2=at(t,-.074,f);const foot=[p2[0],-.264,p2[2]];strut(m,p2,foot,.079,wood,WOOD,4);m.box(shift(p2,0,-.19),[.145,.093,.149],brass,METAL,yaw);const h=shift(p2,0,-.598);if(i<segments)strut(m,h,at((i+.433)/segments,-.098,f),.047,"80502b",WOOD,4);if(i>0)strut(m,h,at((i-.439)/segments,-.098,f),.044,bark2,WOOD,4);if(arch&&i<segments){const q=at((i+1)/segments,-.129,f);strut(m,shift(p2,0,-1.167),q,.037,bark2,WOOD,4)}}}}var red="9d2318";var blue="154566";var timber="643c24";var oak="8f5b39";var lights=["ffab46","eb933a","ffca74","ff9c28","fec77a","db8336"];var rock2=["9a9293","cbc4bd","aca59d","cac2bb","c5b2a1","afa9ae"];var masonry=["dbcbaf","f7e9d8","e9d5bc","d6c6b7","e6d3bf","d5b9a2","c8c0bb"];var roofs=["266c79","346274","7f3423","0f5a66","993426","344657"];var coat=["482f34","254256","662716","b49874","77423a","464247","675241"];var timberTint=["482e24","6d4630","7b402b","9e6030","915232"];var chalice="142339";function window(m,p2,w,h,lit=true,gate=false){const v=local(p2),o=v(0,h),a=w*.5;const light=lights[Math.round(114*h+253*w)%lights.length];const points=(d,r,z)=>[v(-r,d,z),...Array.from({length:7},(_,i)=>radial(o,PI*(i/6-.5),r,z)),v(r,d,z)];m.fan(points(0,a,0),gate?chalice:timber,WOOD);m.fan(points(.03,a*.756,.014),lit?light:chalice,lit?GLOW:GLAZE);m.tube(points(0,a,.023),w*.069,gate?gold:"996137",METAL,4);if(!gate){m.box(v(0,.033,.024),[w*1.22,.034,.079],dust,CHALK);if(lit){strut(m,v(0,.011,.029),v(0,h+a,.029),.013,brass,METAL,4);strut(m,v(-a,h*.839,.03),v(a,h*.839,.03),.009,brass,METAL,4)}}}function cross(m,p2,w){const v=local(p2);strut(m,v(0,0),v(0,w*1.17),.016,gold,METAL,5);strut(m,v(-.336*w,.708*w),v(.336*w,.708*w),.015,gilt,METAL,5);jewel(m,v(0,w*.71,.024),.023,.041,gilt)}function cupola(m,r,p2,w,h,precious=true){const n=14;const profile=[[0,1.08],[.084,1.219],[.214,1.11],[.416,.998],[.712,.7],[.914,.27],[.998,.064]];const shape=profile.map(([u,f])=>[u*h,f*w]);m.lathe(p2,shape,(j,i)=>j<2?j?gold:brass:precious?i%2?"c18833":"eba93c":i%2?"8d221a":"bc431e",METAL,n,0,.254);for(let i=0;i<7;i++){const a=TAU*i/7;m.tube(shape.map(([y,x])=>arc(p2,a,x+.011,y)),.012,gilt,METAL,4)}m.oval(shift(p2,0,h),[.044,.051,.041],gilt,METAL,6,3);cross(m,shift(p2,0,h),min(.32,h*.491))}function watch(m,r,p2,w,h,gilded){const v=local(p2);m.lathe(p2,[[0,w],[.078,w*1.077],[.238,w],[h*.83,w],[h*.851,w*1.143],[h*.902,w*1.097],[h,w]],(j,i)=>j===4?"b9a68c":r.pick(masonry),CHALK,10,PI/10);for(let i=0;i<5;i++){const a=-TAU*i/10+.2*TAU;const c=new Forge;window(c,zero,.417*w,.376*h,i%3===0);m.stamp(c,arc(p2,a,w*.956,h*.347),a)}m.lathe(v(0,h-.049),[[0,w*1.063],[.056,w*1.165]],gold,METAL,10);cupola(m,r,v(0,h),w,h*.446,gilded)}function roof(m,r,p2,w,d,c){const H=w*.58;const v=local(p2);for(const s of sides){const pt2=(t,z,y=0)=>v(w*t*s,H*(1-t)+y,d*z);m.quad(pt2(0,-1),pt2(1,-1),pt2(1,1),pt2(0,1),c,ENAMEL);for(let i=0;i<=7;i++){const z=(i/7-.5)*2;strut(m,pt2(0,z,.019),pt2(1,z,.021),i===7?.027:.014,i%3?timber:brass,WOOD,4)}strut(m,pt2(1,-1),pt2(1,1),.036,oak,WOOD,4);strut(m,pt2(1,1),pt2(0,1),.026,gold,METAL,4)}strut(m,v(0,H,-d),v(0,H,d),.043,timber,WOOD,4)}function hall(m,r,p2,w=1.42,d=1.053,h=1.21,c=teal,style=0){const v=local(p2);m.box(v(0,h*.5),[w,h,d],r.pick(masonry),CHALK);m.box(v(0,.062),[w+.083,.132,d+.094],r.pick(rock2),CHALK);m.box(v(0,h-.114),[w+.034,.037,d+.037],brass,METAL);const gable=r.pick(masonry);for(const a of sides)m.tri(v(-w*.5,h,d*.5*a),v(0,h+w*.291+.066,d*.5*a),v(w*.5,h,d*.5*a),gable,CHALK);roof(m,r,v(0,h+.062),w*.603,d*.592,c);for(const s of sides){m.box(v(s*.458*w,h*.5,d*.5),[.064,h,.066],timber,WOOD);if(style!==2){const b=new Forge;window(b,zero,min(.184,d*.24),h*.431,s===1);m.stamp(b,v(s*(w*.5+.013),h*.237),s*PI/2)}}if(style===1){m.box(v(.083*w,.549*h,.5*d),[w*.631,h*.899,.035],timber,WOOD);window(m,v(0,.107,.5*d+.023),w*.393,.448*h,true,true);m.box(v(0,.122,.5*d+.099),[w*.587,.133,.227],rock2[1],CHALK)}else{const n=w>1.3?3:2;for(let i=0;i<n;i++){const x=(i-(n-1)*.5)*.775*w/n;window(m,v(x,.247*h,d*.5+.01),min(.237,w*.574/n),h*.361,r()>.163)}}if(style===2){m.box(v(0,h-.04,d*.694),[w*1.09,.098,d*.48],oak,WOOD);for(const s of sides)strut(m,v(s*w*.456,.04,d*.87),v(s*w*.456,h,d*.87),.038,timber,WOOD,4)}jewel(m,v(0,h+.109,.5*d+.039),w*.042,w*.062,gold)}function home(m,r,p2,yaw=0,k=1,style=0){const b=new Forge;hall(b,r,zero,r(1.05,1.53),r(.92,1.114),r(.922,1.199),r.pick(roofs),style);m.stamp(b,p2,yaw,k)}function pennant(m,p2,w,h,c=red){const v=local(p2);const edge=(x,t)=>v(w*x,-t*(h-.358*h*(.5-Math.abs(x))),.076*sin(4*x+t*2)+.052*t);for(let i=0;i<6;i++)for(let j=0;j<4;j++){const a=i/6-.5,b=a+.16667,u=j/4,l=u+.25;m.quad(edge(a,u),edge(b,u),edge(b,l),edge(a,l),i===0||i===5?tint(c,.712):c,CLOTH)}for(const s of sides){strut(m,edge(s*.5,.014),edge(s*.5,.996),.026,gold,METAL,4);strut(m,edge(s*.5,.995),edge(0,.994),.023,gold,METAL,4)}strut(m,v(0,-h*.196,.131),v(0,-h*.716,.168),.022,gilt,METAL,5);strut(m,v(-w*.242,-h*.364,.173),v(w*.242,-h*.364,.173),.018,gilt,METAL,4);star(m,v(0,-h*.367,.184),w*.159,gold,gilt,4);strut(m,v(-w*.636,0,.026),v(w*.636,0,.026),.029,brass,METAL,5)}function worker(m,r,p2,h=.303){const c=r.pick(coat),v=(x,y,z=0)=>shift(p2,x*h,y*h,z*h);const w=h*.094;for(const s of sides)m.rod(v(.094*s,0),v(.063*s,.451),w*.437,w*.604,chalice,WOOD,5);m.lathe(p2,[[h*.251,w*1.726],[h*.61,w*1.24],[h*.755,w*1.93],[h*.809,w*.89]],c,CLOTH,6);m.oval(v(0,.901),[w*.89,w*1.19,w*.958],"c18c63",CHALK,6,3);m.oval(v(0,.958,-.009),[w*.976,w*.827,w*1.064],r.pick(timberTint),WOOD,6,3);for(const s of sides)m.rod(v(.134*s,.741),v(.184*s,.446,.09),w*.452,w*.282,c,CLOTH,4,false)}function crate(m,r,p2,w){const u=(x,y,z)=>shift(p2,x*w,y*w,z*w);m.box(u(0,.44,0),[w,.872*w,.931*w],r.pick(timberTint),WOOD);for(const s of sides){m.box(u(0,.176,.454*s),[1.077*w,w*.123,w*.102],brass,METAL);m.box(u(0,.766,.454*s),[1.077*w,w*.123,w*.102],oak,WOOD);strut(m,u(-.452,.109,.514*s),u(.437,.768,.514*s),w*.082,"bd8043",WOOD,4);strut(m,u(.46*s,.02,.499),u(.46*s,.882,.499),w*.093,timber,WOOD,4)}}function terraceLoot(m,r,p2,w,n=3){for(let i=0;i<n;i++)crate(m,r,shift(p2,i*w*1.081,0,.108*sin(i*1.621)),w);if(n>=2)crate(m,r,shift(p2,w*.847,w*.87,.048),w*.783)}function crane(m,r,p2,h=1){const v=(x,y,z=0)=>shift(p2,x*h,y*h,z*h);m.box(v(0,.073),[.534*h,.146*h,.397*h],timber,WOOD);strut(m,v(0,.108),v(0,1.032),h*.071,timber,WOOD,4);strut(m,v(-.184,.321),v(.854,1.214),h*.067,oak,WOOD,4);strut(m,v(.048,.116),v(.44,.872),h*.042,oak,WOOD,4);for(const[x,y,z,w]of[[0,.261,.137,.134],[.824,1.179,.092,.073]]){m.rod(v(x,y,-z),v(x,y,z),w*h,w*h,timber,WOOD,9);stud(m,v(x,y,z),w*h*.495,gold)}for(const s of sides){strut(m,v(.015,.371,.12*s),v(.831,1.246,.073*s),.012,brass,WOOD,4);strut(m,v(.831,1.246,.073*s),v(.872,.633,.073*s),.01,timber,WOOD,4)}m.box(v(.869,.511),[h*.287,h*.194,h*.226],r.pick(masonry),CHALK)}function terrace(m,r,p2,w,d){bluff(m,r,shift(p2,0,-.076),w,d,p2[1]+.745,10);slab(m,r,p2,w*.948,d*.953,.231,r.pick(masonry),0,.072,CHALK);const n=Math.max(2,Math.round(w/.621));for(let i=0;i<n;i++){const q=shift(p2,((i+.5)/n-.5)*w*.919,r(-.651,-.187),d*.424);bluff(m,r,q,r(.756,1.255)*w/n,.425,q[1]+r(.219,.742),6)}}function gantry(m,r,p2,w,h){const v=local(p2),n=Math.ceil(h/.688);for(const side of sides)for(const d of sides)strut(m,v(side*w*.5,0,d*.288),v(side*w*.5,h+.157,d*.288),.034,timber,WOOD,4);for(let i=0;i<=n;i++){const a=i*h/n;m.box(v(0,a),[w+.162,.041,.717],r.pick(timberTint),WOOD);strut(m,v(-w*.5,a+.114,.288),v(w*.5,a+.114,.288),.014,oak,WOOD,4);if(!i)continue;const s=i%2?1:-1;for(let j=0;j<6;j++){const k=j/6;m.box(v(w*s*(k-.391),a+(k-1)*h/n),[w*.197,.038,.311],r.pick(timberTint),WOOD)}strut(m,v(w*-.5*s,a-h/n+.162,.211),v(w*.5*s,a+.162,.211),.017,brass,METAL,5);strut(m,v(w*-.5*s,a-h/n,.04),v(w*.5*s,a,.04),.026,timber,WOOD,4);if(i%2!==0)worker(m,r,v(-w*.326,a,.144),.237)}}function stairs(m,a,b,w,n=11){const yaw=Math.atan2(b[0]-a[0],b[2]-a[2]);const d=Math.hypot(b[0]-a[0],b[2]-a[2]);for(let i=0;i<n;i++){const p2=lerp(a,b,(i+.5)/n);m.box(shift(p2,0,-.086),[w,.192,d/n+.013],i%2?"f0e2d0":"d7cdba",CHALK,yaw)}for(const s of sides){const u=spin([w*.48*s,.094,0],yaw);strut(m,add(a,u),add(b,u),.035,bone,CHALK,4)}}function church(m,r,p2,w){const v=(x,y,z=0)=>shift(p2,w*x,w*y,w*z);m.box(v(0,.623),[w*2.186,w*1.25,w],bone,CHALK);m.box(v(0,1.207),[w*2.387,w*.131,w*1.134],red,ENAMEL);for(const s of sides)watch(m,r,v(s*.946,.962),w*.272,w*.911,false);for(let i=-2;i<=2;i++)window(m,v(.374*i,.054,.521),w*.263,w*.783,false,true);watch(m,r,v(0,1.113),w*.54,w*1.143,true)}function channel(m,r){m.lathe([-.794,0,1.481],[[-.61,1.867,1.344],[.675,1.812,1.294],[1.414,1.731,1.341],[2.216,1.437,1.187],[3.104,1.311,1.328],[3.782,1.136,1.204]],(j,i)=>r.pick(rock2),CHALK,17,.133);const neck=[-.794,3.776,1.481];m.lathe(neck,[[-.227,1.146],[-.068,1.177],[.025,1.081],[.06,1.048]],brass,METAL,28);m.ring(shift(neck,0,.065),.156,1.013,blue,ENAMEL,28);m.ring(shift(neck,0,.07),.898,.957,gold,METAL,28);for(let i=0;i<7;i++){const a=i*TAU/7;strut(m,arc(neck,a,.34,.086),arc(neck,a,.839,.086),.049,gold,METAL,4);m.rod(arc(neck,a,.81,.07),arc(neck,a,.81,.148),.067,.053,gilt,METAL,6)}m.lathe(neck,[[.048,.437],[.094,.446],[.151,.317],[.188,.286]],gold,METAL,14);for(const s of sides){const v=(x,y,z)=>[x*s,y,z];for(let i=0;i<5;i++){const p2=v(2.62+1.273*i,r(1.663,2.733),r(-2.586,-1.582));terrace(m,r,p2,1.936,3.713);bluff(m,r,shift(p2,0,r(.32,1.692),.542),1.42,1.206,3.243,7)}for(let i=0;i<5;i++){const x=(i+.294)*.646,top=1.763-.063*i;m.rod(v(x,-.353,1.059),v(x,top,1.059),.17,.128,pewter,METAL,8);m.rod(v(x,top-.308,1.059),v(x,top-.224,1.059),.174,.183,gold,METAL,8)}}for(const x of[-2.349,-1.287,-.257,.789]){const h=r(1.425,1.996);bluff(m,r,[x,h,2.716],1.137,1.252,h+.451)}}function cuttingFloor(m,r){terrace(m,r,[-3.143,2.244,2.287],3.756,2.276);terrace(m,r,[-4.091,3.224,1.552],2.922,1.927);terrace(m,r,[-5.765,3.84,.546],2.087,1.992);gantry(m,r,[-2.534,2.262,2.831],.516,2.967);gantry(m,r,[-3.187,2.262,2.964],.598,2.083);crane(m,r,[-3.845,3.296,2.214],.927);home(m,r,[-4.66,3.257,1.513],.249,.727,2);for(const[x,z,c]of[[-3.746,2.926,0],[-1.88,2.932,1],[-1.123,2.978,0]]){terrace(m,r,[x,2.267,z],1.069,1.176);home(m,r,[x,2.311,z],-.086,.542,c)}rail(m,r,[-4.771,2.251,3.44],[-1.036,2.251,3.44],.193,8);for(let i=0;i<10;i++)worker(m,r,[-4.575+i*.368,2.268,3.323],r(.233,.33));stairs(m,[-4.952,3.326,2.392],[-3.583,2.283,2.719],.382)}function westernCourt(m,r){terrace(m,r,[-10.614,5.906,-.271],4.398,3.763);terrace(m,r,[-9.267,4.478,.138],2.918,2.284);terrace(m,r,[-8.673,2.967,1.361],2.038,1.847);for(let i=0;i<7;i++){const p2=[-10.274-i*.395,r(1.562,3.847),r(2.139,2.791)];bluff(m,r,p2,r(.789,1.261),1.37,p2[1]+.58)}rail(m,r,[-12.497,5.912,1.441],[-8.701,5.912,1.441],.31,7);archer(m,[-10.982,5.918,1.182],1.466,true);archer(m,[-9.354,5.916,1.075],1.247,false);pennant(m,[-11.845,5.872,1.812],.795,2.188,blue);stairs(m,[-12.617,3.892,2.193],[-11.06,2.127,3.527],.452);lantern(m,[-12.286,5.914,1.187],.374);lantern(m,[-8.724,5.914,1.188],.373);home(m,r,[-8.388,4.493,.921],.086,.679,1);terrace(m,r,[-10.119,2.016,4.269],3.107,1.626);terrace(m,r,[-10.38,1.502,5.939],3.241,1.891);for(let i=0;i<8;i++){const x=-9.593-i*.463,z=6.254+r(.077,2.379),h=r(.937,2.476)+i*.35;bluff(m,r,[x,h,z],r(.782,1.587),r(1.17,2.193),h+.77,7)}stairs(m,[-10.383,2.021,5.083],[-9.437,1.529,5.812],.533,6);crane(m,r,[-11.265,2.034,4.084],1.037);terraceLoot(m,r,[-10.377,2.031,4.714],.349,4);worker(m,r,[-9.971,2.061,4.341],.484);rail(m,r,[-11.774,2.021,4.889],[-10.533,2.021,4.889],.223,3);lantern(m,[-8.814,2.025,4.937],.597);terraceLoot(m,r,[-9.477,1.519,6.226],.419,2);worker(m,r,[-9.786,1.535,5.912],.463);lantern(m,[-9.031,1.506,5.808],.384);trestle(m,r,[-10.83,1.219,7.743],[-9.417,1.219,10.718],.641);crane(m,r,[-9.501,1.234,10.326],1.107);for(let i=0;i<3;i++)worker(m,r,[-10.442+.194*i,1.243,8.666+.467*i],r(.317,.433));for(let i=0;i<8;i++){const h=r(.66,2.169)+.157*i;bluff(m,r,[-9.847-.633*i,h,10.496+r(-1.69,1.694)],r(.669,1.88),r(1.14,2.193),h+.39,7)}}function cypress(m,r,p2,h){const shape=[[.014,.016],[.249,.134],[.573,.112],[.847,.058],[1,.006]];const colors=["385258","1f4542","213f3e","35534c","5a725e","32483a"];m.rod(p2,shift(p2,0,h*.314),.032,.024,timber,WOOD,5);m.lathe(shift(p2,0,.063),shape.map(([y,w])=>[h*y,w*h]),(j,i)=>r.pick(colors),LEAF,7,.114,.211,([x,y,z])=>[x-.044*y*y,y,z+.016*y])}function upperWard(m,r){terrace(m,r,[11.259,5.449,1.262],3.184,2.528);terrace(m,r,[12.263,6.374,-.797],4.24,2.41);church(m,r,[10.953,5.483,1.004],.947);church(m,r,[11.761,6.384,-.706],.802);terrace(m,r,[9.534,4.459,1.336],3.19,2.467);for(let i=0;i<11;i++){const x=8.627+i*.311,h=4.231+.191*i;const p2=[x,h,.107];bluff(m,r,p2,.884,1.264,h+.44);m.rod(p2,shift(p2,0,r(.69,1.333)),.106,.013,"223d3a",LEAF,6)}stairs(m,[9.193,4.487,2.327],[10.649,5.466,2.469],.442);const trees=rng(9931);for(const x of[9.888,10.177,10.43,11.774,12.129,12.413]){cypress(m,trees,[x,5.464,trees(1.256,1.727)],trees(.747,1.218))}for(const x of[8.641,8.898,9.118,9.421,9.592]){cypress(m,trees,[x,4.462,trees(1.322,1.873)],trees(.624,1.131))}for(let i=0;i<5;i++)worker(m,trees,[10.149+i*.371,5.457,2.004],trees(.25,.328));rail(m,trees,[10.783,5.447,2.267],[12.487,5.447,2.267],.166,4);lantern(m,[10.748,5.45,2.221],.179);for(let i=0;i<6;i++){const p2=[3.686+i*1.093,0,.758],v=local(p2);m.box(v(0,1.218),[.234,2.819,.521],r.pick(rock2),CHALK);m.box(v(.53,2.626),[1.144,.112,.632],bone,CHALK);const a=v(.543,2.051,.235);const path=k=>Array.from({length:11},(_,i2)=>radial(a,PI*(i2/10-.5),k));m.join(path(.416),path(.536),r.pick(masonry),CHALK,false);for(const s of sides)m.box(v(s*.023,2.76,.29),[.036,.224,.056],brass,METAL)}}function cliffTown(m,r){for(const[x,y,z,w]of[[6.941,2.713,3.816,.654],[8.264,3.239,4.271,.823],[9.592,3.926,4.434,.776],[10.831,4.711,4.36,.892],[11.764,4.121,6.125,.718]]){terrace(m,r,[x,y,z],w*1.614,2.239);home(m,r,[x,y+.033,z],-.122,w,x>10?1:0);rail(m,r,[x-.64*w,y,z+.92],[x+.61*w,y,z+.92],.193,3);worker(m,r,[x-.437*w,y,z+.761],r(.274,.373));lantern(m,[x+.41*w,y,z+.79],.163)}for(const[x,y,z,w]of[[6.934,3.119,6.317,.651],[7.963,3.312,6.683,.796],[9.27,3.605,6.818,.76],[10.683,3.191,7.68,.874],[8.454,3.417,8.368,.733]]){terrace(m,r,[x,y,z],1.562,1.819);home(m,r,[x,y+.058,z],-.168,w,x>9?2:0)}stairs(m,[9.786,3.282,7.667],[11.425,4.126,6.921],.513);crane(m,r,[10.137,3.208,8.463],.829);stairs(m,[7.053,3.128,7.095],[8.405,3.413,8.037],.493,6);pennant(m,[8.313,3.424,9.43],.539,1.392);terraceLoot(m,r,[9.378,3.616,7.496],.223,3);trestle(m,r,[7.678,3.061,7.681],[10.948,3.061,8.874],.476);for(let i=0;i<5;i++)worker(m,r,[8.127+.466*i,3.077,7.883+.171*i],r(.239,.336));terrace(m,r,[8.306,3.163,9.962],3.418,1.781);for(const x of[7.187,8.467,9.62])home(m,r,[x,3.169,9.712],-.116,x===8.467?.761:.641,x<8?1:0);rail(m,r,[6.858,3.168,10.681],[9.826,3.168,10.681],.199,8);for(let i=0;i<5;i++)worker(m,r,[7.618+i*.374,3.179,10.568],r(.312,.423));pennant(m,[7.61,3.126,10.919],.671,1.46);pennant(m,[9.614,3.915,5.578],.579,1.19);crane(m,r,[6.834,3.202,9.312],1.238);gantry(m,r,[6.34,1.024,4.111],.737,1.711);trestle(m,r,[4.006,2.264,4.431],[6.909,2.264,4.431],.424)}function lowWard(m,r){for(const[x,y,z]of[[6.777,2.61,11.548],[5.902,2.076,12.511],[4.991,1.679,13.815],[4.074,1.287,15.148],[3.371,1.186,16.574]]){terrace(m,r,[x,y,z],1.768,1.722);const last=x<3.6;if(!last)home(m,r,[x,y+.033,z],-.288,.563+.051*cos(4.151*x),x>5?1:2);else{terraceLoot(m,r,[x-.665,y+.031,z],.314,3);crane(m,r,[x+.267,y+.031,z-.382],.882)}if(x>4.5)terraceLoot(m,r,[x+.124,y+.021,z+.494],.209,2);if(x>5.6)lantern(m,[x-.693,y,z+.59],.264);worker(m,r,[x-.497,y+.066,z+.622],.368);if(x>6.1||x>4.2&&x<5.02)pennant(m,[x+.328,y,z+.946],.443,1.07)}trestle(m,r,[3.817,1.298,15.892],[6.655,1.298,15.892],.513);crane(m,r,[4.984,1.314,15.72],.846);for(let i=0;i<3;i++)worker(m,r,[4.565+i*.649,1.314,15.816],r(.286,.338));trestle(m,r,[6.555,1.298,15.889],[7.354,1.298,11.347],.58);stairs(m,[7.355,1.299,11.343],[8.61,3.101,10.642],.371);for(let i=0;i<8;i++){const x=7.613+.39*i,z=11.898+r(.318,2.426),h=r(.516,1.241)+i*.271;bluff(m,r,[x,h,z],r(.542,1.719),r(1.02,1.68),h+.391,7)}terrace(m,r,[9.093,2.058,12.182],2.491,1.42);home(m,r,[9.251,2.08,11.945],-.096,.721,2);pennant(m,[8.236,2.052,12.928],.532,1.227);crane(m,r,[7.997,2.072,12.05],.628);worker(m,r,[8.627,2.072,12.491],.339)}function district(giant,paint){const r=rng(84351),groups=[];const add2=(name,p2,make)=>{const mesh=forge(giant,paint,name,m=>make(m,r));groups.push({mesh,p:p2})};add2("Spillway \xB7 the throat",[-.7,2,1.18],channel);add2("Masons\u2019 floor",[-3.167,3.575,2.944],cuttingFloor);add2("West \xB7 the toll watch",[-9.55,4.62,2.357],westernCourt);add2("East \xB7 the upper chapel",[10.571,5.121,1.924],upperWard);add2("East \xB7 the lamp district",[8.998,4.327,7.157],cliffTown);add2("East \xB7 lower cutting yard",[5.761,2.673,13.243],lowWard);for(const[i,g2]of groups.entries()){if(i===2){g2.mesh.position.set(-.231,-.207,0)}if(i===3){g2.mesh.position.set(.691,.073,-.771)}if(i===4){g2.mesh.position.set(1.411,-.125,-.31)}if(i===5){g2.mesh.position.set(2.232,.026,-.42)}}return groups}var skyVert=`
varying vec3 d;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 d=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}
`;var skyFrag=`
uniform sampler2D grain;
uniform float time;
uniform vec3 eye;
varying vec3 d;
void main(){
 vec2 ray=normalize(d.xz);
 if(dot(eye.xz,ray)>.021)discard;
 float lit=dot(ray,vec2(-.68892,-.72484));
 vec2 p=vec2(dot(ray,vec2(.72484,-.68892))*19.731,d.y);
 vec2 q=vec2(p.x-.513*p.y,p.y);
 vec4 f=texture2D(grain,q*vec2(.042,.12)+vec2(.0031*time,.01));
 vec4 g=texture2D(grain,q*vec2(.109,.246)+.139*f.xy);
 vec4 h=texture2D(grain,q*vec2(.639,.776)+.111*g.xy);
 float n=.461*f.r+.319*g.r+.22*h.g;
 float cloud=smoothstep(.292,.64,n+.082*f.g);
 float mark=smoothstep(.415,.529,n+.146*(h.g-.549));
 float high=smoothstep(.373,4.271,d.y+2.367*n);
 vec3 c=mix(vec3(.64,.705,.744),vec3(.094,.205,.251),high);
 c+=vec3(.827,.833,.762)*(.191*cloud+.114*mark+.145*n);
 float gap=q.x-5.144;
 float v=exp(-abs(gap)*.372)*smoothstep(-.21,.66,lit);
 float brush=.761+f.g*.156+h.b*.143;
 float shaft=smoothstep(.311,.735,texture2D(grain,vec2(q.x*.188,q.y*.012)).g);
 c+=(.639*v+.248*v*shaft)*vec3(.865,.856,.679);
 c+=(.388*v+.074)*vec3(.438,.278,.091)*smoothstep(.415,.829,h.r+g.g*f.g);
 c*=brush;
 c*=mix(vec3(1.),vec3(.229,.39,.472),smoothstep(8.,30.,d.y));
 gl_FragColor=vec4(c,0.);
}
`;function range(m,r,near){const stone=near?["364356","334761","535960","4a4358","384463"]:["546577","586176","685e6b","6d6371","657081","696d7e"];const pale=["d5c6b6","e0d1bf","d6c1a8","d6cdbd","e5d6be","b0afbb"];const n=near?242:434,layers=near?6:9,rings=[];const profile=t=>{const q=t-.738-PI;const edge=sin(q)**2;const tooth=.403*sin(t*12)+.226*sin(t*31)+.197*cos(t*51)+.118*sin(t*97);const folds=1-Math.abs(cos(t*13+.49*sin(t*16)));return(near?2.583:4.326)+2.784*edge+.746*folds+tooth};for(let i=0;i<n;i++){const t=(i+r(-.162,.159))*TAU/n,h=profile(t)+r(-.119,.114);const z=(near?15.469:18.202)+.482*sin(t*8)+.433*sin(t*21)+r(-.177,.194);const wind=.1*sin(t*4)+.034*cos(t*19);const ridge=.302*sin(t*61)+.115*sin(t*133)+.1*cos(t*12);const row=[];for(let j=0;j<=layers;j++){const k=j/layers,d=1-k,shift2=sin(d*PI);const v=t+d*wind+.0033*r(-1,1)*shift2;const a=z-d*2.749+(ridge+.186*r(-1,1))*shift2;const y=h*k-.48*d+(.086*r(-1,1)+.847*ridge)*shift2;row.push(arc(zero,v,a,y))}rings.push(row)}for(let i=0;i<n;i++){const a=rings[i],b=rings[(i+1)%n];const c=r.pick(stone),snow=r.pick(pale);const sunlight=profile((i+1)*TAU/n)>profile(i*TAU/n);for(let j=0;j<layers;j++){const f=(sunlight?.799:1.027)*r(.844,1.128);const snowline=layers-(sunlight?1:2);m.tri(a[j],a[j+1],b[j],tint(c,f),PEAK);m.tri(b[j],b[j+1],a[j+1],tint(c,f*r(.734,1.084)),PEAK);if(j>=snowline&&r()<.86){const c2=lerp(a[j+1],b[j+1],r(.374,.976));const d=lerp(a[j],a[j+1],r(.058,.746));const pull=v=>[v[0]*.997,v[1]+.014,v[2]*.997];m.tri(pull(d),pull(c2),pull(a[j+1]),snow,PEAK)}}if(!near){const top=a[layers],tip=shift(top,r(-.042,.059),r(.018,.091),r(-.048,.041));m.tri(tip,b[layers],a[layers-1],r.pick(pale),PEAK)}}}function peaks(m){const r=rng(88137);range(m,r,false);range(m,r,true)}function chalkDust(art){const r=rng(5026),v=[],j=[];for(let i=0;i<364;i++){v.push(r(-10.247,9),r(.861,9.426),r(-8.953,3.784));j.push(r(0,TAU),r(.316,1),r(.248,1))}const geo=new In;geo.setAttribute("position",new wn(v,3));geo.setAttribute("phase",new wn(j,3));const u={seconds:{value:0},pixels:art.u.viewport,flurry:{value:0}};const mat=new Yn({uniforms:u,transparent:true,depthWrite:false,blending:g,vertexShader:`
  uniform float seconds,flurry;
  uniform vec2 pixels;
  attribute vec3 phase;
  varying float alpha;
  void main(){
   vec3 p=position;
   float t=seconds*phase.y;
   p.y=mod(p.y-.116*t,9.)+.476;
   p.x+=.396*sin(.516*t+phase.x)+.131*sin(phase.x*7.173+.753*t);
   p.z+=.235*cos(.53*t+phase.x);
   float vis=sin(t*1.291+phase.x)*.5+.5;
   alpha=phase.z*(.293+flurry*.548)*vis;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   gl_PointSize=clamp(phase.z*phase.z*pixels.x/352.,1.24,6.531);
  }
 `,fragmentShader:`
  varying float alpha;
  void main(){
   vec2 q=2.*gl_PointCoord-1.;
   gl_FragColor=vec4(1.,.876,.624,alpha*(1.-smoothstep(.08,.99,length(q))));
  }
 `});const points=new Xo(geo,mat);points.name="Quarry dust";points.renderOrder=10;points.frustumCulled=false;art.hidden.add(points);return(time,reduce,state)=>{points.visible=!reduce;u.seconds.value=time;u.flurry.value=state.action==="boss"?sin(PI*(state.progress||0)):0}}function weather(art,paint){forge(art.hidden,paint,"The chalk ranges",peaks);if(!art.u?.grain)return()=>{};const uniforms={grain:art.u.grain,time:{value:0},eye:art.u.eye};const sky=new Un(new Ch(21.3,21.3,68,64,1,true),new Yn({side:p,uniforms,vertexShader:skyVert,fragmentShader:skyFrag}));sky.name="The thaw \xB7 white shafts";sky.position.y=31.75;art.hidden.add(sky);const dust2=chalkDust(art);return(time,reduce,state)=>{uniforms.time.value=reduce?2.4:time;dust2(time,reduce,state)}}function calcite(){const n=384,r=rng(628815),data=new Uint8Array(4*n*n);const dab=(x,y,k,h)=>{const o=4*((Math.round(y)+4*n)%n*n+(Math.round(x)+4*n)%n);data[o]=Math.max(data[o],k*255);data[o+1]=Math.max(data[o+1],h*255)};function vein(x,y,a,len,w,depth=0){const count=Math.ceil(len/8);let u=a;for(let i=0;i<count;i++){u+=r(-.63,.63)+(a-u)*.341;const q=sin(u),p2=cos(u),d=Math.ceil(r(5,13));const width=w*(1-.5*i/count)*r(.44,1);if(depth<2&&r()<.206)vein(x,y,u+(r()<.5?1:-1)*r(.51,1.31),len*r(.17,.56),w*.61,depth+1);for(let j=0;j<d;j++){x+=p2;y+=q;dab(x,y,width,0);dab(x-q,y+p2,0,width)}}}for(let i=0;i<32;i++)vein(r(0,n),r(0,n),r(0,TAU),r(31,157),r(.3,1));const map=new Da(data,n,n);map.wrapS=map.wrapT=pt;map.generateMipmaps=true;map.minFilter=_t;map.magFilter=wt;map.needsUpdate=true;return map}var surface=`
uniform sampler2D grain,atlas,shadowInk,seams;
uniform vec3 sun,eye,flame,spell,energy,horizon;
uniform float clockTime,sea,bias,beacon,reflection;
varying vec3 world,norm,col,brush;
varying vec2 st;
varying float mode;
varying vec4 sunCoord;
float pos(float v){return clamp(v,0.,1.);}
float shadow(vec3 coord,float n){
 vec3 d=coord*.5+.5;
 if(any(greaterThan(abs(d.xy-.5),vec2(.5))))return 1.;
 float test=d.z-.00036-(1.-n)*.00086;
 vec2 k=vec2(1.05,.46)*bias;
 float s=step(test,texture2D(shadowInk,d.xy+k).r)+step(test,texture2D(shadowInk,d.xy-k).r)
  +step(test,texture2D(shadowInk,d.xy+vec2(-k.y,k.x)).r)+step(test,texture2D(shadowInk,d.xy-vec2(-k.y,k.x)).r);
 return mix(s*.25,1.,smoothstep(.48,.50,max(abs(d.x-.5),abs(d.y-.5))));
}
vec3 pigment(vec2 cell,vec2 uv){
 vec2 t=fract(uv*.5)*2.-1.;
 vec2 q=(cell+.976-abs(t)*.952)/vec2(3.,2.);
 vec2 r=sign(t)*vec2(-.952/3.,.952/2.);
 return textureGrad(atlas,vec2(q.x,1.-q.y),dFdx(uv)*r,dFdy(uv)*r).rgb;
}
vec3 lamp(vec3 n,vec3 p,vec3 power){
 vec3 q=p-world;
 float d=dot(q,q);
 return power*(.29+.76*pos(dot(n,q*inversesqrt(d+.0001))))/(1.+1.68*d);
}
void main(){
 if(reflection>.5&&world.y<sea-.015)discard;
 vec3 n=normalize(norm);
 if(dot(n,eye)<0.)n=-n;
 float fres=1.-pos(dot(n,eye));
 float ndl=pos(dot(n,sun)),sunlit=shadow(sunCoord.xyz,ndl);
 vec3 rim=normalize(vec3(.818,.696,-.419));
 vec3 bounce=normalize(vec3(.34,.79,.57));
 float bounceLight=pos(dot(n,bounce));
 float indirect=pos(dot(n,rim));
 vec2 uv=brush.xy;
 vec4 wash=texture2D(grain,uv*.59+vec2(.064,.12));
 float broad=wash.r-.5,tooth=wash.g-.5,fleck=wash.b-.5,edge=wash.a-.5;
 float key=(.081*smoothstep(-.06,.139,ndl+tooth*.153)+.919*ndl)*sunlit;
 float up=pos(n.y);
 vec3 light=vec3(.418,.436,.527)+vec3(.099,.094,.084)*up
  +vec3(.89,.661,.419)*key+vec3(.33,.282,.213)*bounceLight+vec3(.164,.176,.239)*indirect;
 float gloss=pos(dot(n,normalize(sun+eye)));
 float relief=.81;
 vec3 c;
 if(abs(mode-13.)<.25||abs(mode-12.)<.25){
  bool marble=mode>12.5;
  float cool=1.-smoothstep(-.39,.38,n.y+.31*bounceLight+.305*key);
  vec2 q=uv*(marble?vec2(1.179,.969):vec2(.739,.589))+.018*broad;
  vec3 slate=pigment(vec2(2.,1.),q*.553+col.rg*.301);
  float calc=dot(slate,vec3(.26,.65,.09))-.38;
  vec2 chips=texture2D(seams,q*.842).rg;
  float d=.213*broad+.321*tooth+.096*fleck+.569*calc+.472*edge;
  if(!marble)d+=.238*tooth+.114*broad+.505*calc+.691*edge;
  vec3 clay=col*(1.+d);
  float cloud=smoothstep(.625,.85,wash.r+.24*tooth);
  clay=mix(clay,clay*vec3(.82,.719,.65),.571*cloud);
  // A worn surface reflects white and picks up cool violet in the cuts.
  vec3 bounceColor=mix(vec3(.181,.166,.151),vec3(.064,.067,.095),cool);
  c=clay*(light+bounceColor);
  c+=vec3(.108,.105,.115)*up;
  c*=1.-.118*cool;
  c-=max(c-.67,0.)*.747;
  c=mix(c,vec3(.429,.241,.15),chips.x*.738);
  c+=vec3(.311,.286,.259)*chips.y+vec3(.118,.054,.009)*smoothstep(.64,.82,chips.x);
  if(!marble){
   float ochre=smoothstep(.486,.61,wash.g+.139*tooth+.113*tooth);
   float flint=smoothstep(.59,.769,wash.r+.427*wash.g-.089*tooth);
   c+=vec3(.039,.015,-.016)*ochre-vec3(.132,.129,.117)*flint;
   c-=vec3(.215,.164,.125)*smoothstep(.068,.44,chips.r-.197*flint);
  }
  float wet=1.-smoothstep(.018,.878,world.y-sea+tooth*.22);
  vec3 bank=c*vec3(.237,.554,.662)+vec3(.016,.106,.112);
  float caustic=sin(world.z*5.+world.x*4.+world.y*16.+2.14*tooth-clockTime*2.036);
  c=mix(c,bank+vec3(.028,.171,.194)*smoothstep(.519,.971,caustic)*wet,wet);
  c+=vec3(.134,.211,.204)*pow(gloss,12.)*.441;
  relief=1.;
 }else if(mode<.5||abs(mode-7.)<.25){
  bool wood=mode>6.;
  vec3 tile=pigment(wood?vec2(2.,0.):vec2(1.,0.),uv*(wood?vec2(1.489,.481):vec2(.677,.626))+.018*broad+col.rg*1.666);
  float d=dot(tile,vec3(.32,.54,.14))-.287;
  c=col*(.938+d*1.18+.354*tooth+.249*broad+.13*fleck+.66*edge)*light;
  c*=wood?.96:.862;
  c-=max(c-.648,0.)*.716;
  c*=.682+.318*smoothstep(.0,.32,world.y-sea+tooth*.24);
 }else if(mode<1.5){
  float gleam=pow(gloss,36.)*sunlit+.414*pow(pos(dot(n,normalize(eye+rim))),27.);
  float strip=sin(dot(n,vec3(6.,3.,4.))+.84*tooth)*.5+.5;
  float buff=smoothstep(.79,.971,strip)*.172+up*.112;
  float warm=smoothstep(.21,.57,col.r-col.b);
  vec3 base=mix(col,vec3(.402,.208,.079),smoothstep(.173,.38,-tooth-.292*broad-.389*edge)*warm*.622);
  c=base*(light+.124)*(.913+buff+.522*tooth+.242*fleck+.37*broad+.752*edge);
  c+=vec3(1.,.802,.478)*(.461*gleam+.097*pow(strip,10.)+.111*fres*fres);
  c+=vec3(.302,.107,.005)*warm*(.231+.289*sunlit);
  c+=vec3(1.,.871,.504)*smoothstep(.216,.326,tooth+.24*fleck+.41*edge)*(.17+.441*sunlit);
  c-=max(c-.86,0.)*.731;
  relief=.646;
 }else if(mode<2.5){
  c=col*(light+.058)*(1.+tooth*.291+.19*broad);
 }else if(mode<3.5){
  c=col*(1.138+.065*sin(clockTime*5.+world.x*4.));
  relief=0.;
 }else if(abs(mode-11.)<.25){
  float crests=sin(dot(world.xz,vec2(4.122,1.682))-clockTime*2.114);
  c=col*(.672+.164*crests+.21*tooth+.08*sunlit+.155*max(0.,cos(world.z*11.+clockTime*5.)));
  relief=.07;
 }else if(abs(mode-10.)<.25){
  c=col*(light+vec3(.143,.141,.129))*(.921+.183*tooth+.15*fres+.096*broad);
  c+=vec3(.16,.095,.064)*pow(gloss,12.);
  relief=.636;
 }else if(abs(mode-14.)<.25){
  vec4 q=texture2D(grain,uv*.87+vec2(.0,clockTime*.022));
  vec2 cracks=texture2D(seams,uv*.713).rg;
  c=col*(.631+.129*up+.121*bounceLight+.287*q.g+.18*tooth);
  c+=vec3(.129,.326,.421)*(.106+.39*fres+.281*sin(q.x*4.+world.z*1.78-clockTime*1.46));
  c+=vec3(.64,.931,1.)*(cracks.x+.61*cracks.y+.24*pow(gloss,12.));
  relief=.34;
 }else if(abs(mode-16.)<.25){
  if(dot(world.xz,eye.xz)>-6.82*length(eye.xz))discard;
  vec2 slope=vec2(dot(world.xz,vec2(.513,-.617))-.296*world.y,world.y);
  vec4 flint=texture2D(grain,slope*vec2(1.354,.487)+vec2(.043,.047)*tooth);
  float chip=smoothstep(.314,.74,flint.r+.48*tooth+.217*fres);
  c=col*(.687+.164*up+.103*key+.154*bounceLight+.194*tooth+.143*broad);
  c+=mix(vec3(-.059,-.04,-.029),vec3(.118,.122,.11),chip);
  c=mix(c,vec3(.308,.386,.477),.331);
  c+=vec3(.273,.216,.139)*smoothstep(.62,.752,flint.a+.219*up+.132*key);
  relief=.6;
 }else if(abs(mode-17.)<.25){
  c=col*(.977+.208*bounceLight+.581*fres*fres);
  c+=vec3(.72,.993,1.)*pow(gloss,31.);
  relief=.07;
 }else{
  c=col*(light+.071)*(1.+.281*tooth+.161*fleck+.188*broad+.326*edge);
  if(abs(mode-15.)<.25)c+=vec3(.161,.144,.171)*pow(gloss,16.);
 }
 c+=vec3(.958,.746,.414)*pow(fres,3.)*sunlit*(.048+.428*key);
 c+=lamp(n,flame,vec3(.566,.279,.075)*beacon)+lamp(n,spell,energy);
 float remote=length(world.xz);
 float mist=smoothstep(8.7,22.,remote)*.367+smoothstep(20.,36.,remote)*.528;
 vec3 air=mix(vec3(.754,.753,.751),vec3(.367,.529,.656),smoothstep(2.,16.,world.y));
 gl_FragColor=vec4(mix(c,air,mist),reflection>.5?1.:relief);
}
`;function quarryPaint(art){if(!art.paint?.vertexShader)return art.paint;return new Yn({vertexShader:art.paint.vertexShader,fragmentShader:surface,uniforms:{...art.u,seams:{value:calcite()}},side:p})}var quarry=[0,3.396,.536];var timing=([x,y,z])=>clamp(.085+.052*Math.hypot(x*1.4,(y-3.4)*1.7,z-.55)+.027*sin(4*x+z),.072,.84);function panes(mesh,origin){const{position,surface:surface2,pigment}=mesh.geometry.attributes;const panes2=[];pigment.setUsage(Ai);for(let i=0;i<surface2.count;){if(surface2.getX(i)!==GLOW){pigment.setXYZ(i,pigment.getX(i)*.39,pigment.getY(i)*.48,pigment.getZ(i)*.694);i++;continue}const start=i,lo=[Infinity,Infinity,Infinity],hi=lo.map(n=>-n);while(i<surface2.count&&surface2.getX(i)===GLOW){for(let j=0;j<3;j++){const q=position.array[i*3+j]+origin[j];lo[j]=Math.min(lo[j],q);hi[j]=Math.max(hi[j],q)}i++}const point=lo.map((n,j)=>(n+hi[j])*.5);const original=pigment.array.slice(start*3,i*3);panes2.push({point,at:timing(point),start:start*3,original,previous:-1})}const update=t=>{let changed=false;for(const pane of panes2){const{at,original,start}=pane;const k=smooth(at,at+.074,t);if(k===pane.previous)continue;pane.previous=k;const warmth=1.27+.66*sin(PI*k);for(let j=0;j<original.length;j++)pigment.array[start+j]=mix([.031,.063,.11][j%3],original[j]*warmth,k);pigment.addUpdateRange(start,original.length);changed=true}if(changed)pigment.needsUpdate=true};return{panes:panes2,update}}function halos(parent,all,size){const geo=new In;geo.setAttribute("position",new wn(all.flatMap(({point})=>point),3));geo.setAttribute("ignition",new wn(all.map(o=>o.at),1));const progress={value:0},width={value:1};const material=new Yn({transparent:true,depthWrite:false,blending:g,uniforms:{progress,width,pixels:size},vertexShader:`
   attribute float ignition;
   uniform float progress,width;
   uniform vec2 pixels;
   varying float power;
   void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    pos.z+=.078;
    float lit=smoothstep(ignition,ignition+.074,progress);
    power=lit*(1.-.51*smoothstep(ignition+.086,ignition+.19,progress));
    gl_Position=projectionMatrix*pos;
    gl_PointSize=clamp(.64*pixels.x/width,4.,182.);
   }
  `,fragmentShader:`
   varying float power;
   void main(){
    vec2 p=2.*gl_PointCoord-1.;
    float q=dot(p,p);
    vec3 c=vec3(1.,.415,.117)*exp(-5.73*q)+vec3(.84,.651,.173)*exp(-38.*q);
    gl_FragColor=vec4(c,power*.541);
   }
  `});const glow=new Xo(geo,material);glow.renderOrder=11;glow.name="Replies in the dark";glow.frustumCulled=false;parent.add(glow);return(t,span)=>{progress.value=t;width.value=span}}function tender(art,parent,point,colour,yaw){const base=group(parent,point),body=new Forge,wool="41222c";base.name="Lamplighter";base.rotation.y=yaw;for(const s of[-1,1])body.rod([s*.033,0,0],[s*.026,.181,0],.018,.026,wool,CLOTH,7);body.lathe(zero,[[.088,.071,.061],[.189,.047,.044],[.262,.061,.041],[.288,.038]],colour,CLOTH,10);body.lathe(zero,[[.174,.051,.05],[.186,.051,.05]],brass,METAL,9);body.oval([0,.316,.009],[.037,.048,.044],"c18060",SKIN,10,6);body.oval([0,.338,-.003],[.046,.037,.056],wool,CLOTH,9,6);body.rod([-.052,.256,0],[-.082,.167,.052],.022,.018,colour,CLOTH,8);body.bake(base,art.paint);const arm=group(base,[.053,.261,0]),sleeve=new Forge;sleeve.rod(zero,[.022,.014,.078],.025,.021,colour,CLOTH,8);sleeve.rod([.022,.014,.078],[.01,.078,.156],.021,.015,colour,CLOTH,7);sleeve.oval([.01,.078,.156],[.016,.019,.021],"c18060",SKIN,8,4);sleeve.bake(arm,art.paint);const taper=group(arm,[.01,.078,.156]),wax=new Forge;wax.rod([0,-.033,0],[0,.079,0],.008,.007,"f9dca4",WOOD,8);wax.rod([0,.008,0],[0,.021,0],.021,.022,gilt,METAL,10);wax.oval([0,.104,0],[.012,.029,.012],"ffad24",GLOW,8,4);wax.oval([0,.096,.004],[.009,.017,.009],"fffaac",GLOW,7,4);wax.bake(taper,art.paint);const at=timing(point);return(t,time)=>{const lift=smooth(at-.099,at+.018,t)*(1-smooth(at+.103,at+.315,t));base.rotation.x=.066*lift;arm.rotation.x=.834-1.076*lift;taper.rotation.x=-arm.rotation.x-base.rotation.x+.048*sin(7.17*time+yaw)}}function lampDistrict(art){const root=group(art.solids),sky=group(art.hidden),paint=quarryPaint(art);root.name="The lamp district \xB7 the chalk basin";const town=group(root,[-9.878,0,-9.402]);const wards=district(town,paint),clusters=[];for(const[i,{mesh}]of wards.entries()){if(i<3){town.remove(mesh);mesh.geometry.dispose();continue}const offset=town.position.clone().add(mesh.position).toArray();clusters.push(panes(mesh,offset))}const lights2=clusters.flatMap(c=>c.panes);const glint=halos(sky,lights2,art.u.viewport);const air=weather({...art,hidden:sky},paint);const locals=[tender(art,root,[-.132,3.044,.625],"bc471b",PI-.17),tender(art,root,[-1.357,3.044,.554],"147075",PI-.21),tender(art,root,[1.053,3.044,.561],"772144",PI-.167),tender(art,root,[.702,3.476,-2.028],"775428",PI+.24),tender(art,root,[.641,3.801,-4.166],"813323",PI+.166)];function update(time,t,view,reduce){const{u}=art;u.climate.value=6;u.night.value=.64;u.veil.value=.034;u.tide.value=0;u.sea.value=.022;u.wake.value.set(-50,-50);u.horizon.value.set(.13,.18,.29);u.deepTint.value.set(.014,.054,.112);u.shoalTint.value.set(.049,.243,.284);u.flame.value.set(...shift(quarry,0,0,.14));u.beacon.value=.08+smooth(.08,.21,t)*.83;for(const cluster of clusters)cluster.update(t);for(const local2 of locals)local2(t,time);glint(t,view.span);air(time,reduce,{})}return{anchors:{quarry},root,sky,update,lights:lights2}}export{lampDistrict};
