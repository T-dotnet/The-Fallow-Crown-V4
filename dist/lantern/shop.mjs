// Gilded surround for the selected piece. Keep it separate from the
// painting so the keeper’s face and the jeweller’s hands remain clear.
const moulding='M12 610V215C12 115 75 58 180 14C285 58 348 115 348 215V610';
const band=(width,color,dash='')=>'<path d="'+moulding+'" fill="none" stroke="'+color+
 '" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const scroll='<path d="M12 210V12H119Q57 47 32 94T12 210ZM23 23V69Q36 43 69 23Z" fill-rule="evenodd" fill="#623021"/>'+
 '<path d="M16 135Q17 50 108 15M20 72Q39 34 76 19M22 39Q26 21 45 22" fill="none" stroke="#f3c474" stroke-width="1.6"/>'+
 '<path d="M20 16L24 23L21 30L17 23ZM23 101Q26 80 41 66L32 86L42 85ZM71 30Q86 19 102 20L85 27L86 33Z" fill="#e1ac50"/>';
export const arch='<svg class="shop-arch" viewBox="0 0 360 610" preserveAspectRatio="none" aria-hidden="true">'+
 '<path d="'+moulding+'H360V0H0V610Z" fill="#091826" fill-opacity=".91"/>'+scroll+
 '<g transform="translate(360) scale(-1 1)">'+scroll+'</g>'+
 band(20,'#421924')+band(17,'#d09546')+band(14,'#ffdd8a')+band(12,'#693b24')+band(9,'#142334')+
 band(5,'#cb9342','2 5')+band(2,'#ffeb97','2 5')+
 '<path d="M2 239H22V256H2ZM338 239H358V256H338Z" fill="#9f4722" stroke="#fcd889" stroke-width="2"/>'+
 '<path d="M2 243H22M2 252H22M338 243H358M338 252H358" stroke="#ffd370" stroke-width="2"/></svg>';
export function workshop(place){
 const image=new URL('./art/'+place+'.webp',import.meta.url);
 return '<div class="shop-wall" aria-hidden="true"><div class="shop-mural"><img draggable="false" fetchpriority="high" '+
  'alt="" src="'+image.href+'"></div></div>';
}
