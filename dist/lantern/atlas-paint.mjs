import {illuminations} from '../shrine/cartography.mjs';
import {goldLeaf} from './atlas-ink.mjs';

// Fit the full encounter paintings into the atlas coordinate system. Keep
// their aspect ratio, align each seal to its landmark and soften the join
// along the mountain saddles. Hard limits protect the gilded outer border.
function district(key,x,y,w,[cx,cy,rx,ry,core],feather,[left=62,top=62,right=1610,bottom=878]=[]){
 const h=w*941/1672,[l,t,r,b]=feather;
 const west=Math.max(x,left),east=Math.min(x+w,right);
 const north=Math.max(y,top),south=Math.min(y+h,bottom);
 const pct=(step,size)=>100*step/size+'%';
 const span=(direction,size,start,a,end,b)=>'linear-gradient(to '+direction+
  ',transparent '+pct(start,size)+',black '+pct(start+a,size)+',black '+pct(end-b,size)+',transparent '+pct(end,size)+')';
 const mask=[span('right',w,west-x,l,east-x,r),span('bottom',h,north-y,t,south-y,b),
  'radial-gradient(ellipse '+pct(rx,w)+' '+pct(ry,h)+' at '+pct(cx-x,w)+' '+pct(cy-y,h)+',black '+core+'%,transparent 100%)'].join(',');
 const x0=Math.max(west,cx-rx),y0=Math.max(north,cy-ry);
 const extent=[x0,y0,Math.min(east,cx+rx)-x0,Math.min(south,cy+ry)-y0];
 return {key,src:new URL('./art/'+key+'.webp',import.meta.url).href,rect:[x,y,w,h],extent,feather,mask};
}

// Roads, seals and cloud boundaries are inked on the 1672 × 941 paintings.
// The label hangs below each landmark so the camera can keep its art clear.
const ward={
 src:new URL('./art/ward.webp',import.meta.url).href,
 panels:[
  district('stormlift',69,62,915,[419,154,428,316,75],[36,4,36,55]),
  district('quarry',20,445,863,[340,724,404,308,85],[8,43,65,21]),
  district('rimeway',715,433,867,[1475,637,406,345,82],[45,22,55,50])
  // Lantern Gate has no close-up: firebird.webp is a different scene from
  // the wheel and towers on ward.webp, so the master stays while zooming.
 ],
 // Keep both masons' haloes and the village visible at the first stop.
 // The later stops need room for the domes, pulleys and the phoenix.
 bounds:{
  quarry:[138,386,865,842],rimeway:[1120,429,1535,823],
  stormlift:[205,45,674,419],firebird:[960,43,1578,482]
 },
 seals:[[354,725],[811,510],[1300,551],[449,289],[1256,315]],
 labels:[[348,778],[795,576],[1321,735],[449,372],[1258,435]],
 roads:[
  [[389,780],[437,780],[480,764],[517,736],[537,709],[560,678],[591,663],[625,658],[647,656],[664,637],[683,621],[711,609],[726,582],[763,564]],
  [[807,560],[823,567],[813,583],[835,605],[887,625],[975,637],[1043,639],[1116,635],[1174,626],[1225,610],[1254,589],[1277,581]],
  [[975,630],[908,624],[837,604],[812,583],[817,572],[763,572],[697,558],[657,540],[636,513],[651,481],[678,455],[659,440],[634,425],[625,406],[632,391],[648,381],[663,372],[640,338],[582,314],[544,273],[539,224],[495,232],[456,236]],
  [[652,448],[630,427],[623,404],[637,388],[671,377],[722,372],[776,370],[817,368],[834,360],[833,339],[849,325],[885,320],[917,317],[950,311]]
 ],
 lifts:[[841,598,905],[723,421,866],[937,327,824]],
 light:wardLight
};
const dam={
 src:new URL('./art/dam.webp',import.meta.url).href,
 panels:[
  district('rampart',41,438,802,[293,739,476,370,78],[19,31,43,19],[62,62,753]),
  district('seedvault',541,281,1088,[1518,460,573,462,82],[52,17,29,79]),
  district('daybreak',426,62,744,[798,235,406,276,75],[67,7,74,89])
 ],
 bounds:{
  rampart:[212,398,994,851],seedvault:[1085,278,1558,727],
  daybreak:[516,40,1070,431]
 },
 seals:[[584,651],[960,464],[1320,507],[800,183]],
 labels:[[449,755],[938,545],[1320,659],[800,373]],
 roads:[
  [[630,647],[695,639],[747,633],[797,626],[860,613],[897,595],[907,580],[896,562],[868,552],[828,537],[804,527],[807,512],[836,501],[881,491],[927,486]],
  [[974,487],[1003,488],[1038,502],[1072,521],[1107,533],[1157,532],[1193,519],[1243,537],[1274,571]],
  [[1158,432],[1122,412],[1058,409],[983,414],[930,410],[915,398],[932,387],[982,378],[1034,368],[1080,355],[1113,346],[1125,331],[1103,316],[1079,305],[1082,293],[1106,282],[1160,270],[1197,255],[1180,240],[1139,232],[1088,227],[1059,234]]
 ],
 lifts:[[961,509,827],[1006,376,1135]],
 light:damLight
};

