import {isV5} from '../v5/film/edition.mjs';
// The leaves of the painted atlas. All marks use the original 1672 by 941
// canvas coordinates. The panel beneath is never sampled or deformed.
const width=1672,height=941,pi=Math.PI,turn=pi*2;
const {sin,cos,min,max}=Math;
const period=t=>t-Math.floor(t);
const honey='#ffc447',cream='#fff0b0',foam='#fffeee';
const sites=['glassfen','town','ford','ferry','archive','kiln','gate','bell'];
// The road starts at the first battle. Only join consecutive available
// locations, never a bookmark on the far side of an undiscovered district.
export function connectedRoad(list,available){
 if(!isV5())return 0;
 let last=0;
 while(last+1<available.length&&available[last+1]===list[last+1])last++;
 return last;
}
export function explored(cleared=[]){
 let end=2;
 if(cleared.includes('glassfen')){
  end++;
  while(end<sites.length&&cleared.includes(sites[end-1]))end++;
 }
 return sites.slice(0,end);
}
const seals=[[259,580],[710,604],[1153,633],[1375,356],[884,333],[326,429],[598,245],[1073,81]];
// The river crosses the road twice. Bridge and stair sections need their
// own tangents; connecting the map markers would cut through the artwork.
const roads=[
 [[362,695],[390,681],[418,677],[449,680],[480,692],[513,711],[540,720]],
 [[813,711],[849,709],[873,702],[905,684],[938,667],[970,660],[1006,661],[1043,669],[1065,668]],
 [[1254,650],[1271,636],[1278,614],[1291,600],[1316,588],[1347,575],[1380,550],[1390,517],[1386,496],[1376,485],[1350,477]],
 [[1252,481],[1228,485],[1199,493],[1167,499],[1136,502],[1101,502],[1073,498],[1052,491],[1035,482],[1014,476],[995,476],[970,481]],
 [[797,485],[754,496],[719,500],[690,495],[660,481],[637,467],[610,450],[581,439],[557,435],[528,440],[488,448],[444,451],[418,448],[395,440]],
 [[385,408],[406,389],[434,378],[469,348],[478,316],[484,307],[503,289],[534,273],[552,270]],
 [[652,270],[668,272],[692,281],[724,283],[757,275],[784,263],[811,255],[831,236],[856,220],[900,205],[919,202]]
];

// Sample once at nearly uniform arclength for the travelling glints.
function inkRoad(points){
 const path=new Path2D(),out=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-2]||points[i-1],b=points[i-1],c=points[i],d=points[i+1]||c;
  const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1]));
  for(let j=0;j<n;j++){
   const k=j/n,k2=k*k,k3=k*k2;
   const at=v=>.5*(2*b[v]+(c[v]-a[v])*k+(2*a[v]-5*b[v]+4*c[v]-d[v])*k2+
     (3*b[v]-a[v]-3*c[v]+d[v])*k3);
   const p=[at(0),at(1)];
   if(out.length)path.lineTo(...p);else path.moveTo(...p);
   out.push(p);
  }
 }
 path.lineTo(...points.at(-1));out.push(points.at(-1));
 return {path,out};
}

const lamps=[[1334,411,1.15],[1375,395,1.31],[1415,414,.95],[1089,648,.88],
 [1241,646,.82],[681,748,.68],[734,744,.64],[526,241,.89],[673,241,.97],[1072,235,1.16],
 [327,458,.89],[283,465,.71],[377,472,.74]];
const fires=[[227,700,17],[348,691,23],[278,397,30],[325,360,40],[373,394,35]];
const wakes=[[461,836,73],[420,605,46],[1158,573,50],[1147,394,52],[1539,375,38],
 [578,804,139],[990,356,127],[1130,727,87],[1063,386,94],[350,618,45]];

