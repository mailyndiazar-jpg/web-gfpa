'use client';
import { useEffect, useState } from 'react';
import { ultimoMesCerrado, ventana12, ventasReales, type Ipc } from '@/core/microapps/calculos';
import { formatoCampo, leerPegado, mesCorto, nombreMes, plata, porciento, valorCampo } from '@/core/microapps/numeros';
import { CajaImporte, Ejemplo, Vacio } from '../Campos';
import Diagnostico from './Diagnostico';
import Grafico from './Grafico';

const VACIO = Array<string>(12).fill('');
const EJEMPLO = [10, 9.8, 10.4, 10.9, 11.6, 11.2, 11.9, 12.1, 11.8, 12.4, 12.9, 13.1].map((m) => formatoCampo(String(Math.round(m * 1_000_000))));

export default function VentasReales({ publicado, cerradoServidor }: { publicado: Ipc; cerradoServidor: string }) {
  // La página puede haberse generado antes del cambio de mes: al abrirla manda la fecha de hoy.
  const [cerrado, setCerrado] = useState(cerradoServidor);
  useEffect(() => { const m = ultimoMesCerrado(new Date()); setCerrado((s) => (m > s ? m : s)); }, []);
  const { ipc, estimados, mensual } = ventana12(publicado, cerrado);
  const [textos, setTextos] = useState(VACIO);
  const r = ventasReales(ipc, textos.map(valorCampo));
  const ultimo = nombreMes(ipc[11].mes).toLowerCase();

  /** Una columna o fila copiada de Excel completa los meses siguientes. */
  const pegarVarios = (desde: number, texto: string) => {
    const partes = texto.trim().split(/[\t\r\n]+/);
    if (partes.length < 2) return false;
    const valores = partes.map((p) => leerPegado(p) ?? '');
    setTextos((t) => t.map((x, i) => (i >= desde && i < desde + valores.length ? valores[i - desde] : x)));
    return true;
  };

  return (
    <>
    <div className="ma-ventas">
      <div>
        {estimados.length > 0 && (
          <p className="ma-alerta ma-estimado">La inflación de {estimados.map((m) => nombreMes(m).toLowerCase()).join(' y ')} todavía no se publicó. Mientras tanto usamos una estimación de {porciento(mensual)}{estimados.length > 1 ? ' por mes' : ''}, igual a la última conocida.</p>
        )}
        <div className="ma-scroll">
          <table>
            <thead><tr><th>Mes</th><th className="num">Tus ventas</th><th className="num ma-coef">Ajuste</th><th className="num">En pesos de {mesCorto(ipc[11].mes).toLowerCase()}</th></tr></thead>
            <tbody>
              {r.filas.map((f, i) => (
                <tr key={f.mes}>
                  <th scope="row"><span className="ma-largo">{nombreMes(f.mes)}</span><span className="ma-corto">{mesCorto(f.mes)}</span>{estimados.includes(f.mes) && <small>IPC estimado</small>}</th>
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
      <div className="ma-resultado">
        {!r.variacion ? <Vacio>{r.cargadas > 1 ? 'El primer mes cargado tiene que tener ventas para poder comparar.' : 'Cargá al menos dos meses para ver si tus ventas le ganan a la inflación.'}</Vacio> : (
          <>
            <h2>Evolución de tus ventas</h2>
            <Grafico r={r} base={ultimo} />
            <div className="ma-scroll" style={{ marginTop: 14 }}>
              <table><tbody>
                <tr><th scope="row">Promedio mensual<small>en pesos de {ultimo}</small></th><td className="num">{plata(r.promedioReal)}</td></tr>
                <tr><th scope="row">Mejor mes en términos reales</th><td className="num">{nombreMes(r.mejor!.mes)}</td></tr>
              </tbody></table>
            </div>
          </>
        )}
      </div>
    </div>
    {r.variacion && <Diagnostico r={r} estimados={estimados} />}
    </>
  );
}
