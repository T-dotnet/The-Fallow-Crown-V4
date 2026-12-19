// Small enamel inlays for the V2 battlefield. Paint servers and the
// pierced border are shared by every button, including the standalone
// battles. Their labels and costs always remain real HTML.
import {campaign3} from '../v3/routes.mjs';
import {orderButton} from '../v3/command/field.mjs';
const gold='url(#bh-leaf)';
const svg=(name,box,art,stretch=false)=>'<svg aria-hidden="true" focusable="false" class="'+name+'" viewBox="'+box+'"'+
 (stretch?' preserveAspectRatio="none"':'')+'>'+art+'</svg>';
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const use=(id,transform)=>'<use href="#ii-'+id+'"'+(transform?' transform="'+transform+'"':'')+'/>';
const radial=(n,shape)=>repeat(n,i=>'<g transform="rotate('+(360*i/n)+')">'+shape+'</g>');
const sides=(width,shape)=>shape+'<g transform="translate('+width+' 0) scale(-1 1)">'+shape+'</g>';
const berry='<path d="M0-4 3 0 0 4-3 0Z" fill="#b03724" stroke="#f9cf76" stroke-width="1.2"/>';
const flame='<path d="M0-14Q8-8 5-3L9-7Q13 7 0 10Q-11 8-9-4L-6-1Q-6-7 0-10Z" fill="#ff972f"/>'+
 '<path d="M1-7Q7 2 0 6Q-5 4-4-1L-2 1Z" fill="#fff2b9"/>';
const rays=repeat(24,i=>'<path transform="rotate('+(15*i)+')" d="M0-41 2-35 0-33-2-35Z" fill="'+gold+'"/>');

export const commandMetal=svg('bh-metals','0 0 1 1',`<defs>
 <linearGradient id="ii-gold" x1=".2" y1="0" x2=".7" y2="1">
  <stop stop-color="#fff6bf"/><stop offset=".35" stop-color="#f3c673"/>
  <stop offset=".64" stop-color="#b06a2b"/><stop offset="1" stop-color="#ffe195"/>
 </linearGradient>
 <linearGradient id="ii-wave" x1="0" y1="0" x2=".22" y2="1">
  <stop stop-color="#fffbc1" stop-opacity=".18"/><stop offset=".55" stop-color="#f5c278" stop-opacity="0"/>
  <stop offset="1" stop-color="#020716" stop-opacity=".85"/>
 </linearGradient>
 <radialGradient id="ii-garnet" cx=".47" cy=".18" r=".93">
  <stop stop-color="#b03c29"/><stop offset=".56" stop-color="#791c20"/><stop offset="1" stop-color="#360e17"/>
 </radialGradient>
 <g id="ii-setting">
  <circle r="35" fill="#180f18" stroke="#421d13" stroke-width="2"/>
  <circle r="34" stroke="${gold}" stroke-width="3" fill="#3a2116"/>
  <circle r="31" fill="none" stroke="#f7ca7d" stroke-width="2.1" stroke-dasharray="1.5 3.37"/>
  <circle r="28.5" fill="currentColor" stroke="url(#ii-gold)" stroke-width="1.65"/>
  <circle r="27" fill="url(#ii-wave)" stroke="#160f16" stroke-width="1.65"/>
  <path d="M-24-6A25 25 0 0 1 19-16Q-6-20-24-6Z" fill="#fff" opacity=".18"/>
  ${radial(4,'<path d="M0-39 6-33 0-28-6-33Z" fill="'+gold+'"/><path d="M0-36 3-33 0-30-3-33Z" fill="#5e2419"/>')}
 </g>
 <g id="ii-fleur" fill="url(#ii-gold)">
  <path d="M0-10Q-4-4 0 3Q4-4 0-10ZM-1 3Q-3-5-9-4Q-9 2-1 3ZM1 3Q3-5 9-4Q9 2 1 3ZM0 3 3 6 0 9-3 6Z"/>
 </g>
 <g id="ii-lily">
  <path d="M0 0Q4 14 14 19T37 16Q45 13 45 8T39 6Q36 10 41 11M8 14Q7 7 14 4" fill="none" stroke="${gold}" stroke-width="1.4"/>
  <path d="M2 3Q-1 15 2 20Q8 15 2 3M7 10Q9 6 18 4Q16 12 7 10M13 17Q19 13 28 16Q25 21 13 17M18 14Q18 8 30 7Q28 14 18 14M31 18Q38 17 41 22Q35 28 31 18" fill="${gold}"/>
  <circle cx="9" cy="16" r="2.3" fill="#b33228" stroke="#f2ba67"/>
 </g>
</defs>`);

