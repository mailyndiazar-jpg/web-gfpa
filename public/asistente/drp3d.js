/*!
 * Dr. P y el Sabueso de ARCA, en 3D (modelos de Meshy: drp.glb y sabueso.glb) — asistente de GFPA Consultores.
 * Uso:  <script type="module" src="drp3d.js"></script>
 *       Necesita drp.glb y sabueso.glb en la misma carpeta. Si el navegador no tiene 3D o no cargan, usa la versión 2D (drp.js).
 * API:  drp.trigger('success', { target: elemento, message: 'Declaración presentada' })
 *       drp.gesture('olfatear') · drp.say('Hola') · drp.openChat() · drp.hide() · drp.show()
 * Opciones (antes del script):
 *   window.DRP_OPTIONS = { endpoint: '/api/drp', contactUrl: '#contacto', size: 1, sleepAfter: 240 }
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm';

const hasGL0 = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (_) { return false; } })();
const hasGL = hasGL0;
if (!hasGL) { const s = document.createElement('script'); s.src = new URL('drp.js', import.meta.url).href; document.head.appendChild(s); }
else if (!window.drp) start();

function start() {
const O = Object.assign({ size: 1, sleepAfter: 240, endpoint: null, contactUrl: '#contacto', name: 'Dr. P', chat: true, chatOffMessage: 'Muy pronto vas a poder hacerme consultas acá. Mientras tanto, escribinos desde Contacto.' }, window.DRP_OPTIONS || {});
const RED = '#C8202F', NAVY = '#1F2940';
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- estilos ---------- */
const css = `
.drp-root{--s:1}
.drp-oculto .drp-layer,.drp-oculto .drp-doc,.drp-oculto .drp-dog,.drp-oculto .drp-bub,.drp-oculto .drp-chat,.drp-oculto .drp-paw,.drp-oculto .drp-seal{display:none!important}
.drp-show{display:none}
.drp-oculto .drp-show{display:flex}
.drp-layer{position:fixed;inset:0;pointer-events:none;z-index:2147483000;opacity:0;transition:opacity .6s}
.drp-layer.on{opacity:1}
.drp-layer canvas{width:100%;height:100%;display:block}
.drp-doc{transition:translate .45s ease;position:fixed;right:8px;bottom:0;width:calc(300px*var(--s));aspect-ratio:300/260;z-index:2147483001;pointer-events:none}
.drp-doc>*{pointer-events:auto}
.drp-hit{position:absolute;left:var(--hl,55%);width:30%;top:6%;bottom:0;cursor:grab;touch-action:none;border-radius:30% 30% 8px 8px}
.drp-doc.grab .drp-hit{cursor:grabbing}
.drp-x{position:absolute;right:0;top:4px;width:30px;height:30px;min-height:0;min-width:0;padding:0;margin:0;border-radius:50%;border:1px solid #d5dbe4;background:#fff;color:${NAVY};font:700 14px/1 system-ui,sans-serif;cursor:pointer;opacity:.55;transition:opacity .2s}
.drp-doc:hover .drp-x,.drp-x:focus-visible{opacity:1}
.drp-show{position:fixed;right:12px;bottom:12px;z-index:2147483000;margin:0;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border-radius:22px;border:0;background:${NAVY};color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 20px #0b102040}
.drp-show svg{width:18px;height:18px}
.drp-x:focus-visible,.drp-show:focus-visible,.drp-hit:focus-visible,.drp-dog:focus-visible{outline:3px solid ${RED};outline-offset:2px}
.drp-dog{transition:translate .45s ease;position:fixed;left:0;bottom:0;width:calc(130px*var(--s));aspect-ratio:1.25/1.05;z-index:2147483002;cursor:grab;touch-action:none;border-radius:40%}
.drp-dog.grab{cursor:grabbing}
.drp-dog.drop{transition:transform .35s cubic-bezier(.5,0,.6,1.4)}
.drp-bub{position:fixed;right:16px;max-width:240px;width:max-content;background:#fff;color:#1b2333;border:1px solid #d5dbe4;border-left:3px solid ${RED};border-radius:12px;padding:9px 13px;font:600 14px/1.4 system-ui,sans-serif;box-shadow:0 10px 26px #0b10202e;opacity:0;translate:0 6px;transition:opacity .25s,translate .25s;pointer-events:none;z-index:2147483003}
.drp-bub.on{opacity:1;translate:0 0}
.drp-paw{position:fixed;left:0;top:0;width:16px;height:16px;margin:-8px 0 0 -8px;pointer-events:none;z-index:2147482999;opacity:0;animation:drpPaw 2.6s ease-out forwards}
@keyframes drpPaw{0%{opacity:0;scale:.4}12%{opacity:.85;scale:1}70%{opacity:.6}100%{opacity:0}}
.drp-seal{position:fixed;width:74px;height:74px;margin:-37px 0 0 -37px;pointer-events:none;z-index:2147483003;animation:drpSeal 2.8s ease-out forwards}
@keyframes drpSeal{0%{opacity:0;transform:rotate(-14deg) scale(1.9)}14%{opacity:1;transform:rotate(-14deg) scale(.94)}20%{transform:rotate(-14deg) scale(1)}80%{opacity:1}100%{opacity:0;transform:rotate(-14deg) scale(1)}}
.drp-chat{position:fixed;z-index:2147483004;right:12px;width:min(380px,calc(100vw - 24px));max-height:min(540px,calc(100vh - 24px));display:none;flex-direction:column;background:#fff;color:#1b2333;border:1px solid #d5dbe4;border-radius:16px;box-shadow:0 20px 50px #0b102045;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}
.drp-chat.on{display:flex}
.drp-chat header{display:flex;align-items:center;gap:10px;padding:12px 14px;background:${NAVY};color:#fff;border-bottom:3px solid ${RED}}
.drp-chat header div{flex:1;display:flex;flex-direction:column;line-height:1.2}
.drp-chat header b{font-size:16px}
.drp-chat header small{font-size:12px;opacity:.75}
.drp-chat button{font:600 14px system-ui,sans-serif;border:0;border-radius:10px;cursor:pointer;min-height:40px;min-width:40px;padding:0 12px;margin:0}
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
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
document.documentElement.classList.add('drp-root');

const PAW = `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="currentColor"><ellipse cx="10" cy="13.5" rx="4.6" ry="4"/><ellipse cx="4.2" cy="8.6" rx="2" ry="2.5"/><ellipse cx="8" cy="5" rx="2" ry="2.6"/><ellipse cx="12.4" cy="5" rx="2" ry="2.6"/><ellipse cx="16" cy="8.6" rx="2" ry="2.5"/></g></svg>`;
const SEAL_SVG = `<svg viewBox="0 0 80 80"><defs><path id="drpArc" d="M40 40 m-27 0 a27 27 0 1 1 54 0"/></defs><circle cx="40" cy="40" r="36" fill="none" stroke="${RED}" stroke-width="3"/><circle cx="40" cy="40" r="31" fill="#fff" fill-opacity=".85" stroke="${RED}" stroke-width="1.2"/><text font-family="Georgia,serif" font-size="10" font-weight="700" letter-spacing="2" fill="${RED}"><textPath href="#drpArc" startOffset="50%" text-anchor="middle">CONFORME</textPath></text><g transform="translate(28 36) scale(1.2)" fill="${RED}"><ellipse cx="10" cy="13.5" rx="4.6" ry="4"/><ellipse cx="4.2" cy="8.6" rx="2" ry="2.5"/><ellipse cx="8" cy="5" rx="2" ry="2.6"/><ellipse cx="12.4" cy="5" rx="2" ry="2.6"/><ellipse cx="16" cy="8.6" rx="2" ry="2.5"/></g></svg>`;

/* ---------- DOM ---------- */
const layer = document.createElement('div'); layer.className = 'drp-layer'; layer.setAttribute('aria-hidden', 'true');
const doc = document.createElement('div'); doc.className = 'drp-doc';
doc.innerHTML = `<div class="drp-hit" role="button" tabindex="0" aria-label="Conversar con el ${esc(O.name)}"></div><button type="button" class="drp-x" aria-label="Ocultar al asistente" title="Ocultar">✕</button>`;
const dog = document.createElement('div'); dog.className = 'drp-dog'; dog.tabIndex = 0; dog.setAttribute('role', 'button'); dog.setAttribute('aria-label', O.chat === false ? 'Sabueso de ARCA' : 'Sabueso de ARCA: tocá para hacer una consulta');
const bub = document.createElement('div'); bub.className = 'drp-bub'; bub.setAttribute('role', 'status'); bub.setAttribute('aria-live', 'polite');
const showB = document.createElement('button'); showB.type = 'button'; showB.className = 'drp-show'; showB.innerHTML = PAW + '<span>' + (O.chat === false ? 'Mostrar al ' : 'Consultar al ') + esc(O.name) + '</span>';
document.body.append(layer, doc, dog, bub, showB);

/* ---------- three ---------- */
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
layer.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(0, 1, 0, -1, 1, 6000); camera.position.z = 3000;
scene.add(new THREE.HemisphereLight(0xfff8f0, 0x3a4256, 1.6));
const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-.5, .8, 1); scene.add(key);
const rim = new THREE.DirectionalLight(0xffe2c8, .9); rim.position.set(.9, .3, -.5); scene.add(rim);

const mats = {};
function mat(hex, o = {}) {
  const k = hex + JSON.stringify(o); if (mats[k]) return mats[k];
  return (mats[k] = new THREE.MeshStandardMaterial(Object.assign({ color: hex, flatShading: true, roughness: .62, metalness: 0 }, o)));
}
const edgeMats = {};
function edgeMat(hex) { return edgeMats[hex] || (edgeMats[hex] = new THREE.LineBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(.55), transparent: true, opacity: .4 })); }
function jitter(geo, amt) {
  if (!amt) return geo;
  const p = geo.attributes.position, m = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!m.has(k)) m.set(k, [rnd(-amt, amt), rnd(-amt, amt), rnd(-amt, amt)]);
    const o = m.get(k); p.setXYZ(i, p.getX(i) + o[0], p.getY(i) + o[1], p.getZ(i) + o[2]);
  }
  geo.computeVertexNormals(); return geo;
}
function facet(geo, hex, j = 0, o) {
  jitter(geo, j);
  const m = new THREE.Mesh(geo, typeof hex === 'number' ? mat(hex, o) : hex);
  if (typeof hex === 'number') m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 1), edgeMat(hex)));
  return m;
}
const ico = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function at(m, x, y, z, sx, sy, sz) { m.position.set(x, y, z); if (sx != null) m.scale.set(sx, sy ?? sx, sz ?? sx); return m; }
function bone(r1, r2, hex) { return facet(new THREE.CylinderGeometry(r2, r1, 1, 6, 1), hex); }
const UP = new THREE.Vector3(0, 1, 0);
function placeBone(m, a, b) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length() || 1e-4;
  m.position.copy(a).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(UP, d.divideScalar(L));
  m.scale.set(1, L, 1);
}
function ik(s, t, a, b, pole) {
  const d = new THREE.Vector3().subVectors(t, s); const L = clamp(d.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3);
  const dir = d.normalize(), x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x));
  const p = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  return { e: s.clone().addScaledVector(dir, x).addScaledVector(p, h), t: s.clone().addScaledVector(dir, L) };
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.redraw = (...a) => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h, ...a); t.needsUpdate = true; };
  t.redraw(); return t;
}
function decal(tex, w, h) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide })); }
function sprite(tex, s) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false })); m.scale.set(s, s, 1); m.renderOrder = 10; return m; }
const shadowTex = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(10,16,30,.42)'); r.addColorStop(1, 'rgba(10,16,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
function blob(sx, sz) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.scale.set(sx, sz, 1); m.renderOrder = -1; return m; }
/* Logo del estudio (public/logo-gfpa.svg, blanco) teñido del color pedido. Se dibuja cuando termina de cargar. */
const logoImg = new Image(); logoImg.src = new URL('../logo-gfpa.svg', import.meta.url).href;
function logo(g, w, h, ink) {
  if (!logoImg.naturalWidth) return;
  const k = Math.min(w / logoImg.naturalWidth, h / logoImg.naturalHeight) * .96, lw = logoImg.naturalWidth * k, lh = logoImg.naturalHeight * k;
  g.drawImage(logoImg, (w - lw) / 2, (h - lh) / 2, lw, lh);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = ink; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
}
function logoTex(ink) {
  const t = canvasTex(512, 256, (g, w, h) => logo(g, w, h, ink));
  logoImg.addEventListener('load', () => t.redraw());
  return t;
}

/* ---------- escena: sillón, mesita con laptop y café, pelota ---------- */
const C = { wood: 0x7a4b2c, woodD: 0x5e391f, leather: 0xd8c9ae, leatherD: 0xc4b291, metal: 0x2a2f3a, white: 0xfbfbf8, red: 0xc8202f };
const smooth = (hex, o) => mat(hex, Object.assign({ flatShading: false, roughness: .55 }, o));
const solid = (geo, hex, o) => new THREE.Mesh(geo, smooth(hex, o));
const rbox = (w, h, d, r = .03) => { const g = new THREE.BoxGeometry(w, h, d, 4, 4, 4), p = g.attributes.position, v = new THREE.Vector3(), hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const c = new THREE.Vector3(clamp(v.x, -hw, hw), clamp(v.y, -hh, hh), clamp(v.z, -hd, hd)); const n = v.clone().sub(c); if (n.lengthSq() > 0) v.copy(c).add(n.normalize().multiplyScalar(r)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
const P = new THREE.Group(); scene.add(P);
const Pin = new THREE.Group(); P.add(Pin); Pin.position.y = .03; Pin.rotation.set(.08, -.22, 0);
const docSlot = new THREE.Group(); Pin.add(docSlot);
const SPOT = { home: .62, chair: -.22, table: -.88 };
// sillón (de cuero color crema, patas de madera)
const chair = new THREE.Group(); at(chair, SPOT.chair, 0, -.02); chair.rotation.y = .35; Pin.add(chair);
const SEAT = .47, SEAT_Z = -.04;
chair.add(at(solid(rbox(.62, .12, .56, .04), C.leather), 0, SEAT - .06, 0));
chair.add(at(solid(rbox(.56, .08, .5, .035), C.leatherD, { roughness: .45 }), 0, SEAT + .03, .02));
const back = at(solid(rbox(.62, .62, .12, .05), C.leather), 0, SEAT + .3, -.26); back.rotation.x = -.12; chair.add(back);
[-1, 1].forEach(k => { chair.add(at(solid(rbox(.09, .2, .54, .035), C.leatherD), k * .32, SEAT + .1, 0)); });
[[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([i, j]) => chair.add(at(solid(new THREE.CylinderGeometry(.022, .016, SEAT - .12, 10), C.woodD), i * .26, (SEAT - .12) / 2, j * .22)));
chair.add(at(blob(.95, .8), 0, .004, 0));
// mesita redonda con laptop y taza
const table = new THREE.Group(); at(table, SPOT.table, 0, -.05); Pin.add(table);
const TOP = .56;
table.add(at(solid(new THREE.CylinderGeometry(.26, .26, .035, 32), C.wood), 0, TOP, 0));
table.add(at(solid(new THREE.CylinderGeometry(.27, .27, .01, 32), C.woodD), 0, TOP - .02, 0));
table.add(at(solid(new THREE.CylinderGeometry(.025, .03, TOP, 12), C.woodD), 0, TOP / 2, 0));
table.add(at(solid(new THREE.CylinderGeometry(.16, .18, .02, 24), C.woodD), 0, .01, 0));
table.add(at(blob(.6, .5), 0, .004, 0));
const laptop = new THREE.Group(); at(laptop, .02, TOP + .02, .02); laptop.rotation.y = PI / 2 + .25; table.add(laptop);
laptop.add(solid(rbox(.3, .014, .2, .006), C.metal, { metalness: .4, roughness: .4 }));
const lid = new THREE.Group(); at(lid, 0, .007, -.1); lid.rotation.x = -1.85; laptop.add(lid);
lid.add(at(solid(rbox(.3, .012, .2, .006), C.metal, { metalness: .4, roughness: .4 }), 0, 0, .1));
const lidLogo = decal(logoTex('#ffffff'), .14, .07); at(lidLogo, 0, .008, .1); lidLogo.rotation.x = -PI / 2; lid.add(lidLogo);
const screenTex = canvasTex(256, 160, (g, w, h, k = 0) => { g.fillStyle = '#eef2f8'; g.fillRect(0, 0, w, h); g.fillStyle = NAVY; g.fillRect(0, 0, w, 22); g.fillStyle = RED; g.fillRect(0, 20, w, 3); g.fillStyle = '#9aa6b8'; for (let i = 0; i < 6; i++) { g.fillRect(16, 38 + i * 18, (i * 37 + k * 50) % 150 + 50, 8); } g.fillStyle = RED; g.fillRect(16 + ((k * 90) % 190), 38 + 5 * 18 - 2, 3, 12); });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(.27, .17), new THREE.MeshBasicMaterial({ map: screenTex })); at(screen, 0, -.007, .1); screen.rotation.x = PI / 2; lid.add(screen);
const mug = new THREE.Group(); Pin.add(mug);
const MUG_HOME = new THREE.Vector3(SPOT.table - .14, TOP + .078, .1);
mug.add(solid(new THREE.CylinderGeometry(.055, .05, .12, 20), C.white));
const handleM = solid(new THREE.TorusGeometry(.032, .01, 8, 16, PI), C.white); handleM.rotation.z = -PI / 2; at(handleM, .055, 0, 0); mug.add(handleM);
const mugLogo = decal(logoTex(NAVY), .068, .034); at(mugLogo, -.008, 0, .0575); mugLogo.rotation.y = -.14; mug.add(mugLogo);
const steamTex = canvasTex(64, 128, g => { g.strokeStyle = 'rgba(200,208,220,.9)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(32, 120); g.bezierCurveTo(10, 90, 54, 60, 32, 30); g.bezierCurveTo(20, 15, 34, 8, 32, 4); g.stroke(); });
const steam = [0, 1].map(() => { const sp = sprite(steamTex, .1); sp.scale.set(.05, .1, 1); mug.add(sp); return sp; });
mug.position.copy(MUG_HOME);
// pelota (roja con costura blanca), en coordenadas de pantalla
const ballTex = canvasTex(128, 64, (g, w, h) => { g.fillStyle = RED; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= w; x += 2) g.lineTo(x, h / 2 + Math.sin(x / w * TAU * 2) * h * .22); g.stroke(); });
const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ map: ballTex, roughness: .5 })); ball.visible = false; scene.add(ball);
const ballShadow = blob(1, .5); ballShadow.rotation.x = -PI / 2 + .12; scene.add(ballShadow); ballShadow.visible = false;
// signos sobre la cabeza
const qTex = canvasTex(128, 128, g => { g.fillStyle = RED; g.font = '700 112px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 64, 70); });
const bangTex = canvasTex(128, 128, g => { g.fillStyle = '#fff'; g.strokeStyle = RED; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 52, 0, TAU); g.fill(); g.stroke(); g.fillStyle = RED; g.fillRect(57, 30, 14, 44); g.beginPath(); g.arc(64, 92, 8, 0, TAU); g.fill(); });
const sparkTex = canvasTex(64, 64, g => { g.strokeStyle = '#c9a227'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(32, 6); g.lineTo(32, 58); g.moveTo(6, 32); g.lineTo(58, 32); g.stroke(); });
const qS = sprite(qTex, .26); Pin.add(qS);
const bangS = sprite(bangTex, .22); Pin.add(bangS);
const sparks = [0, 1, 2].map(() => { const sp = sprite(sparkTex, .08); Pin.add(sp); return sp; });

/* ---------- el Sabueso ---------- */
const D = new THREE.Group(); scene.add(D);
const Din = new THREE.Group(); D.add(Din); Din.rotation.x = .12;
const dShadow = blob(1.5, .7); Din.add(dShadow); dShadow.position.y = .004;
const dRoot = new THREE.Group(); Din.add(dRoot);
const dogSlot = new THREE.Group(); dRoot.add(dogSlot);
const zTex = canvasTex(128, 128, g => { g.fillStyle = NAVY; g.font = 'italic 700 64px Georgia,serif'; g.fillText('z', 20, 110); g.font = 'italic 700 46px Georgia,serif'; g.fillText('z', 70, 56); });
const zz = sprite(zTex, .45); Din.add(zz);

/* ---------- modelos 3D (Meshy) ---------- */
const M = { doc: null, dog: null };
function inPlace(clips, roots) {
  clips.forEach(c => c.tracks.forEach(t => {
    const [node, prop] = t.name.split('.'); if (prop !== 'position' || !roots.includes(node)) return;
    const v = t.values; for (let i = 3; i < v.length; i += 3) { v[i] = v[0]; v[i + 2] = v[2]; }
  }));
}
function rig(g, height, roots) {
  const root = g.scene; inPlace(g.animations, roots);
  root.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (o.material) { o.material.side = THREE.FrontSide; } } });
  root.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(root), s = b.getSize(new THREE.Vector3()), k = height / s.y;
  root.scale.multiplyScalar(k); root.position.set(-(b.min.x + s.x / 2) * k, -b.min.y * k, -(b.min.z + s.z / 2) * k);
  const mixer = new THREE.AnimationMixer(root), acts = {};
  g.animations.forEach(c => { acts[c.name] = mixer.clipAction(c); });
  const bones = {}; root.traverse(o => { if (o.isBone) { bones[o.name] = o; bones[o.name.replace(/^mixamorig:?/, '')] = o; } });
  return { root, mixer, acts, bones, cur: null, name: '' };
}
function play(m, name, o = {}) {
  if (!m || !m.acts[name]) return;
  const a = m.acts[name];
  a.timeScale = o.speed || 1;
  const key = name + (o.key || '');
  if (m.name === key && !o.restart) return;
  a.reset(); a.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!o.once;
  if (o.reverse) { a.timeScale = -(o.speed || 1); a.time = a.getClip().duration; }
  if (o.at != null) a.time = o.at * a.getClip().duration;
  a.enabled = true; a.setEffectiveWeight(1); a.play();
  if (m.cur && m.cur !== a) m.cur.crossFadeTo(a, o.fade ?? .35, false);
  m.cur = a; m.name = key;
}
const base = new URL('.', import.meta.url).href;
const MODELS = Object.assign({ doc: base + 'drp.glb', dog: base + 'sabueso.glb' }, O.models || {});
const loader = new GLTFLoader();
const load = url => new Promise((res, rej) => loader.load(url, res, undefined, rej));
let ready = false;
Promise.all([load(MODELS.doc), load(MODELS.dog)]).then(([gP, gD]) => {
  M.doc = rig(gP, 1.78, ['Hips', 'mixamorigHips']); docSlot.add(M.doc.root);
  M.dog = rig(gD, .95, ['root', 'hips']); dogSlot.add(M.dog.root);
  play(M.doc, 'Idle_3'); play(M.dog, 'dog_idle');
  ready = true; layer.classList.add('on');
  dispatchEvent(new Event('drp:loaded'));
}).catch(err => {
  console.warn('[drp] no se pudieron cargar los modelos 3D, uso la versión 2D', err);
  [layer, doc, dog, bub, showB, chat].forEach(n => n && n.remove()); delete window.drp;
  const s = document.createElement('script'); s.src = base + 'drp.js'; document.head.appendChild(s);
});

/* ---------- tamaños y posición en pantalla ---------- */
let W = innerWidth, H = innerHeight, scale = 1;
function resize() {
  W = innerWidth; H = innerHeight; renderer.setSize(W, H, false);
  camera.right = W; camera.bottom = -H; camera.updateProjectionMatrix();
  scale = O.size * (W < 640 ? .72 : 1);
  document.documentElement.style.setProperty('--s', scale);
  placeDoc(docOff);
}
const dogW = () => dog.offsetWidth || 130 * scale;
const docW = () => doc.offsetWidth || 200 * scale;
const docH = () => doc.offsetHeight || 260 * scale;
const minX = () => 8;
const maxX = () => Math.max(minX(), W - docOff - docW() - dogW() - 8);
/* Dr. P se puede arrastrar a cualquier lugar de la pantalla (con su sillón y su mesita): a los costados,
   arriba y abajo. A los costados siempre le queda lugar a su izquierda al sabueso para jugar con la pelota.
   El lugar elegido se recuerda en el navegador. */
const LUGAR = 'drp-lugar';
let docOff = 8, docUp = 0;
try { const g = String(localStorage.getItem(LUGAR) || '').split(','); docOff = Math.max(8, +g[0] || 8); docUp = Math.max(0, +g[1] || 0); } catch (_) {}
const maxOff = () => Math.max(8, W - docW() - dogW() - 16 - 160 * scale);
const maxUp = () => Math.max(0, H - docH() - 70);
function placeDoc(off, up = docUp) {
  docOff = clamp(off, 8, maxOff()); docUp = clamp(up, 0, maxUp());
  doc.style.right = docOff + 'px'; doc.style.bottom = docUp + 'px'; bub.style.right = (docOff + 8) + 'px';
  dx = clamp(dx, minX(), maxX());
}

/* ---------- estados ---------- */
const STATES = {
  idle:        { dog: '',      msg: '' },
  thinking:    { dog: 'sniff', msg: 'Déjeme revisarlo…' },
  working:     { dog: 'sniff', msg: 'Procesando…' },
  success:     { dog: 'happy', msg: 'Listo. Quedó todo en regla.' },
  celebration: { dog: 'beg',   msg: '¡Excelente trabajo! Felicitaciones.' },
  alert:       { dog: 'alert', msg: 'Hay un dato para revisar.' },
  sad:         { dog: 'sad',   msg: 'La tarea quedó incompleta.' },
  empathy:     { dog: 'wag',   msg: '¿Lo ayudo con algo?' },
  sleep:       { dog: 'sleep', msg: '' }
};
const PERSIST = { thinking: 1, working: 1, sleep: 1 };
let cur = 'idle', stT = 0, act = '', actT = 0, stAt = 0;
function setDoc(k) { cur = k; act = ''; stAt = performance.now(); }
function say(text, ms = 3800) {
  clearTimeout(say.t); if (!text) { bub.classList.remove('on'); return; }
  bub.textContent = text; bub.style.bottom = (innerHeight - doc.getBoundingClientRect().top + 6) + 'px'; bub.classList.add('on');
  if (ms) say.t = setTimeout(() => bub.classList.remove('on'), ms);
}
let blinkUntil = 0; (function blink() { blinkUntil = performance.now() + 140; setTimeout(blink, rnd(2600, 6000)); })();
let mouse = { x: -1, y: -1 };
addEventListener('pointermove', e => {
  mouse = { x: e.clientX, y: e.clientY };
  if (dogPose === 'sleep' && !held) { const g = dog.getBoundingClientRect(); if (Math.hypot(e.clientX - (g.left + g.width / 2), e.clientY - (g.top + g.height / 2)) < 140) wake(); }
}, { passive: true });

/* ---------- Sabueso: movimiento ---------- */
let dogRun = false, dx = 0, dy = 0, goal = null, onArrive = null, facing = -1, dogPose = '', held = false, tok = 0, busy = false, walking = false;
function pose(p) { dogPose = p; }
function faceDir(dir) { if (dir) facing = dir; }
const halt = () => { goal = null; walking = false; onArrive = null; };
const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => (t === tok ? res() : rej('x')), ms));
function walkTo(x, t) {
  x = clamp(x, minX(), maxX());
  if (Math.abs(x - dx) < 4 || reduced) { dx = x; return Promise.resolve(); }
  pose(''); walking = true; goal = x;
  return new Promise((res, rej) => { onArrive = () => (t === tok ? res() : rej('x')); });
}
function run(fn) {
  const t = ++tok; halt(); busy = true;
  return fn(t).then(() => { if (t === tok) busy = false; }, () => { if (t === tok) busy = false; });
}
const dogCenter = () => { const g = dog.getBoundingClientRect(); return { x: g.left + g.width * (facing > 0 ? .85 : .15), y: g.top + g.height * .4 }; };
function paws(rect) {
  const a = dogCenter(), b = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  const dist = Math.hypot(b.x - a.x, b.y - a.y); if (dist < 40) return;
  const n = Math.min(26, Math.floor(dist / 30)), ang = Math.atan2(b.y - a.y, b.x - a.x);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  for (let i = 1; i <= n; i++) {
    const k = i / (n + 1), side = i % 2 ? 6 : -6;
    const p = document.createElement('div'); p.className = 'drp-paw'; p.innerHTML = PAW; p.style.color = i === n ? RED : NAVY;
    p.style.left = (a.x + (b.x - a.x) * k + nx * side) + 'px'; p.style.top = (a.y + (b.y - a.y) * k + ny * side) + 'px';
    p.style.rotate = (ang * 180 / PI + 90) + 'deg'; p.style.animationDelay = (i * 70) + 'ms';
    document.body.appendChild(p); setTimeout(() => p.remove(), 2700 + i * 70);
  }
}
function seal(rect) {
  const s = document.createElement('div'); s.className = 'drp-seal'; s.innerHTML = SEAL_SVG;
  s.style.left = clamp(rect.right - 10, 40, W - 40) + 'px'; s.style.top = clamp(rect.top + 4, 40, H - 40) + 'px';
  document.body.appendChild(s); setTimeout(() => s.remove(), 2900);
}

/* ---------- Dr. P: caminar, sentarse, café, pelota ---------- */
// dm: 'stand' | 'walk' | 'sitdown' | 'seated' | 'standup' | 'throw'
let dm = 'stand', docX = SPOT.home, docGoal = null, docArrive = null, docYaw = 0, docYawT = 0, docBusy = false, coffee = false, dmAt = 0;
const SIT = 'Stand_to_Sit_Transition_M', THROW = 'Female_Crouch_Pick_Throw_Forward';
const clipDur = n => (M.doc && M.doc.acts[n] ? M.doc.acts[n].getClip().duration : 2) * 1000;
const sleepMs = ms => new Promise(r => setTimeout(r, ms));
function setDm(m) { dm = m; dmAt = performance.now(); }
function docWalk(x) {
  if (Math.abs(x - docX) < .02 || reduced) { docX = x; return Promise.resolve(); }
  docYawT = x < docX ? -PI / 2 : PI / 2; setDm('walk'); docGoal = x;
  return new Promise(r => { docArrive = r; });
}
async function docTurn(y, ms = 450) { docYawT = y; await sleepMs(ms); }
async function docSeq(fn) {
  if (docBusy || !ready || hidden) return false; docBusy = true;
  try { await fn(); } finally { docBusy = false; }
  return true;
}
async function sitDown() {
  if (dm === 'seated') return;
  await docWalk(SPOT.chair); await docTurn(chair.rotation.y, 400);
  setDm('sitdown'); await sleepMs(clipDur(SIT) * .97); setDm('seated');
}
async function standUp() {
  if (dm !== 'seated') return;
  coffee = false; setDm('standup'); await sleepMs(clipDur(SIT) * .55); setDm('stand');
  await docWalk(SPOT.home); await docTurn(0, 400); setDm('stand');
}
const BALL = { st: 'none', x: 0, y: 0, p0: null, p1: null, t0: 0, ft: 900, fade: 1 };
async function throwBall(t) {
  if (dm !== 'stand' || docX !== SPOT.home) await standUp();
  const dur = clipDur(THROW);
  await docTurn(-1.25, 450); setDm('throw');
  pose('alert'); faceDir(1);
  await sleepMs(dur * .22); BALL.st = 'hand'; BALL.fade = 1;
  await sleepMs(dur * .35);
  // suelta la pelota hacia la izquierda, dentro del recorrido del sabueso
  const lx = clamp(dx + dogW() / 2 - rnd(160, 380) * scale, minX() + dogW() * .5, maxX() + dogW() * .5);
  BALL.p0 = BALL.cur.clone(); BALL.p1 = new THREE.Vector3(lx, -H + 9 * scale, 600); BALL.t0 = performance.now(); BALL.ft = 950; BALL.st = 'fly';
  return lx;
}
async function fetchBall(t, lx) {
  await wait(250, t);
  const dir = lx < dogCenter().x ? -1 : 1;
  const tx = lx - dogW() / 2 - dir * dogW() * .36;
  dogRun = true; await walkTo(tx, t); dogRun = false; faceDir(dir);
  while (BALL.st === 'fly') await wait(80, t);
  pose('sniff'); await wait(450, t); BALL.st = 'dog'; pose(''); await wait(250, t);
  await walkTo(maxX(), t); faceDir(1); pose('happy'); BALL.st = 'drop'; BALL.t0 = performance.now(); BALL.p0 = BALL.cur.clone();
  say(pick(['Bien hecho.', 'Excelente, como siempre.', 'Buen trabajo, colega.']), 2200);
  await wait(1600, t); pose('');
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
      faceDir(r.left + r.width / 2 > dogCenter().x ? 1 : -1);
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
const docAct = async (a, ms, t) => { act = a; actT = performance.now(); await wait(ms, t).finally(() => { if (act === a) act = ''; }); };

/* ---------- vida propia ---------- */
const GEST = {
  olfatear: async t => { pose('sniff'); await wait(rnd(2500, 4000), t); pose(''); },
  pasear: async t => { await walkTo(rnd(minX(), maxX()), t); pose('sit'); await wait(rnd(1500, 3000), t); pose(''); },
  sentarse: async t => { pose('sit'); await wait(3000, t); pose('wag'); await wait(1200, t); pose(''); },
  reverencia: async t => { faceDir(1); pose('bow'); await wait(1800, t); pose(''); },
  rastrear: async t => { pose('sniff'); await walkTo(rnd(minX(), maxX()), t); pose('sniff'); await wait(1800, t); pose('alert'); await wait(1200, t); pose(''); },
  dormir: async t => { pose('sleep'); await new Promise(() => {}); },
  saludo: async t => { say('Buen día. Soy el ' + O.name + '.', 2600); faceDir(1); pose('wag'); await docAct('wave', 3200, t); pose(''); },
  hablar: async t => { await docAct('talk', 3800, t); },
  aplaudir: async t => { pose('happy'); await docAct('clap', 4200, t); pose(''); },
  rascarse: async t => { await docAct('scratch', 4000, t); },
  negar: async t => { pose('alert'); await docAct('no', 3000, t); pose(''); },
  dosPatas: async t => { faceDir(1); pose('beg'); await wait(3200, t); pose(''); },
  trabajar: async t => { docSeq(sitDown); },
  cafe: async t => { docSeq(async () => { await sitDown(); coffee = true; await sleepMs(9000); coffee = false; }); },
  levantarse: async t => { docSeq(standUp); },
  pelota: async t => {
    if (reduced || docBusy || !ready) return;
    docBusy = true; let lx;
    try { lx = await throwBall(t); } catch (e) { docBusy = false; throw e; }
    (async () => { await sleepMs(clipDur(THROW) * .43); setDm('stand'); await docTurn(0, 400); docBusy = false; })();
    try { await fetchBall(t, lx); }
    finally { dogRun = false; if (BALL.st !== 'drop' && BALL.st !== 'none' && BALL.cur) { BALL.st = 'drop'; BALL.t0 = performance.now(); BALL.p0 = BALL.cur.clone(); } }
  }
};
setInterval(() => {
  if (hidden || held || chat.classList.contains('on')) return;
  const now = performance.now();
  if (now - lastActive > O.sleepAfter * 1000 && dogPose !== 'sleep' && !PERSIST[cur]) { run(GEST.dormir); return; }
  if (busy || now < nextIdle || PERSIST[cur] || dogPose === 'sleep') return;
  nextIdle = now + rnd(7000, 14000);
  
  run(GEST[pick(reduced ? ['olfatear', 'sentarse'] : ['pasear', 'pasear', 'olfatear', 'sentarse', 'rastrear'])]);
}, 1000);
let nextDoc = performance.now() + rnd(14000, 22000);
setInterval(() => {
  const now = performance.now();
  if (hidden || docBusy || !ready || now < nextDoc || chat.classList.contains('on') || cur !== 'idle' || dogPose === 'sleep') return;
  nextDoc = now + rnd(22000, 40000);
  if (dm === 'seated') { const r = Math.random(); if (r < .45) docSeq(standUp); else if (r < .8) run(GEST.cafe); return; }
  const r = Math.random();
  if (r < .5) docSeq(sitDown); else if (r < .85 && !busy) run(GEST.pelota);
}, 1000);
['pointerdown', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, () => { lastActive = performance.now(); }, { passive: true }));

/* ---------- arrastrar y tocar ---------- */
let pd = null;
dog.addEventListener('pointerdown', e => { pd = { x: e.clientX, y: e.clientY, ox: dx, moved: false }; dog.setPointerCapture(e.pointerId); });
dog.addEventListener('pointermove', e => {
  if (!pd) return; const mx = e.clientX - pd.x, my = e.clientY - pd.y;
  if (!pd.moved && Math.hypot(mx, my) > 6) { pd.moved = true; held = true; ++tok; halt(); busy = false; pose('held'); dog.classList.add('grab'); }
  if (pd.moved) { dx = clamp(pd.ox + mx, minX(), maxX()); dy = clamp(-my, 0, H - 140); }
});
dog.addEventListener('pointerup', () => {
  if (!pd) return; const moved = pd.moved; pd = null;
  if (moved) { held = false; dog.classList.remove('grab'); dropFrom = dy; dropAt = performance.now(); dy = 0; run(async t => { await wait(400, t); pose('wag'); await wait(900, t); pose(''); }); lastActive = performance.now(); nextIdle = performance.now() + 5000; }
  else openChat();
});
let dropFrom = 0, dropAt = 0;
dog.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openChat(); } });
const hitP = doc.querySelector('.drp-hit');
let pdDoc = null;
hitP.addEventListener('pointerdown', e => { pdDoc = { x: e.clientX, y: e.clientY, off: docOff, up: docUp, moved: false }; hitP.setPointerCapture(e.pointerId); });
hitP.addEventListener('pointermove', e => {
  if (!pdDoc) return; const mx = e.clientX - pdDoc.x, my = e.clientY - pdDoc.y;
  if (!pdDoc.moved && Math.hypot(mx, my) > 6) { pdDoc.moved = true; doc.classList.add('grab'); say(''); }
  if (pdDoc.moved) placeDoc(pdDoc.off - mx, pdDoc.up - my);
});
const soltarDoc = () => {
  if (!pdDoc) return; const moved = pdDoc.moved; pdDoc = null; doc.classList.remove('grab');
  if (moved) { try { localStorage.setItem(LUGAR, Math.round(docOff) + ',' + Math.round(docUp)); } catch (_) {} lastActive = performance.now(); nextIdle = performance.now() + 4000; }
  else openChat();
};
hitP.addEventListener('pointerup', soltarDoc);
hitP.addEventListener('pointercancel', () => { if (pdDoc) { pdDoc.moved = true; soltarDoc(); } });
hitP.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openChat(); } });
doc.querySelector('.drp-x').addEventListener('click', e => { e.stopPropagation(); hide(); });
showB.addEventListener('click', () => show());

/* ---------- animación ---------- */
const MUG_HAND = new THREE.Vector3(.03, .05, .05);
const sm = { yaw: -1.1, headP: 0, dHeadP: 0, q: 0, bang: 0, tape: 0, spark: 0, hop: 0, sink: 0, wag: 0 };
const ease = (k, target, rate, dt) => { sm[k] = lerp(sm[k], target, 1 - Math.exp(-rate * dt)); };
const DOC_ANIM = { idle: 'Idle_3', thinking: 'Confused_Scratch', working: 'Idle_3', success: 'Talk_with_Hands_Open', celebration: 'Clapping_Run', alert: 'Finger_Wag_No', sad: 'Idle_3', empathy: 'Wave_One_Hand', sleep: 'Idle_3' };
const ACT_ANIM = { wave: 'Wave_One_Hand', talk: 'Talk_with_Hands_Open', clap: 'Clapping_Run', scratch: 'Confused_Scratch', no: 'Finger_Wag_No' };
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (hidden) return;
  const t = now / 1000;
  if (goal != null && !held) {
    const d = goal - dx, step = (dogRun ? 330 : 110) * scale * dt;
    if (Math.abs(d) <= step) { dx = goal; goal = null; walking = false; const f = onArrive; onArrive = null; f && f(); }
    else { dx += Math.sign(d) * step; faceDir(Math.sign(d)); }
  }
  let lift = dy;
  if (!held && dropAt) { const k = (now - dropAt) / 350; if (k < 1) lift = dropFrom * (1 - k) * (1 - k); else dropAt = 0; }
  dog.style.transform = `translate(${dx}px,${-lift}px)`;
  if (!ready) return;

  // --- Dr. P ---
  const r = doc.getBoundingClientRect(), U = r.height / 2.05;
  P.position.set(r.left + r.width / 2, -r.bottom, 0); P.scale.setScalar(U);
  if (docGoal != null) {
    const d = docGoal - docX, step = .62 * dt;
    if (Math.abs(d) <= step) { docX = docGoal; docGoal = null; const f = docArrive; docArrive = null; f && f(); }
    else docX += Math.sign(d) * step;
  }
  let dyw = docYawT - docYaw; docYaw += dyw * (1 - Math.exp(-7 * dt)); docSlot.rotation.y = docYaw;
  doc.style.setProperty('--hl', (50 + docX * U / r.width * Math.cos(.22) * 100 - 15) + '%');
  let want, po = {};
  if (dm === 'walk') want = 'Walking';
  else if (dm === 'sitdown') { want = SIT; po = { once: true, key: 'sit' }; }
  else if (dm === 'standup') { want = SIT; po = { once: true, reverse: true, key: 'up' }; }
  else if (dm === 'throw') { want = THROW; po = { once: true }; }
  else if (dm === 'seated') want = (act === 'clap' || cur === 'success' || cur === 'celebration') ? 'Sitting_Clap' : 'Chair_Sit_Idle_M';
  else want = act ? ACT_ANIM[act] : DOC_ANIM[cur];
  if (!po.once) po.speed = cur === 'sleep' ? .4 : cur === 'sad' ? .6 : 1;
  play(M.doc, want, po);
  M.doc.mixer.update(dt);
  // al sentarse, acomoda la cadera sobre el almohadón del sillón
  docSlot.position.set(docX, 0, 0); docSlot.updateMatrixWorld(true);
  const hipB = M.doc.bones.Hips;
  let sw = 0;
  if (dm === 'seated') sw = 1;
  else if (dm === 'sitdown') sw = clamp(((now - dmAt) / clipDur(SIT) - .42) / .38, 0, 1);
  else if (dm === 'standup') sw = 1 - clamp(((now - dmAt) / clipDur(SIT) - .05) / .4, 0, 1);
  if (sw > 0 && hipB) {
    const hl = Pin.worldToLocal(hipB.getWorldPosition(new THREE.Vector3()));
    const seat = new THREE.Vector3(0, 0, SEAT_Z).applyAxisAngle(UP, chair.rotation.y).add(chair.position);
    docSlot.position.x += (seat.x - hl.x) * sw; docSlot.position.z += (seat.z - hl.z) * sw;
  }
  const hd = M.doc.bones.Head;
  ease('headP', cur === 'sad' ? .28 : cur === 'sleep' ? .35 : 0, 4, dt);
  if (hd) {
    hd.rotation.x += sm.headP;
    if (mouse.x >= 0 && want === 'Idle_3') hd.rotation.y += clamp((mouse.x - (r.left + r.width / 2)) / W, -.35, .35);
    if (dm === 'seated' && want === 'Chair_Sit_Idle_M' && !coffee) hd.rotation.y += .25;
  }
  // signos sobre la cabeza: siguen a la cabeza (de pie o sentado)
  Pin.updateMatrixWorld(true);
  const headL = hd ? Pin.worldToLocal(hd.getWorldPosition(new THREE.Vector3())) : new THREE.Vector3(docX, 1.6, 0);
  ease('q', cur === 'thinking' ? 1 : 0, 6, dt); ease('bang', cur === 'alert' ? 1 : 0, 8, dt); ease('spark', cur === 'celebration' ? 1 : 0, 6, dt); ease('tape', dm === 'seated' || cur === 'working' ? 1 : 0, 3, dt);
  qS.material.opacity = sm.q; qS.position.set(headL.x + .22, headL.y + .36 + Math.sin(t * 2.2) * .02, headL.z); qS.material.rotation = Math.sin(t * 1.4) * .08; qS.visible = sm.q > .01;
  bangS.material.opacity = sm.bang; const bs = .22 * (1 + Math.sin(t * 6) * .06) * (.6 + .4 * sm.bang); bangS.scale.set(bs, bs, 1); bangS.position.set(headL.x + .22, headL.y + .34, headL.z); bangS.visible = sm.bang > .01;
  sparks.forEach((sp, i) => { const k = (t * 1.4 + i / 3) % 1; const a = -PI / 2 + (i - 1) * .9; sp.position.set(headL.x + Math.cos(a) * (.5 + k * .2), headL.y - .1 - Math.sin(a) * (.3 + k * .2), .1); sp.material.opacity = sm.spark * (1 - k); sp.visible = sm.spark > .01; });
  // laptop: la pantalla se ilumina cuando trabaja
  lid.rotation.x = lerp(-.05, -1.85, clamp(sm.tape * 1.4, 0, 1));
  if (sm.tape > .5 && Math.floor(t * 3) !== frame.k) { frame.k = Math.floor(t * 3); screenTex.redraw(frame.k); }
  // taza: en la mano cuando toma café
  const rh = M.doc.bones.RightHand;
  if (coffee && dm === 'seated' && rh) { const hp = Pin.worldToLocal(rh.getWorldPosition(new THREE.Vector3())); mug.position.lerp(hp.add(MUG_HAND), 1 - Math.exp(-14 * dt)); }
  else mug.position.lerp(MUG_HOME, 1 - Math.exp(-10 * dt));
  steam.forEach((sp, i) => { const k = (t * .4 + i * .5) % 1; sp.position.set(-.015 + i * .03, .08 + k * .12, 0); sp.material.opacity = Math.sin(k * PI) * .6; });
  // pelota
  if (BALL.st !== 'none') {
    const bp = new THREE.Vector3();
    if (BALL.st === 'hand' && rh) rh.getWorldPosition(bp);
    else if (BALL.st === 'fly') { const k = clamp((now - BALL.t0) / BALL.ft, 0, 1); bp.lerpVectors(BALL.p0, BALL.p1, k); bp.y += Math.sin(k * PI) * 160 * scale; if (k >= 1) BALL.st = 'ground'; }
    else if (BALL.st === 'ground') bp.copy(BALL.p1).setY(BALL.p1.y + Math.abs(Math.sin((now - BALL.t0 - BALL.ft) / 160)) * 14 * scale * Math.exp(-(now - BALL.t0 - BALL.ft) / 400));
    else if (BALL.st === 'dog') { const hb = M.dog.bones.head; if (hb) { hb.getWorldPosition(bp); bp.x += facing * .2 * dog.offsetWidth / 1.25; bp.y -= .1 * dog.offsetWidth / 1.25; } }
    else if (BALL.st === 'drop') { const k = clamp((now - BALL.t0) / 300, 0, 1); bp.copy(BALL.p0); bp.y = lerp(BALL.p0.y, -H + 9 * scale, k * k); BALL.fade = clamp(1 - (now - BALL.t0 - 2200) / 600, 0, 1); if (BALL.fade <= 0) BALL.st = 'none'; }
    bp.z = 700; BALL.cur = bp.clone();
    ball.position.copy(bp); ball.scale.setScalar(9 * scale); ball.rotation.z = -now / 120; ball.material.opacity = BALL.fade; ball.material.transparent = BALL.fade < 1;
    ballShadow.position.set(bp.x, -H + 2, 650); ballShadow.scale.set(22 * scale, 30 * scale, 1); ballShadow.material.opacity = BALL.fade * clamp(1 - (bp.y + H) / 200, .15, 1);
  }
  ball.visible = ballShadow.visible = BALL.st !== 'none';

  // --- Sabueso ---
  const g = dog.getBoundingClientRect(), DU = g.width / 1.25;
  D.position.set(g.left + g.width / 2, -g.bottom, 400); D.scale.setScalar(DU);
  const yawT = facing > 0 ? PI / 2 - .5 : -(PI / 2 - .5);
  let dyaw = yawT - sm.yaw; dyaw = ((dyaw + PI) % TAU + TAU) % TAU - PI; sm.yaw += dyaw * (1 - Math.exp(-6 * dt)); dRoot.rotation.y = sm.yaw;
  const p = dogPose, wk = walking && !held;
  let dn = 'dog_idle', o = {};
  if (wk) dn = dogRun ? 'Running' : 'Walking';
  else if (p === 'held') dn = 'Running';
  else if (p === 'sit') { dn = has('dog_beifumo') ? 'dog_beifumo' : 'dog_dog_squat'; o = { once: true }; }
  else if (p === 'bow') { dn = has('cat_idle2') ? 'cat_idle2' : 'dog_dog_squat'; }
  else if (p === 'beg') { dn = has('cat_sajiao') ? 'cat_sajiao' : 'dog_dog_over'; }
  else if (p === 'sniff') { dn = has('dog_chigouliang') ? 'dog_chigouliang' : 'dog_idle'; }
  else if (p === 'sleep') { dn = 'dog_dog_squat'; o = { speed: .15 }; }
  else if (p === 'happy' || p === 'wag') { dn = has('dog_yaoweiba') ? 'dog_yaoweiba' : 'dog_dog_over'; }
  else if (p === 'sad') o = { speed: .5 };
  play(M.dog, dn, o);
  function has(n) { return !!M.dog.acts[n]; }
  M.dog.mixer.update(dt);
  const T = { dHeadP: 0, hop: 0, sink: 0, wag: 0 };
  if (p === 'sniff' && !M.dog.acts.dog_chigouliang) T.dHeadP = .45 + Math.sin(t * 8) * .06;
  if (p === 'alert') T.dHeadP = -.3;
  if (p === 'sad') T.dHeadP = .4;
  if (p === 'sleep') { T.dHeadP = .5; T.sink = .12; }
  if (p === 'bow') T.dHeadP = .35;
  if (p === 'happy' || p === 'wag') { T.hop = Math.abs(Math.sin(t * 7)) * .06; T.wag = 1; }
  if (p === 'startle') T.hop = .2;
  Object.keys(T).forEach(k => ease(k, T[k], 8, dt));
  const hb = M.dog.bones.head; if (hb) hb.rotation.x += sm.dHeadP;
  if (sm.wag > .02) ['tail1', 'tail2', 'tail3'].forEach((n, i) => { const b = M.dog.bones[n]; if (b) b.rotation.z += Math.sin(t * 18 - i * .6) * .35 * sm.wag; });
  dogSlot.position.y = sm.hop - sm.sink;
  zz.visible = p === 'sleep'; if (zz.visible) { const k = (t * .3) % 1; zz.position.set((facing > 0 ? .35 : -.35) + Math.sin(t) * .03, .95 + k * .25, 0); zz.material.opacity = Math.sin(k * PI); }
  dShadow.scale.set(1.5 - lift / 300, .7, 1); dShadow.position.y = .004 - (lift / DU); dShadow.material.opacity = clamp(1 - lift / 200, .2, 1);

  renderer.render(scene, camera);
}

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
  if (O.chat === false) { if (hidden) show(); lastActive = performance.now(); say(O.chatOffMessage, 5000); run(async t => { faceDir(1); pose('wag'); await docAct('wave', 3200, t); pose(''); }); return; }
  if (hidden) show();
  lastActive = performance.now(); say('');
  chat.style.bottom = (docH() + 8) + 'px'; chat.classList.add('on');
  if (!logEl.children.length) addMsg('assistant', `Buen día, soy el ${O.name}, de GFPA Consultores. Mi sabueso y yo estamos para orientarte en temas impositivos, contables y laborales. ¿En qué te ayudo?`);
  setDoc('empathy'); run(async t => { await walkTo(maxX(), t); faceDir(1); pose('wag'); await wait(1400, t); pose('sit'); });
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
function hide() { if (hidden) return; setDm('stand'); docX = SPOT.home; docGoal = null; docYaw = docYawT = 0; coffee = false; BALL.st = 'none'; if (docArrive) { const f = docArrive; docArrive = null; f(); } closeChat(); say(''); ++tok; halt(); busy = false; hidden = true; document.documentElement.classList.add('drp-oculto'); try { localStorage.setItem(KEY, '1'); } catch (_) {} dispatchEvent(new CustomEvent('drp:visibility', { detail: { hidden: true } })); }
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
resize(); dx = maxX(); requestAnimationFrame(frame); esquivar();
let wasHidden = false; try { wasHidden = localStorage.getItem(KEY) === '1'; } catch (_) {}
if (wasHidden) { hidden = true; document.documentElement.classList.add('drp-oculto'); }
else setTimeout(() => run(GEST.saludo), 900);

window.drp = {
  _dbg: () => ({ M, dm, docX, BALL, Pin }),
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
}
