// Two miniature enamel portraits. The same artwork is readable inside
// the crown arch on the contract book, the battlefield and the tavern rail.
const red=`
 <path fill="#4a1e27" d="M22 103Q8 15 64 15Q116 17 108 108Z"/>
 <path fill="#261618" d="M19 66Q16 28 54 23Q106 21 105 61Q114 81 98 81Q87 102 81 63Q39 83 28 81Q16 79 19 66Z"/>
 <path fill="#421b19" d="M28 56Q51 13 95 42L100 104L35 118Z"/>
 <path fill="url(#skin)" d="M49 94L45 117L68 141L89 113L79 88Z"/>
 <path fill="#6c2a1e" d="M48 94L79 91L82 99L62 118L46 111Z"/>
 <path fill="url(#skin)" d="M39 53L46 40L82 34L94 56L91 84L77 102L68 106L60 104L43 88L33 65Z"/>
 <path fill="#e19658" d="M74 55L80 42L88 58L86 69L72 75L80 79L74 85L87 79L84 90L77 96L73 101L69 103L75 94L72 90L79 88L69 77Z"/>
 <path fill="#ae5032" d="M49 76L65 73L64 78L53 81L45 79M66 72L70 63L71 76L77 78L68 81L64 78Z"/>
 <path fill="#fbc983" d="M61 60L57 56L48 60L54 63ZM76 61L81 56L90 60L83 63Z"/>
 <path fill="#612b22" d="M41 62Q54 53 62 65L52 60ZM74 65Q80 54 90 61L81 60Z"/>
 <path fill="#fff0c6" d="M46 67Q54 62 61 68L55 71L50 70ZM75 68Q81 63 88 67L83 70L78 70Z"/>
 <g fill="#31504b"><circle cx="55" cy="67.4" r="3.2"/><circle cx="82" cy="67.1" r="3.2"/></g>
 <path fill="#351c1b" d="M43 64Q53 66 55 64L62 68L54 66L49 69ZM74 68L81 64L90 64L86 68L82 66Z"/>
 <path fill="#893530" d="M58 87L67 84L69 85L72 84L80 85L70 91L64 90Z"/>
 <path fill="#fcac80" d="M63 87L76 86L69 88Z"/>
 <path fill="#522621" d="M34 49Q78 14 89 44Q74 41 52 53L43 71L38 85L27 76ZM76 38L97 75L108 48Z"/>
 <path fill="#a74520" d="M30 62Q43 34 84 32Q53 45 30 62M43 62Q50 46 74 44L54 51ZM78 38Q96 39 94 59L86 43Z"/>
 <path fill="#20131c" d="M39 66Q46 104 32 116L42 123Q55 111 39 66Z"/>
 <path fill="url(#leaf)" d="M39 75L44 85L39 96L34 85ZM94 75L98 85L94 96L90 85Z"/>
 <path fill="#ffd980" d="M38 80L40 86L38 88ZM93 80L94 86L93 88Z"/>
 <path fill="url(#cloak)" d="M0 160L4 124L33 104L49 97L66 124L83 99L117 113L134 155Z"/>
 <path fill="#fdbb59" d="M13 119L42 99L66 124L87 99L117 115L87 104L66 130L41 104Z"/>
 <path fill="#620f1b" d="M22 149L39 110L50 144L40 124ZM84 148L92 117L116 148L95 130Z"/>
 <path fill="url(#leaf)" d="M66 113L79 130L65 146L53 130Z"/>
 <path fill="#ed7418" d="M66 120L73 129L66 138L59 129Z"/>
 <path fill="#ffd785" d="M66 121L67 128L72 130L67 131L66 137L64 131L60 129L64 128Z"/>
 <g fill="#27151b"><circle cx="27" cy="59" r="11"/><circle cx="29" cy="73" r="8"/><circle cx="40" cy="53" r="9"/><circle cx="96" cy="53" r="11"/><circle cx="99" cy="66" r="6"/></g>
 <g fill="#743027"><circle cx="48" cy="76" r="1"/><circle cx="52" cy="79" r="1"/><circle cx="55" cy="76" r="1"/><circle cx="80" cy="75" r="1"/><circle cx="84" cy="77" r="1"/></g>
 <g transform="rotate(-4 64 42)">
  <ellipse fill="#53211a" stroke="url(#leaf)" stroke-width="2" cx="63" cy="47" rx="55" ry="10"/>
  <path fill="url(#cloak)" stroke="#e09334" stroke-width="1.8" d="M12 45L27 35Q29 11 64 10Q98 11 100 35L115 45Q68 39 12 45Z"/>
  <path fill="none" stroke="#f3b14b" stroke-width="1.2" d="M28 35Q60 29 100 35M33 34Q37 16 61 11M50 33Q52 16 65 11M70 33Q69 14 65 11M92 34Q87 14 66 11"/>
  <path fill="url(#leaf)" d="M65 5L76 10L65 14L54 10ZM69 24L76 33L69 43L62 33Z"/>
  <path fill="#fe831e" d="M69 27L73 33L69 38L65 33Z"/>
 </g>`;

