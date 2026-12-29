'use client';
import { useEffect, useRef, useState } from 'react';

/*
 * Titulares de economía: dos líneas de 3 (en el celular, solo 3), cada uno de un medio distinto, y cambian solos al azar.
 *  - Se frena con el mouse encima, al navegar con el teclado, con la pestaña oculta o con el botón de pausa.
 *  - Aparecen primero los medios menos vistos, y cada medio recorre todas sus notas antes de repetir.
 *  - Si la persona pidió menos movimiento en su equipo, arranca en pausa (puede avanzar con el botón).
 */

export interface Titular { titulo: string; link: string; hora: string }
export interface MedioTitulares { medio: string; notas: Titular[] }
type Visible = Titular & { medio: string };

const CADA_MS = 10000;
/** Dos líneas completas de 3; si algún día responden menos de 6 medios, una sola línea. */
const cuantas = (medios: number) => (medios >= 6 ? 6 : Math.min(medios, 3));

const mezclar = <T,>(lista: T[]): T[] => {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

/** El orden de los medios ya llega mezclado del servidor: al principio se ven los primeros. */
export default function NoticiasRotativas({ medios }: { medios: MedioTitulares[] }) {
  const aLaVez = cuantas(medios.length);
  const [visibles, setVisibles] = useState<Visible[]>(() => medios.slice(0, aLaVez).map((m) => ({ ...m.notas[0], medio: m.medio })));
  const [vuelta, setVuelta] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [encima, setEncima] = useState(false);
  const [foco, setFoco] = useState(false);
  /** Cuántas veces se mostró cada medio (también indica qué nota sigue). */
  const vistas = useRef(medios.map((_, i) => (i < aLaVez ? 1 : 0)));

  const hayMas = medios.length > aLaVez || medios.some((m) => m.notas.length > 1);

  const avanzar = () => {
    const elegidos = mezclar(medios.map((_, i) => i)).sort((a, b) => vistas.current[a] - vistas.current[b]).slice(0, aLaVez);
    setVisibles(mezclar(elegidos).map((i) => {
      const { medio, notas } = medios[i];
      return { ...notas[vistas.current[i]++ % notas.length], medio };
    }));
    setVuelta((v) => v + 1);
  };

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setPausado(true);
  }, []);

  useEffect(() => {
    if (!hayMas || pausado || encima || foco) return;
    const t = setInterval(() => { if (!document.hidden) avanzar(); }, CADA_MS);
    return () => clearInterval(t);
    // "vuelta" reinicia la cuenta cuando se avanza a mano.
  }, [hayMas, pausado, encima, foco, vuelta, medios]);

  return (
    <div className="info-noticias" role="region" aria-label="Titulares de economía">
      <div className="info-noticias-barra">
        <h3>Noticias de economía</h3>
        {hayMas && (
          <div>
            <button type="button" onClick={() => setPausado(!pausado)} aria-label={pausado ? 'Reanudar la rotación de noticias' : 'Pausar la rotación de noticias'} title={pausado ? 'Reanudar' : 'Pausar'}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={pausado ? 'M8 5v14l11-7z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'} /></svg>
            </button>
            <button type="button" onClick={avanzar} aria-label="Ver otras noticias" title="Ver otras noticias">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 5 7.2 6.4 12.8 12l-5.6 5.6L8.6 19l7-7z" /></svg>
            </button>
          </div>
        )}
      </div>
      <div
        className="info-noticias-grilla"
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setEncima(true); }}
        onPointerLeave={() => setEncima(false)}
        onFocus={(e) => setFoco(e.target.matches(':focus-visible'))}
        onBlur={() => setFoco(false)}
      >
        {visibles.map((n, i) => (
          <a key={i} href={n.link} target="_blank" rel="noopener noreferrer" className="info-noticia" title={n.titulo}>
            <span key={vuelta} className={vuelta ? 'info-noticia-texto entra' : 'info-noticia-texto'} style={{ animationDelay: `${i * 90}ms` }}>
              <b>{n.medio}</b>
              <span className="info-noticia-titulo">{n.titulo}</span>
              {n.hora && <small>{n.hora}</small>}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
