import{marks}from"./part-SSUATENK.js";import{icon}from"./part-L3OI7D3A.js";var esc=value=>String(value??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");var symbols={reset:"overview",arts:"arts",bag:"bag",pin:"arrow",repair:"mallet",menu:"options",list:"tiles",details:"inspect",auto:"play","stop-auto":"pause",forecast:"enemy",guide:"info",dressing:"health",hammer:"mallet",channel:"tempest",relay:"quill"};var glyph=id=>id==="hour"?hourMark:fieldMarks[id]||icon(marks[id]||symbols[id]||id);var svg=(name,box,art)=>'<svg class="'+name+'" viewBox="'+box+'" aria-hidden="true" focusable="false">'+art+"</svg>";var leaf="url(#bh-leaf)";var ticks=Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+')" d="M0 -25 1.4 -23 0 -20 -1.4 -23Z"/>').join("");var face=`<g fill="${leaf}">
 <circle r="27" fill="#101e2c" stroke="${leaf}" stroke-width="1.5"/>${ticks}
 <circle r="19.5" fill="#173838" stroke="#d59751" stroke-width="1"/>
 <path d="M-11-14H11V-11H-11ZM-11 11H11V14H-11ZM-9-10H9Q9-4 2 0Q9 4 9 10H-9Q-9 4-2 0Q-9-4-9-10"/>
 <path fill="#52222a" d="M-7-9H7Q7-4 0 0Q7 4 7 9H-7Q-7 4 0 0Q-7-4-7-9"/>
 <path fill="#ffebae" d="M-5-6H5Q4-3 0-1Q-4-3-5-6M-5 8 0 4 5 8ZM0 0 1 2 0 3-1 2Z"/>
</g>`;var standard=svg("hour-standard","0 0 72 128",`
 <path d="M3 -5H69V101Q55 101 36 126Q17 101 3 101Z" fill="url(#bh-flag)" stroke="${leaf}" stroke-width="2"/>
 <path d="M7 -3V97Q19 98 36 119Q53 98 65 97V-3" fill="none" stroke="#daa350"/>
 <path d="M11 0H61V94L36 112 11 94Z" fill="url(#bh-weave)" opacity=".22"/>
 <g fill="${leaf}"><path d="M34 5H38V10H42V13H38V17L44 24 53 15 48 31H24L19 15 28 24 34 17V13H30V10H34Z"/>
 <path d="M24 32H48V34H24ZM36 93 40 100 36 111 32 100ZM18 91Q30 91 32 101Q22 101 18 91M54 91Q42 91 40 101Q50 101 54 91"/>
 <path d="M36 20 39 25 36 29 33 25Z" fill="#164647"/></g>
 <g transform="translate(36 63)">${face}</g>`);var frond=`<g fill="${leaf}"><path d="M0 18H64Q75 18 89 7Q86 15 67 18L89 20Q82 24 71 20L0 19Z"/>
 <path d="M45 17Q34 16 29 9Q41 8 45 17M53 17Q48 8 40 6Q57 4 60 17M65 15Q65 6 75 1Q74 10 65 15M33 20Q27 28 17 27Q21 20 33 20M61 21Q51 30 41 27Q47 19 61 21M71 21Q77 23 80 32Q70 28 71 21"/>
 <path d="M9 18 16 14 23 18 16 22Z" stroke="#e8b566" fill="#8c2424"/>
 <circle cx="49" cy="18" r="2.6" fill="#8be8cc" stroke="#f5ca7a"/></g>`;var frieze=svg("hour-frieze","0 0 212 36",frond+'<g transform="translate(212 0) scale(-1 1)">'+frond+'</g><g transform="translate(106 18) scale(.63)">'+face+"</g>");var hourglass=svg("hour-seal","-29 -29 58 58",face);var hourMark=svg("sigil sigil-hour","-17 -17 34 34",`<g fill="${leaf}">
 <path d="M-13-16H13V-12H-13ZM-13 12H13V16H-13ZM-11-11H11Q11-5 3 0Q11 5 11 11H-11Q-11 5-3 0Q-11-5-11-11"/>
 <path fill="#2c1d27" d="M-8-10H8Q8-5 0 0Q8 5 8 10H-8Q-8 5 0 0Q-8-5-8-10"/>
 <path fill="#ffedb2" d="M-6-7H6Q4-4 0-2Q-4-4-6-7M-6 9 0 5 6 9ZM0 0 1 2 0 4-1 2Z"/>
 <path d="M-15-11H-13V11H-15ZM13-11H15V11H13Z"/>
</g>`);var bronze=(id,shape)=>svg("sigil sigil-"+id,"0 0 36 36",'<g fill="'+leaf+'">'+shape+"</g>");var fieldMarks={sunder:bronze("sunder",`
  <path d="M17 2 3 7Q2 26 16 33L13 24 18 20 10 17 16 10ZM21 4 33 8Q34 26 20 34L17 25 24 19 16 16 20 11Z"/>
  <path fill="#862d27" d="M13 7 6 10Q6 22 12 26L10 23 13 21 6 18 13 10ZM23 8 30 11Q30 22 21 29L21 26 28 18 21 15Z"/>
  <path fill="#fff6c6" d="M21 1 19 12 14 16 23 19 15 25 18 34 11 24 17 20 8 17 14 10Z"/>`),steal:bronze("steal",`
  <path d="M12 10 8 4 14 6 18 2 22 6 28 4 24 10ZM12 13Q2 19 3 27Q4 34 18 33Q33 34 33 26Q32 18 24 13Z"/>
  <path fill="#6b2a22" d="M14 15Q6 20 6 27Q7 31 18 30Q29 31 30 26Q29 20 22 15Z"/>
  <path d="M10 10H26V13H10ZM18 16 23 22 18 28 13 22Z"/>
  <path d="M26 12Q29 9 31 13L35 14 32 17 28 13Z" fill="#9af0d5"/>`),skin:bronze("skin",`
  <path d="M13 2H23L24 6Q27 8 31 5L35 10Q25 17 34 26L30 32Q26 29 22 31L18 35 14 31Q10 29 6 32L2 26Q11 17 1 10L5 5Q9 8 12 6Z"/>
  <path fill="#804327" d="M15 5 21 5 22 8Q25 11 31 8Q22 18 30 27L29 29Q21 26 18 32Q15 26 7 29L6 27Q14 18 5 8Q11 11 14 8Z"/>
  <path d="M18 8 20 15 26 12 22 20 18 28 14 20 10 12 16 15Z"/>
  <path fill="#7f3225" d="M18 15 20 19 18 23 16 19Z"/>`)};export{esc,glyph,standard,frieze,hourglass};
