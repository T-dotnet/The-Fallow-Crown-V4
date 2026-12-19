// The river atlas and Varda are painted on the same 1672 × 941 board.
// Reuse the clouds, with a separate cut for each district. An isolated
// victory or a bookmark can open a single window beyond the main road.
import {iconClouds} from '../shrine/cartography.mjs';
import {story,contracts} from './story.mjs';

const width=1672,height=941;
const road=story.map(c=>c.id);
export function revealed({wins=[],pending=[],deployed=[],id},currentId=id){
 const next=road.find(key=>!wins.includes(key));
 const known=key=>key===currentId||wins.includes(key)||pending.includes(key)||deployed.includes(key);
 const route=road.filter(key=>key===next||known(key));
 route.splice(1,0,'town');
 if(contracts.some(c=>c.id===currentId)){
  for(const c of contracts)if(known(c.id)||wins.includes(c.requires))route.push(c.id);
 }
 return route;
}

// The negative space follows the roofs, parapets and water. Adjacent cuts
// overlap, so the gold hem recedes with the storm instead of crossing a road.
const district={
 town:'M363 646 Q383 572 447 614 C493 572 552 558 580 585 Q624 544 666 584 C724 583 746 614 710 658 Q753 701 704 722 C729 782 680 816 616 790 Q527 822 489 778 Q390 807 363 764Z',
 feast:'M-10 542 Q21 522 63 550 C124 508 166 557 181 538 Q230 524 256 551 Q298 535 321 558 C377 536 398 559 429 577 Q474 565 497 597 C550 580 593 611 574 663 Q620 689 587 730 Q630 777 585 815 C552 846 631 893 602 955 H-10Z',
 witness:'M-10 -10 H462 Q503 41 474 89 C501 101 529 157 474 179 Q524 199 500 242 Q539 274 505 309 C566 368 511 403 487 405 Q517 427 501 465 Q550 514 512 553 C544 591 568 604 561 644 L-10 650Z',
 dye:'M398 650 C464 585 547 622 600 588 Q634 562 666 588 Q702 564 725 601 C780 575 818 630 856 598 Q904 581 929 609 Q1003 573 1042 603 C1095 557 1147 592 1159 633 Q1228 618 1235 687 C1331 720 1242 783 1290 821 Q1256 857 1306 959 H387Z',
 cistern:'M372 347 Q430 294 495 326 C536 260 600 313 641 301 Q651 270 702 297 C755 268 798 315 864 292 Q912 254 945 301 C1010 275 1040 314 1032 342 Q1119 352 1088 402 C1150 385 1188 453 1140 475 Q1182 505 1150 529 C1219 558 1170 608 1200 676 L373 706Z',
 glass:'M334 -10 H1030 Q1086 20 1055 71 C1103 94 1089 142 1052 158 Q1105 177 1082 218 Q1130 283 1065 305 Q1109 333 1096 399 L346 391Z',
 hospice:'M945 465 Q1039 382 1097 401 Q1152 350 1202 405 C1241 384 1287 414 1304 390 Q1354 355 1392 387 C1464 313 1501 402 1545 353 Q1561 338 1592 350 Q1642 306 1690 343 V960 H991Z',
 lastkey:'M928 -10 H1690 V484 Q1640 429 1580 465 C1524 449 1497 473 1460 428 Q1395 438 1375 394 C1338 422 1262 378 1237 413 Q1181 450 1142 416 Q1102 440 1066 399 Q999 445 966 389 C895 358 983 293 945 259 Q920 215 947 197 Q896 158 948 116Z',
 courier:'M144 228 C69 151 150 61 226 73 Q272 -14 359 31 C455 -17 553 72 506 141 C558 203 488 288 420 255 Q351 287 302 255 Q147 318 144 228Z',
 salvage:'M390 706 Q417 636 482 668 C510 591 611 620 620 658 C705 607 772 686 740 753 Q810 830 725 879 Q752 944 693 960 H374Z',
 toll:'M859 186 C917 121 963 167 1021 138 Q1088 75 1140 165 C1238 135 1291 227 1229 271 C1273 337 1206 406 1138 404 Q1095 458 1024 410 Q970 435 944 383 Q845 377 892 306 Q809 266 859 186Z'
};
let texture;
export function paintClouds(canvas,ids){
 // A single, fixed-resolution plate serves all camera positions. The
 // original city remains an independent image, untouched by the mask.
 canvas.width=width;canvas.height=height;
 if(road.every(id=>ids.includes(id)))return;
 texture??=iconClouds(1);
 const g=canvas.getContext('2d');
 g.drawImage(texture,0,0);
 const windows=ids.map(id=>new Path2D(district[id]));
 g.lineJoin='round';
 for(const [size,color]of [[20,'#08111a70'],[12,'#bb743b96'],[9,'#efbc68'],[7,'#44251d'],[4,'#ffe8a2']]){
  g.strokeStyle=color;g.lineWidth=size;
  for(const path of windows)g.stroke(path);
 }
 g.globalCompositeOperation='destination-out';
 for(const path of windows)g.fill(path);
}