// The contours meet at saddles in the rock. Opening a later battle from
// chapter select cuts out just its district, without lighting the whole road.
const ridge='M-18 387 C60 357 119 359 138 392 Q170 376 190 404 C229 391 273 397 284 430 Q323 412 354 443 Q382 431 404 464 C455 452 498 474 488 503 Q529 509 519 545 Q558 540 563 500 C538 461 562 418 603 418 Q587 378 629 365 C640 333 684 328 698 345 Q731 320 761 335 Q806 303 846 332';
const pass=' C867 303 856 262 824 258 Q858 211 819 192 C848 147 823 114 804 112 Q857 44 803 -15';
const summit='M803 -15 Q857 44 804 112 C823 114 848 147 819 192 Q858 211 824 258 C856 262 867 303 846 332';
const orchard=' Q867 301 903 321 C932 304 982 323 980 355 Q1016 363 998 392 C1033 409 1041 436 1024 462';
const coast=' Q1060 444 1084 466 C1113 438 1156 451 1171 467 Q1194 452 1210 470 Q1240 440 1275 455 C1290 421 1322 415 1354 437 Q1369 411 1398 428 C1432 394 1479 403 1497 438 Q1520 413 1545 430 Q1616 376 1692 424';
const ice=' C1051 490 1033 536 1009 540 Q1026 582 990 606 Q1003 649 943 654 C902 645 862 677 878 707 Q837 729 858 762 C809 780 815 828 832 843 Q783 896 817 957';
function wardFog(frozen,storm,fire){
 const west=storm&&!fire?ridge+pass+' H-18 Z':'';
 if(fire)return (storm?ridge:summit)+orchard+(frozen?ice+' H1692':coast)+' V-15 H'+(storm?'-18':'803')+' Z';
 if(!frozen)return west;
 return west+' M1024 462'+ice+' H1692 V424 Q1616 376 1545 430 Q1520 413 1497 438 C1479 403 1432 394 1398 428 Q1369 411 1354 437 C1322 415 1290 421 1275 455 Q1240 440 1210 470 Q1194 452 1171 467 C1156 451 1113 438 1084 466 Q1060 444 1024 462 Z';
}
const valley='M-18 450 Q106 402 155 440 Q187 420 235 454 C295 426 360 441 374 489 Q408 473 430 502 Q480 463 529 483 C553 445 612 456 628 473 Q676 453 716 473 C736 450 754 443 783 452 Q786 418 821 425 C828 387 865 380 885 401 Q931 372 963 396 C981 363 1016 366 1042 382';
const vault=' Q1076 398 1060 421 C1080 438 1067 481 1039 490 Q1066 521 1034 544 C1051 569 1038 602 1009 607 Q1044 642 1005 661 Q1023 683 1000 700 C950 690 911 716 917 744 Q878 754 888 796 C861 796 836 837 857 863 Q810 929 853 957';
function damFog(grain,crown){
 if(crown)return valley+(grain?vault+' H1692':' Q1067 349 1105 351 C1133 311 1176 309 1205 334 Q1215 289 1250 306 C1278 265 1326 268 1350 295 Q1374 266 1413 292 Q1441 263 1464 286 C1505 243 1553 272 1563 302 Q1626 272 1692 314')+' V-16 H-18 Z';
 return grain?'M1042 382'+vault+' H1692 V314 Q1626 272 1563 302 C1553 272 1505 243 1464 286 Q1441 263 1413 292 Q1374 266 1350 295 C1326 268 1278 265 1250 306 Q1215 289 1205 334 C1176 309 1133 311 1105 351 Q1067 349 1042 382 Z':'';
}

