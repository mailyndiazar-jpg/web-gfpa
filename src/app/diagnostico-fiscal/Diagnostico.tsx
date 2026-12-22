'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DIAGNOSTICO } from '@/core/estudio';
import { DATOS_VACIOS, MAX_COMENTARIO, PREGUNTAS, enlaceWhatsApp, mensajeWhatsApp, validarDatos, type CampoObligatorio, type Datos, type Respuestas } from '@/core/diagnostico';

/*
 * Diagnóstico Fiscal: presentación → 9 preguntas (una por pantalla) → datos de contacto → envío por WhatsApp.
 * Las respuestas quedan solo en esta pestaña del navegador (sessionStorage), para no perderlas si se recarga
 * la página o se vuelve de WhatsApp. El envío lo hace siempre la persona, desde su WhatsApp.
 */

const { pasos, intro, datos: TX, final } = DIAGNOSTICO;
const NOMBRES_PASOS = [...pasos.map((p) => p.titulo), TX.paso, final.paso];
/** Pantallas: -1 presentación, 0 a 8 preguntas, 9 datos, 10 envío. */
const INTRO = -1, PANTALLA_DATOS = PREGUNTAS.length, PANTALLA_FINAL = PREGUNTAS.length + 1;
const CLAVE = 'gfpa-diagnostico';