// The lower edge of each bank follows the cliffs or the far side of the
// crossing. These paths stop short of the painted border and the wind rose.
const west='M-10 414 C55 412 85 450 89 477 Q146 467 166 497 C202 482 251 486 270 509 Q323 498 344 520 C377 502 424 504 450 526 Q485 510 530 533';
const bend=' C568 509 610 513 638 543 Q685 528 708 548 C759 519 811 546 818 577';
const falls=' C652 365 683 331 734 334 Q755 311 809 313';
const palace=' C843 275 908 275 932 313 Q961 298 1000 333 Q1040 321 1076 345 Q1104 325 1157 338 C1180 309 1236 302 1260 312 Q1312 278 1301 238 Q1330 198 1300 171 Q1328 143 1292 111 Q1313 59 1256 26 L1256 -10';
const tide=[
 west+bend+' Q866 570 878 620 C930 631 937 684 904 714 Q934 744 916 765 C946 783 941 821 923 838 Q967 889 919 952 L1720 953 L1720 -10 L-10 -10 Z',
 west+bend+' Q855 556 878 562 C903 523 960 522 996 549 Q1020 514 1063 532 C1083 510 1133 510 1156 539 Q1182 512 1220 538 C1262 531 1296 561 1290 583 Q1368 583 1374 646 C1449 621 1494 654 1501 703 Q1573 666 1690 714 L1690 -10 L-10 -10 Z',
 west+bend+' Q855 556 878 562 C903 523 960 522 996 549 Q1086 535 1089 474 C1137 460 1140 412 1121 386 Q1161 381 1157 338 C1180 309 1236 302 1260 312 Q1312 278 1301 238 Q1330 198 1300 171 Q1328 143 1292 111 Q1313 59 1256 26 L1256 -10 L-10 -10 Z',
 west+' Q591 526 585 472 Q638 438 621 391'+falls+palace+' L-10 -10 Z',
 'M450 -10 Q492 68 440 118 C475 146 487 209 450 228 Q475 255 447 278 C482 327 521 322 542 350 Q601 372 621 391'+falls+palace+' Z',
 'M847 -10 Q817 61 850 99 C800 105 781 169 804 199 Q781 233 806 259 Q790 287 809 313'+palace+' Z'
];
// Clouds from the gilded margins. The contours are deliberately
// asymmetrical. Long folded tails and spirals point into the prevailing wind.
const mantle=[
 'M-209 23 C-150 19 -159 5 -118 3 C-113 -20 -86 -32 -63 -24 C-58 -77 3 -77 24 -41 C57 -60 87 -42 91 -17 Q126 -22 130 3 C159 3 165 17 216 12 C177 31 130 22 111 33 C76 50 42 21 -10 34 C-77 54 -101 27 -136 29 Q-175 31 -209 23Z',
 'M-202 24 C-139 11 -140 22 -99 1 C-94 -21 -65 -24 -48 -18 C-44 -52 -7 -53 9 -34 C31 -94 112 -68 99 -16 Q124 -24 125 0 C144 -3 156 14 190 6 C156 21 117 18 98 28 C65 50 5 19 -28 34 C-102 49 -88 18 -152 25 Q-180 28 -202 24Z',
 'M-220 26 C-189 5 -171 18 -142 -3 Q-117 -35 -90 -16 C-90 -28 -55 -71 -8 -36 Q6 -51 22 -41 C52 -53 65 -24 58 -16 Q81 -54 111 -21 C143 -40 153 4 216 -2 Q188 5 152 6 Q100 38 62 23 Q23 10 -16 26 C-74 44 -92 19 -135 21 Q-163 17 -220 26Z',
 'M-213 15 C-155 11 -140 -16 -123 -17 Q-111 -42 -88 -35 C-61 -91 34 -67 26 -18 C44 -42 56 -26 59 -19 Q98 -47 118 -6 C151 -7 166 13 206 7 Q150 22 107 14 C63 48 30 10 -29 24 C-70 39 -80 9 -114 15 Q-172 25 -213 15Z'
];
const scrolls=[
 ['M-176 23 C-117 21 -101 9 -92 -5 Q-72 -20 -59 -12 C-58 -44 -36 -63 -10 -54 C16 -45 15 -18 1 -11 C-17 -2 -32 -15 -25 -29 Q-19 -40 -9 -34 Q-4 -28 -11 -25',
  'M21 -34 C48 -53 75 -33 75 -15 C76 12 38 14 37 -6 C37 -20 56 -22 57 -11',
  'M99 -10 C128 -1 98 21 82 20 C22 18 5 3 -33 16 C-64 28 -84 19 -78 6 Q-72 -6 -60 -1 Q-53 4 -61 9',
  'M-136 24 C-89 16 -64 41 -10 25 C28 13 54 35 91 28 Q125 15 166 17'],
 ['M-168 23 Q-114 20 -80 2 C-75 -1 -70 -15 -49 -10 Q-26 -45 -7 -35 Q14 -23 2 -12 Q-12 0 -18 -14 Q-20 -24 -10 -21',
  'M15 -29 C26 -66 66 -72 84 -48 C99 -24 78 2 58 -3 C37 -10 42 -35 57 -37 Q73 -38 71 -25 Q66 -17 61 -26',
  'M90 -3 Q112 -18 114 0 C117 13 96 24 61 18 C24 11 -3 19 -41 22 C-71 30 -79 3 -55 0 Q-44 1 -47 9',
  'M-118 22 C-81 17 -54 38 -15 26 C26 15 54 38 88 26 Q122 11 151 13'],
 ['M-196 19 Q-154 12 -136 -3 Q-121 -22 -94 -6 C-65 -74 26 -38 -24 1 C-47 15 -72 -17 -50 -25 Q-39 -28 -37 -17 L-42 -19',
  'M-14 -15 Q-16 -40 10 -35 Q52 -46 53 -15 C53 6 19 5 21 -10 Q24 -25 36 -20',
  'M49 4 Q67 -33 84 -27 Q107 -21 92 -8 Q78 -2 79 -13 M109 -10 Q123 -26 134 -13 Q152 2 170 0',
  'M-147 13 Q-91 4 -78 12 Q-36 24 -13 14 Q13 1 60 14 Q100 29 150 1'],
 ['M-174 10 Q-138 1 -117 -13 Q-104 -37 -82 -24 C-63 -75 16 -59 17 -20 C17 9 -40 14 -33 -20 C-30 -36 -7 -28 -14 -21',
  'M-79 -12 Q-61 -46 -37 -43 M-113 0 Q-92 -17 -80 -4 Q-58 19 -37 11',
  'M20 -2 Q44 -38 55 -10 Q77 -35 93 -16 Q103 7 82 2 Q79 -7 88 -6 M113 0 Q136 -3 167 9',
  'M-148 12 Q-101 2 -71 13 Q-31 22 3 12 Q32 3 52 13 Q86 24 111 6']
];
const wisps='M-196 35 C-112 26 -90 63 -18 43 C24 30 55 54 93 43 C134 29 166 40 210 23 M-137 46 Q-78 65 -15 49 M10 46 Q75 64 115 42';
// x, y, scale, vertical stretch, roll, pigment, motif
const banks=[
 [121,123,1.22,1.37,-.08,0,1],[506,101,1.25,1.17,.07,1,2],[907,135,1.68,1.49,-.13,0,3],
 [1184,163,1.19,1.24,.09,1,0],[322,203,1.39,.94,-.09,2,0],[631,202,1.05,1.04,.09,1,1],
 [95,273,1.17,1.37,.08,1,3],[941,262,1.64,1.79,-.077,2,2],[1337,288,1.69,1.34,.04,0,1],
 [449,294,1.54,1.74,.07,0,1],[734,350,1.03,.96,-.06,2,3],[1114,380,1.39,1.42,.09,1,0],
 [1589,394,1.19,1.28,-.04,1,3],[187,413,1.5,1.81,-.09,2,2],[538,460,1.65,1.35,.052,1,3],
 [882,454,.91,1.06,-.03,0,1],[1325,492,1.53,1.56,-.05,2,3],[1026,573,1.38,1.51,.1,2,0],
 [1511,606,1.42,1.52,.02,1,2],[1243,686,1.41,1.35,-.06,0,1],[973,777,1.07,1.47,.05,1,3],
 [1532,805,1.86,1.86,.13,2,0],[1160,873,1.49,1.46,-.07,2,2]
];
function leaf(scale){
 const canvas=document.createElement('canvas');
 canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
 const ctx=canvas.getContext('2d');
 ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
 return ctx;
}
export function iconClouds(scale){
 const f=leaf(scale);
 let state=527;
 const rnd=()=>((state=(state*1664525+1013904223)>>>0)/4294967296);
 const wash=f.createLinearGradient(0,0,0,height);
 wash.addColorStop(0,'#1c2335');wash.addColorStop(.4,'#102435');wash.addColorStop(1,'#0e1b28');
 f.fillStyle=wash;f.fillRect(0,0,width,height);
 const pigments=[
  ['#cb9857','#6c5447','#383949','#1d2534'],
  ['#9b8a67','#4c5360','#2b3d4d','#122638'],
  ['#b2a072','#697376','#384f59','#192d3e']
 ];
 const paths=mantle.map(s=>new Path2D(s)),turns=scrolls.map(set=>set.map(s=>new Path2D(s)));
 const wisp=new Path2D(wisps);
 for(const [x,y,s,h,r,t,j] of banks){
  f.save();f.translate(x,y);f.rotate(r);f.scale(s,h);
  const [light,mid,tone,shade]=pigments[t],cloth=f.createLinearGradient(-5,-63,3,42);
  cloth.addColorStop(0,light);cloth.addColorStop(.24,mid);cloth.addColorStop(.62,tone);cloth.addColorStop(1,shade);
  f.fillStyle=cloth;f.fill(paths[j]);
  const thread=(p,c,w)=>{f.strokeStyle=c;f.lineWidth=w;f.stroke(p)};
  thread(paths[j],'#030b1a99',4);
  const gilt=f.createLinearGradient(-137,5,109,-21);
  gilt.addColorStop(0,'#a77946');gilt.addColorStop(.24,'#edc781');gilt.addColorStop(.56,'#9b6838');
  gilt.addColorStop(.76,'#fedb90');gilt.addColorStop(1,'#ae865b');
  thread(paths[j],gilt,1.36);
  for(let i=0;i<4;i++){
   const line=turns[j][i];
   thread(line,'#03102255',4.2);
   thread(line,i===0?'#ffe0a2b8':'#eec37d96',1.08);
   f.save();f.translate(0,3.8);thread(line,'#e1c18955',.76);f.restore();
  }
  thread(wisp,'#e7b46b97',.9);
  f.restore();
 }
 // Broken stipple, scattered gilt flecks and small four-pointed stars.
 for(let i=0;i<1350;i++){
  const x=rnd()*width,y=rnd()*height,r=rnd();
  f.fillStyle=i%2?'#e2af6c':'#fff1c4';f.globalAlpha=.18+.57*r;
  f.fillRect(x,y,1+r*1.1,.64+r*.75);
  if(r<.975)continue;
  const s=2.6+rnd()*3;
  f.beginPath();f.moveTo(x,y-s);f.lineTo(x+.7,y-.7);f.lineTo(x+s*.8,y);f.lineTo(x+.7,y+.7);
  f.lineTo(x,y+s);f.lineTo(x-.7,y+.7);f.lineTo(x-s*.8,y);f.lineTo(x-.7,y-.7);f.closePath();f.fill();
 }
 f.globalAlpha=1;
 const speck=document.createElement('canvas');speck.width=speck.height=160;
 const brush=speck.getContext('2d'),noise=brush.createImageData(160,160);
 for(let i=0;i<noise.data.length;i+=4){
  const pale=rnd()<.42;
  noise.data[i]=pale?249:19;noise.data[i+1]=pale?197:8;noise.data[i+2]=pale?109:2;noise.data[i+3]=rnd()*32;
 }
 brush.putImageData(noise,0,0);f.fillStyle=f.createPattern(speck,'repeat');f.fillRect(0,0,width,height);
 return f.canvas;
}
function veil(texture,stage,scale,tide,windRose,cuts){
 if(!tide[stage])return null;
 const f=leaf(scale),edge=new Path2D(tide[stage]);
 f.save();f.beginPath();f.roundRect(60,58,1551,816,31);f.clip();
 // Soft edges like scumbled tempera, finished with a line of gold.
 f.lineJoin='round';f.fillStyle='#fff';f.fill(edge);
 for(const [w,a] of [[56,.14],[38,.22],[23,.36],[10,.55]]){
  f.globalAlpha=a;f.strokeStyle='#fff';f.lineWidth=w;f.stroke(edge);
 }
 f.globalAlpha=1;f.globalCompositeOperation='source-in';f.drawImage(texture,0,0,width,height);
 f.globalCompositeOperation='source-over';f.lineWidth=7;f.strokeStyle='#c3863a65';f.stroke(edge);
 f.lineWidth=1.65;f.strokeStyle='#f6d692cf';f.stroke(edge);
 f.translate(0,-5);f.lineWidth=1;f.strokeStyle='#cd8f50c0';f.stroke(edge);f.translate(0,5);
 // Etch only the remaining bank. Where an isolated district meets a
 // cleared road, no stroke should cross the already visible painting.
 if(cuts.length){
  f.globalCompositeOperation='source-atop';
  for(const window of cuts){
   f.lineWidth=12;f.strokeStyle='#704027bb';f.stroke(window);
   f.lineWidth=7;f.strokeStyle='#ffdc8d';f.stroke(window);
  }
  f.globalCompositeOperation='destination-out';f.fillStyle='#fff';
  for(const window of cuts)f.fill(window);
 }
 // The river and winter leaves have a painted wind rose in this corner.
 // Later plates carry undiscovered landmarks all the way to the edge.
 if(windRose){
  f.globalCompositeOperation='destination-out';
  const rose=f.createRadialGradient(1475,194,114,1475,194,172);
  rose.addColorStop(0,'#fff');rose.addColorStop(1,'#fff0');f.fillStyle=rose;f.fillRect(1290,10,360,370);
 }
 f.restore();
 return f.canvas;
}

