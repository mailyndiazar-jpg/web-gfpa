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
.drp-doc{transition:translate .45s ease;position:fixed;right:8px;bottom:0;width:calc(200px*var(--s));aspect-ratio:1.5/1.6;z-index:2147483001}
.drp-hit{position:absolute;left:18%;right:18%;top:8%;bottom:0;cursor:pointer;border-radius:30% 30% 8px 8px}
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
function logo(g, w, h, ink) {
  g.strokeStyle = RED; g.lineWidth = h * .09; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .14, h * .4); g.quadraticCurveTo(w * .5, h * .02, w * .88, h * .26); g.stroke();
  g.fillStyle = ink; g.font = `italic 900 ${h * .42}px Arial,Helvetica,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GFPA', w * .5, h * .68);
}

/* ---------- escena: escritorio y efectos ---------- */
const C = { desk: 0x7a4b2c, deskD: 0x5e391f, calc: 0x2a2f3a, white: 0xfbfbf8, tie: 0xc8202f };
const smooth = (hex, o) => mat(hex, Object.assign({ flatShading: false, roughness: .55 }, o));
const solid = (geo, hex, o) => new THREE.Mesh(geo, smooth(hex, o));
const P = new THREE.Group(); scene.add(P);
const Pin = new THREE.Group(); P.add(Pin); Pin.position.y = -.45; Pin.rotation.set(.1, -.28, 0);
const docSlot = new THREE.Group(); Pin.add(docSlot);
// escritorio delante del Dr. P (le tapa las piernas)
const desk = new THREE.Group(); Pin.add(desk);
desk.add(at(solid(box(1.36, .05, .62), C.desk), 0, .95, .44));
desk.add(at(solid(box(1.36, .5, .04), C.deskD), 0, .7, .73));
desk.add(at(solid(box(1.36, .02, .02), 0x9a6a40), 0, .975, .75));
const calc = new THREE.Group(); at(calc, -.42, .985, .5); desk.add(calc);
calc.add(solid(box(.2, .03, .14), C.calc)); calc.add(at(solid(box(.15, .008, .035), 0x9fd3b0), 0, .018, -.04));
for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) calc.add(at(solid(box(.028, .01, .022), i === 3 && j === 1 ? C.tie : 0x5b6375), -.06 + i * .04, .018, .005 + j * .035));
const tape = new THREE.Mesh(new THREE.PlaneGeometry(.07, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: .9 }));
tape.geometry.translate(0, .5, 0); at(tape, -.42, 1.0, .44); tape.scale.y = .001; desk.add(tape);
const tapeLines = decal(canvasTex(32, 128, g => { g.strokeStyle = '#8f98a8'; g.lineWidth = 3; for (let y = 10; y < 128; y += 14) { g.beginPath(); g.moveTo(5, y); g.lineTo(5 + rnd(10, 22), y); g.stroke(); } }), .06, 1);
tapeLines.geometry.translate(0, .5, 0); tape.add(at(tapeLines, 0, 0, .002));
const book = at(solid(box(.3, .02, .21), C.white), .02, .98, .52); desk.add(book);
book.add(at(solid(box(.3, .021, .012), C.tie), 0, 0, -.1));
const mug = new THREE.Group(); at(mug, .44, 1.03, .5); desk.add(mug);
mug.add(solid(new THREE.CylinderGeometry(.055, .05, .12, 20), C.white));
const handleM = solid(new THREE.TorusGeometry(.032, .01, 8, 16, PI), C.white); handleM.rotation.z = -PI / 2; at(handleM, .055, 0, 0); mug.add(handleM);
const mugLogo = decal(canvasTex(256, 128, (g, w, h) => logo(g, w, h, NAVY)), .09, .045); at(mugLogo, -.012, 0, .056); mugLogo.rotation.y = -.2; mug.add(mugLogo);
const steamTex = canvasTex(64, 128, g => { g.strokeStyle = 'rgba(200,208,220,.9)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(32, 120); g.bezierCurveTo(10, 90, 54, 60, 32, 30); g.bezierCurveTo(20, 15, 34, 8, 32, 4); g.stroke(); });
const steam = [0, 1].map(() => { const sp = sprite(steamTex, .1); sp.scale.set(.05, .1, 1); mug.add(sp); return sp; });
// signos sobre la cabeza
const qTex = canvasTex(128, 128, g => { g.fillStyle = RED; g.font = '700 112px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 64, 70); });
const bangTex = canvasTex(128, 128, g => { g.fillStyle = '#fff'; g.strokeStyle = RED; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 52, 0, TAU); g.fill(); g.stroke(); g.fillStyle = RED; g.fillRect(57, 30, 14, 44); g.beginPath(); g.arc(64, 92, 8, 0, TAU); g.fill(); });
const sparkTex = canvasTex(64, 64, g => { g.strokeStyle = '#c9a227'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(32, 6); g.lineTo(32, 58); g.moveTo(6, 32); g.lineTo(58, 32); g.stroke(); });
const qS = sprite(qTex, .26); at(qS, .3, 1.98, 0); Pin.add(qS);
const bangS = sprite(bangTex, .22); at(bangS, .3, 1.96, 0); Pin.add(bangS);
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
  const bones = {}; root.traverse(o => { if (o.isBone) bones[o.name] = o; });
  return { root, mixer, acts, bones, cur: null, name: '' };
}
function play(m, name, o = {}) {
  if (!m || !m.acts[name]) return;
  const a = m.acts[name];
  a.timeScale = o.speed || 1;
  if (m.name === name && !o.restart) return;
  a.reset(); a.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!o.once;
  if (o.at != null) a.time = o.at * a.getClip().duration;
  a.enabled = true; a.setEffectiveWeight(1); a.play();
  if (m.cur && m.cur !== a) m.cur.crossFadeTo(a, o.fade ?? .35, false);
  m.cur = a; m.name = name;
}
const base = new URL('.', import.meta.url).href;
const MODELS = Object.assign({ doc: base + 'drp.glb', dog: base + 'sabueso.glb' }, O.models || {});
const loader = new GLTFLoader();
const load = url => new Promise((res, rej) => loader.load(url, res, undefined, rej));
let ready = false;
Promise.all([load(MODELS.doc), load(MODELS.dog)]).then(([gP, gD]) => {
  M.doc = rig(gP, 1.78, ['Hips']); docSlot.add(M.doc.root);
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
  dx = clamp(dx, minX(), maxX());
}
const dogW = () => dog.offsetWidth || 130 * scale;
const docW = () => doc.offsetWidth || 200 * scale;
const docH = () => doc.offsetHeight || 213 * scale;
const minX = () => 8;
const maxX = () => Math.max(minX(), W - docW() - dogW() - 8);

/* ---------- estados ---------- */
const STATES = {
  idle:        { dog: '',      msg: '' },
  thinking:    { dog: 'sniff', msg: 'Déjeme revisarlo…' },
  working:     { dog: 'sniff', msg: 'Procesando…' },
  success:     { dog: 'happy', msg: 'Listo. Quedó todo en regla.' },
  celebration: { dog: 'bow',   msg: '¡Excelente trabajo! Felicitaciones.' },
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
let dx = 0, dy = 0, goal = null, onArrive = null, facing = -1, dogPose = '', held = false, tok = 0, busy = false, walking = false;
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
  negar: async t => { pose('alert'); await docAct('no', 3000, t); pose(''); }
};
setInterval(() => {
  if (hidden || held || chat.classList.contains('on')) return;
  const now = performance.now();
  if (now - lastActive > O.sleepAfter * 1000 && dogPose !== 'sleep' && !PERSIST[cur]) { run(GEST.dormir); return; }
  if (busy || now < nextIdle || PERSIST[cur] || dogPose === 'sleep') return;
  nextIdle = now + rnd(7000, 14000);
  
  run(GEST[pick(reduced ? ['olfatear', 'sentarse'] : ['pasear', 'pasear', 'olfatear', 'sentarse', 'rastrear'])]);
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
hitP.addEventListener('click', () => openChat());
hitP.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openChat(); } });
doc.querySelector('.drp-x').addEventListener('click', e => { e.stopPropagation(); hide(); });
showB.addEventListener('click', () => show());

/* ---------- animación ---------- */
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
    const d = goal - dx, step = 110 * scale * dt;
    if (Math.abs(d) <= step) { dx = goal; goal = null; walking = false; const f = onArrive; onArrive = null; f && f(); }
    else { dx += Math.sign(d) * step; faceDir(Math.sign(d)); }
  }
  let lift = dy;
  if (!held && dropAt) { const k = (now - dropAt) / 350; if (k < 1) lift = dropFrom * (1 - k) * (1 - k); else dropAt = 0; }
  dog.style.transform = `translate(${dx}px,${-lift}px)`;
  if (!ready) return;

  // --- Dr. P ---
  const r = doc.getBoundingClientRect(), U = r.width / 1.5;
  P.position.set(r.left + r.width / 2, -r.bottom, 0); P.scale.setScalar(U);
  const want = act ? ACT_ANIM[act] : DOC_ANIM[cur];
  play(M.doc, want, { speed: cur === 'sleep' ? .4 : cur === 'sad' ? .6 : 1 });
  M.doc.mixer.update(dt);
  const hd = M.doc.bones.Head;
  ease('headP', cur === 'sad' ? .28 : cur === 'sleep' ? .35 : 0, 4, dt);
  if (hd) {
    hd.rotation.x += sm.headP;
    if (mouse.x >= 0 && (want === 'Idle_3')) hd.rotation.y += clamp((mouse.x - (r.left + r.width / 2)) / W, -.35, .35);
  }
  ease('q', cur === 'thinking' ? 1 : 0, 6, dt); ease('bang', cur === 'alert' ? 1 : 0, 8, dt); ease('tape', cur === 'working' ? 1 : 0, 5, dt); ease('spark', cur === 'celebration' ? 1 : 0, 6, dt);
  qS.material.opacity = sm.q; qS.position.y = 1.98 + Math.sin(t * 2.2) * .02; qS.material.rotation = Math.sin(t * 1.4) * .08; qS.visible = sm.q > .01;
  bangS.material.opacity = sm.bang; const bs = .22 * (1 + Math.sin(t * 6) * .06) * (.6 + .4 * sm.bang); bangS.scale.set(bs, bs, 1); bangS.visible = sm.bang > .01;
  tape.scale.y = Math.max(.001, sm.tape * (.08 + ((t * .35) % 1) * .3)); tape.visible = sm.tape > .02;
  steam.forEach((sp, i) => { const k = (t * .4 + i * .5) % 1; sp.position.set(-.015 + i * .03, .08 + k * .12, 0); sp.material.opacity = Math.sin(k * PI) * .6; });
  sparks.forEach((sp, i) => { const k = (t * 1.4 + i / 3) % 1; const a = -PI / 2 + (i - 1) * .9; sp.position.set(Math.cos(a) * (.5 + k * .2), 1.6 - Math.sin(a) * (.3 + k * .2), .1); sp.material.opacity = sm.spark * (1 - k); sp.visible = sm.spark > .01; });

  // --- Sabueso ---
  const g = dog.getBoundingClientRect(), DU = g.width / 1.25;
  D.position.set(g.left + g.width / 2, -g.bottom, 400); D.scale.setScalar(DU);
  const yawT = facing > 0 ? PI / 2 - .5 : -(PI / 2 - .5);
  let dyaw = yawT - sm.yaw; dyaw = ((dyaw + PI) % TAU + TAU) % TAU - PI; sm.yaw += dyaw * (1 - Math.exp(-6 * dt)); dRoot.rotation.y = sm.yaw;
  const p = dogPose, wk = walking && !held;
  let dn = 'dog_idle', o = {};
  if (wk) dn = 'Walking';
  else if (p === 'held') dn = 'Running';
  else if (p === 'sit' || p === 'bow') { dn = 'dog_dog_squat'; }
  else if (p === 'sleep') { dn = 'dog_dog_squat'; o = { speed: .15 }; }
  else if (p === 'happy' || p === 'wag') { dn = 'dog_dog_over'; }
  else if (p === 'sad') o = { speed: .5 };
  play(M.dog, dn, o);
  M.dog.mixer.update(dt);
  const T = { dHeadP: 0, hop: 0, sink: 0, wag: 0 };
  if (p === 'sniff') T.dHeadP = .45 + Math.sin(t * 8) * .06;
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
function stopVoice() { try { tts && tts.stop(); } catch (_) {} try { speechSynthesis.cancel(); } catch (_) {} }
function speak(text) {
  const plain = text.replace(/https?:\/\/\S+/g, '').slice(0, 1900);
  if (tts) return tts.speak(plain).catch(() => {});
  if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(plain); u.lang = 'es-AR'; const v = speechSynthesis.getVoices().find(v => /^es/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); }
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
resize(); dx = maxX(); requestAnimationFrame(frame); esquivar();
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
}