// Inset metal appears above the cloth. Tiny dashed lines suggest linked
// gold tesserae without scaling every button's stroke at phone widths.
export const rim=svg('cast-rim','-39 -39 78 78',use('setting'));
export const halo=svg('solar','-51 -51 102 102',`
 <circle r="42.5" fill="#411821" stroke="${gold}" stroke-width="1.2"/>
 <circle r="39.5" fill="#143035" stroke="${gold}" stroke-width="3"/>
 <circle r="36" fill="none" stroke="#d59e51" stroke-width="2" stroke-dasharray="1 3"/>
 ${rays}
 ${radial(8,'<path d="M0-50 4-41 0-37-4-41Z" fill="'+gold+'"/><path d="M0-46 2-42 0-40-2-42Z" fill="#912722"/>')}
`);
export const hinge=svg('hinge','-7 0 14 94',`
 <path d="M0 3V91" stroke="${gold}" opacity=".73"/>
 <path d="M0 4 2 9 0 25-2 9ZM0 90 2 85 0 69-2 85Z" fill="${gold}"/>
 <path d="M0 35 5 47 0 59-5 47Z" fill="#2b1721" stroke="${gold}"/>
 ${use('fleur','translate(0 47) scale(.65)')}`,true);
export const panel=svg('illuminated','0 0 120 104',`
 <path d="M3 18 14 7H43L60 2 77 7H106L117 18V88L108 98H77L60 102 43 98H12L3 88Z" fill="url(#bh-green)" stroke="${gold}" stroke-width="1.6"/>
 <path d="M7 22 18 11H102L113 22V86L105 94H15L7 86Z" fill="none" stroke="#b9d2a6" opacity=".42"/>
 ${sides(120,'<path d="M6 22Q7 9 23 8Q19 20 6 22M6 84Q6 97 23 96Q17 85 6 84Z" fill="'+gold+'"/><path d="M7 21 17 12M7 85 17 93" stroke="#562716" stroke-width="1.2"/>')}
`,true);
export const endFrame=svg('turn-frame','0 0 144 88',`
 <path d="M4 21 18 7H53L72 2 91 7H126L140 21V67L126 81H91L72 86 53 81H18L4 67Z" fill="url(#ii-garnet)" stroke="${gold}" stroke-width="3.6"/>
 <path d="M9 23 20 12H124L135 23V65L124 76H20L9 65Z" fill="none" stroke="#f1ba64" stroke-width="1.4"/>
 <g class="fronds">${sides(144,use('lily','translate(12 13) scale(.66)')+use('lily','translate(12 76) scale(.54 -.48)'))}
 ${use('fleur','translate(72 76) scale(.85)')}</g>`,true);
export const turnBanner=svg('turn-banner','-35 -17 70 36',`
 ${sides(0,'<path d="M-34-4Q-25-7-14-2Q-19 1-31 1L-27-1ZM-28 4Q-21 2-14 3Q-15 7-25 7Z" fill="'+gold+'"/>')}
 <path fill="#ffe9ab" d="M-10-11Q-3-15 3-12Q9-9 14-12L10-6 14 0Q5 3 1 0Q-4-2-8 0V13H-10Z"/>
 <path fill="#781e18" d="M-8-9Q-1-12 3-10Q6-7 10-9L7-6 10-2Q5 0 2-2L-8-3Z"/>
 <path fill="#ffedb3" d="M0-10 1-7 5-6 1-5 0-2-1-5-5-6-1-7ZM-9-16-6-13-9-10-12-13ZM-14 11H-4V13H-14Z"/>
`);

