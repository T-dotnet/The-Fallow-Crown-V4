// What grows, drifts or crystallises beside each crossing.
import {TAU,PI,sin,cos,add,sub,mul,unit,cross,arc,shift,lerp,mix,tint,LEAF,WOOD,STONE,GLAZE,GLOW} from '../../../shrine/forge.mjs';
import {tuft,cattail,fern,pad,driftwood,flex} from '../flora.mjs';
const flower=(m,r,p,w,c,n=5)=>{for(let i=0;i<n;i++){const a=TAU*i/n,q=arc(p,a,w,w*.35),s=mul([cos(a),0,-sin(a)],w*.36);m.tri(p,add(q,s),sub(q,s),tint(c,r(.85,1.15)),LEAF)}m.oval(shift(p,0,w*.12),[w*.22,w*.16,w*.22],'f0c860',LEAF,5,3)};
// A straight, faceted prism with a chisel tip.
function prism(m,p,dir,h,w,tone,n=6){
 const u=unit(cross(dir,Math.abs(dir[1])>.9?[1,0,0]:[0,1,0])),v=cross(dir,u);
 const ring=(t,k)=>Array.from({length:n},(_,i)=>{const a=TAU*i/n;return add(add(p,mul(dir,h*t)),add(mul(u,w*k*cos(a)),mul(v,w*k*sin(a))))});
 const a=ring(-.1,.8),b=ring(.72,1),tip=add(p,add(mul(dir,h),mul(u,w*.3)));
 for(let i=0;i<n;i++){const j=(i+1)%n,c=tint(tone,.78+.34*((i*7)%5)/4);m.quad(a[i],a[j],b[j],b[i],c,GLAZE);m.tri(b[i],b[j],tip,tint(c,1.2),GLAZE)}
}
export const recipes={
 grass(m,r,p,{size=.16,tones,dry,front}){tuft(m,r,p,Math.floor(r(9,18)),size*(front?.7:1)*r(.7,1.3),r(.04,.11),.007,tones,dry)},
 reeds(m,r,p,{size=.55,tones,front}){tuft(m,r,p,Math.floor(r(14,24)),size*(front?.55:1)*r(.7,1.25),.09,.0105,tones)},
 cattail(m,r,p,{size=.55,front}){cattail(m,r,p,size*(front?.55:1)*r(.7,1.2))},
 fern(m,r,p,{size=.24}){fern(m,r,p,size*r(.7,1.3))},
 lilies(m,r,p,{bloom}){for(let k=0;k<4;k++){const x=p[0]+r(-.22,.22),z=p[2]+r(-.22,.22);pad(m,r,x,z)}if(r()<.4)flower(m,r,[p[0],.075,p[2]],.055,bloom??'f4e4e6',7)},
 blossom(m,r,p,{size=.2,colours=['e8e0c8']}){const from=m.tags.length;for(let k=0;k<4;k++){const top=add(p,[r(-.09,.09),size*r(.7,1.2),r(-.09,.09)]);m.rod(p,top,.004,.003,'5d7036',LEAF,4,false);flower(m,r,top,r(.018,.030),r.pick(colours))}flex(m,from,p[1])},
 heather(m,r,p,{size=.16,colours=['8b4a78','a65f86','6e3a63']}){const from=m.tags.length;for(let k=0;k<9;k++){const a=r(0,TAU),top=add(p,[sin(a)*size*.55,size*r(.6,1.1),cos(a)*size*.55]);m.rod(p,top,.004,.002,'54452f',LEAF,3,false);for(let i=0;i<7;i++){const c=lerp(p,top,.45+.55*i/7),b=i*2.4,q=arc(c,b,.016,.012),s=mul([cos(b),0,-sin(b)],.007);m.tri(c,add(q,s),sub(q,s),r.pick(colours),LEAF)}}flex(m,from,p[1])},
 wheat(m,r,p,{size=.42,tones=['c49a4c','d8b05e','a87f38']}){const from=m.tags.length;for(let k=0;k<8;k++){const a=r(0,TAU),h=size*r(.8,1.15),top=add(p,[.12*sin(a)*r(),h,.12*cos(a)*r()]),c=r.pick(tones);m.rod(p,top,.004,.003,c,LEAF,3,false);for(let i=0;i<7;i++)for(const s of [-1,1]){const q=lerp(p,top,.72+.28*i/7),t=shift(q,s*.017,.03,s*.006);m.tri(q,shift(q,s*.010,.006,.006),t,tint(c,s>0?1.12:.9),LEAF)}}flex(m,from,p[1])},
 thistle(m,r,p,{size=.24}){const from=m.tags.length;tuft(m,r,p,7,size*.5,.05,.014);for(let k=0;k<2;k++){const top=add(p,[r(-.07,.07),size*r(.8,1.2),r(-.07,.07)]);m.rod(p,top,.005,.004,'55643a',LEAF,4,false);m.oval(top,[.018,.022,.018],'5c6a40',LEAF,7,4);for(let i=0;i<9;i++){const a=TAU*i/9;m.tri(top,arc(top,a-.2,.022,.03),arc(top,a+.2,.022,.03),i%2?'8a4d9a':'a868b4',LEAF)}}flex(m,from,p[1])},
 mushrooms(m,r,p,{colours=['a8442a','c98a4a','d9c7a4']}){for(let k=0;k<4;k++){const q=[p[0]+r(-.07,.07),p[1],p[2]+r(-.07,.07)],h=r(.03,.07),w=r(.018,.038),c=r.pick(colours);m.rod(q,shift(q,0,h),.008,.006,'d8cbb0',LEAF,6,false);m.lathe(shift(q,0,h),[[-.004,w*.9],[0,w],[w*.35,w*.75],[w*.55,w*.3],[w*.6,.001]],c,LEAF,9)}},
 crystals(m,r,p,{size=.4,colours=['bcd3da','9fc2cf','dfe9ea','86aebf']}){const n=Math.floor(r(4,9));for(let k=0;k<n;k++){const a=r(0,TAU),out=k?r(.25,.8):.08,h=size*(k?r(.25,.75):1)*r(.7,1.2);prism(m,add(p,[sin(a)*.08*out*2,0,cos(a)*.08*out*2]),unit([sin(a)*out,1,cos(a)*out]),h,h*r(.11,.17),r.pick(colours))}},
 saltpans(m,r,p){const w=r(.08,.2),n=9;const rim=Array.from({length:n},(_,i)=>arc([p[0],Math.max(p[1],.036),p[2]],TAU*i/n,w*r(.7,1.1),r(0,.012)));m.fan(rim,'e3e6e2',STONE)},
 shards(m,r,p,{colours=['1f5d86','b5472c','d8c39a','24807a','8d3a24']}){for(let k=0;k<5;k++){const q=[p[0]+r(-.12,.12),p[1]+.02,p[2]+r(-.12,.12)],a=r(0,TAU),w=r(.022,.06),c=r.pick(colours);const v=[0,1,2,3].map(i=>arc(q,a+i*1.5+r(-.3,.3),w*r(.6,1.1),r(-.01,.03)));m.quad(...v,c,GLAZE);m.quad(...v.map(x=>shift(x,0,-.012)).reverse(),tint('9a5a3c',.8),STONE)}},
 bricks(m,r,p){for(let k=0;k<4;k++)m.box([p[0]+r(-.14,.14),p[1]+.03+.05*(k===3),p[2]+r(-.14,.14)],[.13,.055,.065],r.pick(['8a4a32','a35a3c','6d3a2a','b56a44']),STONE,r(0,PI))},
 embers(m,r,p){for(let k=0;k<5;k++){const q=[p[0]+r(-.1,.1),p[1]+.012,p[2]+r(-.1,.1)],w=r(.014,.034);m.oval(q,[w,w*.6,w],r()<.5?'3a2a28':r.pick(['ff7a24','ffae48','e8481c']),r()<.5?STONE:GLOW,6,4)}},
 drift(m,r,p){const a=r(0,TAU),l=r(.35,.8);driftwood(m,r,arc(p,a,-l/2,.03),arc(p,a,l/2,.05),r(.022,.045))},
 rubble(m,r,p,{colours=['8f8672','a39880','776e5e']}){for(let k=0;k<5;k++)m.box([p[0]+r(-.2,.2),p[1]+r(.0,.06),p[2]+r(-.2,.2)],[r(.05,.16),r(.05,.11),r(.05,.13)],r.pick(colours),STONE,r(0,PI))},
 kelp(m,r,p,{size=.3,tones=['4d5a2e','6b6a34','3c5038']}){const from=m.tags.length;tuft(m,r,p,9,size*r(.7,1.2),.07,.016,tones,tones);flex(m,from,p[1])}
};
