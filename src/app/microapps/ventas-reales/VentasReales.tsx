'use client';
import { useState } from 'react';
import { ventasReales, type Ipc } from '@/core/microapps/calculos';
import { formatoCampo, leerPegado, mesCorto, nombreMes, plata, porciento, valorCampo } from '@/core/microapps/numeros';
import { CajaImporte, Ejemplo, Vacio } from '../Campos';

const VACIO = Array<string>(12).fill('');
const EJEMPLO = [10, 9.8, 10.4, 10.9, 11.6, 11.2, 11.9, 12.1, 11.8, 12.4, 12.9, 13.1].map((m) => formatoCampo(String(Math.round(m * 1_000_000))));
const Variacion = ({ v }: { v: number }) => <span className={v >= 0 ? 'sube' : 'baja'}>{v >= 0 ? '+' : ''}{porciento(v)}</span>;

export default function VentasReales({ ipc }: { ipc: Ipc }) {
  const [textos, setTextos] = useState(VACIO);
  const r = ventasReales(ipc, textos.map(valorCampo));
  const ultimo = nombreMes(ipc[11].mes).toLowerCase();
  const maximo = Math.max(1, ...r.filas.map((f) => f.real ?? 0), ...r.filas.map((f) => f.venta ?? 0));

  /** Una columna o fila copiada de Excel completa los meses siguientes. */
  const pegarVarios = (desde: number, texto: string) => {
    const partes = texto.trim().split(/[\t\r\n]+/);
    if (partes.length < 2) return false;
    const valores = partes.map((p) => leerPegado(p) ?? '');
    setTextos((t) => t.map((x, i) => (i >= desde && i < desde + valores.length ? valores[i - desde] : x)));
    return true;
  };

  return (
    <div className="ma-ventas">
      <div>
        <div className="ma-scroll">
          <table>
            <thead><tr><th>Mes</th><th className="num">Tus ventas</th><th className="num ma-coef">Ajuste</th><th className="num">En pesos de {mesCorto(ipc[11].mes).toLowerCase()}</th></tr></thead>
            <tbody>
              {r.filas.map((f, i) => (
                <tr key={f.mes}>
                  <th scope="row"><span className="ma-largo">{nombreMes(f.mes)}</span><span className="ma-corto">{mesCorto(f.mes)}</span></th>
                  <td><CajaImporte texto={textos[i]} etiqueta={`Ventas de ${nombreMes(f.mes)}`} cambiar={(t) => setTextos((x) => x.map((y, j) => (j === i ? t : y)))} alPegar={(e) => pegarVarios(i, e.clipboardData.getData('text'))} /></td>
                  <td className="num ma-coef">× {f.coef.toLocaleString('es-AR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</td>
                  <td className="num"><b>{f.real === null ? '—' : plata(f.real)}</b></td>
                </tr>
              ))}
            </tbody>
            {r.cargadas > 0 && (
              <tfoot><tr className="ma-fila-total"><th scope="row">Total</th><td className="num">{plata(r.totalNominal)}</td><td className="ma-coef" /><td className="num">{plata(r.totalReal)}</td></tr></tfoot>
            )}
          </table>
        </div>
        <div className="ma-acciones">
          <Ejemplo usar={() => setTextos(EJEMPLO)} />
          {r.cargadas > 0 && <button type="button" className="ma-ejemplo" onClick={() => setTextos(VACIO)}>Borrar todo</button>}
        </div>
        <p className="ma-bajo">¿Tenés los números en Excel? Copiá los 12 meses juntos y pegalos en el primer casillero.</p>
      </div>
      <div className="ma-resultado" aria-live="polite">
        {!r.variacion ? <Vacio>Cargá al menos dos meses para ver si tus ventas le ganan a la inflación.</Vacio> : (
          <>
            <div className="ma-total">
              <span>Variación real de tus ventas</span>
              <b>{r.variacion.real >= 0 ? '+' : ''}{porciento(r.variacion.real)}</b>
              <p>{nombreMes(r.variacion.hasta)} contra {nombreMes(r.variacion.desde).toLowerCase()}, descontando la inflación.</p>
            </div>
            <div className="ma-scroll">
              <table><tbody>
                <tr><th scope="row">Variación en pesos corrientes</th><td className="num"><Variacion v={r.variacion.nominal} /></td></tr>
                <tr><th scope="row">Variación real</th><td className="num"><Variacion v={r.variacion.real} /></td></tr>
                <tr><th scope="row">Promedio mensual<small>en pesos de {ultimo}</small></th><td className="num">{plata(r.promedioReal)}</td></tr>
                <tr><th scope="row">Mejor mes en términos reales</th><td className="num">{nombreMes(r.mejor!.mes)}</td></tr>
              </tbody></table>
            </div>
            <h2>Mes a mes</h2>
            <div className="ma-leyenda"><span>En pesos de {ultimo}</span><span>Lo que facturaste</span></div>
            <div className="ma-barras" aria-hidden="true">
              {r.filas.filter((f) => f.real !== null).map((f) => (
                <div key={f.mes} style={{ display: 'contents' }}>
                  <span>{mesCorto(f.mes)}</span>
                  <div><i style={{ width: `${(f.real! / maximo) * 100}%` }} /><i style={{ width: `${(f.venta! / maximo) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
