// The goldsmiths' painting is also the first close-up in the city atlas.
// These strokes use coordinates in its original 1557 x 1010 composition.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const settings=[
 [202,632,16],[244,642,18],[312,620,26],[371,628,15],[469,481,15],[504,465,12],
 [536,477,14],[359,758,16],[312,769,16],[869,695,20],[902,702,12],[486,610,12]
];
const shrineWindows=[[60,201],[104,200],[154,198],[201,195],[154,376],[185,369],[291,362],[329,348],[686,441],[744,419],[1278,321],[1313,311],[1364,306]];
const lamps=[[350,878,55],[203,629,20],[310,616,29],[472,477,18],[505,460,19],[536,473,20],[868,690,26],[865,777,29],[1349,803,25]];
const finials=[[136,19],[272,358],[75,463],[146,550],[415,402],[791,353],[906,453],[1035,451],[764,554],[600,649],[929,643],[1055,579],[122,824],[674,682],[1311,369],[1330,171]];
const ripples=[
 [865,333,58],[975,263,42],[1073,206,50],[1168,167,52],[1460,175,69],[982,362,76],[1066,464,39],
 [1187,494,72],[1281,679,73],[1432,692,68],[1203,778,56],[1096,833,62],[1111,908,26],[1505,947,77],
 [1274,955,104],[1400,966,113],[1315,990,129]
];
const lantern=(x,y,r)=>`<use href="#gp-rosette" transform="translate(${x} ${y}) scale(${r/20})"/>`;
const spire=(x,y)=>`<use href="#gp-light" x="${x}" y="${y}"/>`;
const line=(x,y,w)=>`<g transform="translate(${x} ${y}) scale(${w/65} 1)">
 <path d="M-52 1Q-43-1-30 0T-6-1M7 1Q28 2 47-1M-42 8L-24 7M-15 7Q-2 5 22 7T50 7M-9 12L2 12M9 12L35 12" stroke="#ffd15d" stroke-width="1"/>
 <path d="M-39 4L-19 3M-7 4L2 4M15 4L31 4M-20 12L-11 12M-5 16L10 16" stroke="#fff6b1" stroke-width="1.4"/></g>`;

// Timber frames, the crimson folds of canvas and the hand-stitched seams.
const hems='M75 463Q112 532 146 547Q188 593 252 573Q316 602 337 559Q397 575 415 495M146 549V663M416 492V667M277 359Q296 451 334 405Q398 453 416 401Q464 459 507 389Q532 447 579 382Q596 429 647 348M507 391V438M790 354Q818 450 848 421Q879 472 908 452Q929 519 961 476Q997 527 1008 460Q1027 492 1036 451M764 556Q751 611 793 607Q803 666 856 633Q893 678 928 645Q962 699 989 624Q1023 668 1056 580M600 649Q622 709 667 683Q700 736 724 697Q771 720 783 679';
const ropes='M75 463Q281 405 304 390M145 547Q268 507 415 495M275 358Q356 386 416 401Q540 411 647 348M793 354Q880 367 952 390M793 354Q843 439 907 452Q952 464 1036 451M764 555Q881 630 929 644Q1018 633 1057 579M598 647Q691 689 783 679M61 708Q173 739 258 682';
const stone='M103 245Q143 247 227 236M85 337L231 308M1221 277L1416 250M277 272L367 250M661 418Q677 356 715 385M720 385Q738 330 767 365M832 235Q865 169 900 215M932 192Q1017 75 1084 183M1129 97Q1177-17 1243 80M1287 57Q1321-32 1364 36M1180 587Q1208 549 1232 569M1242 565Q1299 487 1359 548M1372 544Q1400 498 1424 521M1003 766Q1045 697 1070 736M1074 720Q1122 636 1157 688';
const cathedral='M25 142L207 126M49 234V173Q58 147 70 163V237M93 240V170Q104 147 115 160V239M141 242V165Q151 141 164 157V238M193 230V160Q202 141 210 151V230M284 329Q295 309 304 322M321 319Q332 301 345 312M1273 348V304Q1277 274 1286 295V347M1303 342V298Q1311 269 1323 288V338M1352 331V290Q1360 260 1372 281V328';
const gilding='M1054 430L1089 444M765 641L766 777M907 457V530M594 647V787M930 642V774M1057 585V657M751 649V775M418 405V491M648 344L643 450M282 356V412M279 554V675M142 548V660M68 746V847';