// A clasped travelling satchel differentiates the bag from a specific
// vial. The lit book is the school of Arts, not an individual spell.
export const purse=svg('sigil sigil-bag','-24 -24 48 48',`
 <path d="M-10-12V-15Q-10-20 0-20T10-15V-12M-18-4-20 12Q-20 17-14 18H14Q20 17 20 12L18-4" fill="#702622" stroke="${gold}" stroke-width="3"/>
 <path d="M-19-12Q0-16 19-12L21-2Q13 7 0 8Q-13 7-21-2Z" fill="url(#ii-gold)"/>
 <path d="M-16-9Q0-13 16-9L17-3Q0 9-17-3Z" fill="#953c20"/>
 <path d="M-12 4V15M12 4V15" stroke="#dd9950" stroke-width="3"/>
 <path d="M0-5 7 3 0 12-7 3Z" fill="#fff1b3"/><path d="M0-1 3 3 0 7-3 3Z" fill="#138888"/>
`);
export const tome=svg('sigil sigil-arts','-24 -24 48 48',`
 <path fill="#fac767" d="M-21-4Q-7-5 0 3Q7-5 21-4V14Q10 13 0 20Q-10 13-21 14Z"/>
 <path fill="#5e1e26" d="M-18-1Q-10-1 0 7Q10-1 18-1V11Q10 10 0 17Q-10 10-18 11Z"/>
 <path stroke="#ffecb3" stroke-width="1.7" fill="none" d="M-15 4-8 7M-15 8-8 11M15 4 8 7M15 8 8 11"/>
 <g transform="translate(0 -7)">${flame}</g>
 <g transform="translate(0 11)">${berry}</g>
`);

// Keep the same art, shortcut and costs on every V2 battlefield.
export function commandButton(id,label,title,pressed,enabled,glyph,price=''){
 if(campaign3())return orderButton(id,label,title,pressed,enabled,glyph,price);
 const key={move:'M',strike:'X',arts:'C',guard:'G',bag:'V'}[id];
 return '<button data-do="'+id+'" title="'+title+' ('+key+')" aria-keyshortcuts="'+key+'" aria-disabled="'+!enabled+'" aria-pressed="'+pressed+'" class="act'+(pressed?' on':'')+'">'+
  hinge+(pressed?panel:'')+'<i class="gem">'+rim+(glyph||(id==='bag'?purse:tome))+'</i><span>'+label+'</span>'+
  (price?'<small>'+price+'</small>':'')+'<kbd aria-hidden="true">'+key+'</kbd></button>';
}
export function locket(id,url){
 const picture=id==='mara'?'<source media="(min-width:901px) and (min-height:531px)" srcset="/shrine/art/combat-mara.webp">':'';
 return '<span class="locket">'+halo+'<picture>'+picture+'<img class="portrait" src="'+url+'" alt=""></picture></span>';
}
export const endButton=finished=>'<button class="end" data-do="'+(finished?'conclusion':'end')+'">'+
 endFrame+turnBanner+'<span>'+(finished?'Result':'End turn')+'</span></button>';

// A setting redraws the whole menu, including related camera settings.
// Keep the selected row visible and focused in both editions.
export function invokeCommand(button,paper,send){
 if(!button||button.disabled)return;
 const {do:id,key}=button.dataset;
 const setting=paper.open&&['cinema','reduce','fast','quality','sound'].includes(id);
 const scroll=setting?paper.scrollTop:0;
 if(paper.open&&!setting&&id!=='details')paper.close();
 send(id,key);
 if(setting&&paper.open){
  paper.scrollTop=scroll;
  paper.querySelector('[data-do="'+id+'"]')?.focus({preventScroll:true});
 }
}
