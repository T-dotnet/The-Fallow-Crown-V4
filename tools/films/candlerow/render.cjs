/**
 * The Fallow Crown / Candle Row. All positions, transitions and sound cues
 * derive from the same 24-fps cut list. No game speed or portrait animation
 * is synthesized. The two-dimensional illustrations stay intact under the
 * camera. Light moves across a rigid surface, as on a page of a manuscript.
 *
 * nice -n 8 node --expose-gc tools/films/candlerow/render.cjs [proof]
 */
const fs=require('node:fs');
const path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');
const {once}=require('node:events');
const {loadImage}=require('@napi-rs/canvas');
const {paper,lettering,row,fill,stroke,stops,gem,sun,W,H}=require('./lettering.cjs');
const sequence=require('./sequence.json');
const root=path.resolve(__dirname,'../../..');
const temp=process.env.CAPTURE_ROOT || '/tmp';
const work=process.env.CANDLE_WORK || path.join(temp,'row-look');
const dest=process.env.FILM_DEST || path.join(temp,'films');
const output=path.join(dest,'story-trailer');
const picture=path.join(work,'picture.mp4'), score=path.join(work,'river.wav');
const cuts=sequence.map(([tag,end,speaker,copy],i)=>({tag,end,start:i?sequence[i-1][1]:0,speaker,copy}));
const clips={
  child:['whisper-ts/child-',10,3],vow:['whisper-ts/vow-',29,3],
  advance:['films/company/advance/',0,4],oath:['films/company/oath/',30,4],
  parry:['glassfen-film/',132,6],bolt:['glassfen-film/',79,6],beacon:['glassfen-film/',419,6],
  charge:['glassfen-film/',321,6],incense:['fg-bell-film/',188,6],ice:['glassfen-film/',280,6]
};
const footage={ferry:path.join(temp,'real-ferry.png'),archive:path.join(temp,'fg-road-salt2-archive-zoom.jpg')};
const clipAt=(tag,n)=>{let [prefix,start,pad]=clips[tag];return path.join(temp,prefix+String(start+n).padStart(pad,'0')+'.jpg')};
if(!fs.existsSync(footage.ferry))footage.ferry=path.join(root,'dist/screens/ferry-battle.jpg');
const stills={
  door:'rescue',rescue:'rescue',flood:'flood',street:'flood',scar:'mara-face',queen:'queen',light:'first-light',
  survey:'atlas',seal:'ledger',register:'ledger',home:'mara',echo:'rescue',title:'rescue'
};
const shots={},palettes={},titles={};
const sat=x=>Math.min(1,Math.max(0,x));
const inc=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)};
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=q=>.53*q+.47*inc(0,1,q);
const noise=n=>{const x=Math.sin(23.192*n+214.188)*12919.67;return x-Math.floor(x)};
const {PI,sin,cos,exp}=Math;
const coat=paper(), c=coat.getContext('2d');
const dust=paper(), d=dust.getContext('2d');
const vignette=paper(), vg=vignette.getContext('2d');
const ground=paper(), bg=ground.getContext('2d');
function grain(){
  let dots=d.createImageData(W,H);
  let seed=812;
  for(let i=0;i<dots.data.length;i+=4) {
    seed=(seed*1664525+1013904223)>>>0;
    const grain=(seed>>>22)/1024;
    dots.data[i]=grain<.5?0:245;dots.data[i+1]=grain<.5?0:229;dots.data[i+2]=grain<.5?0:191;
    dots.data[i+3]=Math.floor(Math.abs(grain-.5)*18);
  }
  d.putImageData(dots,0,0);
  fill(vg,stops(vg.createRadialGradient(653,331,184,653,331,783),
    [[0,'#00061100'],[.56,'#00061112'],[.87,'#00061157'],[1,'#000611a7']]));
  fill(bg,stops(bg.createRadialGradient(590,310,0,590,310,800),
    [[0,'#193244'],[1,'#030d17']]));
}
function alpha(a,fn) {
  if(a<=.001)return;
  c.save();c.globalAlpha=sat(a);fn();c.restore();
}
function shine(x,y,r,level,tint='#ffab48'){
  alpha(level,()=>{
    c.globalCompositeOperation='screen';
    c.fillStyle=stops(c.createRadialGradient(x,y,0,x,y,r),[
      [0,tint],[.14,tint+'ae'],[.39,tint+'59'],[.72,tint+'12'],[1,tint+'00']]);
    c.fillRect(x-r,y-r,2*r,2*r);
  });
}
function glint(x,y,r,a) {
  alpha(a,()=>{
    gem(c,x,y,1.4,r,'#ffffb6');gem(c,x,y,r*1.69,1.2,'#ffdea2');
  });
  shine(x,y,r*4,.84*a,'#ffcb64');
}
function leaves(seconds,weight,lower=0){
  c.save();
  for(let i=0;i<71;i++) {
    const seed=42*i;
    const x=(W*noise(seed)+seconds*19+15*sin(seconds*.9+seed))%(W+58)-29;
    const y=lower+((noise(seed+1)*H+4096*H-seconds*(9+14*noise(seed+2)))%(H+4)-2)*(H-lower)/H;
    const k=sin(seconds*2.35+seed);
    const s=1+1.6*noise(seed+3);
    c.globalAlpha=weight*(.27+.29*(1+sin(seconds*1.83+seed*.3)));
    gem(c,x,y,s*(.33+.67*Math.abs(k)),s,'#ffe693');
  }
  c.restore();
}
function rainfall(seconds){
  c.save();
  for(let i=0;i<306;i++){
    const seed=37*i;
    const speed=598+478*noise(seed+1);
    const x=(1290*noise(seed)+443*W-seconds*speed*.315)%(W+25);
    const y=(739*noise(seed+4)+seconds*speed)%(H+37)-22;
    const length=11+noise(seed+9)*19;
    c.globalAlpha=.034+noise(seed+2)*.184;
    stroke(c,[[x,y],[x-.33*length,y+length]],'#d3f0ff',.65+noise(seed+3));
  }
  c.restore();
}
function veil(name) {
  if(!palettes[name]) {
    const sheet=paper(),f=sheet.getContext('2d');
    const horiz=(...st)=>stops(f.createLinearGradient(0,0,W,0),st);
    const vert=(...st)=>stops(f.createLinearGradient(0,0,0,H),st);
    const shade={
      left:horiz([0,'#040d17f9'],[.29,'#040d17e1'],[.465,'#040d179e'],[.63,'#040d170c'],[1,'#040d1700']),
      portrait:horiz([0,'#06101cee'],[.27,'#06121eff'],[.382,'#06121eff'],[.58,'#07152218'],[.69,'#08152200']),
      right:horiz([.32,'#06101b00'],[.5,'#06101b9c'],[.612,'#06101bff'],[1,'#06101bff']),
      foot:vert([.28,'#040d1700'],[.55,'#040d1735'],[.71,'#040d17c8'],[.85,'#040d17eb'],[1,'#030914e5']),
      corner:stops(f.createRadialGradient(230,617,85,230,617,598),[[0,'#06101bfc'],[.57,'#06101bd7'],[.82,'#06101b60'],[1,'#06101b00']]),
      title:horiz([0,'#06101bfa'],[.296,'#071829f4'],[.435,'#071320ed'],[.52,'#06121ed3'],[.61,'#06121e4d'],[.735,'#06101b03'],[1,'#06101b00']),
      echo:stops(f.createRadialGradient(623,354,12,623,354,753),[[0,'#050f1bf6'],[.48,'#04101dec'],[.81,'#03102194'],[1,'#050d1940']]),
      rightText:horiz([0,'#04111f00'],[.3,'#04111f00'],[.49,'#04111fb0'],[.65,'#03101ce9'],[1,'#020c17ea'])
    }[name];
    fill(f,shade);
    palettes[name]=sheet;
  }
  c.drawImage(palettes[name],0,0);
}
// Exact centre in normalized source coordinates. Return the screen projection
// used by all highlights so the etchings stay registered as the camera moves.
function frame(pic,width,u=.5,v=.5,ax=W/2,ay=H/2){
  let h=pic.height*width/pic.width, x=ax-width*u,y=ay-h*v;
  c.drawImage(pic,x,y,width,h);
  return (a,b)=>[x+a*width,y+b*h];
}
function notches(P,seconds,at) {
  const scale=(P(1,0)[0]-P(0,0)[0])/900;
  const lines=[[578,405,607,403],[589,382,610,380],[596,365,614,364],
    [600,342,634,341],[604,332,639,331],[611,316,642,315],[616,298,648,296]];
  at.forEach((start,i)=>{
    const delta=seconds-start;
    if(delta<0)return;
    const [x,y,a,b]=lines[Math.round(i*6/(at.length-1))];
    const m=inc(0,.222,delta);
    const end=P(lerp(x,a,m)/900,lerp(y,b,m)/507);
    alpha(.28+.55*exp(-delta*.95),()=>{
      stroke(c,[P(x/900,y/507),end],'#ffce69',scale*1.85);
      stroke(c,[P(x/900,y/507),end],'#fff4bf',scale*.58);
    });
    const lit=inc(0,.09,delta)*(1-inc(.2,.68,delta));
    if(lit>0) glint(...end,4.7*scale,lit);
  });
}
function lamp(P,t,level=1){
  const [x,y]=P(.614,.494);
  const a=.87+.068*sin(t*16.72)+.047*cos(t*9.15)+.045*sin(t*28.31);
  shine(x,y,215,a*.432*level,'#ff9838');shine(x,y,73,a*.67*level,'#ffbc46');
  for(const [u,v] of [[.328,.236],[.52,.234],[.891,.245]])shine(...P(u,v),42,a*.352*level);
}
function ripples(P,t,start,end,h1,h2){
  for(let i=0;i<19;i++){
    const age=(t*.692+noise(i*5.49))%1;
    const p=sin(age*PI);
    const x=lerp(start,end,noise(i*12.01))+.017*age;
    const y=lerp(h1,h2,noise(i*7.92));
    alpha(p*p*.72,()=>stroke(c,[P(x,y),P(x+.022*p,y-.002)],'#ffda78',.86+noise(i)));
  }
}
function survey(P,t){
  const points=[[73,192],[112,184],[136,190],[155,197],[177,200],[202,197],[228,192],[249,183],[269,179],[299,181],[319,182],[344,172],[355,161],[374,154],[383,143],[379,124]];
  const pct=inc(.02,3.54,t);
  const end=(points.length-1)*pct;
  const a=points[Math.floor(end)],b=points[Math.ceil(end)];
  const amount=end%1;
  const cursor=P(lerp(a[0],b[0],amount)/460,lerp(a[1],b[1],amount)/259);
  const trace=points.slice(0,Math.floor(end)+1).map(([x,y])=>P(x/460,y/259)).concat([cursor]);
  stroke(c,trace,'#662414b2',6);
  stroke(c,trace,'#ecaa40',3.3);
  stroke(c,trace,'#ffe79d',1.25);
  for(let i of [0,4,9,15])if(i<=end) {
    const p=trace[i];sun(c,...p,9,'#ffda79',1.75);gem(c,...p,5,7,'#fff7ca');
    shine(...p,46,.57);
  }
  glint(...cursor,16,.91);
}
function paint(shot,f,art,clock){
  const {tag,start,end}=shot;
  const local=f-start, n=end-start;
  const u=ease(local/(n-1)),t=local/24;
  let P;
  c.drawImage(ground,0,0);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
  switch(tag){
    case 'door':
      P=frame(art,W*lerp(2.24,2.01,u),.554-u*.006,.698-u*.113);
      lamp(P,t);notches(P,t,[.43,1.07,1.67,2.28,2.91]);veil('left');break;
    case 'child':
    case 'vow':
      frame(art,856,0,.5,445,360);veil('portrait');break;
    case 'rescue':
      P=frame(art,W*lerp(1.217,1.013,u),lerp(.557,.503,u),lerp(.477,.498,u));
      lamp(P,t);notches(P,t,[.23,1.44,2.72]);ripples(P,t,.37,.584,.28,.463);
      veil('corner');break;
    case 'flood':
      P=frame(art,W*lerp(1.76,1.322,u),lerp(.71,.614,u),lerp(.29,.393,u));
      shine(...P(.70,.114),464,.51+.38*exp(-t*5),'#d0ecff');
      rainfall(clock);veil('corner');
      alpha(.58*exp(-t*10),()=>fill(c,'#f5f7df'));
      break;
    case 'street':
      P=frame(art,W*lerp(1.01,1.134,u),.5,.498-u*.019);
      rainfall(clock);shine(...P(.701,.128),469,.164+.65*exp(-Math.abs(t-.56)*10),'#c4deff');
      for(const [x,y] of [[.379,.874],[.572,.77],[.491,.699]])shine(...P(x,y),72,.71+.095*sin(t*20));
      veil('foot');break;
    case 'scar':
      P=frame(art,lerp(1820,1492,u),lerp(.446,.483,u),lerp(.453,.495,u));
      alpha(.19,()=>fill(c,'#170500'));
      const [x,y]=P(.351,.476);
      shine(x-191+u*360,y,224,.123*sin(PI*u),'#ffb67e');
      veil('foot');break;
    case 'queen':
      P=frame(art,lerp(1020,1177,u),.5,lerp(.352,.373,u),950,351);
      veil('portrait');shine(...P(.297,.104),210,.41+.093*sin(t*1.9));
      glint(...P(.585,.403+.036*u),12,.67*sin(u*PI));break;
    case 'light':
      P=frame(art,W*lerp(1.34,1.03,u),lerp(.617,.511,u),lerp(.402,.494,u));
      shine(...P(.71,.153),349,.26+.36*sat(1-t*.6));veil('left');break;
    case 'survey':
      P=frame(art,W*lerp(1.364,1.213,u),lerp(.445,.504,u),lerp(.599,.514,u));
      alpha(.28,()=>fill(c,'#06131e'));
      survey(P,t);veil('left');break;
    case 'seal':
      P=frame(art,W*lerp(1.803,2.068,u),lerp(.528,.548,u),lerp(.519,.573,u));
      shine(...P(.445,.622),91,.326+.237*sin(t*1.6),'#8fbeff');
      veil('rightText');break;
    case 'ferry':
      P=frame(art,W*lerp(1.457,1.393,u),lerp(.455,.53,u),.445);
      shine(...P(.604,.248),86,.371+.18*sin(8*t));break;
    case 'archive':
      P=frame(art,W*lerp(1.014,1.34,u),.498,.539);
      shine(...P(.485,.565),138,.422+.081*sin(7*t));break;
    case 'register':
      P=frame(art,W*lerp(1.265,1.118,u),lerp(.46,.484,u),lerp(.585,.547,u));
      shine(...P(.115,.496),109,.351+.085*sin(t*11));veil('echo');
      row(c,t);break;
    case 'home':
      P=frame(art,lerp(998,1054,u),.577,.35,408,355);veil('right');
      shine(...P(.327,.184),174,.216);break;
    case 'echo':
      P=frame(art,W*lerp(2.06,2.38,u),lerp(.538,.521,u),lerp(.614,.683,u));
      lamp(P,t);veil('echo');notches(P,t,[.32,1.09]);break;
    case 'title':
      P=frame(art,W*lerp(1.368,1.264,u),lerp(.611,.596,u),lerp(.441,.452,u));
      lamp(P,t);veil('title');break;
    default:frame(art,W);break;
  }
  c.drawImage(vignette,0,0);
  if(stills[tag]||tag==='archive'){
    if(!['flood','street','scar'].includes(tag)) leaves(clock,tag==='title'?.81:.41);
    alpha(tag==='scar'?.521:.712,()=>c.drawImage(dust,0,0));
  }
  if(titles[tag]){
    let opacity=inc(1,tag==='title'?21:8,local)*(tag==='title'?1:1-inc(n-8,n,local));
    alpha(opacity,()=>c.drawImage(titles[tag],0,0));
    if(tag==='title') {
      glint(374,133,16,inc(.28,.65,t)*(1-inc(.71,1.57,t)));
      shine(187+u*421,340,197,.105*sin(PI*u),'#ffb642');
    }
  }
  let fade=0;
  if(['door','child','rescue','queen','light','survey','register','home','echo','title'].includes(tag))fade=1-inc(0,tag==='door'?12:5,local);
  if(['door','child','street','scar','queen','light','beacon','seal','archive','register','home','echo','title'].includes(tag)){
    const tail=tag==='title'?18:tag==='echo'?14:6;
    fade=Math.max(fade,inc(n-tail-1,n-1,local));
  }
  alpha(.99*fade,()=>fill(c,'#01050a'));
}
const captionSounds={
  door:'Water laps against wood. Five plucked notes.',child:'Three answering notes.',
  rescue:'A second psaltery answers.',flood:'Thunder breaks over a tolling bell.',street:'Rain and rushing water.',
  scar:'A low bowed note.',queen:'A bell and distant voices.',light:'The melody returns.',
  vow:'The voices rise.',advance:'Armoured footsteps.',parry:'Blades clash.',bolt:'Lightning cracks.',beacon:'A chime rings out.',
  survey:'Deep bell with plucked strings.',seal:'Drums gather speed.',ferry:'Water and drums.',
  oath:'A choir swells over thunder.',charge:'A heavy charge.',incense:'A censer whistles past.',ice:'Ice fractures.',
  archive:'A single bronze bell.',register:'Eighteen strokes of a pen.',home:'Three quiet notes.',echo:'Wood creaks. The music fades.',
  title:'Bell, strings and voices resolve together.'
};
function stamp(frame){
  let ms=Math.round(1000*frame/24);
  return new Date(ms).toISOString().slice(11,23);
}
function captions(){
  const cues=cuts.map(({tag,start,end,speaker,copy})=>{
    const words=copy?(speaker?speaker+' — ':'')+copy.replaceAll('|',tag==='flood'?' — ':' '):'';
    const sound=captionSounds[tag]?'['+captionSounds[tag]+']':'';
    return [stamp(start)+' --> '+stamp(end)+' align:center',words,sound].filter(Boolean).join('\n');
  });
  fs.writeFileSync(output+'.vtt','WEBVTT\n\n'+cues.join('\n\n')+'\n');
}
function exec(binary,args){
  const child=spawnSync(binary,args,{stdio:'inherit'});
  if(child.status!==0)throw Error(binary+' failed: '+child.status);
}
function mux(){
  if(!fs.existsSync(score))exec('python3',['-B',path.join(__dirname,'river.py'),score]);
  exec('ffmpeg',['-hide_banner','-loglevel','warning','-y','-i',picture,'-i',score,
    '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ac','2','-ar','48000',
    '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0',
    '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv',
    '-metadata','title=The Fallow Crown — Candle Row','-metadata:s:a:0','language=eng','-movflags','+faststart+write_colr',output+'.mp4']);
  const size=fs.statSync(output+'.mp4').size;
  if(size>=42000000)throw Error('Exceeded the 42 MB delivery target');
  console.log('Final size',size);
}
async function main(){
  fs.mkdirSync(dest,{recursive:true});fs.mkdirSync(work,{recursive:true});
  if(process.argv[2]==='mux'){captions();mux();return;}
  const proof=process.argv[2]==='proof';
  const select=proof&&process.argv.length>3 ? cuts.filter(s=>process.argv.slice(3).includes(s.tag)) : cuts;
  if(!select.length)throw Error('No matching shot names');
  for(let [folder,title] of [['glassfen-film','combat'],['fg-bell-film','bell']]){
    if(!select.some(s=>clips[s.tag]?.[0]===folder+'/'))continue;
    if(fs.existsSync(path.join(temp,folder,'000000.jpg')))continue;
    const dest=path.join(work,folder);
    fs.mkdirSync(dest,{recursive:true});
    exec('ffmpeg',['-hide_banner','-loglevel','error','-y','-threads','2','-i',
      path.join(root,'dist/screens',title+'.mp4'),'-an','-q:v','1','-threads','1',
      '-start_number','0',path.join(dest,'%06d.jpg')]);
    for(let spec of Object.values(clips))if(spec[0]===folder+'/')spec[0]=path.relative(temp,dest)+'/';
  }
  for(let cut of select) {
    for(let i=0;clips[cut.tag] && i<cut.end-cut.start;i++)fs.accessSync(clipAt(cut.tag,i));
    if(cut.copy)titles[cut.tag]=lettering([cut.tag,cut.end,cut.speaker,cut.copy]);
  }
  for(let item of new Set(select.map(s=>stills[s.tag]).filter(Boolean)))shots[item]=await loadImage(path.join(root,'art/masters',item+'.png'));
  for(let [tag,file] of Object.entries(footage))if(select.some(s=>s.tag===tag))shots[tag]=await loadImage(file);
  grain();captions();
  if(proof) {
    for(let shot of select){
      const f=shot.tag==='title'?1724:Math.round(shot.start+Number(process.env.PROOF_POSITION||.577)*(shot.end-shot.start-1));
      const art=clips[shot.tag]?await loadImage(clipAt(shot.tag,f-shot.start)):shots[stills[shot.tag]||shot.tag];
      paint(shot,f,art,f/24);
      fs.writeFileSync(path.join(work,'shot-'+String(f).padStart(4,'0')+'.jpg'),coat.toBuffer('image/jpeg',96));
      if(shot.tag==='title')fs.writeFileSync(output+'.jpg',coat.toBuffer('image/jpeg',95));
    }
    return;
  }
  const ff=spawn('ffmpeg',['-hide_banner','-loglevel','warning','-y',
    '-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-framerate','24','-i','pipe:0','-filter_threads','1',
    '-vf','scale=1280:720:flags=lanczos+accurate_rnd:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-preset','fast','-crf','16.8','-maxrate','4100k','-bufsize','4800k',
    '-g','72','-threads','2','-x264-params','aq-mode=3:aq-strength=.78','-profile:v','high','-level','3.1',
    '-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-r','24','-an',picture],
    {stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  ff.stdin.on('error',e=>{console.error(e.message);process.exitCode=1;});
  for(let shot of cuts){
    let startTime=Date.now();
    for(let f=shot.start;f<shot.end;f++){
      const art=clips[shot.tag]?await loadImage(clipAt(shot.tag,f-shot.start)):shots[stills[shot.tag]||shot.tag];
      paint(shot,f,art,f/24);
      if(f===1724)fs.writeFileSync(output+'.jpg',coat.toBuffer('image/jpeg',95));
      const data=coat.data();
      await new Promise((ok,no)=>ff.stdin.write(data,e=>e?no(e):ok()));
      if(f%40===0)global.gc?.();
    }
    console.log(shot.tag,shot.end,'frames,',((Date.now()-startTime)*.001).toFixed(1)+'s',Math.round(process.memoryUsage().rss/1e6)+' MB');
  }
  ff.stdin.end();
  const [code]=await done;
  if(code)throw Error('ffmpeg failed '+code);
  mux();
}
main().catch(e=>{console.error(e);process.exit(1)});