const turn=Math.PI*2,phase=x=>x-Math.floor(x);
const quarryLights=[[88,778],[201,779],[344,816],[663,716]],closeQuarryLights=[[195,694],[280,710],[430,742],[590,696]];
const townLights=[[746,526],[807,516],[889,520]];
const liftLights=[[427,293],[461,294]],closeLiftLights=[[425,283],[471,283]];
const fireLights=[[1256,338]],closeFireLights=[[1382,354]];
const iceLights=[[1301,548],[1404,545]],closeIceLights=[[1301,562],[1438,552]];
const bridgeLights=[[120,591],[185,717],[249,638],[324,649],[420,623],[534,612],[620,610],[709,573]];
const closeBridgeLights=[[128,545],[188,646],[269,533],[401,661],[499,659],[584,657],[629,683],[709,573]];
const vaultLights=[[961,470],[1098,572],[1192,506],[1278,549],[1387,542],[1485,503],[801,167]];
const closeVaultLights=[[961,470],[1034,557],[1188,552],[1262,516],[1411,522],[1477,544],[801,167]];
function lamps(t,{glow,fleck},lights){
 for(const [x,y] of lights){
  const k=.64+.19*Math.sin(4.15*t+x)+.16*Math.sin(7.5*t+y);
  glow(x,y,17+k*15,.38+.54*k);fleck(x,y,2.6,'#fff0ae',k);
 }
}
function cascades(t,{grain,segment,fleck},arches){
 for(let i=0;i<grain.length;i++){
  const [a,b,c,d]=grain[i],[x,y,dx,h,w]=arches[i%arches.length];
  const u=phase(t*(.76+.54*a)+b),v=u*(.55+.45*u);
  const px=x+dx*v+(c-.5)*w,py=y+h*v;
  const len=Math.min(3+15*v+5*d,h*(1-v)),fade=Math.sin(Math.PI*u);
  segment(px,py,px+dx*len/h,py+len,.85+1.42*c,'#f2fcfd',fade*.69);
  if(i%2===0)fleck(px+dx*(1-v)+u*11,y+h-(7+10*c)*fade,1+d*1.73,'#e2fbff',.66*fade);
 }
}
const spillway=[[651,258,-33,74,37],[723,252,-22,105,42],[800,249,-4,126,49],[870,253,8,111,44],[938,262,20,60,36]];
const cataract=[[1295,588,-15,39,28],[1380,584,-27,41,32],[1317,645,-33,50,64],[1275,706,-46,65,67],[1357,700,-11,113,56]];
// The near painting shows two broad spillways, leaving Mara in a clear
// space between them. The master has five narrow falls across the dam.
const closeFalls=[[689,202,-29,78,43],[706,203,-13,70,21],[910,202,25,78,44],[889,203,12,71,20]];
const closeIce=[[1296,594,-24,42,38],[1421,586,-27,58,33],[1347,623,-39,70,60],[1234,653,-61,112,71],[1316,708,-27,72,65]];
const overview=()=>false;
function wardLight(t,brush,shown=overview){
 const mine=shown('quarry'),ice=shown('rimeway'),lift=shown('stormlift');
 lamps(t,brush,mine?closeQuarryLights:quarryLights);
 lamps(t,brush,townLights);
 lamps(t,brush,lift?closeLiftLights:liftLights);
 lamps(t,brush,shown('firebird')?closeFireLights:fireLights);
 lamps(t,brush,ice?closeIceLights:iceLights);
 cascades(t,brush,ice?closeIce:cataract);
 const {glow,star,fleck,grain}=brush;
 for(let i=0;i<21;i++){
  const [a,b,c,d]=grain[i],u=phase(.33*t+b),fade=Math.sin(Math.PI*u);
  fleck(1254+(a-.5)*(50+110*u)+Math.sin(t*2+d*turn)*9,318-(76+89*c)*u,1+2*c,'#ffe39a',fade*.94);
 }
 const bolt=Math.max(0,Math.sin(1.6*t))**19,y=lift?95:148;
 glow(433,y,75,.2+.58*bolt);star(433,y,7+10*bolt,.33+.64*bolt);
 const cut=Math.max(0,Math.sin(2.1*t))**9;
 star(mine?406:315,651,8+10*cut,.22+.73*cut);
}
function damLight(t,brush,shown=overview){
 lamps(t,brush,shown('rampart')?closeBridgeLights:bridgeLights);
 lamps(t,brush,shown('seedvault')?closeVaultLights:vaultLights);
 cascades(t,brush,shown('daybreak')?closeFalls:spillway);
 const {glow,grain,segment}=brush;
 glow(802,144,106,.31+.14*Math.sin(t*1.8));
 for(let i=0;i<33;i++){
  const [a,b,c,d]=grain[i],u=phase(.43*t+b);
  const x=813+a*449+14*u,y=706+c*128+6*u;
  segment(x,y,x+5+11*d,y-2,.92+1.05*b,i%3?'#ffc16a':'#fff9b6',.68*Math.sin(Math.PI*u));
 }
}

