/*!
 * Dr. P y el Sabueso de ARCA — asistente de GFPA Consultores.
 * Uso:  <script src="drp.js" defer></script>
 * API:  drp.trigger('success', { target: elemento, message: 'Declaración presentada' })
 *       drp.gesture('olfatear') · drp.say('Hola') · drp.openChat() · drp.hide() · drp.show()
 * Opciones (antes del script):
 *   window.DRP_OPTIONS = { endpoint: '/api/drp', contactUrl: '#contacto', size: 1, sleepAfter: 240 }
 */
(() => {
if (window.drp) return;
const O = Object.assign({ size: 1, sleepAfter: 240, endpoint: null, contactUrl: '#contacto', name: 'Dr. P', chat: true, chatOffMessage: 'Muy pronto vas a poder hacerme consultas acá. Mientras tanto, escribinos desde Contacto.' }, window.DRP_OPTIONS || {});
const RED = '#C8202F', NAVY = '#1F2940';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- estilos ---------- */
const css = `
.drp-root{--s:1;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.drp-oculto .drp-doc,.drp-oculto .drp-dog,.drp-oculto .drp-bub,.drp-oculto .drp-chat,.drp-oculto .drp-paw,.drp-oculto .drp-seal{display:none!important}
.drp-show{display:none}
.drp-oculto .drp-show{display:flex}
.drp-doc{transition:translate .45s ease;position:fixed;right:12px;bottom:0;width:calc(176px*var(--s));z-index:2147483000;filter:drop-shadow(0 10px 18px #0b10202e)}
.drp-doc svg{display:block;width:100%;height:auto;overflow:visible;cursor:pointer}
.drp-x{position:absolute;right:0;top:calc(18px*var(--s));width:30px;height:30px;min-height:0;min-width:0;padding:0;margin:0;border-radius:50%;border:1px solid #d5dbe4;background:#fff;color:${NAVY};font:700 14px/1 system-ui,sans-serif;cursor:pointer;opacity:.55;transition:opacity .2s}
.drp-doc:hover .drp-x,.drp-x:focus-visible{opacity:1}
.drp-show{position:fixed;right:12px;bottom:12px;z-index:2147483000;margin:0;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border-radius:22px;border:0;background:${NAVY};color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 20px #0b102040}
.drp-show svg{width:18px;height:18px}
.drp-x:focus-visible,.drp-show:focus-visible,.drp-doc svg:focus-visible,.drp-dog:focus-visible{outline:3px solid ${RED};outline-offset:2px}
.drp-dog{transition:translate .45s ease;position:fixed;left:0;bottom:2px;width:calc(118px*var(--s));z-index:2147483001;cursor:grab;touch-action:none;will-change:transform}
.drp-dog.grab{cursor:grabbing}
.drp-dog.drop{transition:transform .35s cubic-bezier(.5,0,.6,1.4)}
.drp-dog svg{display:block;width:100%;height:auto;overflow:visible}
.drp-bub{position:fixed;right:16px;max-width:240px;width:max-content;background:#fff;color:#1b2333;border:1px solid #d5dbe4;border-left:3px solid ${RED};border-radius:12px;padding:9px 13px;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 10px 26px #0b10202e;opacity:0;translate:0 6px;transition:opacity .25s,translate .25s;pointer-events:none;z-index:2147483002}
.drp-bub.on{opacity:1;translate:0 0}
.drp-paw{position:fixed;left:0;top:0;width:16px;height:16px;margin:-8px 0 0 -8px;pointer-events:none;z-index:2147482999;opacity:0;animation:drpPaw 2.6s ease-out forwards}
@keyframes drpPaw{0%{opacity:0;scale:.4}12%{opacity:.85;scale:1}70%{opacity:.6}100%{opacity:0}}
.drp-seal{position:fixed;width:74px;height:74px;margin:-37px 0 0 -37px;pointer-events:none;z-index:2147483002;animation:drpSeal 2.8s ease-out forwards}
@keyframes drpSeal{0%{opacity:0;transform:rotate(-14deg) scale(1.9)}14%{opacity:1;transform:rotate(-14deg) scale(.94)}20%{transform:rotate(-14deg) scale(1)}80%{opacity:1}100%{opacity:0;transform:rotate(-14deg) scale(1)}}

/* Dr. P */
.drp-doc *{transform-box:fill-box}
.drp-doc .hand{transform-origin:50% 50%;transition:transform .7s cubic-bezier(.3,.8,.3,1)}
.drp-doc[data-st=thinking] .hand{transform:translate(24px,-60px) rotate(18deg)}
.drp-doc[data-st=working] .hand{transform:translate(-16px,-4px);animation:drpTap .32s ease-in-out .7s infinite alternate}
@keyframes drpTap{to{translate:0 3px}}
.drp-doc[data-st=empathy] .hand{transform:translate(-6px,-62px) rotate(-24deg)}
.drp-doc .head{transform-origin:50% 90%;transition:transform .6s}
.drp-doc[data-st=sad] .head{transform:translate(0,3px) rotate(4deg)}
.drp-doc[data-st=thinking] .head{transform:rotate(-4deg)}
.drp-doc .brow{transition:transform .4s;transform-origin:50% 50%}
.drp-doc[data-st=alert] .brow,.drp-doc[data-st=celebration] .brow{transform:translateY(-3px)}
.drp-doc[data-st=thinking] .brow.l{transform:translateY(-3px) rotate(-6deg)}
.drp-doc[data-st=sad] .brow.l{transform:rotate(-12deg) translateY(1px)}
.drp-doc[data-st=sad] .brow.r{transform:rotate(12deg) translateY(1px)}
.drp-doc .lid{transform-origin:50% 0;transform:scaleY(0)}
.drp-doc.blink .lid{transform:scaleY(1)}
.drp-doc .q path{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .9s ease}
.drp-doc .q circle,.drp-doc .bang,.drp-doc .glasses,.drp-doc .blush,.drp-doc .tape,.drp-doc .spark{opacity:0;transition:opacity .4s}
.drp-doc[data-st=thinking] .q path{stroke-dashoffset:0}
.drp-doc[data-st=thinking] .q circle{opacity:1;transition-delay:.9s}
.drp-doc[data-st=thinking] .q{animation:drpFloat 2.4s ease-in-out 1s infinite}
@keyframes drpFloat{50%{translate:0 -3px}}
.drp-doc[data-st=alert] .bang{opacity:1;animation:drpPulse 1.1s ease-in-out infinite}
@keyframes drpPulse{50%{scale:1.08}}
.drp-doc .bang{transform-origin:50% 50%}
.drp-doc .glasses{transform:translateY(-8px);transition:opacity .4s,transform .5s}
.drp-doc[data-st=alert] .glasses{opacity:1;transform:none}
.drp-doc[data-st=empathy] .blush,.drp-doc[data-st=celebration] .blush{opacity:.5}
.drp-doc[data-st=working] .tape{opacity:1}
.drp-doc[data-st=working] .tape rect{transform-origin:50% 100%;animation:drpTape 2.4s linear infinite}
@keyframes drpTape{from{transform:scaleY(.15)}to{transform:scaleY(1)}}
.drp-doc .mug{transform-origin:50% 50%;transition:transform .8s cubic-bezier(.3,.8,.3,1)}
.drp-doc[data-act=sip] .mug{transform:translate(-56px,-74px) rotate(-18deg)}
.drp-doc[data-st=celebration] .mug{transform:translate(-14px,-70px) rotate(-8deg)}
.drp-doc[data-st=celebration] .spark{opacity:1;animation:drpSpark .9s ease-out infinite}
@keyframes drpSpark{from{scale:.6;opacity:1}to{scale:1.3;opacity:0}}
.drp-doc .spark{transform-origin:50% 50%}
.drp-doc[data-act=tie] .hand{transform:translate(28px,-44px) rotate(-30deg)}
.drp-doc[data-act=tie] .tie{animation:drpTie .5s ease-in-out .5s 2 alternate}
.drp-doc .tie{transform-origin:50% 0}
@keyframes drpTie{to{transform:rotate(4deg)}}
.drp-doc[data-act=nod] .head,.drp-doc[data-st=success] .head{animation:drpNod .45s ease-in-out 2 alternate}
@keyframes drpNod{to{transform:translateY(3px) rotate(1deg)}}
.drp-doc .steam path{animation:drpSteam 2.6s ease-in-out infinite}
.drp-doc .steam path+path{animation-delay:1.3s}
@keyframes drpSteam{0%{opacity:0;translate:0 4px}40%{opacity:.55}100%{opacity:0;translate:0 -10px}}

/* Sabueso */
.drp-dog *{transform-box:fill-box}
.drp-dog .flip,.drp-dog .tagtxt{transform-box:view-box;transform-origin:0 0}
.drp-dog .leg{transform-origin:50% 0}
.drp-dog.walking .leg.a{animation:drpLeg .36s ease-in-out infinite alternate}
.drp-dog.walking .leg.b{animation:drpLeg .36s ease-in-out infinite alternate-reverse}
@keyframes drpLeg{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}
.drp-dog.walking .bodyg{animation:drpBob .18s ease-in-out infinite alternate}
@keyframes drpBob{to{translate:0 -1.5px}}
.drp-dog .tail{transform-origin:100% 100%}
.drp-dog .tail{animation:drpWag 1.6s ease-in-out infinite alternate}
.drp-dog[data-pose=wag] .tail,.drp-dog[data-pose=happy] .tail,.drp-dog[data-pose=bow] .tail{animation-duration:.16s}
@keyframes drpWag{from{transform:rotate(-8deg)}to{transform:rotate(16deg)}}
.drp-dog .head{transform-origin:20% 70%;transition:transform .5s}
.drp-dog .earF{transform-origin:40% 4%;transition:transform .5s}
.drp-dog .hat{transform-origin:50% 100%;transition:transform .6s cubic-bezier(.3,.8,.3,1)}
.drp-dog .lens,.drp-dog .zz,.drp-dog .tongue{opacity:0;transition:opacity .35s}
.drp-dog .lens{transform-origin:0 100%;transition:opacity .35s,transform .5s}
.drp-dog[data-pose=sniff] .lens,.drp-dog[data-pose=alert] .lens{opacity:1}
.drp-dog[data-pose=sniff] .head{animation:drpSniff .9s ease-in-out infinite}
@keyframes drpSniff{0%,100%{transform:rotate(14deg)}50%{transform:rotate(20deg) translateX(2px)}}
.drp-dog[data-pose=alert] .head{transform:rotate(-14deg)}
.drp-dog[data-pose=alert] .lens{transform:rotate(-24deg)}
.drp-dog[data-pose=alert] .earF{transform:rotate(-26deg)}
.drp-dog[data-pose=happy] .tongue,.drp-dog[data-pose=wag] .tongue{opacity:1}
.drp-dog[data-pose=bow] .hat{transform:translate(-6px,-20px) rotate(-30deg)}
.drp-dog[data-pose=bow] .head{transform:rotate(16deg)}
.drp-dog[data-pose=sad] .head{transform:rotate(18deg)}
.drp-dog[data-pose=sad] .earF{transform:rotate(6deg)}
.drp-dog[data-pose=sad] .tail,.drp-dog[data-pose=sleep] .tail{animation:none;transform:rotate(-30deg)}
.drp-dog .legs{transition:transform .5s;transform-origin:50% 0}
.drp-dog .bodyg{transition:transform .5s}
.drp-dog[data-pose=sleep] .legs{transform:scaleY(.25)}
.drp-dog[data-pose=sleep] .bodyg{transform:translateY(22px)}
.drp-dog[data-pose=sleep] .hat{transform:translate(8px,9px) rotate(14deg)}
.drp-dog[data-pose=sleep] .head{transform:rotate(10deg)}
.drp-dog[data-pose=sleep] .zz{opacity:1}
.drp-dog[data-pose=sleep] .zz text{animation:drpZ 2.4s ease-in-out infinite}
.drp-dog[data-pose=sleep] .zz text+text{animation-delay:1.2s}
@keyframes drpZ{0%{opacity:0;translate:0 4px}50%{opacity:1}100%{opacity:0;translate:4px -8px}}
.drp-dog[data-pose=startle] .bodyg{transform:translateY(-8px)}
.drp-dog[data-pose=startle] .hat{transform:translateY(-10px)}
.drp-dog[data-pose=held] .leg{transform:rotate(8deg)}
.drp-dog[data-pose=held] .earF{transform:rotate(-12deg)}
.drp-dog[data-pose=sit] .legs .back{transform:scaleY(.55)}
.drp-dog[data-pose=sit] .bodyg{transform:rotate(-8deg) translate(2px,6px)}
.drp-dog .back{transform-origin:50% 0;transition:transform .5s}

/* Conversación */
.drp-chat{position:fixed;z-index:2147483003;right:12px;width:min(380px,calc(100vw - 24px));max-height:min(540px,calc(100vh - 24px));display:none;flex-direction:column;background:#fff;color:#1b2333;border:1px solid #d5dbe4;border-radius:16px;box-shadow:0 20px 50px #0b102045;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}
.drp-chat.on{display:flex}
.drp-chat header{display:flex;align-items:center;gap:10px;padding:12px 14px;background:${NAVY};color:#fff;border-bottom:3px solid ${RED}}
.drp-chat header div{flex:1;display:flex;flex-direction:column;line-height:1.2}
.drp-chat header b{font-size:16px}
.drp-chat header small{font-size:12px;opacity:.75}
.drp-chat button{font:600 14px system-ui,sans-serif;border:0;border-radius:10px;cursor:pointer;min-height:40px;min-width:40px;padding:0 12px}
.drp-chat header button{background:#ffffff1f;color:#fff}
.drp-log{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px;min-height:120px}
.drp-m{max-width:88%;padding:9px 12px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere}
.drp-m.u{align-self:flex-end;background:#eef1f6}
.drp-m.a{align-self:flex-start;background:#fff;border:1px solid #e1e6ee;border-left:3px solid ${NAVY}}
.drp-m .src{margin-top:6px;font-size:12px;display:flex;flex-direction:column;gap:2px}
.drp-m .src a,.drp-m .say,.drp-cta{color:${RED}}
.drp-m .say{margin-top:6px;background:transparent;min-height:32px;padding:0 6px}
.drp-note{font-size:12px;color:#5d6878;padding:0 14px 8px;display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}
.drp-cta{font-weight:700;text-decoration:none}
.drp-form{display:flex;gap:6px;padding:10px;border-top:1px solid #e1e6ee;align-items:flex-end}
.drp-form textarea{flex:1;resize:none;font:16px/1.4 system-ui,sans-serif;border:1px solid #cdd5e0;border-radius:10px;padding:9px 10px;max-height:120px;min-height:44px;color:inherit;background:transparent}
.drp-form .send{background:${RED};color:#fff;min-height:44px}
.drp-form .mic{background:#eef1f6;color:#1b2333;min-height:44px}
.drp-form .mic.rec{background:${RED};color:#fff}
.drp-chat button:focus-visible,.drp-form textarea:focus-visible{outline:3px solid ${RED};outline-offset:1px}
@media (prefers-color-scheme:dark){.drp-bub,.drp-chat{background:#161c2b;color:#e8ecf3;border-color:#2a3348}.drp-m.u{background:#222b40}.drp-m.a{background:#1b2234;border-color:#2a3348}.drp-form{border-color:#2a3348}.drp-form textarea{border-color:#36415c}.drp-form .mic{background:#2a3348;color:#e8ecf3}.drp-note{color:#9aa6b8}.drp-m .src a,.drp-m .say,.drp-cta{color:#ff7b85}}
@media (prefers-reduced-motion:reduce){.drp-root *{animation-duration:.01s!important;animation-iteration-count:1!important}}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
document.documentElement.classList.add('drp-root');

/* ---------- dibujos ---------- */
const PAW = `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="currentColor"><ellipse cx="10" cy="13.5" rx="4.6" ry="4"/><ellipse cx="4.2" cy="8.6" rx="2" ry="2.5"/><ellipse cx="8" cy="5" rx="2" ry="2.6"/><ellipse cx="12.4" cy="5" rx="2" ry="2.6"/><ellipse cx="16" cy="8.6" rx="2" ry="2.5"/></g></svg>`;

const DOC_SVG = `
<svg viewBox="0 0 220 250" role="button" tabindex="0" aria-label="Conversar con el ${esc(O.name)}">
  <rect x="38" y="62" width="144" height="170" rx="34" fill="#232b3d"/>
  <path d="M46 250 L52 170 Q58 140 92 132 L128 132 Q162 140 168 170 L174 250 Z" fill="#f6f6f3"/>
  <path d="M60 250 L64 172 Q68 150 92 140 L105 205 L105 250 Z" fill="#2c3446"/>
  <path d="M160 250 L156 172 Q152 150 128 140 L115 205 L115 250 Z" fill="#2c3446"/>
  <circle cx="110" cy="218" r="2.2" fill="#1b2130"/><circle cx="110" cy="234" r="2.2" fill="#1b2130"/>
  <g transform="translate(124 168)"><path d="M2 6 Q14 -2 26 3" stroke="${RED}" stroke-width="2.6" fill="none" stroke-linecap="round"/><text x="14" y="14" font-family="Arial,Helvetica,sans-serif" font-size="8.5" font-weight="900" font-style="italic" fill="#fff" text-anchor="middle">GFPA</text></g>
  <rect x="98" y="114" width="24" height="24" rx="6" fill="#dfae89"/>
  <path d="M95 128 L110 146 L100 152 Z M125 128 L110 146 L120 152 Z" fill="#fff" stroke="#e1e1dc"/>
  <g class="tie"><path d="M104 143 L116 143 L113 153 L107 153 Z" fill="#a8172a"/><path d="M107 153 L113 153 L119 204 L110 214 L101 204 Z" fill="${RED}"/></g>
  <g class="head">
    <ellipse cx="75" cy="92" rx="7" ry="10" fill="#e9b892"/><ellipse cx="145" cy="92" rx="7" ry="10" fill="#e9b892"/>
    <ellipse cx="110" cy="88" rx="35" ry="41" fill="#f2c7a2"/>
    <path d="M77 92 Q78 130 110 135 Q142 130 143 92 Q140 118 110 121 Q80 118 77 92 Z" fill="#5b4335" opacity=".5"/>
    <path d="M95 106 Q110 98 125 106 Q117 104 110 106 Q103 104 95 106 Z" fill="#46321f"/>
    <path d="M73 88 Q66 50 98 42 Q122 34 142 48 Q154 60 147 88 Q144 68 132 62 Q120 70 100 62 Q86 64 80 74 Q76 80 73 88 Z" fill="#3a2a20"/>
    <path d="M98 42 Q118 30 136 44 Q120 40 106 50 Z" fill="#4b3728"/>
    <path class="brow l" d="M87 73 Q95 67 104 72" stroke="#2c1f16" stroke-width="4.2" fill="none" stroke-linecap="round"/>
    <path class="brow r" d="M116 72 Q125 67 133 73" stroke="#2c1f16" stroke-width="4.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="96" cy="84" rx="6.5" ry="5.4" fill="#fff"/><ellipse cx="124" cy="84" rx="6.5" ry="5.4" fill="#fff"/>
    <g class="pupils"><circle cx="96" cy="84.5" r="3.4" fill="#5a3a22"/><circle cx="124" cy="84.5" r="3.4" fill="#5a3a22"/><circle cx="97" cy="83.3" r="1" fill="#fff"/><circle cx="125" cy="83.3" r="1" fill="#fff"/></g>
    <rect class="lid" x="89" y="78.5" width="14" height="11" fill="#f2c7a2"/><rect class="lid" x="117" y="78.5" width="14" height="11" fill="#f2c7a2"/>
    <path d="M110 86 Q115 96 108 99" stroke="#c98f6b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <ellipse class="blush" cx="88" cy="99" rx="6" ry="3.4" fill="#e8807a"/><ellipse class="blush" cx="132" cy="99" rx="6" ry="3.4" fill="#e8807a"/>
    <path class="mouth" d="M100 111 Q110 118 120 111" stroke="#6b3324" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="glasses" fill="none" stroke="#1b1f28" stroke-width="2"><rect x="87" y="78" width="18" height="13" rx="5"/><rect x="115" y="78" width="18" height="13" rx="5"/><path d="M105 83 Q110 80 115 83"/></g>
  </g>
  <g class="q" transform="translate(150 4)" stroke="${RED}" stroke-width="4" stroke-linecap="round" fill="none"><path pathLength="1" d="M2 12 Q2 0 14 0 Q26 0 26 11 Q26 19 15 22 L15 30"/><circle cx="15" cy="39" r="2.6" fill="${RED}" stroke="none"/></g>
  <g class="bang" transform="translate(148 2)"><circle cx="16" cy="18" r="15" fill="#fff" stroke="${RED}" stroke-width="3"/><path d="M16 9 L16 21" stroke="${RED}" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="27" r="2.4" fill="${RED}"/></g>
  <rect x="0" y="205" width="220" height="45" rx="4" fill="#6a4328"/><rect x="0" y="205" width="220" height="6" fill="#85552f"/>
  <g class="tape"><rect x="22" y="150" width="20" height="50" fill="#fff" stroke="#d9d9d2"/><path d="M26 160 H38 M26 168 H36 M26 176 H38 M26 184 H34" stroke="#9aa3b2" stroke-width="1.4"/></g>
  <rect x="14" y="194" width="38" height="16" rx="3" fill="#2a2f3a"/><rect x="18" y="197" width="30" height="4" rx="1" fill="#9fd3b0"/><g fill="#5b6375"><rect x="18" y="203" width="6" height="3" rx="1"/><rect x="26" y="203" width="6" height="3" rx="1"/><rect x="34" y="203" width="6" height="3" rx="1"/><rect x="42" y="203" width="6" height="3" rx="1" fill="${RED}"/></g>
  <rect x="84" y="200" width="56" height="9" rx="2" fill="#fbfbf8" stroke="#d6d6cf"/><path d="M88 200 v9 M94 200 v9 M100 200 v9" stroke="#9aa3b2" stroke-width="1"/>
  <g class="hand"><rect x="58" y="188" width="26" height="12" rx="4" fill="#f6f6f3"/><rect x="78" y="184" width="20" height="18" rx="8" fill="#f2c7a2"/><path d="M84 192 L104 172" stroke="#14171f" stroke-width="3.4" stroke-linecap="round"/><path d="M102 174 L106 170" stroke="#c9a227" stroke-width="2" stroke-linecap="round"/></g>
  <g class="steam" stroke="#cbd2dc" stroke-width="2" fill="none" stroke-linecap="round"><path d="M176 172 q-4 -6 0 -12 q4 -6 0 -12"/><path d="M186 172 q-4 -6 0 -12 q4 -6 0 -12"/></g>
  <g class="spark" stroke="#c9a227" stroke-width="2.2" stroke-linecap="round"><path d="M168 108 l-5 -6 M182 104 v-8 M196 108 l5 -6"/></g>
  <g class="mug"><path d="M194 184 q10 0 10 9 q0 9 -10 9" stroke="#fff" stroke-width="4" fill="none"/><rect x="166" y="178" width="30" height="30" rx="4" fill="#fff"/><path d="M170 188 Q181 182 192 186" stroke="${RED}" stroke-width="2" fill="none"/><text x="181" y="198" font-family="Arial,Helvetica,sans-serif" font-size="7.5" font-weight="900" font-style="italic" fill="${NAVY}" text-anchor="middle">GFPA</text></g>
</svg>`;

const DOG_SVG = `
<svg viewBox="0 0 190 132" aria-hidden="true">
  <defs><clipPath id="drpHatClip"><path d="M110 38 Q114 14 134 11 Q154 12 157 35 Q134 30 110 38 Z"/></clipPath></defs>
  <ellipse cx="88" cy="127" rx="62" ry="4.5" fill="#000" opacity=".14"/>
  <g class="flip">
    <g class="legs">
      <g class="leg b back"><rect x="54" y="80" width="13" height="38" rx="6" fill="#8f4a1f"/><ellipse cx="61" cy="120" rx="9" ry="5" fill="#e8e0d3"/></g>
      <g class="leg a" ><rect x="116" y="80" width="13" height="38" rx="6" fill="#8f4a1f"/><ellipse cx="123" cy="120" rx="9" ry="5" fill="#e8e0d3"/></g>
      <g class="leg a back"><rect x="40" y="80" width="14" height="38" rx="6" fill="#b8652c"/><ellipse cx="47" cy="120" rx="10" ry="5.5" fill="#f6f0e6"/></g>
      <g class="leg b"><rect x="102" y="80" width="14" height="38" rx="6" fill="#f6f0e6"/><ellipse cx="109" cy="120" rx="10" ry="5.5" fill="#fff"/></g>
    </g>
    <g class="bodyg">
      <path class="tail" d="M34 66 Q14 52 16 28 Q20 25 23 29 Q23 50 40 60 Z" fill="#b8652c"/>
      <ellipse cx="80" cy="72" rx="52" ry="24" fill="#b8652c"/>
      <path d="M44 56 Q74 44 104 52 Q86 62 54 64 Z" fill="#8f4a1f" opacity=".55"/>
      <ellipse cx="90" cy="87" rx="36" ry="9" fill="#f6f0e6"/>
      <ellipse cx="122" cy="78" rx="16" ry="19" fill="#f6f0e6"/>
      <path d="M114 62 L130 62" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M118 64 L128 64 L126 86 L122 91 L117 86 Z" fill="${RED}"/>
      <g><path d="M124 72 L132 86" stroke="#9b8455" stroke-width="1.2"/><rect x="122" y="85" width="30" height="15" rx="3" fill="#efe2bf" stroke="#9b8455"/><text class="tagtxt" x="137" y="95.5" font-family="Arial,Helvetica,sans-serif" font-size="7.5" font-weight="900" fill="#3a2c18" text-anchor="middle">ARCA</text></g>
      <g class="head">
        <path d="M118 46 Q108 56 110 82 Q114 90 120 84 Q124 64 126 50 Z" fill="#6f3516"/>
        <path d="M108 54 Q108 26 132 25 Q152 26 155 46 L156 60 Q132 68 112 64 Z" fill="#b8652c"/>
        <path d="M132 26 Q138 40 142 52 L150 56 Q148 36 138 27 Z" fill="#f6f0e6"/>
        <ellipse cx="155" cy="59" rx="19" ry="12.5" fill="#f6f0e6"/>
        <ellipse cx="172" cy="53" rx="7.5" ry="6.2" fill="#2b1d17"/><ellipse cx="174" cy="51" rx="2.2" ry="1.4" fill="#fff" opacity=".6"/>
        <path d="M168 63 Q160 69 150 64" stroke="#5a3a2b" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <path class="tongue" d="M156 66 Q158 78 164 76 Q167 70 164 65 Z" fill="#e77b8c"/>
        <ellipse cx="139" cy="45" rx="5.4" ry="5.6" fill="#fff"/><circle cx="140" cy="46" r="3.4" fill="#2b1d17"/><circle cx="141" cy="44.8" r="1" fill="#fff"/>
        <path d="M133 44 Q139 36 146 43 Q140 41 133 44 Z" fill="#9a5124"/>
        <path class="earF" d="M117 40 Q102 50 104 86 Q108 98 118 92 Q126 70 128 46 Z" fill="#8b4321"/>
        <g class="hat">
          <path d="M100 41 Q104 35 114 35 L116 40 Q106 40 100 46 Z" fill="#8e6f4e"/>
          <path d="M110 38 Q114 14 134 11 Q154 12 157 35 Q134 30 110 38 Z" fill="#a8865f"/>
          <g clip-path="url(#drpHatClip)" stroke="#6b5238" stroke-width="1.3" opacity=".75"><path d="M118 8 V40 M127 8 V40 M136 8 V40 M145 8 V40 M154 8 V40"/><path d="M104 19 H160 M104 27 H160" stroke="#7a2a22"/></g>
          <path d="M152 32 Q166 31 170 38 Q158 39 150 37 Z" fill="#8e6f4e"/>
          <circle cx="134" cy="11" r="3" fill="#7a5d40"/><path d="M128 9 l6 2 l6 -2" stroke="#7a5d40" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        </g>
      </g>
      <g class="lens"><path d="M160 74 L171 60" stroke="#2b2b2b" stroke-width="4.2" stroke-linecap="round"/><circle cx="177" cy="51" r="10" fill="#d8ecff" fill-opacity=".45" stroke="#33302c" stroke-width="3"/><ellipse cx="158" cy="76" rx="7" ry="6" fill="#f6f0e6"/></g>
      <g class="zz" fill="${NAVY}" font-family="Georgia,serif" font-weight="700" font-style="italic"><text x="150" y="18" font-size="13">z</text><text x="162" y="8" font-size="10">z</text></g>
    </g>
  </g>
</svg>`;

const SEAL_SVG = `<svg viewBox="0 0 80 80"><defs><path id="drpArc" d="M40 40 m-27 0 a27 27 0 1 1 54 0"/></defs><circle cx="40" cy="40" r="36" fill="none" stroke="${RED}" stroke-width="3"/><circle cx="40" cy="40" r="31" fill="#fff" fill-opacity=".85" stroke="${RED}" stroke-width="1.2"/><text font-family="Georgia,serif" font-size="10" font-weight="700" letter-spacing="2" fill="${RED}"><textPath href="#drpArc" startOffset="50%" text-anchor="middle">CONFORME</textPath></text><g transform="translate(28 36) scale(1.2)" fill="${RED}"><ellipse cx="10" cy="13.5" rx="4.6" ry="4"/><ellipse cx="4.2" cy="8.6" rx="2" ry="2.5"/><ellipse cx="8" cy="5" rx="2" ry="2.6"/><ellipse cx="12.4" cy="5" rx="2" ry="2.6"/><ellipse cx="16" cy="8.6" rx="2" ry="2.5"/></g></svg>`;

/* ---------- DOM ---------- */
const doc = document.createElement('div'); doc.className = 'drp-doc'; doc.dataset.st = 'idle';
doc.innerHTML = DOC_SVG + `<button type="button" class="drp-x" aria-label="Ocultar al asistente" title="Ocultar">✕</button>`;
const dog = document.createElement('div'); dog.className = 'drp-dog'; dog.tabIndex = 0; dog.setAttribute('role', 'button'); dog.setAttribute('aria-label', O.chat === false ? 'Sabueso de ARCA' : 'Sabueso de ARCA: tocá para hacer una consulta'); dog.innerHTML = DOG_SVG;
const bub = document.createElement('div'); bub.className = 'drp-bub'; bub.setAttribute('role', 'status'); bub.setAttribute('aria-live', 'polite');
const showB = document.createElement('button'); showB.type = 'button'; showB.className = 'drp-show'; showB.innerHTML = PAW + '<span>' + (O.chat === false ? 'Mostrar al ' : 'Consultar al ') + esc(O.name) + '</span>';
document.body.append(doc, dog, bub, showB);
const $d = s => doc.querySelector(s), flipG = dog.querySelector('.flip');

let W = innerWidth, H = innerHeight, scale = 1;
function resize() {
  W = innerWidth; H = innerHeight;
  scale = O.size * (W < 640 ? .72 : 1);
  document.documentElement.style.setProperty('--s', scale);
  dx = clamp(dx, minX(), maxX());
}
const dogW = () => dog.offsetWidth || 118 * scale;
const docW = () => doc.offsetWidth || 176 * scale;
const docH = () => doc.offsetHeight || 200 * scale;
const minX = () => 8;
const maxX = () => Math.max(minX(), W - docW() - dogW() - 16);

/* ---------- Dr. P: estados ---------- */
const MOUTH = {
  smile: 'M100 111 Q110 118 120 111', big: 'M99 109 Q110 124 121 109 Z', flat: 'M101 113 L119 113',
  frown: 'M101 115 Q110 108 119 115', calm: 'M103 112 Q111 115 118 110', o: 'M107 113 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0'
};
const STATES = {
  idle:        { m: 'smile', dog: '',      msg: '' },
  thinking:    { m: 'calm',  dog: 'sniff', msg: 'Déjeme revisarlo…' },
  working:     { m: 'calm',  dog: 'sniff', msg: 'Procesando…' },
  success:     { m: 'smile', dog: 'happy', msg: 'Listo. Quedó todo en regla.' },
  celebration: { m: 'big',   dog: 'bow',   msg: '¡Excelente trabajo! Felicitaciones.' },
  alert:       { m: 'flat',  dog: 'alert', msg: 'Hay un dato para revisar.' },
  sad:         { m: 'frown', dog: 'sad',   msg: 'La tarea quedó incompleta.' },
  empathy:     { m: 'smile', dog: 'wag',   msg: '¿Lo ayudo con algo?' },
  sleep:       { m: 'calm',  dog: 'sleep', msg: '' }
};
const PERSIST = { thinking: 1, working: 1, sleep: 1 };
let cur = 'idle', stT = 0;
function setDoc(k) {
  cur = k; doc.dataset.st = k; delete doc.dataset.act;
  const m = (STATES[k] || STATES.idle).m; const mp = $d('.mouth'); mp.setAttribute('d', MOUTH[m]);
  mp.setAttribute('fill', m === 'big' ? '#7a2a22' : m === 'o' ? '#6b3324' : 'none');
}
function say(text, ms = 3800) {
  clearTimeout(say.t); if (!text) { bub.classList.remove('on'); return; }
  bub.textContent = text; bub.style.bottom = (innerHeight - doc.getBoundingClientRect().top + 6) + 'px'; bub.classList.add('on');
  if (ms) say.t = setTimeout(() => bub.classList.remove('on'), ms);
}
// parpadeo y mirada
(function blink() { doc.classList.add('blink'); setTimeout(() => doc.classList.remove('blink'), 140); setTimeout(blink, rnd(2600, 6000)); })();
const pupils = $d('.pupils');
addEventListener('pointermove', e => {
  const r = doc.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .35;
  const a = Math.atan2(e.clientY - cy, e.clientX - cx), d = Math.min(1, Math.hypot(e.clientX - cx, e.clientY - cy) / 300);
  pupils.style.transform = `translate(${Math.cos(a) * 1.8 * d}px,${Math.sin(a) * 1.4 * d}px)`;
  if (dogPose === 'sleep' && !held) { const g = dog.getBoundingClientRect(); if (Math.hypot(e.clientX - (g.left + g.width / 2), e.clientY - (g.top + g.height / 2)) < 140) wake(); }
}, { passive: true });

/* ---------- Sabueso: movimiento ---------- */
let dx = 0, dy = 0, goal = null, onArrive = null, facing = 1, dogPose = '', held = false, tok = 0, busy = false;
function pose(p) { dogPose = p; if (p) dog.dataset.pose = p; else delete dog.dataset.pose; }
const tagT = dog.querySelector('.tagtxt');
function face(dir) { if (dir === facing || !dir) return; facing = dir; flipG.setAttribute('transform', dir < 0 ? 'translate(190 0) scale(-1 1)' : ''); tagT.setAttribute('transform', dir < 0 ? 'translate(274 0) scale(-1 1)' : ''); }
function place() { dog.style.transform = `translate(${dx}px,${-dy}px)`; }
let last = performance.now();
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (goal != null && !held) {
    const d = goal - dx, step = 95 * scale * dt;
    if (Math.abs(d) <= step) { dx = goal; goal = null; dog.classList.remove('walking'); const f = onArrive; onArrive = null; f && f(); }
    else { dx += Math.sign(d) * step; face(Math.sign(d)); }
  }
  place(); requestAnimationFrame(tick);
}
const halt = () => { goal = null; dog.classList.remove('walking'); onArrive = null; };
const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => (t === tok ? res() : rej('x')), ms));
function walkTo(x, t) {
  x = clamp(x, minX(), maxX());
  if (Math.abs(x - dx) < 4 || reduced) { dx = x; return Promise.resolve(); }
  pose(''); dog.classList.add('walking'); goal = x;
  return new Promise((res, rej) => { onArrive = () => (t === tok ? res() : rej('x')); });
}
function run(fn) {
  const t = ++tok; halt(); busy = true;
  return fn(t).then(() => { if (t === tok) busy = false; }, () => { if (t === tok) busy = false; });
}
const dogCenter = () => { const g = dog.getBoundingClientRect(); return { x: g.left + g.width * (facing > 0 ? .85 : .15), y: g.top + g.height * .45 }; };

// rastro de huellas desde el Sabueso hasta un elemento
function paws(rect) {
  const a = dogCenter(), b = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  const dist = Math.hypot(b.x - a.x, b.y - a.y); if (dist < 40) return;
  const n = Math.min(26, Math.floor(dist / 30)), ang = Math.atan2(b.y - a.y, b.x - a.x);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  for (let i = 1; i <= n; i++) {
    const k = i / (n + 1), side = i % 2 ? 6 : -6;
    const p = document.createElement('div'); p.className = 'drp-paw'; p.innerHTML = PAW; p.style.color = i === n ? RED : NAVY;
    p.style.left = (a.x + (b.x - a.x) * k + nx * side) + 'px'; p.style.top = (a.y + (b.y - a.y) * k + ny * side) + 'px';
    p.style.rotate = (ang * 180 / Math.PI + 90) + 'deg'; p.style.animationDelay = (i * 70) + 'ms';
    document.body.appendChild(p); setTimeout(() => p.remove(), 2700 + i * 70);
  }
}
function seal(rect) {
  const s = document.createElement('div'); s.className = 'drp-seal'; s.innerHTML = SEAL_SVG;
  s.style.left = clamp(rect.right - 10, 40, W - 40) + 'px'; s.style.top = clamp(rect.top + 4, 40, H - 40) + 'px';
  document.body.appendChild(s); setTimeout(() => s.remove(), 2900);
}

/* ---------- reacciones ---------- */
let lastActive = performance.now(), nextIdle = performance.now() + 5000, hidden = false;
const DUR = { success: 3200, celebration: 3800, alert: 4200, sad: 3400, empathy: 3200, idle: 0 };
function trigger(k, o = {}) {
  if (!STATES[k] || hidden) return;
  lastActive = performance.now(); clearTimeout(stT);
  setDoc(k); say(o.message ?? STATES[k].msg, PERSIST[k] ? 0 : DUR[k] + 600);
  if (k === 'sleep') { run(async () => { pose('sleep'); }); return; }
  const target = o.target && o.target.getBoundingClientRect ? o.target : null;
  run(async t => {
    if (target) {
      const r = target.getBoundingClientRect(); paws(r);
      await wait(250, t); await walkTo(r.left + r.width / 2 - dogW() / 2, t);
      face(r.left + r.width / 2 > dogCenter().x ? 1 : -1);
    }
    pose(STATES[k].dog);
    if (k === 'success' && target) seal(target.getBoundingClientRect());
    if (PERSIST[k]) return;
    await wait(DUR[k], t); pose('');
  });
  if (!PERSIST[k]) stT = setTimeout(() => { if (cur === k) setDoc('idle'); }, DUR[k]);
  nextIdle = performance.now() + 9000;
}
function wake() { run(async t => { pose('startle'); say('¡Presente!', 1400); await wait(600, t); pose('wag'); await wait(1200, t); pose(''); }); lastActive = performance.now(); nextIdle = performance.now() + 6000; if (cur === 'sleep') setDoc('idle'); }

/* ---------- vida propia ---------- */
const GEST = {
  olfatear: async t => { pose('sniff'); await wait(rnd(2500, 4000), t); pose(''); },
  pasear: async t => { await walkTo(rnd(minX(), maxX()), t); pose('sit'); await wait(rnd(1500, 3000), t); pose(''); },
  sentarse: async t => { pose('sit'); await wait(3000, t); pose('wag'); await wait(1200, t); pose(''); },
  reverencia: async t => { pose('bow'); await wait(1800, t); pose(''); },
  rastrear: async t => { pose('sniff'); await walkTo(rnd(minX(), maxX()), t); pose('sniff'); await wait(1800, t); pose('alert'); await wait(1200, t); pose(''); },
  dormir: async t => { pose('sleep'); await new Promise(() => {}); },
  cafe: async t => { doc.dataset.act = 'sip'; await wait(2400, t); delete doc.dataset.act; },
  corbata: async t => { doc.dataset.act = 'tie'; await wait(1800, t); delete doc.dataset.act; },
  saludo: async t => { doc.dataset.act = 'nod'; say('Buen día. Soy el ' + O.name + '.', 2600); pose('bow'); await wait(1800, t); delete doc.dataset.act; pose(''); }
};
setInterval(() => {
  if (hidden || held || chat.classList.contains('on')) return;
  const now = performance.now();
  if (now - lastActive > O.sleepAfter * 1000 && dogPose !== 'sleep' && !PERSIST[cur]) { run(GEST.dormir); return; }
  if (busy || now < nextIdle || PERSIST[cur] || dogPose === 'sleep') return;
  nextIdle = now + rnd(7000, 14000);
  const docG = Math.random() < .45 ? pick(['cafe', 'corbata', 'cafe']) : null;
  if (docG && cur === 'idle') GEST[docG](tok).catch(() => {});
  run(GEST[pick(reduced ? ['olfatear', 'sentarse'] : ['pasear', 'pasear', 'olfatear', 'sentarse', 'rastrear'])]);
}, 1000);
['pointerdown', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, () => { lastActive = performance.now(); }, { passive: true }));

/* ---------- arrastrar y tocar ---------- */
let pd = null;
dog.addEventListener('pointerdown', e => { pd = { x: e.clientX, y: e.clientY, ox: dx, moved: false }; dog.setPointerCapture(e.pointerId); });
dog.addEventListener('pointermove', e => {
  if (!pd) return; const mx = e.clientX - pd.x, my = e.clientY - pd.y;
  if (!pd.moved && Math.hypot(mx, my) > 6) { pd.moved = true; held = true; ++tok; halt(); busy = false; pose('held'); dog.classList.add('grab'); dog.classList.remove('drop'); }
  if (pd.moved) { dx = clamp(pd.ox + mx, minX(), maxX()); dy = clamp(-my, 0, H - 140); }
});
dog.addEventListener('pointerup', () => {
  if (!pd) return; const moved = pd.moved; pd = null;
  if (moved) { held = false; dog.classList.remove('grab'); dog.classList.add('drop'); dy = 0; setTimeout(() => dog.classList.remove('drop'), 400); run(async t => { await wait(400, t); pose('wag'); await wait(900, t); pose(''); }); lastActive = performance.now(); nextIdle = performance.now() + 5000; }
  else openChat();
});
dog.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openChat(); } });
const docSvg = doc.querySelector('svg');
docSvg.addEventListener('click', () => openChat());
docSvg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openChat(); } });
doc.querySelector('.drp-x').addEventListener('click', e => { e.stopPropagation(); hide(); });
showB.addEventListener('click', () => show());

/* ---------- conversación ---------- */
const PROMPT = `Sos el ${O.name}, contador del estudio GFPA Consultores (Recoleta, Buenos Aires), y te acompaña tu perro, el Sabueso de ARCA, que rastrea normativa.
Respondé en español rioplatense, con un tono profesional, cordial y sereno, en forma clara y breve (no más de 130 palabras), con pasos concretos cuando sirva.
Para preguntas sobre normativa, impuestos o vencimientos (ARCA, monotributo, IVA, Ganancias, Ingresos Brutos, cargas sociales, sociedades, temas laborales), nombrá fuentes oficiales.
No inventes montos, alícuotas ni fechas: si no estás seguro, decilo.
Nunca pidas ni aceptes datos personales de clientes (CUIT, DNI, CBU, nombres, montos de una persona) ni contraseñas o claves fiscales. Si te los dan, pedí que no los compartan.
Terminá SIEMPRE con esta frase exacta, en un renglón aparte: "Esto es orientativo: para tu caso puntual, consultanos en GFPA Consultores."`;
const DISCLAIMER = 'Esto es orientativo: para tu caso puntual, consultanos en GFPA Consultores.';
function sensitive(text) {
  const t = String(text);
  if (/\b(contrase(ñ|n)a|clave fiscal|password|passwd|clave( de)? (acceso|banco|home ?banking)|token|pin)\b/i.test(t)) return 'contraseñas o claves';
  if (/\b\d{2}[-\s.]?\d{8}[-\s.]?\d\b/.test(t)) return 'un CUIT o CUIL';
  if (/\d{22}/.test(t.replace(/[\s-]/g, ''))) return 'un CBU o CVU';
  if (/\b(?:\d[ -]?){13,19}\b/.test(t)) return 'un número de tarjeta o cuenta';
  if (/\b\d{1,2}\.?\d{3}\.?\d{3}\b/.test(t) && /\bdni\b/i.test(t)) return 'un DNI';
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(t)) return 'un correo electrónico';
  return null;
}
const chat = document.createElement('section'); chat.className = 'drp-chat'; chat.setAttribute('role', 'dialog'); chat.setAttribute('aria-label', 'Conversación con el ' + O.name);
chat.innerHTML = `<header><div><b>${esc(O.name)} · GFPA Consultores</b><small>con el Sabueso de ARCA</small></div><button type="button" class="spk" aria-pressed="false" title="Leer las respuestas en voz alta">Voz: no</button><button type="button" class="x" aria-label="Cerrar">✕</button></header><div class="drp-log" aria-live="polite"></div><div class="drp-note"><span>Respuestas orientativas. No escribas datos de clientes ni contraseñas.</span>${O.contactUrl ? `<a class="drp-cta" href="${esc(O.contactUrl)}">Hablar con el estudio</a>` : ''}</div><form class="drp-form"><textarea rows="1" placeholder="Escribí tu consulta…" aria-label="Tu consulta"></textarea><button type="button" class="mic" aria-label="Hablar" hidden>🎤</button><button class="send" type="submit">Enviar</button></form>`;
document.body.appendChild(chat);
const logEl = chat.querySelector('.drp-log'), ta = chat.querySelector('textarea'), micB = chat.querySelector('.mic'), spkB = chat.querySelector('.spk'), form = chat.querySelector('form');
const history = []; let speakOn = false, asking = false, dict = null, rec = null, tts = null;
const viaClaude = name => (window.claude && window.claude.use) ? window.claude.use(name).catch(() => null) : Promise.resolve(null);
viaClaude('dictation').then(d => { dict = d; if (d) { micB.hidden = false; d.onFinal(({ text }) => { ta.value = (ta.value + ' ' + text).trim(); }); d.onState(({ state }) => micB.classList.toggle('rec', state === 'listening')); } });
viaClaude('tts').then(t => { tts = t; });
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR) micB.hidden = false;
function addMsg(role, text) { const d = document.createElement('div'); d.className = 'drp-m ' + (role === 'user' ? 'u' : 'a'); d.textContent = text; logEl.appendChild(d); logEl.scrollTop = logEl.scrollHeight; return d; }
function openChat() {
  if (O.chat === false) { if (hidden) show(); lastActive = performance.now(); setDoc('empathy'); say(O.chatOffMessage, 5000); run(async t => { pose('wag'); await wait(1600, t); pose(''); }); clearTimeout(stT); stT = setTimeout(() => { if (cur === 'empathy') setDoc('idle'); }, 3000); return; }
  if (hidden) show();
  lastActive = performance.now(); say('');
  chat.style.bottom = (docH() + 8) + 'px'; chat.classList.add('on');
  if (!logEl.children.length) addMsg('assistant', `Buen día, soy el ${O.name}, de GFPA Consultores. Mi sabueso y yo estamos para orientarte en temas impositivos, contables y laborales. ¿En qué te ayudo?`);
  setDoc('empathy'); run(async t => { await walkTo(maxX(), t); face(1); pose('wag'); await wait(1400, t); pose('sit'); });
  setTimeout(() => ta.focus(), 50);
}
function closeChat() { if (!chat.classList.contains('on')) return; chat.classList.remove('on'); stopVoice(); asking = false; setDoc('idle'); run(async () => pose('')); nextIdle = performance.now() + 4000; }
chat.querySelector('.x').addEventListener('click', closeChat);
addEventListener('keydown', e => { if (e.key === 'Escape' && chat.classList.contains('on')) closeChat(); });
spkB.addEventListener('click', () => { speakOn = !speakOn; spkB.textContent = 'Voz: ' + (speakOn ? 'sí' : 'no'); spkB.setAttribute('aria-pressed', speakOn); if (!speakOn) stopVoice(); });
ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
micB.addEventListener('click', () => {
  if (dict) { if (micB.classList.contains('rec')) dict.stop().catch(() => {}); else { speakOn = true; spkB.textContent = 'Voz: sí'; dict.start().catch(() => {}); } return; }
  if (!SR) return;
  if (rec) { rec.stop(); return; }
  rec = new SR(); rec.lang = 'es-AR'; rec.interimResults = false; speakOn = true; spkB.textContent = 'Voz: sí';
  rec.onresult = e => { ta.value = (ta.value + ' ' + e.results[0][0].transcript).trim(); };
  rec.onend = () => { micB.classList.remove('rec'); rec = null; if (ta.value.trim()) form.requestSubmit(); };
  micB.classList.add('rec'); rec.start();
});
/* Voz de hombre: el navegador no dice si una voz es masculina o femenina, así que se reconoce por su nombre
   (lista de https://github.com/readium/speech). Primero la argentina, después las latinoamericanas y al final
   las de España. Si el equipo no tiene ninguna de hombre, se usa la que haya en un tono más grave. */
const VOZ_HOMBRE = /\b(tomas|diego|mateo|lorenzo|jorge|raul|juan|gonzalo|carlos|alonso|marcelo|luis|rodrigo|andres|federico|roberto|mario|alex|victor|emilio|sebastian|manuel|alvaro|pablo|javier)\b|google espanol( [35]\b.*)?$|chrome os espanol [35]$|estados unidos [34]\b|es-(es-x-ee[df]|us-x-es[df])\b/;
const VOZ_HOMBRE_BASICA = /^(eddy|reed|rocko)\b/;
function elegirVoz() {
  const puntaje = v => {
    const n = v.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), l = v.lang.replace('_', '-').toLowerCase();
    return (VOZ_HOMBRE.test(n) ? 100 : VOZ_HOMBRE_BASICA.test(n) ? 50 : 0) + (l === 'es-ar' ? 20 : l === 'es-es' ? 0 : 10) + (/natural/.test(n) ? 5 : 0);
  };
  const mejor = speechSynthesis.getVoices().filter(v => /^es\b/i.test(v.lang.replace('_', '-'))).map(v => ({ v, p: puntaje(v) })).sort((a, b) => b.p - a.p)[0];
  return { voz: mejor ? mejor.v : null, hombre: !!mejor && mejor.p >= 50 };
}
if ('speechSynthesis' in window) speechSynthesis.getVoices(); // el navegador las carga de a poco: se piden de entrada
let lectura = 0;
function stopVoice() { lectura++; try { tts && tts.stop(); } catch (_) {} try { speechSynthesis.cancel(); } catch (_) {} }
async function speak(text) {
  const plain = text.replace(/https?:\/\/\S+/g, '').slice(0, 1900);
  if (tts) return tts.speak(plain).catch(() => {});
  if (!('speechSynthesis' in window)) return;
  stopVoice(); const esta = lectura;
  if (!speechSynthesis.getVoices().length) await new Promise(ok => { speechSynthesis.addEventListener('voiceschanged', ok, { once: true }); setTimeout(ok, 1000); });
  if (esta !== lectura) return;
  const { voz, hombre } = elegirVoz();
  // Se lee por frases: Chrome corta las voces de Google cuando el texto es largo.
  for (const parte of plain.match(/[^\n]{1,180}[.!?:;](?=\s|$)|[^\n]{1,180}(?=\s|$)|\S+/g) || []) {
    if (!parte.trim()) continue;
    const u = new SpeechSynthesisUtterance(parte.trim()); u.lang = voz ? voz.lang : 'es-AR'; if (voz) u.voice = voz; if (!hombre) u.pitch = .6;
    speechSynthesis.speak(u);
  }
}
async function ask(question, onText) {
  // 1) función propia  2) servicio propio (endpoint)  3) Claude dentro de la demo
  if (typeof O.ask === 'function') return O.ask(history.slice(), question);
  if (O.endpoint) {
    const r = await fetch(O.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-12) }) });
    if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
  }
  const sample = await viaClaude('sample');
  if (!sample) throw new Error('sin_conexion');
  const convo = history.slice(-10).map(m => (m.role === 'user' ? 'Usuario: ' : O.name + ': ') + m.content).join('\n');
  const input = PROMPT + '\n(En esta demostración no tenés acceso a internet: si la respuesta depende de datos vigentes, como fechas, montos o alícuotas, decilo y sugerí verificar en arca.gob.ar.)\n\nConversación:\n' + convo + '\n\nRespondé el último mensaje del usuario como el ' + O.name + '.';
  const res = await sample(input, { cache: false, onText: ({ text }) => onText && onText(text) });
  return { text: res.text, sources: [] };
}
form.addEventListener('submit', async e => {
  e.preventDefault(); const q = ta.value.trim(); if (!q || asking) return;
  const bad = sensitive(q);
  if (bad) { addMsg('assistant', 'Por seguridad no manejo datos de clientes ni contraseñas. Detecté ' + bad + ', así que no envié la consulta. Escribila sin esos datos y te ayudo.'); setDoc('alert'); run(async t => { pose('alert'); await wait(2500, t); pose('sit'); }); setTimeout(() => cur === 'alert' && setDoc('empathy'), 2500); return; }
  ta.value = ''; addMsg('user', q); history.push({ role: 'user', content: q }); asking = true; stopVoice();
  const box = addMsg('assistant', 'Déjeme revisarlo…'); setDoc('thinking'); run(async () => pose('sniff'));
  try {
    const r = await ask(q, txt => { box.textContent = txt; logEl.scrollTop = logEl.scrollHeight; });
    let text = String((r && r.text) || '').trim() || 'No pude armar una respuesta.';
    if (!/GFPA|contador/i.test(text.slice(-180))) text += '\n\n' + DISCLAIMER;
    box.textContent = text; history.push({ role: 'assistant', content: text });
    const srcs = ((r && r.sources) || []).filter(s => s && /^https:\/\//.test(s.url)).slice(0, 4);
    if (srcs.length) { const d = document.createElement('div'); d.className = 'src'; d.append('Fuentes:'); srcs.forEach(s => { const a = document.createElement('a'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = s.title || s.url; d.appendChild(a); }); box.appendChild(d); }
    const sb = document.createElement('button'); sb.type = 'button'; sb.className = 'say'; sb.textContent = '🔊 Escuchar'; sb.addEventListener('click', () => speak(text)); box.appendChild(sb);
    setDoc('success'); run(async t => { pose('happy'); await wait(2000, t); pose('sit'); }); if (speakOn) speak(text);
    setTimeout(() => { if (cur === 'success') setDoc('empathy'); }, 2200);
  } catch (err) {
    box.textContent = String(err && err.message) === 'sin_conexion'
      ? 'Todavía no estoy conectado a mi servicio de respuestas. Cuando el sitio esté listo, podré buscar normativa actualizada.\n\n' + DISCLAIMER
      : 'No pude responder en este momento. Probá de nuevo en unos minutos.';
    setDoc('sad'); run(async t => { pose('sad'); await wait(2500, t); pose('sit'); }); setTimeout(() => cur === 'sad' && setDoc('empathy'), 2500);
  } finally { asking = false; logEl.scrollTop = logEl.scrollHeight; }
});

/* ---------- ocultar y mostrar ---------- */
const KEY = 'drp-oculto';
function hide() { if (hidden) return; closeChat(); say(''); ++tok; halt(); busy = false; hidden = true; document.documentElement.classList.add('drp-oculto'); try { localStorage.setItem(KEY, '1'); } catch (_) {} dispatchEvent(new CustomEvent('drp:visibility', { detail: { hidden: true } })); }
function show() { if (!hidden) return; hidden = false; document.documentElement.classList.remove('drp-oculto'); try { localStorage.removeItem(KEY); } catch (_) {} lastActive = performance.now(); nextIdle = performance.now() + 3000; dispatchEvent(new CustomEvent('drp:visibility', { detail: { hidden: false } })); }

/* ---------- no tapar lo importante ----------
   Si Dr. P o el sabueso taparían un bloque marcado con data-drp-evitar (por ejemplo, la columna de
   organismos y proveedores de la portada), se agacha hasta dejarlo libre y vuelve a
   subir cuando el bloque sale de su lugar (al hacer scroll o cambiar el tamaño). */
function esquivar() {
  const zonas = [...document.querySelectorAll('[data-drp-evitar]')].map(el => el.getBoundingClientRect()).filter(r => r.width && r.bottom > 0 && r.top < innerHeight);
  const hundir = (el, libre) => {
    let v = '';
    if (libre) {
      const ya = parseFloat((getComputedStyle(el).translate || '').split(' ')[1]) || 0;
      const r = el.getBoundingClientRect(), top = r.top - ya, h = r.height;
      let baja = 0;
      zonas.forEach(z => { if (z.right > r.left && z.left < r.right && z.bottom > top && z.top < top + h) baja = Math.max(baja, Math.min(z.bottom - top + 6, h + 12)); });
      if (baja > 0) v = `0 ${Math.round(baja)}px`;
    }
    if (el.style.translate !== v) el.style.translate = v;
  };
  hundir(doc, true);
  hundir(dog, !held);
}
addEventListener('scroll', esquivar, { passive: true }); addEventListener('resize', esquivar); setInterval(esquivar, 600);

/* ---------- inicio ---------- */
addEventListener('resize', resize);
resize(); dx = maxX(); face(-1); place(); requestAnimationFrame(tick); esquivar();
let wasHidden = false; try { wasHidden = localStorage.getItem(KEY) === '1'; } catch (_) {}
if (wasHidden) { hidden = true; document.documentElement.classList.add('drp-oculto'); }
else setTimeout(() => run(GEST.saludo), 900);

window.drp = {
  trigger, say, openChat, closeChat, hide, show,
  get hidden() { return hidden; },
  gesture: g => { if (!GEST[g] || hidden) return; if (cur !== 'idle') { setDoc('idle'); say(''); } lastActive = performance.now(); run(GEST[g]); },
  sleep: () => trigger('sleep'),
  wake,
  goHome: () => run(t => walkTo(maxX(), t)),
  get state() { return cur; },
  states: Object.keys(STATES), gestures: Object.keys(GEST)
};
dispatchEvent(new Event('drp:ready'));
})();
