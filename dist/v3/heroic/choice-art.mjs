// Miniatures have no document ids. Several copies can share a page
// with the campaign's map symbols and the two battle dialogs.
const gold='#f5c376',light='#fff0b5',shade='#663721',ink='#301525';
const svg=(name,size,drawing)=>'<svg class="hc-'+name+'" viewBox="0 0 '+size+' '+size+'" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">'+drawing+'</svg>';
const octagon='M50 2 65 12 86 14 88 35 98 50 88 65 86 86 65 88 50 98 35 88 14 86 12 65 2 50 12 35 14 14 35 12Z';
const mirror=marks=>marks+'<g transform="translate(100 0) scale(-1 1)">'+marks+'</g>';
const faces={
 kamen:
  '<path fill="#724531" d="M22 64 30 33 49 24 70 33 78 64 50 87Z"/>'+
  mirror('<path fill="#bf8451" d="M49 32 31 37 25 58 34 71 38 60 31 50 43 50 46 62 50 61Z"/>'+
   '<path fill="'+light+'" d="M26 34 22 22 34 28 40 19 50 29 50 41Z"/>'+
   '<path fill="#9d3927" d="M32 43 45 45 42 51 35 49Z"/>'+
   '<path fill="#fff49c" d="M34 45 43 47 40 49Z"/>'+
   '<path fill="'+gold+'" d="m49 60-10-3-7 12 12 8 6-5Z"/>'+
   '<path fill="#7e3e22" d="m50 62-8 3-5 5 13-4Z"/>'+
   '<path fill="#472319" d="m25 56-5-7 3-14 8 1Z"/>')+
  '<path fill="'+gold+'" d="m50 10 8 23-8 11-8-11Z"/>'+
  '<path fill="#ffefb9" d="m50 16 1 17-5 1Z"/>'+
  '<path fill="#64192b" d="m50 26 4 7-4 6-4-6Z"/>'+
  '<path fill="#ffe1a0" d="m50 44 5 14-5 4-5-4Z"/>'+
  '<path fill="#e2aa54" d="m43 70 7-2 7 2-7 13Z"/>',
 iney:
  mirror('<path d="M44 48Q24 39 27 21M31 38 19 34 14 25M32 38 33 29 39 20M26 30 20 24 20 17M40 43 40 35 45 29" fill="none" stroke="'+gold+'" stroke-width="3"/>'+
   '<path fill="#73bfb9" d="M41 49Q30 39 17 42 23 54 41 56Z"/>'+
   '<path fill="#c1faf3" d="M50 37 40 44 32 57 43 67 46 76 50 82Z"/>'+
   '<path fill="#398890" d="m37 51 9 2-3 10-10-6Z"/>'+
   '<path fill="#072538" d="m36 51 9 3-3 3-4-1Z"/>'+
   '<circle cx="41" cy="55" r="1.7" fill="'+light+'"/>')+
  '<path fill="#87cfd2" d="m50 45 6 21-6 10-6-10Z"/>'+
  '<path fill="#20354b" d="m44 73 6-1 6 1-6 5Z"/>'+
  '<path fill="'+light+'" d="M50 19 53 33 61 36 53 40 50 51 47 40 39 36 47 33Z"/>'+
  '<path fill="#2c7685" d="m50 30 3 6-3 6-3-6Z"/>',
 volnya:
  '<path d="M64 49Q88 58 67 74C54 85 23 78 34 65Q39 60 48 62" fill="none" stroke="#dda94b" stroke-width="8"/>'+
  '<path d="M64 49Q88 58 67 74C54 85 23 78 34 65" fill="none" stroke="#803128" stroke-width="4"/>'+
  mirror('<path fill="#a83c36" stroke="'+gold+'" stroke-width="1.8" d="M45 47Q35 25 13 22L24 35 11 34 24 46 16 46Q25 57 42 54Z"/>'+
   '<path fill="'+light+'" d="m43 47-20-19 9 15-12-5 14 11-8-1 14 5Z"/>'+
   '<path fill="#d7a051" d="M51 31 37 20 40 35 33 46 40 60 50 65Z"/>'+
   '<path fill="#3c182d" d="m35 40 11 6-2 6-7-6Z"/>'+
   '<path fill="#fff7a4" d="m38 44 7 3-2 2Z"/>')+
  '<path fill="'+light+'" d="m49 16-6 21h7l-4 13 13-20h-7l5-14Z"/>'+
  '<path fill="#6c222a" d="m50 47 10 11-10 10-10-10Z"/>'+
  '<path fill="#ffe76c" d="m50 52 3 6-3 5-3-5Z"/>'
};
export function emblem(order){
 const enamel={kamen:'#723621',iney:'#124457',volnya:'#542138'}[order]||'#642527';
 const leaf='<path d="M50 3 55 11 50 16 45 11Z" fill="'+gold+'"/><path d="m50 6 2 4-2 3-2-3Z" fill="'+ink+'"/>';
 return svg('emblem',100,'<path fill="'+shade+'" stroke="'+light+'" stroke-width="1.3" d="'+octagon+'"/>'+
  Array.from({length:8},(_,i)=>'<g transform="rotate('+45*i+' 50 50)">'+leaf+'</g>').join('')+
  '<circle cx="50" cy="50" r="39" fill="'+enamel+'" stroke="'+gold+'" stroke-width="2"/>'+
  '<circle cx="50" cy="50" r="35.5" stroke-dasharray="1 4.55" stroke="'+light+'" opacity=".65" stroke-width="1.3"/>'+
  faces[order]);
}
const symbols={
 locked:'<path d="M12 17v-4a6 6 0 0 1 12 0v4" fill="none" stroke="'+light+'" stroke-width="3"/><path d="M9 16h18v11H9z"/><path d="M18 18l2 3-2 4-2-4z" fill="'+ink+'"/>',
 won:'<path d="m5 21 3-12 6 7 4-10 4 10 6-7 3 12-13 6z"/><path d="M9 23h18v3H9Zm9-11 3 6-3 3-3-3Z" fill="#84211d"/>',
 held:'<path d="M13 8 28 18 13 28Z"/>',
 available:'<path d="m18 4 3 9 6-4-3 6 9 3-9 3 3 6-6-4-3 9-3-9-6 4 3-6-9-3 9-3-3-6 6 4Z"/><path fill="#a21e28" d="m18 12 4 6-4 6-4-6Z"/>'
};
export function mark(key){
 const base={locked:'#2a3440',won:'#174e4a'}[key]||'#8a2324';
 return svg('mark',36,'<path fill="'+base+'" stroke="'+gold+'" stroke-width="1.4" d="M18 1 31 5l4 13-4 13-13 4-13-4-4-13L5 5Z"/>'+
  '<g fill="'+light+'">'+symbols[key]+'</g>');
}
