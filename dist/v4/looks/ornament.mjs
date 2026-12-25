// The shrine's own ornament, for the ground it stands on: a row of kokoshniki,
// the ogee gables of a Russian church, and the rosette set between them.
import {size,chamfer} from '../scene/profile.mjs';
export const ornament=`
float oLine(float d,float w,float aa){return 1.-smoothstep(w,w+aa,abs(d));}
// Half the width of one gable at a height of 0 to 1.
float oGable(float y){
 float t=clamp((y-.30)/.70,0.,1.);
 return .40*mix(sqrt(max(0.,1.-t*t*.9)),pow(1.-t,1.7),smoothstep(.10,.80,t));
}
// x: gold drawing, y: the field inside a gable. u.x repeats once per gable.
vec2 oArcade(vec2 u,float aa){
 vec2 g=vec2(fract(u.x)-.5,u.y);
 float body=step(0.,g.y)*step(g.y,1.),d=(abs(g.x)-oGable(g.y))*.82;
 float inside=(1.-smoothstep(-aa,0.,d))*body;
 float gold=oLine(d,.030,aa)*body;
 gold=max(gold,oLine(abs(g.x)-oGable(clamp(g.y*1.32+.02,0.,1.))*.70,.014,aa)*body*step(g.y,.74));
 // A sprig in the gable, a bead between two of them.
 vec2 s=g-vec2(0.,.30);
 gold=max(gold,1.-smoothstep(.0,aa,length(vec2(s.x*2.3,s.y))-.17));
 for(int i=0;i<2;i++){
  float k=i==0?1.:-1.;vec2 q=g-vec2(.115*k,.21);q=vec2(q.x*.80+k*q.y*-.60,k*q.x*.60+q.y*.80);
  gold=max(gold,1.-smoothstep(.0,aa,length(vec2(q.x*2.6,q.y))-.125));
 }
 vec2 b=vec2(.5-abs(g.x),g.y-.80);
 gold=max(gold,1.-smoothstep(.0,aa,length(b)-.075));
 return vec2(gold,inside);
}
float oRosette(vec2 p,float aa){
 float r=length(p),a=atan(p.y,p.x);
 float petals=1.-smoothstep(0.,aa,r-.52*(.55+.45*abs(cos(a*4.))));
 petals*=smoothstep(.17,.17+aa,r);
 return max(max(petals,1.-smoothstep(.10,.10+aa,r)),max(oLine(r-.64,.030,aa),oLine(r-.80,.055,aa)));
}
// Follow the plinth's eight sides. x: gables along a side, y: distance out.
// Each side holds a whole number of gables, so none is cut at a corner.
vec2 oRound(vec2 p,float at,float wide){
 vec2 q=abs(p),e=q-vec2(${size.map(n=>n.toFixed(3)).join()});
 float slant=.7071*(e.x+e.y+${chamfer.toFixed(3)});
 float along=p.y,reach=${(size[1]-chamfer).toFixed(3)},d=e.x;
 if(e.y>d){d=e.y;along=p.x;reach=${(size[0]-chamfer).toFixed(3)};}
 if(slant>d){d=slant;along=.7071*((q.x-${(size[0]-chamfer/2).toFixed(3)})-(q.y-${(size[1]-chamfer/2).toFixed(3)}));reach=${(chamfer*.7071).toFixed(3)};}
 reach+=.4142*at;
 float n=max(1.,floor(2.*reach/wide+.5));
 return vec2((along/reach*.5+.5)*n,d);
}
`;
