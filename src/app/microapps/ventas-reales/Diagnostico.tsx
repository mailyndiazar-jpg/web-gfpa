'use client';
import { useState } from 'react';
import { interpretarVentas, semestres, tendenciaReal, type Tendencia, type Ventas } from '@/core/microapps/calculos';
import { mesCorto, nombreMes, plata, porciento } from '@/core/microapps/numeros';

export const conSigno = (v: number) => `${v > 0 ? '+' : ''}${porciento(v)}`;
export const Variacion = ({ v }: { v: number }) => <span className={v >= 0 ? 'sube' : 'baja'}>{conSigno(v)}</span>;

export const TENDENCIA: Record<Tendencia, { nombre: string; icono: string; texto: (m: number) => string }> = {
  alza: { nombre: 'En alza', icono: 'M4 17l6-6 4 4 6-8M15 7h5v5', texto: (m) => `Las ventas reales vienen creciendo cerca de ${porciento(m)} por mes.` },
  baja: { nombre: 'En baja', icono: 'M4 7l6 6 4-4 6 8M15 17h5v-5', texto: (m) => `Las ventas reales vienen cayendo cerca de ${porciento(Math.abs(m))} por mes.` },
  estable: { nombre: 'Estable', icono: 'M4 12h16M15 7l5 5-5 5', texto: () => 'Las ventas reales se mantienen en un nivel parecido mes a mes.' },
  irregular: { nombre: 'Irregular', icono: 'M3 14l4-7 4 10 4-10 3 7h3', texto: () => 'Las ventas reales suben y bajan sin una dirección clara.' },
};

/** Panel final de Ventas Reales. */
export default function Diagnostico({ r, estimados }: { r: Ventas; estimados: string[] }) {
  const [estado, setEstado] = useState<'listo' | 'armando' | 'error'>('listo');
  const v = r.variacion!;
  const s = semestres(r), t = tendenciaReal(r);
  const base = nombreMes(r.filas[r.filas.length - 1].mes).toLowerCase();
  const periodo = `${nombreMes(v.hasta)} contra ${nombreMes(v.desde).toLowerCase()}`;
  const color = (x: number) => (x >= 0 ? 'sube' : 'baja');

  const descargar = async () => {
    setEstado('armando');
    try {
      await (await import('./informe')).descargarInforme(r, estimados);
      setEstado('listo');
    } catch { setEstado('error'); }
  };

  return (
    <section className="ma-diag" aria-labelledby="ma-diag-titulo">
      <h2 id="ma-diag-titulo">Diagnóstico de ventas reales</h2>
      <p className="ma-bajo">{r.cargadas === 12 ? 'Últimos 12 meses' : `${r.cargadas} meses cargados`}, en moneda constante de {base}.</p>
      <div className="ma-cifras">
        <div><span>Ventas nominales</span><b>{plata(r.totalNominal)}</b><small>Total facturado, en pesos de cada mes</small></div>
        <div><span>Ventas constantes</span><b>{plata(r.totalReal)}</b><small>El mismo total, en pesos de {base}</small></div>
        <div><span>Variación real</span><b className={color(v.real)}>{conSigno(v.real)}</b><small>{periodo}, sin inflación</small></div>
        <div><span>Variación nominal</span><b className={color(v.nominal)}>{conSigno(v.nominal)}</b><small>{periodo}</small></div>
      </div>
      <div className="ma-lectura"><h3>Interpretación</h3>{interpretarVentas(r).map((f) => <p key={f}>{f}</p>)}</div>
      <div className="ma-par">
        <div className="ma-caja-diag">
          <h3>Primer semestre contra el segundo</h3>
          {!s ? <p>{r.cargadas < 12 ? 'Cargá los 12 meses para comparar los dos semestres.' : 'No hay ventas en el primer semestre para comparar.'}</p> : (
            <div className="ma-scroll"><table>
              <thead><tr><th>Semestre</th><th className="num">Nominales</th><th className="num">Reales</th></tr></thead>
              <tbody>
                {([['Primero', s.primero], ['Segundo', s.segundo]] as const).map(([n, x]) => (
                  <tr key={n}><th scope="row">{n}<small>{mesCorto(x.desde)} a {mesCorto(x.hasta)}</small></th><td className="num">{plata(x.nominal)}</td><td className="num">{plata(x.real)}</td></tr>
                ))}
                <tr><th scope="row">Variación</th><td className="num"><Variacion v={s.nominal} /></td><td className="num"><Variacion v={s.real} /></td></tr>
              </tbody>
            </table></div>
          )}
        </div>
        <div className="ma-caja-diag">
          <h3>Tendencia</h3>
          {!t ? <p>Cargá al menos 6 meses para ver la tendencia.</p> : (
            <>
              <div className={`ma-tendencia ${t.tipo}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={TENDENCIA[t.tipo].icono} /></svg>
                <b>{TENDENCIA[t.tipo].nombre}</b>
              </div>
              <p>{TENDENCIA[t.tipo].texto(t.mensual)}</p>
            </>
          )}
        </div>
      </div>
      <div className="ma-informe">
        <button type="button" onClick={descargar} disabled={estado === 'armando'}>{estado === 'armando' ? 'Preparando el informe…' : 'Descargar informe PDF'}</button>
        <small role="status">{estado === 'error' ? 'No se pudo crear el informe. Probá de nuevo.' : 'Se arma en tu navegador: tus ventas no se envían a ningún lado.'}</small>
      </div>
    </section>
  );
}
