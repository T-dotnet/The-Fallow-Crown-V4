import {STONE,METAL,GLAZE,WOOD} from '../shrine/forge.mjs';

// Forge emits a flat quad as ABC, ACD. Give each large facing its own
// mitre without laying a second mesh over the stairs or adding an attribute.
// Only blank brush planes are available. A negative integer holds the length
// in 64ths of a pace, the fraction runs from 1/16 to 15/16 along that edge.
// These margins keep interpolation well clear of the next integer.
export function fitPanels(root,paint){
 root.traverse(o=>{
  if(!o.isMesh||paint&&o.material!==paint)return;
  const {position,normal,surface,uv}=o.geometry.attributes;
  if(!surface||!uv||!normal||o.geometry.index)return;
  const p=position.array,n=normal.array,t=surface.array;
  for(let i=0;i+5<t.length;i+=3){
   const tag=t[i],a=i*3;
   if((tag!==STONE&&tag!==METAL&&tag!==GLAZE&&tag!==WOOD)||tag!==t[i+3])continue;
   if(p[a]!==p[a+9]||p[a+1]!==p[a+10]||p[a+2]!==p[a+11]||
      p[a+6]!==p[a+12]||p[a+7]!==p[a+13]||p[a+8]!==p[a+14])continue;
   const start=i;i+=3;
   // Ignore fine wire, rounded castings and the triangular fans at the
   // ends of turned pieces. A highlight here would outline their facets.
   if(n[a]!==n[a+3]||n[a+1]!==n[a+4]||n[a+2]!==n[a+5])continue;
   const ux=p[a+3]-p[a],uy=p[a+4]-p[a+1],uz=p[a+5]-p[a+2];
   const vx=p[a+15]-p[a],vy=p[a+16]-p[a+1],vz=p[a+17]-p[a+2];
   const w=ux*ux+uy*uy+uz*uz,h=vx*vx+vy*vy+vz*vz,d=ux*vx+uy*vy+uz*vz;
   if(Math.min(w,h)<.0019||Math.max(w,h)<.013||d*d>.07*w*h)continue;
   let clear=true;
   for(let j=start*2;j<start*2+12;j++)if(uv.array[j]!==0){clear=false;break}
   if(!clear)continue;
   const u=-Math.round(64*Math.sqrt(w))-.0625,v=-Math.round(64*Math.sqrt(h))-.0625;
   uv.setXY(start,u,v);uv.setXY(start+1,u-.875,v);uv.setXY(start+2,u-.875,v-.875);
   uv.setXY(start+3,u,v);uv.setXY(start+4,u-.875,v-.875);uv.setXY(start+5,u,v-.875);
  }
 });
}

