import {plazaGold} from './plaza-gold.mjs';

// Both layers share a single, undistorted crop. Keep the counterweights
// and carved arcade in front of it, independent of the view of the quay.
export function plaza(src){
 return `<div class="mn-plaza" aria-hidden="true">
  <div class="mn-field">
   <img src="${src}" width="1557" height="1010" alt="" draggable="false" fetchpriority="high">
   <svg viewBox="0 0 1557 1010" focusable="false">${plazaGold()}</svg>
  </div>
 </div>`;
}

const leaf='url(#bh-leaf)';
const frame=`<defs>
 <linearGradient id="gp-cornice" x2="0" y2="1">
  <stop stop-color="#1f0c11"/><stop offset=".1" stop-color="#d28a47"/><stop offset=".17" stop-color="#77371b"/>
  <stop offset=".3" stop-color="#2b1215"/><stop offset=".78" stop-color="#1a1218"/><stop offset=".87" stop-color="#f1b65c"/><stop offset="1" stop-color="#542418"/>
 </linearGradient>
 <linearGradient id="gp-marble">
  <stop stop-color="#341b1a"/><stop offset=".12" stop-color="#743325"/><stop offset=".37" stop-color="#b45d36"/>
  <stop offset=".53" stop-color="#894327"/><stop offset=".7" stop-color="#59211b"/><stop offset=".88" stop-color="#2c1211"/><stop offset="1" stop-color="#aa5125"/>
 </linearGradient>
 <linearGradient id="gp-gold">
  <stop stop-color="#78431c"/><stop offset=".18" stop-color="#d38c39"/><stop offset=".28" stop-color="#fff2a7"/>
  <stop offset=".53" stop-color="#d79b44"/><stop offset=".83" stop-color="#78421b"/><stop offset="1" stop-color="#e9aa48"/>
 </linearGradient>
 <pattern id="gp-twist" width="27" height="76" patternUnits="userSpaceOnUse">
  <path fill="none" stroke="#271214" stroke-width="5.5" d="M2 36Q17 36 26 16M2 74Q17 74 26 54"/>
  <path fill="none" stroke="url(#gp-gold)" stroke-width="3.2" d="M2 34Q17 34 26 14M2 72Q17 72 26 52"/>
  <path fill="none" stroke="#ffcd75" stroke-dasharray=".8 2" stroke-width="1.1" d="M3 30Q17 30 26 8M3 68Q17 68 26 46"/>
  <path fill="#fedaa5" opacity=".35" d="M8 35L11 48 9 46 8 57 6 54ZM8-3L11 10 9 8 8 19 6 16Z"/>
 </pattern>
 <pattern id="gp-mosaic" y="4" width="72" height="21" patternUnits="userSpaceOnUse">
  <path d="M0 0H72V21H0Z" fill="#123036"/>
  <path fill="none" stroke="#603e22" stroke-width="3.4" d="M-3 10Q17-8 36 10T75 10M-3 10Q17 28 36 10T75 10"/>
  <path fill="none" stroke="${leaf}" stroke-width="1.4" d="M-3 10Q17-8 36 10T75 10M-3 10Q17 28 36 10T75 10"/>
  <path d="M3 10L12 6 8 10 12 14ZM32 10L23 6 27 10 23 14ZM54 2L58 10 54 18 50 10Z" fill="#e7af54"/>
  <path d="M40 10L48 6 46 10 48 14ZM68 10L60 6 62 10 60 14Z" fill="#73aaa2"/>
  <circle cx="18" cy="10" r="5" fill="#811e18" stroke="#ecb84d"/><circle cx="17" cy="8.7" r="1.9" fill="#ff9c60"/>
 </pattern>
 <g id="gp-impost" stroke="#512011" stroke-linejoin="round">
  <path d="M0 0H252L243 16C134 23 52 66 37 162L0 174Z" fill="#140e17" opacity=".83"/>
  <path d="M0 0H247Q70 28 31 147H0Z" fill="#40181b" stroke="url(#gp-gold)" stroke-width="3"/>
  <path d="M2 20H135Q55 46 16 127H2Z" fill="#114046" stroke="#ffc473" stroke-width="1.5"/>
  <path d="M4 25H120Q45 51 10 122" fill="none" stroke="#d38a42" stroke-dasharray="1.5 2" stroke-width="2.3"/>
  <path d="M7 31C63 22 64 68 33 74C18 78 9 65 15 56C21 48 32 57 29 59C21 58 25 68 32 65C58 58 22 20 13 47C8 61 11 78 21 79L8 105Q9 82 5 74Z" fill="${leaf}"/>
  <path d="M29 43C53 32 64 74 41 81C58 57 45 39 29 43M53 29Q58 41 62 42Q66 26 85 28Q70 41 54 47Z" fill="#ffcc77"/>
  <path d="M28 147Q62 36 229 8" stroke="#905324" fill="none" stroke-width="11.4"/>
  <path d="M28 147Q62 36 229 8" stroke="${leaf}" fill="none" stroke-width="8.2"/>
  <path d="M28 147Q62 36 229 8" stroke="#68250f" fill="none" stroke-width="4.5" stroke-dasharray="5 1.6"/>
  <path d="M30 150Q66 38 231 10M18 139Q50 31 214 6" stroke="#ffe6a0" fill="none" stroke-width="1.2"/>
  <path d="M3 134H44L42 141H35L26 162H5Z" fill="url(#gp-gold)" stroke-width="1.9"/>
  <path d="M36 142L31 152 24 155 25 146 21 154 17 154 13 145 12 154 8 154 6 141Z" fill="#471921"/>
  <path d="M3 136H43M5 158H28" stroke="#fff3ac" stroke-width="1.25"/>
  <path d="M0 158H29V164H0ZM0 167H27V174H0Z" fill="url(#gp-gold)"/>
  <circle cx="27" cy="53" r="9" fill="#6f1912" stroke="#e3a749" stroke-width="2"/>
  <path d="M22 52L26 46 31 49 25 54Z" stroke="none" fill="#fb8357"/>
 </g>
 <g id="gp-post">
  <path d="M0 0H29V720H0Z" fill="#190d14" opacity=".79"/>
  <path d="M0 0H26V720H0Z" fill="url(#gp-marble)"/>
  <path d="M1 0H26V720H1Z" fill="url(#gp-twist)"/>
  <path d="M25 0V720M4 0V720" stroke="#e6a24c" stroke-width="1"/>
  <path d="M28 0V720M1 0V720" stroke="#34191a" stroke-width="1.8"/>
 </g>
</defs>`;

export function arcadeVault(){
 const side=['west','east'].map(id=>`<div class="mn-pier ${id}">
  <svg class="mn-post" viewBox="0 0 29 720" preserveAspectRatio="none"><use href="#gp-post"/></svg>
  <svg class="mn-impost" viewBox="0 0 252 178"><use href="#gp-impost"/></svg>
 </div>`).join('');
 return `<div class="mn-vault" aria-hidden="true">
  <svg class="mn-lintel" viewBox="0 0 1440 32">
   ${frame}
   <path d="M0 0H1440V32H0Z" fill="url(#gp-cornice)"/>
   <path d="M0 4H1440V24H0Z" fill="url(#gp-mosaic)"/>
   <path d="M0 4H1440M0 24H1440M0 27H1440" stroke="${leaf}" stroke-width="1"/>
  </svg>${side}
 </div>`;
}
