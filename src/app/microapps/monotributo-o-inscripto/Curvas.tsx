'use client';
import { useState } from 'react';
import { MONOTRIBUTO } from '@/core/microapps/parametros';
import { categoriaMonotributo, costoInscripto, TOPE_MONOTRIBUTO, type Actividad, type Comparacion } from '@/core/microapps/calculos';
import { COLOR, marcas } from '@/core/microapps/grafico';
import { plata, plataCorta } from '@/core/microapps/numeros';

const W = 620, H = 250, X = 90, Y = 14, ANCHO = W - X - 14, ALTO = H - Y - 46;
const PASOS = 80;

/** Costo de cada régimen según la facturación, con la misma proporción de compras. El monotributo sube en escalones, uno por categoría. */
export default function Curvas({ r, facturacion, actividad }: { r: Comparacion; facturacion: number; actividad: Actividad }) {
  const [activo, setActivo] = useState<number | null>(null);
  const tope = TOPE_MONOTRIBUTO;
  const ri = (f: number) => costoInscripto(f, f * r.proporcion).total;
  const ejes = marcas(0, Math.max(ri(tope), MONOTRIBUTO.categorias[MONOTRIBUTO.categorias.length - 1][actividad]));
  const px = (f: number) => X + (f / tope) * ANCHO;
  const py = (v: number) => Y + ALTO * (1 - v / ejes[ejes.length - 1]);
  const linea = Array.from({ length: PASOS + 1 }, (_, i) => (tope * i) / PASOS).map((f) => `${px(f)},${py(ri(f))}`).join(' ');
  // Se corta donde las compras dejan afuera del régimen.
  const escalones = MONOTRIBUTO.categorias.flatMap((c, i, l) => {
    const desde = i ? l[i - 1].tope / 12 : 0;
    return desde >= r.tope ? [] : [`${px(desde)},${py(c[actividad])}`, `${px(Math.min(r.tope, c.tope / 12))},${py(c[actividad])}`];
  }).join(' ');
  const x = activo === null ? 0 : px(activo);
  const cat = activo === null || activo >= r.tope ? null : categoriaMonotributo(activo);
  const mover = (d: number) => setActivo((a) => Math.min(tope, Math.max(tope / PASOS, (a ?? facturacion) + (d * tope) / PASOS)));
  return (
    <>
      <div className="ma-leyenda"><span className="nominal">Monotributo</span><span>Responsable Inscripto</span></div>
      <div className="ma-grafico ma-curvas">
        <svg
          viewBox={`0 0 ${W} ${H}`} role="img" tabIndex={0} aria-label="Costo mensual de cada régimen según la facturación mensual. El punto de equilibrio está explicado en el texto anterior."
          onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setActivo(Math.min(tope, Math.max(tope / PASOS, ((((e.clientX - b.left) / b.width) * W - X) / ANCHO) * tope))); }}
          onPointerLeave={() => setActivo(null)} onBlur={() => setActivo(null)}
          onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mover(e.key === 'ArrowRight' ? 1 : -1); } }}
        >
          {ejes.map((v) => <g key={v}><line x1={X} x2={W - 14} y1={py(v)} y2={py(v)} stroke="#e2e7ee" /><text x={X - 8} y={py(v) + 4} textAnchor="end">{plataCorta(v)}</text></g>)}
          {[2e6, 4e6, 6e6, 8e6, 10e6, 12e6].filter((f) => f <= tope).map((f) => <text key={f} x={px(f)} y={H - 28} textAnchor="middle">{plataCorta(f)}</text>)}
          <text x={X + ANCHO / 2} y={H - 8} textAnchor="middle">Facturación por mes</text>
          {facturacion <= tope && <><line x1={px(facturacion)} x2={px(facturacion)} y1={Y} y2={Y + ALTO} stroke="#5b6475" strokeWidth="1.5" strokeDasharray="6 4" /><text x={px(facturacion) + (facturacion > tope / 2 ? -7 : 7)} y={Y + 11} textAnchor={facturacion > tope / 2 ? 'end' : 'start'}>Tu facturación</text></>}
          <polyline points={escalones} fill="none" stroke={COLOR.nominal} strokeWidth="2.5" strokeLinejoin="round" />
          <polyline points={linea} fill="none" stroke={COLOR.real} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          {activo !== null && (
            <><line x1={x} x2={x} y1={Y} y2={Y + ALTO} stroke="#8a96a8" />{cat && <circle cx={x} cy={py(cat[actividad])} r="5" fill={COLOR.nominal} stroke="#fff" strokeWidth="2" />}<circle cx={x} cy={py(ri(activo))} r="5" fill={COLOR.real} stroke="#fff" strokeWidth="2" /></>
          )}
        </svg>
        {activo !== null && (
          <div className="ma-globo" style={x > W / 2 ? { right: `${((W - x) / W) * 100 + 3}%` } : { left: `${(x / W) * 100 + 3}%` }}>
            Facturando {plata(activo)}
            {cat ? <div className="nominal"><b>{plata(cat[actividad])}</b> monotributo {cat.letra}</div> : <div className="nominal">Fuera del monotributo por compras</div>}<div><b>{plata(ri(activo))}</b> inscripto</div>
          </div>
        )}
      </div>
    </>
  );
}
