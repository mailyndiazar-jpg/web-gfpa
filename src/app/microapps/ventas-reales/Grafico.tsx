'use client';
import { useState } from 'react';
import type { Ventas } from '@/core/microapps/calculos';
import { COLOR, trazar, type Serie } from '@/core/microapps/grafico';
import { mesCorto, nombreMes, plata, plataCorta } from '@/core/microapps/numeros';

const W = 460, H = 250, CAJA = { x: 66, y: 12, ancho: W - 74, alto: H - 46 };
const SERIES: Serie[] = ['nominal', 'real'];

export default function Grafico({ r, base }: { r: Ventas; base: string }) {
  const [activo, setActivo] = useState<number | null>(null);
  const g = trazar(r, CAJA);
  const n = r.filas.length;
  const f = activo === null ? null : r.filas[activo];
  const x = activo === null ? 0 : g.px(activo);
  const mover = (d: number) => setActivo((a) => Math.min(n - 1, Math.max(0, a === null ? (d > 0 ? 0 : n - 1) : a + d)));
  return (
    <>
      <div className="ma-leyenda"><span className="nominal">Nominales: lo que facturaste</span><span>Reales: en pesos de {base}</span></div>
      <div className="ma-grafico">
        <svg
          viewBox={`0 0 ${W} ${H}`} role="img" tabIndex={0} aria-label="Evolución mensual de las ventas nominales y reales. Los valores están en la tabla de ventas."
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            const i = Math.floor((((e.clientX - b.left) / b.width) * W - CAJA.x) / (CAJA.ancho / n));
            setActivo(Math.min(n - 1, Math.max(0, i)));
          }}
          onPointerLeave={() => setActivo(null)} onBlur={() => setActivo(null)}
          onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mover(e.key === 'ArrowRight' ? 1 : -1); } }}
        >
          {g.ejes.map((t) => (
            <g key={t.v}><line x1={CAJA.x} x2={W - 8} y1={t.y} y2={t.y} stroke="#e2e7ee" /><text x={CAJA.x - 8} y={t.y + 4} textAnchor="end">{plataCorta(t.v)}</text></g>
          ))}
          {r.filas.map((m, i) => (n - 1 - i) % 3 === 0 && <text key={m.mes} x={g.px(i)} y={H - 12} textAnchor={i === n - 1 ? 'end' : 'middle'} dx={i === n - 1 ? 14 : 0}>{mesCorto(m.mes)}</text>)}
          {f && <line x1={x} x2={x} y1={CAJA.y} y2={CAJA.y + CAJA.alto} stroke="#8a96a8" />}
          {SERIES.map((k) => g.lineas[k].map((t, i) => (
            <g key={`${k}${i}`}>
              <polyline points={t.map((p) => p.join(',')).join(' ')} fill="none" stroke={COLOR[k]} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
              {t.length === 1 && <circle cx={t[0][0]} cy={t[0][1]} r="4" fill={COLOR[k]} />}
            </g>
          )))}
          {f && f.real !== null && SERIES.map((k) => <circle key={k} cx={x} cy={g.py(k === 'real' ? f.real! : f.venta!)} r="5" fill={COLOR[k]} stroke="#fff" strokeWidth="2" />)}
        </svg>
        {f && (
          <div className="ma-globo" style={x > W / 2 ? { right: `${((W - x) / W) * 100 + 3}%` } : { left: `${(x / W) * 100 + 3}%` }}>
            {nombreMes(f.mes)}
            {f.real === null ? <p style={{ margin: 0 }}>Sin cargar</p> : <><div className="nominal"><b>{plata(f.venta!)}</b> nominales</div><div><b>{plata(f.real)}</b> reales</div></>}
          </div>
        )}
      </div>
    </>
  );
}