const blue=`
 <path fill="#122332" d="M27 85L24 48Q27 24 62 21Q104 24 103 69L100 102L77 128L44 116Z"/>
 <path fill="url(#steel)" d="M0 150L3 123L36 101L93 99L122 116L137 159Z"/>
 <path fill="#0c1f30" d="M0 151L8 128L37 119L57 151ZM80 155L88 114L129 130L134 150Z"/>
 <path fill="url(#leaf)" d="M3 122L42 108L75 138L111 110L127 117L106 116L74 148L40 115Z"/>
 <path fill="url(#skin)" d="M31 55L92 48L96 88L80 108L56 117L34 91Z"/>
 <path fill="#faba70" d="M39 59L54 60L51 72L44 76L32 72ZM60 60L87 57L78 74L66 72Z"/>
 <path fill="#803625" d="M79 57L85 78L67 78L82 85L69 99L88 92L95 55ZM56 63L48 84L60 86L66 81L58 83Z"/>
 <path fill="#ffdc91" d="M55 64L50 80L59 80L57 73L60 67Z"/>
 <path fill="#481e18" d="M32 62Q48 61 53 71L41 66L33 67ZM61 70Q71 58 88 61L78 65Z"/>
 <path fill="#532619" d="M35 72L43 68L52 73L42 74ZM62 72L75 68L84 70L70 74Z"/>
 <path fill="#efd39e" d="M38 72L46 71L49 73ZM65 72L74 70L80 71Z"/>
 <path fill="#d0ad86" d="M33 61L47 61L53 67L42 64ZM60 67L66 61L84 60L72 64Z"/>
 <path fill="#a85230" d="M34 80L49 86L40 86L45 97ZM76 97L89 80L91 91L79 109L57 119L47 105L61 111Z"/>
 <path fill="#4f241e" d="M45 94L59 90L71 95L63 99L53 99Z"/>
 <path fill="#ca7953" d="M50 97L66 95L61 99Z"/>
 <path fill="#432822" d="M59 87Q55 83 50 86Q39 94 34 86Q36 99 50 94L59 90Q80 103 85 85Q80 95 68 86Q62 83 59 87Z"/>
 <path fill="#985531" d="M40 93L51 87L55 87L45 93ZM65 87L69 87L78 93L73 93Z"/>
 <path fill="#193344" stroke="url(#leaf)" stroke-width="2" d="M32 97L57 116L93 100L82 123L61 134L35 117Z"/>
 <path fill="url(#steel)" d="M17 100L23 51Q20 29 49 20L62 7L76 20Q100 24 104 55L111 103L90 117L86 54L29 59L35 110Z"/>
 <path fill="#1d3646" d="M19 96L27 57L30 99ZM93 59L102 61L107 98L95 107Z"/>
 <path fill="#86b3b6" d="M34 45Q40 24 58 21L45 31L41 44ZM69 21L82 25L95 41L77 32Z"/>
 <path fill="url(#leaf)" d="M20 48Q58 38 104 48L105 59Q63 52 21 59ZM52 49L62 3L71 49L60 70Z"/>
 <path fill="#0e3144" d="M55 47L62 30L68 47L60 61Z"/>
 <path fill="#7ddbd2" d="M59 46L62 39L63 47L61 53Z"/>
 <path fill="none" stroke="#dbab63" stroke-width="3" stroke-dasharray="3 3" d="M23 95L27 61M101 97L96 61"/>
 <path fill="#301a22" d="M72 125L80 132L75 142L66 135Z"/>`;

const rays=Array.from({length:36},(_,i)=>'<path transform="rotate('+i*10+' 64 67)" d="M62 9L66 9L65 15L63 15Z"/>').join('');
function miniature(person){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 148"><defs>'+
  [['steel','365364','93b5b7','294660'],['leaf','a34725','fce69a','b67230'],
   person===red?['skin','6b2c24','c0734e','9e563a']:['skin','95482e','df905c','a45631'],
   ['cloak','6a131f','d94c29','8b1b1c']].map(([id,a,b,c])=>
    '<linearGradient id="'+id+'" x2="87%" y2="37%"><stop stop-color="#'+a+'"/><stop offset=".36" stop-color="#'+b+'"/><stop offset="1" stop-color="#'+c+'"/></linearGradient>').join('')+
  '</defs><rect width="128" height="148" fill="#192631"/><circle cx="64" cy="67" r="60" fill="#994923" stroke="#f0b052" stroke-width="2"/>'+
  '<circle cx="64" cy="67" r="51" fill="#da8631" stroke="#fae0a0"/><g fill="#f9c86c">'+rays+'</g>'+person+'</svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
const faces={torch:miniature(red),marshal:miniature(blue)};
export const headshot=id=>Object.hasOwn(faces,id)?faces[id]:'';