const Trazo = ({ d, clase }: { d: string; clase?: string }) => (
  <svg className={clase} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const FLECHA = 'M5 12h14M13 6l6 6-6 6', FLECHA_ATRAS = 'M19 12H5M11 6l-6 6 6 6', TILDE = 'M5 12.5l4.5 4.5L19 7.5';
const RELOJ = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2';
const PERSONA = 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20.5c.8-3.6 4-5.5 8-5.5s7.2 1.9 8 5.5';
const EDIFICIO = 'M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3';
const PUNTOS = [5, 12, 19].map((x) => `M${x} 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z`).join('');
const MALETIN = 'M4 8h16v11H4zM9 8V5h6v3M4 13h16';
const LISTA = 'M9 6h11M9 12h11M9 18h11M4 6l.8.8L6.3 5.3M4 12l.8.8 1.5-1.5M4 18l.8.8 1.5-1.5';
const BALANZA = 'M12 4v16M8 20h8M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5z';
/** Íconos de las opciones donde ayudan a reconocer rápido la respuesta. */
const ICONOS: Record<string, string> = {
  'Monotributista': PERSONA,
  'Responsable Inscripto': 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  'Sociedad (SRL, SA, SAS u otra)': EDIFICIO,
  'Persona física sin actividad registrada': 'M4 5h16v14H4zM9 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 16c.5-1.5 1.6-2 3-2s2.5.5 3 2M15 9h2.5M15 13h2.5',
  'No estoy seguro': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 16.5h.01',
  'Otra situación': PUNTOS,
  'Comercio': 'M4 9l1.5-5h13L20 9M4 9h16M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M5.5 12v8h13v-8M10 20v-5h4v5',
  'Servicios': 'M4 14v-2a8 8 0 0 1 16 0v2M4 13h3v6H5a1 1 0 0 1-1-1zM20 13h-3v6h2a1 1 0 0 0 1-1zM18 19c0 1.5-2 2-4 2',
  'Industria': 'M3 21V10l6 4v-4l6 4V4h5v17zM7 17h2M12 17h2',
  'Actividad profesional': MALETIN,
  'Construcción': 'M3 18h18M5 18v-3a7 7 0 0 1 14 0v3M10 8.3V13M14 8.3V13M10 6h4v2.5h-4z',
  'Gastronomía': 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-2 0-3-2-3-5s1.5-6 3-6z',
  'Transporte y logística': 'M3 6h11v11H3zM14 10h4l3 3.5V17h-7M7 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.5 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  'Actividad agropecuaria': 'M12 21V10M12 13c0-4 2.5-6.5 7.5-6.5 0 4.5-2.5 6.5-7.5 6.5zM12 10c0-3.5-2-6-7-6 0 4.5 2.5 6 7 6zM6 21h12',
  'Otra': PUNTOS,
  'Revisar mi carga tributaria': 'M6 18L18 6M8 9.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM16 18a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z',
  'Detectar posibles riesgos fiscales': 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20M10.5 7.5v3.5M10.5 13.5h.01',
  'Ordenar mis obligaciones impositivas': LISTA,
  'Revisar mi estructura societaria': EDIFICIO,
  'Mejorar la administración de mi empresa': 'M4 20h16M7 20v-6M12 20V9M17 20V4',
  'Revisar costos laborales y cargas sociales': 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.6-3.5 3-5 6.5-5s5.9 1.5 6.5 5M16 4.5a3.5 3.5 0 0 1 0 6M18 15.5c2 .7 3.1 2.2 3.5 4.5',
  'Cambiar de contador o estudio contable': 'M4 9h14M14 5l4 4-4 4M20 16H6M10 12l-4 4 4 4',
  'Obtener asesoramiento integral': BALANZA,
  'Otro': PUNTOS,
};
const ENVIO = 'M21 3L10 14M21 3l-7 18-4-7-7-4z';
const ICONOS_PASOS = [MALETIN, EDIFICIO, BALANZA, PERSONA, ENVIO];

const CAMPOS: { id: Exclude<CampoObligatorio, 'acepta'>; nombre: string; tipo: string; auto: string }[] = [
  { id: 'nombre', nombre: 'Nombre y apellido', tipo: 'text', auto: 'name' },
  { id: 'empresa', nombre: 'Nombre de la empresa o actividad', tipo: 'text', auto: 'organization' },
  { id: 'telefono', nombre: 'Teléfono / WhatsApp', tipo: 'tel', auto: 'tel' },
  { id: 'email', nombre: 'Correo electrónico', tipo: 'email', auto: 'email' },
];

/** Lee lo guardado en esta pestaña; si algo no coincide con las preguntas actuales, se descarta. */
function leerGuardado(): { pantalla: number; r: Respuestas; d: Datos } | null {
  try {
    const g = JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null');
    if (!g) return null;
    const r: Respuestas = {};
    for (const q of PREGUNTAS) {
      const v = (Array.isArray(g.r?.[q.id]) ? g.r[q.id] : []).filter((o: string) => q.opciones.includes(o));
      if (v.length) r[q.id] = v;
    }
    const d: Datos = { ...DATOS_VACIOS, ...g.d };
    // Nunca más allá de la primera pantalla sin completar.
    const falta = PREGUNTAS.findIndex((q) => !r[q.id]);
    const tope = falta >= 0 ? falta : Object.keys(validarDatos(d)).length ? PANTALLA_DATOS : PANTALLA_FINAL;
    return { pantalla: Math.min(Number(g.pantalla) || 0, tope), r, d };
  } catch { return null; }
}

export default function Diagnostico() {
  const [pantalla, setPantalla] = useState(INTRO);
  const [r, setR] = useState<Respuestas>({});
  const [d, setD] = useState<Datos>(DATOS_VACIOS);
  const [atras, setAtras] = useState(false);
  const [corrigiendo, setCorrigiendo] = useState(false);
  const [error, setError] = useState('');
  const [errores, setErrores] = useState<Partial<Record<CampoObligatorio, string>>>({});
  const [borrar, setBorrar] = useState(false);
  const [aviso, setAviso] = useState('');
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const espera = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const movido = useRef(false);

  useEffect(() => {
    const g = leerGuardado();
    if (g) { setPantalla(g.pantalla); setR(g.r); setD(g.d); }
    return () => clearTimeout(espera.current);
  }, []);

  useEffect(() => {
    if (pantalla === INTRO) return;
    try { sessionStorage.setItem(CLAVE, JSON.stringify({ pantalla, r, d })); } catch { /* sin almacenamiento: sigue en memoria */ }
  }, [pantalla, r, d]);

  // Al cambiar de pantalla: foco en el título (lectores de pantalla) y arriba de todo si quedó fuera de la vista.
  useEffect(() => {
    if (!movido.current) return;
    titulo.current?.focus({ preventScroll: true });
    const y = caja.current?.getBoundingClientRect().top ?? 0;
    if (y < 0 || y > 160) window.scrollTo({ top: y + window.scrollY, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [pantalla]);

  function ir(a: number) {
    clearTimeout(espera.current);
    movido.current = true;
    setAtras(a < pantalla);
    setError(''); setErrores({}); setBorrar(false); setAviso(''); setAbierto(false);
    if (a === PANTALLA_FINAL) setCorrigiendo(false);
    setPantalla(a);
  }
  const avanzar = () => ir(corrigiendo ? PANTALLA_FINAL : pantalla + 1);
  function corregir(a: number) { ir(a); setCorrigiendo(true); }
  function reiniciar() {
    ir(INTRO);
    setR({}); setD(DATOS_VACIOS); setCorrigiendo(false);
    try { sessionStorage.removeItem(CLAVE); } catch { /* nada guardado */ }
  }

  function elegir(o: string) {
    const q = PREGUNTAS[pantalla];
    clearTimeout(espera.current);
    setError('');
    if (q.varias) {
      const v = r[q.id] ?? [];
      // Se guardan en el orden de la lista, no en el que se tocaron.
      const n = v.includes(o) ? v.filter((x) => x !== o) : q.opciones.filter((x) => x === o || v.includes(x));
      setR({ ...r, [q.id]: n });
    } else {
      setR({ ...r, [q.id]: [o] });
      espera.current = setTimeout(avanzar, 380); // se alcanza a ver la opción marcada y pasa sola
    }
  }
  function siguiente() {
    const q = PREGUNTAS[pantalla];
    if (!r[q.id]?.length) { setError(q.varias ? 'Elegí al menos una opción para continuar.' : 'Elegí una opción para continuar.'); return; }
    avanzar();
  }
  function completar(e: FormEvent) {
    e.preventDefault();
    const x = validarDatos(d);
    const primero = Object.keys(x)[0];
    if (primero) { setErrores(x); document.getElementById(`diag-${primero}`)?.focus(); return; }
    ir(PANTALLA_FINAL);
  }
  function cambiar(campo: keyof Datos, valor: string | boolean) {
    setD({ ...d, [campo]: valor });
    if (campo in errores) setErrores({ ...errores, [campo]: undefined });
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(mensajeWhatsApp(r, d)); setAviso('Mensaje copiado.'); }
    catch { setAviso('No se pudo copiar. Probá con el botón de WhatsApp.'); }
  }

  if (pantalla === INTRO) {
    return (
      <section className="diag-intro" ref={caja}>
        <svg className="diag-rombos" viewBox="0 0 400 400" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
          {[190, 160, 130, 100, 70, 40].map((n) => <path key={n} d={`M200 ${200 - n}L${200 + n} 200 200 ${200 + n} ${200 - n} 200z`} />)}
        </svg>
        <div className="inst-ancho diag-intro-grilla" data-drp-evitar>
          <div>
            <p className="inst-eyebrow">{DIAGNOSTICO.nombre}</p>
            <h1 ref={titulo} tabIndex={-1}>{intro.titulo}</h1>
            {intro.parrafos.map((p) => <p key={p}>{p}</p>)}
            <p className="diag-destacado">{intro.destacado}</p>
            <button type="button" className="diag-boton diag-boton-claro" onClick={() => ir(0)}>{intro.boton}<Trazo d={FLECHA} /></button>
          </div>
          <ol className="diag-recorrido">
            {NOMBRES_PASOS.map((n, i) => <li key={n}><Trazo d={ICONOS_PASOS[i]} /><span>{n}</span></li>)}
            <li className="diag-duracion"><Trazo d={RELOJ} /><span>{intro.duracion}</span></li>
          </ol>
        </div>
      </section>
    );
  }

  const q = PREGUNTAS[pantalla];
  const listo = pantalla === PANTALLA_FINAL;
  const paso = q ? q.paso : pasos.length + (listo ? 1 : 0);
  /** Avance (0 a 1) dentro de cada paso, contando la pregunta que se está respondiendo. */
  const avance = (i: number) => {
    if (i < paso) return 1;
    if (i > paso) return 0;
    return q ? (pasos[i].preguntas.findIndex((x) => x.id === q.id) + 1) / pasos[i].preguntas.length : 0.5;
  };
  /** Nunca llega a 100: el último paso, enviar el mensaje, ocurre en WhatsApp. */
  const porcentaje = Math.round(((pantalla + (r[q?.id]?.length ? 1 : 0)) / (PREGUNTAS.length + 2)) * 100);

  return (
    <section className="diag-cuerpo" ref={caja}>
      <div className="inst-ancho diag-grilla" data-drp-evitar>
        <aside className="diag-lateral">
          <p className="diag-nombre">{DIAGNOSTICO.nombre}</p>
          <div className="diag-barra" role="progressbar" aria-label="Avance del diagnóstico" aria-valuemin={0} aria-valuemax={100} aria-valuenow={porcentaje}>
            {NOMBRES_PASOS.map((n, i) => <span key={n}><i style={{ transform: `scaleX(${avance(i)})` }} /></span>)}
          </div>
          <ol className="diag-pasos">
            {NOMBRES_PASOS.map((n, i) => {
              const hecho = i < paso;
              return (
                <li key={n} className={hecho ? 'hecho' : i === paso ? 'actual' : undefined} aria-current={i === paso ? 'step' : undefined}>
                  <Trazo d={hecho ? TILDE : ICONOS_PASOS[i]} />
                  <span>{n}</span>
                </li>
              );
            })}
          </ol>
          <div className="diag-reiniciar">
            {borrar
              ? <><span>¿Borrar tus respuestas?</span> <button type="button" onClick={reiniciar}>Sí, borrar</button> <button type="button" onClick={() => setBorrar(false)}>Cancelar</button></>
              : <button type="button" onClick={() => setBorrar(true)}>Empezar de nuevo</button>}
          </div>
        </aside>

        <div className={`diag-pantalla${atras ? ' atras' : ''}`} key={pantalla}>
          {q && (
            <>
              <p className="diag-cuenta">Paso {paso + 1} de {NOMBRES_PASOS.length}<span>Pregunta {pantalla + 1} de {PREGUNTAS.length}</span></p>
              <h1 ref={titulo} tabIndex={-1} id="diag-pregunta">{q.texto}</h1>
              {q.varias && <p className="diag-ayuda">Podés elegir una o varias opciones.</p>}
              <div className={`diag-opciones${q.opciones.length > 6 && !q.varias ? ' cortas' : ''}`} role="group" aria-labelledby="diag-pregunta">
                {q.opciones.map((o) => {
                  const elegida = !!r[q.id]?.includes(o);
                  return (
                    <button key={o} type="button" className={`diag-opcion${q.varias ? ' varias' : ''}`} aria-pressed={elegida} onClick={() => elegir(o)}>
                      {ICONOS[o] && q.id !== 'revision' && <Trazo d={ICONOS[o]} clase="diag-opcion-icono" />}
                      <span>{o}</span>
                      <Trazo d={TILDE} clase="diag-marca" />
                    </button>
                  );
                })}
              </div>
              <div className="diag-botones fijos">
                <p className="diag-error" role="alert">{error}</p>
                <button type="button" className="diag-boton diag-boton-borde" onClick={() => (corrigiendo ? ir(PANTALLA_FINAL) : ir(pantalla - 1))}><Trazo d={FLECHA_ATRAS} />Anterior</button>
                <button type="button" className="diag-boton" onClick={siguiente}>{corrigiendo ? 'Guardar' : 'Siguiente'}<Trazo d={FLECHA} /></button>
              </div>
            </>
          )}

          {pantalla === PANTALLA_DATOS && (
            <form onSubmit={completar} noValidate>
              <p className="diag-cuenta">Paso {paso + 1} de {NOMBRES_PASOS.length}<span>{TX.paso}</span></p>
              <h1 ref={titulo} tabIndex={-1}>{TX.titulo}</h1>
              <p className="diag-ayuda">{TX.texto}</p>
              <div className="diag-campos">
                {CAMPOS.map((c) => (
                  <div key={c.id}>
                    <label htmlFor={`diag-${c.id}`}>{c.nombre}</label>
                    <input id={`diag-${c.id}`} type={c.tipo} autoComplete={c.auto} maxLength={100} required value={d[c.id]} onChange={(e) => cambiar(c.id, e.target.value)}
                      aria-invalid={!!errores[c.id]} aria-describedby={errores[c.id] ? `diag-${c.id}-error` : undefined} />
                    {errores[c.id] && <p className="diag-error" id={`diag-${c.id}-error`}>{errores[c.id]}</p>}
                  </div>
                ))}
                <div className="ancho">
                  <label htmlFor="diag-comentario">{TX.comentario} <small>Opcional</small></label>
                  <textarea id="diag-comentario" rows={3} maxLength={MAX_COMENTARIO} value={d.comentario} onChange={(e) => cambiar('comentario', e.target.value)} />
                </div>
                <div className="ancho">
                  <label className="diag-acepta">
                    <input id="diag-acepta" type="checkbox" required checked={d.acepta} onChange={(e) => cambiar('acepta', e.target.checked)}
                      aria-invalid={!!errores.acepta} aria-describedby={errores.acepta ? 'diag-acepta-error' : undefined} />
                    <span>{TX.acepto}{DIAGNOSTICO.privacidad && <> He leído la <a href={DIAGNOSTICO.privacidad} target="_blank" rel="noopener noreferrer">política de privacidad</a>.</>}</span>
                  </label>
                  {errores.acepta && <p className="diag-error" id="diag-acepta-error">{errores.acepta}</p>}
                </div>
              </div>
              <div className="diag-botones">
                <button type="button" className="diag-boton diag-boton-borde" onClick={() => (corrigiendo && !Object.keys(validarDatos(d)).length ? ir(PANTALLA_FINAL) : ir(pantalla - 1))}><Trazo d={FLECHA_ATRAS} />Anterior</button>
                <button type="submit" className="diag-boton">{corrigiendo ? 'Guardar' : 'Continuar'}<Trazo d={FLECHA} /></button>
              </div>
            </form>
          )}

          {listo && (
            <>
              <p className="diag-cuenta">Paso {paso + 1} de {NOMBRES_PASOS.length}<span>{final.aviso}</span></p>
              <h1 ref={titulo} tabIndex={-1} className="diag-titulo-final">{final.titulo}</h1>
              {final.parrafos.map((p) => <p key={p} className="diag-ayuda">{p}</p>)}
              <p className="diag-pendiente" role="status"><b>{(abierto ? final.abierto : final.pendiente).titulo}</b> {(abierto ? final.abierto : final.pendiente).texto}</p>
              <a className="diag-boton diag-boton-wa" onClick={() => setAbierto(true)} href={enlaceWhatsApp(r, d)} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z" /></svg>
                {final.boton}
              </a>
              <p className="diag-nota">¿No se abre? <button type="button" className="diag-enlace" onClick={copiar}>Copiar el mensaje</button> <span role="status">{aviso}</span></p>
              <details className="diag-revisar">
                <summary>Revisar o corregir mis respuestas</summary>
                <dl className="diag-resumen">
                  {PREGUNTAS.map((x, i) => (
                    <div key={x.id}>
                      <dt>{x.mensaje}</dt><dd>{x.varias ? <ul>{r[x.id]?.map((o) => <li key={o}>{o}</li>)}</ul> : r[x.id]?.[0]}</dd>
                      <button type="button" className="diag-enlace" aria-label={`Corregir: ${x.mensaje}`} onClick={() => corregir(i)}>Corregir</button>
                    </div>
                  ))}
                  <div>
                    <dt>{TX.paso}</dt>
                    <dd><ul>{CAMPOS.map((c) => <li key={c.id}>{d[c.id]}</li>)}{d.comentario.trim() && <li className="diag-comentario">{d.comentario}</li>}</ul></dd>
                    <button type="button" className="diag-enlace" aria-label="Corregir: tus datos" onClick={() => corregir(PANTALLA_DATOS)}>Corregir</button>
                  </div>
                </dl>
              </details>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