export function plazaGold(){
 return `<defs>
 <radialGradient id="gp-fire"><stop stop-color="#fffac7"/><stop offset=".34" stop-color="#ffce42" stop-opacity=".61"/><stop offset="1" stop-color="#ed5900" stop-opacity="0"/></radialGradient>
 <path id="gp-light" d="M0-8L1-1L6 0 1 1 0 7-1 1-6 0-1-1Z" fill="#fff3a5"/>
 <g id="gp-rosette" stroke-width=".94">
  <circle r="18" stroke="#fff596"/><circle r="13.5" stroke="#a14a11" stroke-dasharray="2 1.07"/>
  <path d="M0-12L2-5L9-8L5-2L12 0 5 2 9 8 2 5 0 12-2 5-9 8-5 2-12 0-5-2-9-8-2-5Z" stroke="#fff1a2"/>
  <circle r="2.5" fill="#fffac1" stroke="#bd6119"/>
 </g>
 </defs>
 <g fill="none" stroke-linejoin="round" stroke-linecap="round">
  <g opacity=".71">
   <path d="${stone}" stroke="#824625" stroke-width="2.4"/>
   <path d="${stone}" stroke="#ffe58a" stroke-width="1.36" stroke-dasharray="3.9 1.2"/>
   <path d="${cathedral}" stroke="#fff4ca" stroke-width="1.46"/>
   ${shrineWindows.map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0-16V11M-5-10H5M-3-4H3" stroke="#ffdd73" stroke-width="1.12"/>`).join('')}
  </g>
  <g opacity=".79">
   <path d="${hems}" stroke="#87250e" stroke-width="3.65"/>
   <path d="${hems}" stroke="#ffbf4b" stroke-width="1.93"/>
   <path d="${hems}" stroke="#fff9b4" stroke-width="1.39" stroke-dasharray="1.4 3.9"/>
   <path d="${ropes}" stroke="#fff4ba" stroke-width="1.42"/>
   <path d="${gilding}" stroke="#fff792" stroke-width="1.51" stroke-dasharray="6.6 2.1"/>
   ${settings.map(q=>lantern(...q)).join('')}
  </g>
  <g opacity=".76">
   ${ripples.map(q=>line(...q)).join('')}
   <path d="M1242 764L1391 726M1262 925L1415 874M1166 892Q1257 967 1444 907M1165 899Q1240 976 1442 918" stroke="#ffe685" stroke-width="1.77"/>
   <path d="M1183 911Q1292 985 1433 927" stroke="#fff4b6" stroke-width="2.3" stroke-dasharray="1.2 5.4"/>
   <g transform="translate(1349 806) rotate(-17)">
    ${repeat(24,i=>`<path d="M0 10L0 ${i%3===0?48:i%2===0?38:28}" transform="rotate(${15*i})" stroke="#ffeb76" stroke-width=".92"/>`)}
    <circle r="9" stroke="#ffffb2" stroke-width="1.6"/>
   </g>
  </g>
 </g>
 <g opacity=".85">${finials.map(q=>spire(...q)).join('')}</g>
 ${lamps.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gp-fire)" opacity=".67"/>${spire(x,y)}`).join('')}
 <g class="gp-glows">
  <path d="M316 883Q313 875 330 868L327 851Q341 872 343 862L349 837Q350 852 361 857L367 847Q365 860 375 868L372 857Q387 865 381 883Z" fill="#ffbc1d" opacity=".78"/>
  <path d="M325 884L341 864Q342 873 346 873L350 855L359 878L364 864L379 884Z" fill="#fffac2"/>
  <path d="M346 833L349 829M352 821L351 813M336 855L330 843M358 844L364 828M376 850L381 844M325 835L321 833M374 813L369 818" stroke="#ffde55" stroke-width="1.74"/>
 </g>`;
}