const river={sites,seals,roads,tide,
 lifts:[[810,706,910],[1290,552,745],[1158,467,687],[621,420,890],[419,324,725],[736,268,760]]};
export function illuminations(parent,theme=river,windows=[],visibleRoad=0){
 const third=document.documentElement?.dataset?.campaign==='true';
 const sharpAuto=third&&!(globalThis.navigator?.deviceMemory<4);
 const cuts=windows.map(d=>new Path2D(d));
 const {sites,seals,roads,tide,lifts}=theme;
 const windRose=theme.rose!==false;
 const plate=document.createElement('canvas');
 plate.setAttribute('aria-hidden','true');
 Object.assign(plate.style,{position:'absolute',top:'0',left:'0',pointerEvents:'none',display:'none'});
 parent.append(plate);
 const g=plate.getContext('2d',{alpha:true});
 const trails=roads.map(inkRoad);
 let seed=414019;
 function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const grain=Array.from({length:77},()=>[rand(),rand(),rand(),rand()]);
 const bloom=document.createElement('canvas');
 bloom.width=bloom.height=128;
 const lamp=bloom.getContext('2d');
 const wash=lamp.createRadialGradient(64,64,0,64,64,64);
 wash.addColorStop(0,'#fffaad');wash.addColorStop(.21,'#ffd44a9a');wash.addColorStop(.58,'#ff8b193b');wash.addColorStop(1,'#ff6d0000');
 lamp.fillStyle=wash;lamp.fillRect(0,0,128,128);
 let enabled=false,still=false,capture=false,request=0,stamp=0,selected=0,lit=0,route=0;
 let scale=0,lastFlags=-1,time=0;
 function glow(x,y,r,alpha){
  g.globalAlpha=alpha;g.drawImage(bloom,x-r,y-r,r*2,r*2);
 }
 function stroke(color,w,a){
  g.strokeStyle=color;g.globalAlpha=a;g.lineWidth=w;g.stroke();
 }
 function segment(x,y,u,v,w,color,alpha){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);stroke(color,w,alpha);
 }
 function fleck(x,y,r,color,a){
  g.fillStyle=color;g.globalAlpha=a;
  g.beginPath();g.ellipse(x,y,r,.76*r,0,0,turn);g.fill();
 }
 function star(x,y,r,a){
  glow(x,y,1.54*r,a*.89);
  g.globalAlpha=a;g.fillStyle=foam;
  g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.16,y-r*.16);g.lineTo(x+r*.85,y);
  g.lineTo(x+r*.16,y+r*.16);g.lineTo(x,y+r);g.lineTo(x-r*.16,y+r*.16);
  g.lineTo(x-r*.85,y);g.lineTo(x-r*.16,y-r*.16);g.closePath();g.fill();
 }
 function journey(t){
  for(let i=0;i<trails.length;i++){
   const {path,out}=trails[i];
   if(i>max(route,visibleRoad))continue;
   const complete=i<route;
   g.globalAlpha=complete?.29:.12;g.lineWidth=complete?9:6;g.strokeStyle=honey;g.stroke(path);
   g.globalAlpha=complete?.84:.56;g.lineWidth=complete?3.5:2;g.strokeStyle=cream;g.stroke(path);
   if(still)continue;
   const u=period(t*(complete?.167:.245)-.153*i);
   const a=min(1,10*u,10*(1-u))*(complete?.68:1);
   const j=Math.floor((out.length-1)*u);
   for(let k=1;k<min(j,36);k+=4){
    const p=out[j-k],q=out[max(0,j-k-4)];
    segment(...p,...q,3.8-k*.07,foam,a*(1-k/36));
   }
   const [x,y]=out[j];
   star(x,y,(complete?8:12)+2*sin(t*4.85+i),a);
  }
  for(let i=0;i<sites.length;i++){
   const [x,y]=seals[i];
   if(lit&(1<<i)){
    glow(x,y,22,.95);
    g.beginPath();g.arc(x,y,10,0,turn);g.fillStyle='#153729';g.globalAlpha=.95;g.fill();stroke(honey,2,.98);
    g.beginPath();g.moveTo(x-5,y);g.lineTo(x-1,y+4);g.lineTo(x+5,y-4);stroke('#fff5b3',2.45,1);
   }
   if(i!==selected)continue;
   const pulse=still?.51:.5+.5*sin(t*2.85);
   const r=(lit&(1<<i))?18:13;
   glow(x,y,28+10*pulse,.5+.28*pulse);
   g.beginPath();g.arc(x,y,r+3*pulse,0,turn);stroke(cream,1.55,.6+.26*pulse);
   if(!(lit&(1<<i)))star(x,y,11+4*pulse,1);
   for(let j=0;j<4;j++){
    const ang=j*pi*.5,r1=r+6+4*pulse,r2=r1+5;
    segment(x+cos(ang)*r1,y+sin(ang)*r1,x+cos(ang)*r2,y+sin(ang)*r2,2,honey,.92);
   }
  }
 }
 function waterfall(t){
  for(let i=0;i<38;i++){
   const [a,b,c,d]=grain[i],start=565+81*a;
   const age=period(b+t*(1.12+.54*d)),k=age*age;
   const h=(a<.32?69+7*a:95+7*d),y=265+h*k;
   const x=start+5*age+2.7*sin(a*22+age*2.4);
   const len=min(h*(1-k),3+12*age+9*c);
   segment(x,y,x+.22+age*.64,y+len,.8+c*1.6,foam,sin(pi*age)*(.35+.37*c));
  }
  for(let i=38;i<70;i++){
   const [a,b,c,d]=grain[i],u=period(t*(1.37+.66*a)+b);
   const x=610+c*53+(d-.5)*35*u;
   const y=359+7*a-(8+d*15)*4*u*(1-u);
   fleck(x,y,.76+c*1.93,foam,sin(pi*u)*.68);
  }
  for(let i=0;i<7;i++){
   const u=period(t*.67+grain[i][1]);
   g.beginPath();g.ellipse(608+grain[i][0]*42,367+u*5,4+19*u,.98+u*3,0,.1,2.77);
   stroke('#c3ebe5',1.22,.65*sin(pi*u));
  }
 }
 function lanterns(t){
  for(const [x,y,v] of lamps){
   const shimmer=.59+.22*sin(t*4.16+x)+.13*sin(t*7.9+y)+.06*sin(t*10+x);
   glow(x,y,(18+shimmer*18)*v,.43+shimmer*.42);
   fleck(x,y,v*2.7,cream,.86*shimmer);
  }
  for(let j=0;j<fires.length;j++){
   const [x,y,h]=fires[j],wind=sin(2.4*t+y);
   glow(x,y-h*.28,h*(1.2+.22*wind),.7+.17*sin(t*12+x));
   for(let i=0;i<3;i++){
    const amount=.45+.21*sin(t*(7.1+i)+i*4.7+x)+.32*i/2;
    const px=x+(i-1)*h*.092,reach=amount*h;
    g.beginPath();g.moveTo(px-.141*h,y-1);
    g.bezierCurveTo(px-.28*h,y-reach*.56,px+.33*h,y-reach*.58,px+wind*3+.32*reach,y-reach);
    g.quadraticCurveTo(px+.15*h,y-reach*.45,px+.08*h,y-1);
    g.fillStyle=i===1?'#fff5b0':'#ffaf1b';g.globalAlpha=.68;g.fill();
   }
   for(let i=0;i<8;i++){
    const [a,b,c,d]=grain[i+9*j],u=period(t*(.67+.55*a)+b);
    const ex=x+(c-.5)*.51*h+(wind*.24+u*.36)*h*u,ey=y-h*(.41+1.6*u);
    fleck(ex,ey,.72+d*1.17,honey,sin(pi*u)*.9);
   }
   if(j<2)continue;
   for(let i=0;i<6;i++){
    const [a,b,c]=grain[3*j+i],u=period(t*.45+b);
    const px=x+h*(.272+u*u*.82)+5*sin(t*2+u*4+i),py=y-h*(.75+u*1.77);
    g.beginPath();g.moveTo(px,py);
    g.bezierCurveTo(px-4,py-4,px+7,py-11,px+6+u*3,py-16);
    stroke('#eed6ab',3+u*6+3*c,.093*sin(pi*u));
   }
  }
 }
 function water(t){
  for(let j=0;j<wakes.length;j++){
   const [x,y,w]=wakes[j];
   for(let i=0;i<7;i++){
    const [a,b,c,d]=grain[i+7*j],phase=period(t*(.44+a*.24)+c);
    const px=x+b*w+9*phase,py=y+d*15+phase*6;
    g.beginPath();g.moveTo(px,py);
    g.quadraticCurveTo(px+w*.05,py-1.6,px+4+.106*w,py-1.1);
    stroke(i%2?honey:cream,1.05+a*.82,.75*sin(pi*phase));
   }
  }
 }
 function flock(t){
  const u=period(t/17+.26);
  if(u>.75)return;
  const a=min(1,8*u,8*(.75-u));
  const lead=672+911*u,y=209+117*sin(pi*u*.85);
  for(let i=0;i<5;i++){
   const [r,b,c]=grain[i];
   const x=lead-19*i+5*b,py=y+(i%2===0?-1:1)*i*5.7+6*sin(4*u*pi+r*6);
   // Short bursts of wing beats between glides. The near wing trails
   // the elbow slightly, keeping a tapered silhouette on the downstroke.
   const beat=(10.1+r*1.6)*t+turn*b,flapping=max(0,sin(t*1.63+turn*c));
   const lift=.12+flapping*.52*sin(beat),tip=lift-.15*flapping*cos(beat);
   const s=(6.9+c*4)*(1-.26*lift*lift),elbow=py-(.28+.51*lift)*s;
   g.beginPath();g.moveTo(x-s,py-tip*s);
   g.bezierCurveTo(x-.67*s,elbow,x-.39*s,elbow,x,py);
   g.bezierCurveTo(x+.26*s,elbow,x+.55*s,elbow,x+.82*s,py-(tip*.75+.06)*s);
   stroke('#402911',2.72,.69*a);stroke(foam,1.32,.93*a);
   fleck(x+.8,py,1.37,cream,.86*a);
  }
 }
 let stage=-1,bank=null,opening=null,revealed='',clouds=null,stars=[];
 function finishLift(){
  if(third&&opening)opening.frame.canvas.width=opening.before.width=0;
  opening=null;
 }
 function visit(target){
  const level=min(tide.length,max(route,visibleRoad)),changing=stage!==level;
  const shouldLift=!still&&!capture&&level>0&&target===sites[level+1]&&revealed!==target;
  if(still||capture||changing)finishLift();
  if(!changing&&!shouldLift)return;
  if(!clouds&&(level<tide.length||shouldLift))clouds=iconClouds(scale);
  if(shouldLift){
   // Each opening begins just beyond the last accessible landmark.
   const [x,y,r]=lifts[level-1];
   const before=stage===level-1?bank:veil(clouds,level-1,scale,tide,windRose,cuts);
   const frame=leaf(scale),base=new Path2D(tide[level-1]),next=tide[level]?new Path2D(tide[level]):null;
   const sparks=[];
   frame.save();frame.resetTransform();
   for(const [a,b,c,d] of grain){
    for(let i=0;i<5;i++){
     const px=90+1490*period(a+i*.216),py=90+760*period(b+i*.393);
     if(frame.isPointInPath(base,px,py)&&!(next&&frame.isPointInPath(next,px,py))&&!cuts.some(p=>frame.isPointInPath(p,px,py)))
      sparks.push([px,py,Math.hypot(x-px,y-py),c,d]);
    }
   }
   frame.restore();
   opening={start:time,x,y,r,before,frame,sparks};
   revealed=target;
  }else if(changing)revealed='';
  // Replaying the same lift can reuse the destination bank. A bank that
  // became the outgoing frame belongs to the lift until the fade finishes.
  if(!third||changing){
   if(third&&bank&&bank!==opening?.before)bank.width=0;
   bank=veil(clouds,level,scale,tide,windRose,cuts);
  }
  stage=level;
  // V3 needs only the masked clouds after the banks have been painted.
  if(third&&clouds){clouds.width=0;clouds=null}
  if(!bank){clouds=null;stars=[];return}
  const outline=new Path2D(tide[stage]);
  const ctx=bank.getContext('2d');
  ctx.save();ctx.resetTransform();
  stars=grain.filter(([a,b])=>{
   const x=a*width,y=b*height;
   return x>85&&y>89&&x<1590&&y<850&&(!windRose||Math.hypot(x-1475,y-194)>178)&&
    ctx.isPointInPath(outline,x,y)&&!cuts.some(p=>ctx.isPointInPath(p,x,y));
  });
  ctx.restore();
 }
 function mist(t){
  if(bank)g.drawImage(bank,0,0,width,height);
  if(bank&&!still)for(const [a,b,c,d] of stars){
   const shimmer=sin(t*(1+c*.64)+d*turn);
   if(shimmer>.88)star(a*width,b*height,1.6+3*c,.74*((shimmer-.88)/.12));
  }
  g.globalAlpha=1;
  if(!opening)return;
  const {start,x,y,r,before,frame:f}=opening,u=(t-start)/1.55;
  if(u>=1){finishLift();return}
  // Give the camera time to reach the cloud bank. The first stretch of
  // road opens halfway through the move, then the gold washes out to sea.
  const radius=max(1,(r+70)*u**5*(6-5*u)),spread=79;
  f.globalCompositeOperation='copy';f.drawImage(before,0,0,width,height);
  f.globalCompositeOperation='destination-out';
  const air=f.createRadialGradient(x,y,max(0,radius-spread),x,y,radius+spread);
  air.addColorStop(0,'#fff');air.addColorStop(.38,'#ffffffe6');air.addColorStop(1,'#fff0');
  f.fillStyle=air;f.fillRect(0,0,width,height);
  g.globalAlpha=min(1,(1-u)*5);g.drawImage(f.canvas,0,0,width,height);g.globalAlpha=1;
  for(const [px,py,d,a,b] of opening.sparks){
   const age=(radius-d+36)/225;
   if(age<=0||age>=1)continue;
   const light=sin(pi*age)*min(1,(1-u)*6),sx=px+age*(b-.2)*18,sy=py-age*(9+25*a);
   if(a>.86)star(sx,sy,7,light);
   else{glow(sx,sy,7,light*.55);fleck(sx,sy,.85+b*1.6,cream,light)}
  }
  g.globalAlpha=1;
 }
 function draw(t){
  g.clearRect(0,0,width,height);
  if(!still){
   if(theme.light)theme.light(t,{segment,glow,fleck,star,grain});
   else{water(t);waterfall(t);lanterns(t);flock(t)}
  }
  journey(t);g.globalAlpha=1;mist(t);
 }
 function run(){
  if(!request&&enabled&&!still&&!capture&&!document.hidden)request=requestAnimationFrame(loop);
 }
 function loop(now){
  request=0;
  if(!enabled||still||capture||document.hidden)return;
  if(!stamp||now-stamp>=1000/25-1){
   time+=stamp?min(.12,(now-stamp)/1000):0;
   stamp=now;draw(time);
  }
  run();
 }
 function pause(){
  if(request)cancelAnimationFrame(request);
  request=0;stamp=0;
 }
 function hide(){enabled=false;pause();finishLift();revealed='';plate.style.display='none'}
 function place(x,y,w,h,options={}){
  if(!(w>0&&h>0)){hide();return}
  selected=sites.indexOf(options.selected);
  lit=0;
  for(const id of options.cleared||[]){
   const i=sites.indexOf(id);
   if(i>=0)lit|=1<<i;
  }
  // Reedmarket needs no win. An isolated practice victory at the bell
  // earns its seal without prematurely lighting the road to the summit.
  route=0;
  for(let j=0;j<sites.length;j++){
   if(j===1)continue;
   if(!(lit&(1<<j)))break;
   route++;
  }
  still=!!options.reduce;capture=!!options.capture;
  const flags=lit*128+(selected+1)*4+2*Number(still)+Number(capture);
  // Fixed backing resolution while dragging or zooming. No texture
  // reallocations on pinch, and no work while browsing another panel.
  // On a phone the focused map is over twice the width of the screen.
  // Use the High density steps for V3 Auto, capped at 2090 × 1176.
  const high=options.quality==='high',ratio=window.devicePixelRatio||1;
  const next=high||sharpAuto&&options.quality==='auto'?
   min(high?1.65:1.25,max(high?1:.75,Math.ceil(innerWidth*ratio*1.6/width*4)/4)):
   min(1,max(.55,innerWidth*ratio/width));
  const resized=next!==scale;
  if(resized){
   if(third&&bank)bank.width=0;
   stage=-1;bank=null;finishLift();clouds=null;
   scale=next;plate.width=Math.round(width*scale);plate.height=Math.round(height*scale);
   g.setTransform(plate.width/width,0,0,plate.height/height,0,0);
   g.lineCap='round';g.lineJoin='round';
  }
  visit(options.reveal);
  plate.style.width=w+'px';plate.style.height=h+'px';plate.style.transform='translate3d('+x+'px,'+y+'px,0)';
  if(!enabled)plate.style.display='block';
  if(resized||!enabled||flags!==lastFlags)draw(capture?3.752:time);
  lastFlags=flags;enabled=true;
  if(still||capture)pause();else run();
 }
 document.addEventListener('visibilitychange',()=>document.hidden?pause():run());
 return {place,hide};
}
