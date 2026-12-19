import {Vector3} from '../../shrine/vendor/three.module.min.js';
import {rgb} from '../../shrine/forge.mjs';

// Each province has a different wash over the same sheets of gold.
// The first pigment also reaches the water and the distant masonry.
const washes={
 ford:['ba9247','bd431d',.25],ferry:['876254','122c58',.92],
 archive:['a5b8bc','6ba0af',.61],kiln:['b65b35','691b24',.71],
 gate:['ac995a','40656b',.42],bell:['c9824e','452440',.57],
 scales:['aca491','597190',.71],furrow:['b7844d','b0441a',.42],
 orchard:['a25341','581831',.72],weir:['93b6c0','347397',.76],
 mill:['b6683d','9a271a',.55],letter:['a4ac7d','1f776f',.42],
 rope:['937369','32395d',.73],thresh:['bc8f53','3d4261',.58],
 honey:['ba985a','c04d41',.28],saltroad:['bab196','615278',.56],
 gorge:['575783','0c1846',.996]
};

// The cross-hatching and chased lines stay in the original sky frame.
// The dark coats are translucent, with their brightest foil left under
// the clouds. Tiny stars in that frame catch a brighter edge after dusk.
const glaze=`
 float glazeHeight=h+.024*sin(2.*x)+.057*(cloud.r-.5);
 float shadowMix=smoothstep(.70,1.,skyStrength);
 float laid=skyStrength*mix(smoothstep(.03,.63,glazeHeight),smoothstep(-.02,.332,glazeHeight),shadowMix);
 float ribbons=smoothstep(.31,.77,cloud.g+.116*sin(h*42.+x*.43+.071*clock));
 float reliefInk=.68+.394*shine+.512*textureLight+.121*ribbons;
 vec3 ultramarine=skyInk*reliefInk;
 float leafLight=(1.-smoothstep(.0,.326,abs(h-.129)))*ribbons;
 ultramarine+=vec3(.236,.118,.043)*leafLight;
 float silver=1.-smoothstep(.0008,.0016+fwidth(r),rings);
 ultramarine+=vec3(.183,.118,.049)*(.36+.51*shadowMix)*silver;
 vec3 vaulted=mix(c,ultramarine,laid);
 vaulted+=shadowMix*(.76*star*pulse+.073*silver)*(vec3(.99,.771,.39))*smoothstep(.076,.302,h);
 gl_FragColor=vec4(vaulted,0.);`;

export function temper(art,id){
 const sky=art.hidden?.getObjectByName('The far river')?.material;
 const end='gl_FragColor=vec4(c,0.);';
 if(!sky?.fragmentShader?.includes(end))return;
 const [horizon,ink,amount]=washes[id];
 art.u.horizon.value.set(...rgb(horizon));
 sky.uniforms={...sky.uniforms,skyInk:{value:new Vector3(...rgb(ink))},skyStrength:{value:amount}};
 sky.fragmentShader='uniform vec3 skyInk;\nuniform float skyStrength;\n'+sky.fragmentShader.replace(end,glaze);
 sky.needsUpdate=true;
}