export function paintingFor(act,list,isolated=[]){
 const base=act===5?dam:ward,contour=act===5?damFog:wardFog;
 const sites=list.map(c=>c.id);
 sites.splice(1,0,'town');
 const coords=Object.fromEntries(sites.map((id,i)=>[id,[base.labels[i][0]/1672,base.labels[i][1]/941]]));
 const tide=base.lifts.map((_,level)=>contour(...list.slice(1).map((c,i)=>i>=level&&!isolated.includes(c.id))));
 return {...base,act,rose:false,coords,sites,tide};
}

// The sheet is always below the animated road, opacifying clouds and
// victory seals. At overview scale the original brushwork stands alone.
export function illuminate(world,plate,shown,visibleRoad){
 world.insertAdjacentHTML('beforeend',goldLeaf(plate.act));
 const sheet=world.lastElementChild;
 // Keep the original tracery on its master painting, behind the new
 // district art. Clouds, animated paths and seals stay on top of both.
 world.querySelector('#atlas-plates')?.before(sheet);
 const lights=illuminations(world,{...plate,light:(t,brush)=>plate.light(t,brush,shown)},[],visibleRoad);
 function place(x,y,w,h,options){
  const opacity=Math.min(.86,Math.max(0,(w/Math.min(innerWidth,innerHeight*1672/941)-1)*1.68));
  Object.assign(sheet.style,{display:opacity?'block':'none',opacity,
   width:w+'px',height:h+'px',left:x+'px',top:y+'px'});
  lights.place(x,y,w,h,options);
 }
 return {coords:plate.coords,place,hide(){sheet.style.display='none';lights.hide()}};
}