// The court takes one wider impression of the existing cutting plate on
// desktop and V3 handheld High. Touch Auto keeps the filtered pigment.
export const courtFinish=`
 if(detailTier>0.&&reflection<.5&&climate>15.5){
  bool panel=(mode<1.5||abs(mode-7.5)<.75)&&st.x<-2.&&st.y<-2.;
  bool flag=mode<.5&&st.x>1.49&&st.y>1.49&&st.x<2.51&&st.y<2.51;
  if(panel||flag){
   bool gilt=abs(mode-1.)<.1,oak=abs(mode-7.)<.1,glass=abs(mode-8.)<.1;
   vec2 extent=panel?floor(-st)/64.:vec2(1.);
   vec2 face=panel?(fract(-st)-.5)/.875:st-2.;
   vec2 border=(.5-abs(face))*extent;
   float joint=min(border.x,border.y);
   float pitch=max(.001,fwidth(joint));
   float clear=1.-smoothstep(.018,.061,pitch);
   float grade=min(1.,1.94*detailTier);
   float breadth=min(extent.x,extent.y);
   float exposed=grade*smoothstep(.041,.127,breadth);
   float damp=max(1.-smoothstep(.09,.93,world.y-sea),smoothstep(.034,.083,veil)*up);
   vec3 bounce=mix(vec3(.179,.212,.253),shoalTint,.52);
   vec3 gleam=gilt?vec3(1.,.749,.331):oak?vec3(.739,.451,.202):
              glass?vec3(.669,.901,.931):mix(vec3(.93,.812,.632),vec3(.621,.796,.87),damp);
   float scar=0.,vein=0.,mobileCut=0.;
   if(handheldCourt||detailTier>.58){
    // Orient oak along each board. The other materials keep their quarry
    // bedding across the block, with a separate cut for each pigment.
    vec2 board=face*extent;
    vec2 bed=oak?(extent.y>extent.x?board:board.yx)*vec2(.341,.16):
             mat2(.91,.415,-.415,.91)*brush.xy*.139;
    // Sample gradients before the coverage branch. In the mobile pass a
    // narrow face fades from 18 pixels to 6. Large, distant blocks also
    // lose the fine cut when one pace spans fewer than about 24 pixels.
    vec2 dx=dFdx(bed),dy=dFdy(bed);
    if(handheldCourt&&engraving>.5){
     vec2 stepUV=fwidth(face),stepWorld=stepUV*extent;
     float span=max(stepUV.x,stepUV.y);
     float footprint=max(stepWorld.x,stepWorld.y);
     mobileCut=.74*(1.-smoothstep(.056,.167,span))*(1.-smoothstep(.016,.042,footprint));
    }
    if(mobileCut>0.||engraving>.5&&detailTier>.58){
     vec2 uvCut=bed+col.gr*vec2(3.47,2.12);
     vec4 mark=textureGrad(cuts,uvCut,dx,dy)-vec4(128./255.);
     float detail=max(mobileCut,smoothstep(.58,.98,detailTier));
     scar=detail*(oak?mark.b:gilt||glass?mark.a:col.r>col.b*1.08?mark.a:mark.r);
     vein=detail*mark.g;
    }
   }
   // A narrow bevel goes into shadow on the far lip. The width is in
   // world units so it remains the same on a short tread or a long pier.
   float chipped=joint+(gilt||glass?.004:.014)*(tooth+.33*broad);
   float edgeWidth=min(.032,.21*breadth);
   float rise=smoothstep(-.32*pitch,edgeWidth+.5*pitch,chipped);
   float contact=(1.-rise)*exposed*(.56+.44*clear);
   float hd=max(mobileCut,smoothstep(.58,.99,detailTier));
   // In perspective a narrow seam can contract into a dark double line
   // against the depth pass. Return the light to the inside of the cut
   // only while its face covers enough pixels to show a bevel.
   contact*=1.-.27*hd*(1.-clear);
   float broken=scar*(oak?.87:glass?.38:.76)+vein*(gilt?.43:oak?.0:.33);
   // Differentiate the physical slope, never the filtered edge width.
   float rake=rakeLight(world,sun,edgeWidth*.52*smoothstep(0.,edgeWidth,chipped)+.008*broken+.004*wash.g);
   float strength=exposed*(.53+.47*clear);
   c*=1.-contact*(panel?.36:.19)+strength*(clamp(broken,-.228,.207)+.26*min(rake,0.));
   c+=gleam*strength*(.36+.64*key)*(.32*max(0.,rake)+.37*max(0.,broken));
   if(hd>0.){
    float radius=edgeWidth*(gilt||glass?1.09:1.39);
    float shoulder=1.-smoothstep(radius*.24,radius*.83+pitch,abs(chipped-radius));
    float bevel=hd*shoulder*clear*exposed*(.29+.71*key);
    float burnish=clamp(.81+1.49*scar+.78*vein+.43*tooth,.23,1.42);
    c+=gleam*bevel*burnish*(oak?.081:gilt?.108:.064)*(1.-.61*sat(c.g));
   }
   // Sky caught on the varnish and in patches of standing rain. A muted
   // blue-green return lights the underside of the quay as the tide rises.
   float pool=smoothstep(.407,.681,wash.r+.11*tooth-.063*rise);
   float wetness=damp*(.23+.77*pool);
   float polish=glass?.81:gilt?.63:oak?.14:.065;
   float sheen=(polish+wetness*.76)*strength;
   c*=1.-.112*wetness*strength;
   c+=bounce*sheen*(.14+.44*fres*fres+.17*(1.-up));
   c+=gleam*sheen*(.28+.72*sunValue)*smoothstep(.65,.99,gloss+.14*tooth+.17*scar)*.14*
    (1.-.47*hd*smoothstep(.52,.913,c.g));
  }
 }
`;
