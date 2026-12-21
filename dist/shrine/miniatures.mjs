import {SKIN,shift,tint,blend} from './forge.mjs';

// Small figures share the long planes of the painted faces. Cut the lids,
// brows and highlights in relief so even a narrow, flattened icon can be
// read from either bank. All the cuts stay in the moving figure's batch.
export function carvedFace(m,origin,[w,h,d],skin,brow){
 const contour=[[-.98,.31,.47,0,.14],[-.84,.57,.68,0,.09],
  [-.59,.86,.82,0,.056],[-.28,.96,.96],[0,1,1],[.39,.98,.956],
  [.7,.84,.84],[.92,.56,.59],[1,.28,.34]];
 m.lathe(origin,contour.map(([y,x,z,,dz=0])=>[h*y,w*x,d*z,0,d*dz]),skin,SKIN,16,0,.64);
 const p=(x,y,z)=>shift(origin,x*w,y*h,z*d);
 const pen='351e23',light=blend(skin,'ffeabb',.63);
 for(const s of [-1,1]){
  const at=(x,y,z)=>p(x*s,y,z);
  const facet=(a,b,c,col)=>s>0?m.tri(a,b,c,col,SKIN):m.tri(a,c,b,col,SKIN);
  const inner=at(.15,.006,1.01),outer=at(.661,.064,.784);
  const lid=at(.386,.117,.982),lash=at(.401,.165,.976);
  const low=at(.41,-.048,.969),iris=at(.39,.04,1.013);
  const left=at(.295,.039,1.008),right=at(.49,.048,.955);
  facet(inner,left,lid,'ffe6ba');facet(inner,low,left,'ffe6ba');
  facet(right,outer,lid,'ffe6ba');facet(right,low,outer,'ffe6ba');
  for(const [a,b] of [[left,low],[low,right],[right,lid],[lid,left]])facet(a,b,iris,pen);
  facet(inner,lid,lash,pen);facet(lash,lid,outer,pen);
  facet(at(.353,.067,1.018),at(.406,.065,1.019),at(.368,.104,1.009),'fff1cb');
  const peak=at(.375,.315,.939),crease=at(.407,.241,.933);
  facet(at(.101,.195,.997),crease,peak,brow);
  facet(crease,at(.759,.17,.679),peak,brow);
  facet(at(.213,-.107,.977),at(.523,-.216,.835),at(.671,-.063,.776),light);
  facet(at(.31,-.216,.934),at(.565,-.363,.789),at(.708,-.105,.727),tint(skin,.81));
  // Alternating sides of the nose catch light and burnt umber.
  const wing=at(.155,-.24,.99),tip=p(0,-.214,1.164),bridge=p(0,.216,1.006);
  facet(tip,wing,bridge,s<0?light:tint(skin,.78));
  facet(tip,p(0,-.303,1.023),wing,tint(skin,.61));
  const corner=at(.213,-.418,.909),lip=p(0,-.414,.984);
  facet(lip,corner,at(.055,-.376,.964),'802c25');
  facet(lip,p(0,-.49,.941),corner,'b85538');
 }
}
