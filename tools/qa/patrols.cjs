// Render all 15 live faction variants in a single WebGL session. The stage,
// gold plinths and labels are gallery furniture, not additions to combat.
// Serve dist at BASE. Use CHROMIUM to select the system Chromium binary.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const base=(process.env.BASE||'http://127.0.0.1:3000').replace(/\/$/,'');
const output=path.resolve(process.env.FILM_DIR||'films');
fs.mkdirSync(output,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1250,height:1090},deviceScaleFactor:1});
 try{
 p.on('console',m=>{if(['log','error','warning'].includes(m.type()))console.log(m.text().slice(0,1200))});
 p.on('pageerror',m=>console.log(m.message.slice(0,780)));
 await p.route("**/favicon.ico", route=>route.fulfill({status:204}));
 await p.goto(base+'/shrine/art/atlas.webp',{timeout:150000});
 const out=await p.evaluate(async()=>{
  document.body.innerHTML='<canvas id="shrine"></canvas>';
  Object.assign(document.body.style,{background:'#071422',margin:0,overflow:'hidden'});
  const shrine=new URL('../',location.href);
  const [{makePaint},{roadBoard},{roadRules},{dressPatrol},{soldier},{thornback},{dressWarden},{dressSentry},{animate},F,craft,{chapters},T]=await Promise.all(
   ['lacquer','road-board','road-rules','road-foes','figures','thorn','warden','sentry','motion','forge','road-craft','chronicle','vendor/three.module.min'].map(s=>import(new URL(s+(s.includes('vendor/')?'.js':'.mjs'),shrine).href)));
  const title=new FontFace('Cinzel','url('+new URL('vendor/cinzel.woff2',shrine).href+')',{weight:'400 800'});
  const label=new FontFace('Source','url('+new URL('vendor/source.woff2',shrine).href+')',{weight:'200 900'});
  for(const font of [title,label])document.fonts.add(await font.load());
  const {Forge,group,gold,gilt,brass,ink,rng,arc,shift,TAU,PI,sin,cos,METAL,GLAZE,WOOD}=F;
  const {star}=craft;
  const W=2550,H=2220,col=486,dpi=273,span=W/dpi,pitch=.116,mag=Math.sqrt(W*H/2300000);
  const canvas=document.querySelector('canvas'),art=await makePaint(canvas);
  art.resize(W,H,mag);art.stage.remove(art.water);
  art.u.beacon.value=0;art.u.night.value=.102;art.u.veil.value=0;art.u.focus.value=0;
  const bg=document.createElement('canvas');bg.width=W;bg.height=H;
  const g=bg.getContext('2d',{alpha:false});
  const seed=rng(75432),f='rgb(249,202,116)',lit='#ffde9e',aged='#b68648',thread='#78542d';
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function line(a,b,c,width=1){g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
  function diamond(x,y,w,h,c){
   g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-h);g.lineTo(x+w,y);g.lineTo(x,y+h);g.closePath();g.fillStyle=c;g.fill();
  }
  function text(s,x,y,size,c,font='Cinzel',weight=600,gap=0){
   g.font=weight+' '+size+'px '+font;g.letterSpacing=gap+'px';g.textAlign='center';g.textBaseline='middle';
   g.fillStyle=c;g.fillText(s,x,y);
   return g.measureText(s).width;
  }
  function blossom(x,y,w,color){
   g.save();g.translate(x,y);
   for(let i=0;i<8;i++){
    const d=i%2?.63:1;
    diamond(0,-.478*w*d,w*.126,w*.516*d,color);g.rotate(PI/4);
   }
   g.restore();
  }
  function detail(x,y,w,c){
   for(const s of [-1,1]){
    line([x+s*17,y],[x+s*w,y],c,1.4);
    diamond(x+s*20,y,7,3,aged);diamond(x+s*w,y,4,4,c);
   }
   blossom(x,y,9,lit);
  }
  rect(0,0,W,H,'#0e111a');
  const pat=['ford','ferry','archive','kiln','gate'];
  const colors=['75412a','244968','416880','782920','215557'];
  const foci=['564b2a','304763','416778','642d2e','22454c'];
  const rows=[[196,783,846],[908,1455,1519],[1587,2081,2145]];
  const base=new Forge();
  const projection=(px,py,z=0)=>[(px-W/2)/dpi,((H/2-py)/dpi+z*sin(pitch))/cos(pitch),z];
  for(const [j,id] of pat.entries()){
   const x0=60+j*col,x=x0+col*.5;
   const foes=roadRules(id).start().foes;
   const name=chapters.find(c=>c.id===id).title;
   console.log(id,name,foes.map(f=>f.name).join(' / '));
   const m=soldier('mire',art),e=soldier('extra',art),t=thornback(art),units={mire:m,extra:e,thorn:t};
   dressWarden(m,art);dressSentry(e,art);dressPatrol(art,units,roadBoard(id));
   const c=colors[j],a=foci[j],wash=g.createLinearGradient(x0,0,x0+col,0);
   wash.addColorStop(0,'#0e151d');wash.addColorStop(.51,'#19212a');wash.addColorStop(1,'#0e151d');
   rect(x0+5,102,col-10,H-154,wash);
   for(let k=0;k<3;k++){
    const [top,bottom,caption]=rows[k],actor=[m,e,t][k],center=(top+bottom)/2;
    const radius=(col-38)*.5;
    const glow=g.createRadialGradient(x,center-40,18,x,center,361);
    glow.addColorStop(0,'#'+c+'a7');glow.addColorStop(.7,'#'+a+'51');glow.addColorStop(1,'#'+a+'00');
    rect(x0+6,top-12,col-12,caption-top+9,glow);
    g.save();
    const arcY=top+radius+7;
    for(const [d,color,w] of [[0,'#a8794495',2.2],[8,'#93673855',1],[13,'#c8954855',2]]){
     g.beginPath();g.arc(x,arcY,radius-d,PI,TAU);g.lineTo(x+radius-d,bottom-17);g.strokeStyle=color;g.lineWidth=w;g.stroke();
     line([x-radius+d,arcY],[x-radius+d,bottom-17],color,w);
    }
    for(let i=-14;i<=14;i++){
     const a=i/29*PI,w=radius-7;
     g.save();g.translate(x+w*sin(a),arcY-w*cos(a));g.rotate(a);
     diamond(0,0,i%3?2.3:3.1,i%3?2.3:5.7,i%3?'#ae783877':'#d1975699');
     g.restore();
    }
    for(const s of [-1,1]){
     blossom(x+s*(radius-6),arcY,13,aged);
     const d=(bottom-arcY)/3;
     for(let i=1;i<=2;i++)diamond(x+s*(radius-6),arcY+i*d,3,8,thread);
    }
    g.restore();
    const captionWidth=text(foes[k].name,x,caption,31.5,'#ffecbe','Cinzel',550,.5);
    for(const s of [-1,1]){
     line([x+s*(captionWidth/2+21),caption],[x+s*208,caption],thread,1.35);
     diamond(x+s*(captionWidth/2+17),caption,5.5,4,aged);
    }
    // Camera depth, animation and equipment are all from the actual game.
    const host=group(art.actors);
    host.add(actor.root);actor.root.rotation.y=[.29,.21,-.429][k];
    animate(actor,.81+j*.078,null,1,{dead:false,reduce:false,height:0});
    host.updateMatrixWorld(true);
    let xmin=1e3,xmax=-1e3,ymin=1e3,ymax=-1e3;
    const v=new T.Vector3();
    host.traverse(obj=>{
     if(!obj.geometry||!obj.visible)return;
     const a=obj.geometry.attributes.position;
     for(let i=0;i<Math.min(a.count,obj.geometry.drawRange.count);i++){
      v.fromBufferAttribute(a,i).applyMatrix4(obj.matrixWorld);
      const h=cos(pitch)*v.y-sin(pitch)*v.z;
      xmin=Math.min(xmin,v.x);xmax=Math.max(xmax,v.x);ymin=Math.min(ymin,h);ymax=Math.max(ymax,h);
     }
    });
    const scale=Math.min((bottom-top-41)/(ymax*dpi),(col-91)/((xmax-xmin)*dpi),[1.04,1.31,1.62][k]);
    const cx=x-.37*(xmin+xmax)*scale*dpi;
    host.position.set(...projection(cx,bottom));host.scale.setScalar(scale);
    const q=projection(x,bottom+1);
    base.lathe(q,[[-.112,.582,.426],[-.098,.666,.471],[-.079,.698,.479],[-.052,.681,.476],[-.034,.667,.477],[-.012,.634,.449],[0,.61,.434]],
     h=>[ink,brass,gold,'343749',brass,'4a4644'][h],METAL,18);
    base.lathe(shift(q,0,.001),[[-.018,.608,.433],[0,.612,.434]],'343337',GLAZE,18);
    for(let i=-4;i<=4;i++){
     const a=i*.238;
     star(base,shift(q,.684*sin(a),-.061,.488*cos(a)+.002),i===0?.033:.013,i%2?gold:gilt,4);
    }
   }
   const band=g.createLinearGradient(x0,0,x0+col,0);
   band.addColorStop(0,'#'+c+'54');band.addColorStop(.5,'#'+c+'cf');band.addColorStop(1,'#'+c+'54');
   rect(x0+6,105,col-12,75,band);
   for(const y of [104,181])line([x0+5,y],[x0+col-5,y],aged,1.75);
   text(name,x,142,36.5,lit,'Cinzel',650,.44);
   for(const s of [-1,1]){
    const f=x+s*(col*.5-5);
    line([f,104],[f,H-52],thread,1.88);
    blossom(f,104,11,lit);blossom(f,H-52,11,lit);
    for(let j=0;j<3;j++)diamond(f,181+677*j,4.1,10,lit);
   }
   for(let k=0;k<870;k++){
    const y=seed(186,H-83),size=seed(.41,2.1);
    rect(seed(x0+14,x0+col-14),y,size,size,seed()>.36?'#f5ba4317':'#ffffff09');
   }
  }
  const header='THE FALLOW CROWN   ·   ACT I   ·   THE FLOOD LEDGER';
  const fit=text(header,W/2,58,33,'#f3d9a1','Cinzel',600,5.31);
  for(const s of [-1,1]){
   const x=W/2+s*(fit/2+42);
   line([x,56],[W/2+s*(W/2-82),56],aged,1.71);
   blossom(x,56,13,lit);blossom(W/2+s*(W/2-82),56,11,lit);
  }
  for(const x of [19,29]){
   g.lineWidth=x===19?3:1.75;g.strokeStyle=x===19?'#a8783a':'#6d512e';g.strokeRect(x,x,W-x*2,H-x*2);
  }
  for(const x of [29,W-29])for(const y of [29,H-29])blossom(x,y,18,lit);
  line([67,H-52],[W-67,H-52],aged,1.57);
  base.bake(art.solids,art.paint);
  const tex=new T.CanvasTexture(bg);tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
  const backing=new T.Mesh(new T.PlaneGeometry(span+.002,H/dpi+.002),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
  backing.position.set(0,-2.36*sin(pitch),-2.36*cos(pitch));backing.rotation.x=-pitch;
  art.hidden.add(backing);
  console.log('paint',W,H,canvas.width,canvas.height);
  art.draw({look:[0,0,0],span,yaw:0,pitch,time:1.1,moving:true,redraw:true});
  const image=canvas.toDataURL('image/jpeg',.965).split(',')[1];
  const glError=art.gl.getContext().getError();
  if(glError)throw Error('WebGL error '+glError);
  console.log('done',art.gl.info.render.triangles,image.length);
  if(!image||image.length<10000)throw Error('Empty WebGL render');
  return image;
 });
 fs.writeFileSync(path.join(output,'patrols.jpg'),Buffer.from(out,'base64'));
 }finally{await b.close()}
})().catch(err=>{console.error(err.message.slice(0,710));process.exitCode=1});
