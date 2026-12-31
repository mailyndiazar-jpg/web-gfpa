'use client';
import { useState } from 'react';
import { AUTONOMOS } from '@/core/microapps/parametros';
import { compararRegimenes, TOPE_MONOTRIBUTO, type Actividad, type Comparacion } from '@/core/microapps/calculos';
import { plata, porciento, valorCampo } from '@/core/microapps/numeros';
import { Ejemplo, Importe, Opciones, Vacio } from '../Campos';
import Curvas from './Curvas';

/** En qué facturaciones conviene ser inscripto, con la misma proporción de compras. */
function equilibrio({ tramos, proporcion, tope }: Comparacion): string {
  const base = proporcion > 0 ? `si tus compras siguen siendo el ${porciento(proporcion, 0)} de lo que facturás` : 'sin compras con IVA';
  const porCompras = tope < TOPE_MONOTRIBUTO;
  const limite = porCompras ? ` Desde ${plata(tope)} por mes, esas compras te dejan afuera del monotributo.` : '';
  if (!tramos.length) return porCompras ? `${base}, el monotributo cuesta menos mientras puedas estar en él.${limite}` : `${base}, el monotributo cuesta menos en todas las categorías. El límite es su tope: ${plata(TOPE_MONOTRIBUTO)} por mes.`;
  const textos = tramos.map((t) => (t.hasta >= tope - 1 ? `desde ${plata(t.desde)}` : `entre ${plata(t.desde)} y ${plata(t.hasta)}`));
  const lista = textos.length > 1 ? `${textos.slice(0, -1).join(', ')} y ${textos[textos.length - 1]}` : textos[0];
  return `${base}, ser Responsable Inscripto cuesta menos facturando ${lista} por mes.${limite}`;
}

export default function Regimenes() {
  const [facturacion, setFacturacion] = useState('');
  const [compras, setCompras] = useState('');
  const [actividad, setActividad] = useState<Actividad>('servicios');
  const f = valorCampo(facturacion) ?? 0, c = valorCampo(compras) ?? 0;
  const r = compararRegimenes(f, c, actividad);
  const dif = r.monotributo === null ? 0 : r.inscripto.total - r.monotributo;
  const compraEq = r.comprasEquilibrio;

  return (
    <div className="ma-dos">
      <div className="ma-form">
        <Importe titulo="Facturación por mes" ayuda="El promedio de lo que cobrás, con todo incluido." texto={facturacion} cambiar={setFacturacion} />
        <Importe titulo="Compras por mes" ayuda="Compras y gastos con factura, con IVA incluido." texto={compras} cambiar={setCompras} />
        <Opciones titulo="¿Qué vendés?" nombre="actividad" valor={actividad} cambiar={setActividad} opciones={[{ v: 'servicios', texto: 'Servicios' }, { v: 'bienes', texto: 'Productos' }]} ayuda="La cuota del monotributo es distinta." />
        {!f && <Ejemplo usar={() => { setFacturacion('8.000.000'); setCompras('3.000.000'); }} />}
      </div>
      <div className="ma-resultado" aria-live="polite">
        {!f ? <Vacio>Poné tu facturación para comparar los dos regímenes.</Vacio> : (
          <>
            <div className="ma-total">
              {r.monotributo === null ? (
                <><span>{r.excluido === 'compras' ? 'Tus compras superan el límite del monotributo' : 'Superás el tope del monotributo'}</span><b>Responsable Inscripto</b><p>{r.excluido === 'compras' ? <>Si {actividad === 'servicios' ? 'prestás servicios' : 'vendés productos'}, las compras y gastos tienen que ser menores a {plata(r.limiteCompras)} por mes en promedio.</> : <>El tope es de {plata(TOPE_MONOTRIBUTO)} por mes en promedio.</>} Como inscripto pagarías cerca de {plata(r.inscripto.total)} por mes.</p></>
              ) : (
                <><span>Con estos números, pagás menos como</span><b>{dif >= 0 ? 'Monotributista' : 'Responsable Inscripto'}</b><p>La diferencia es de {plata(Math.abs(dif))} por mes, {plata(Math.abs(dif) * 12)} en el año.</p></>
              )}
            </div>
            <div className="ma-scroll">
              <table>
                <thead><tr><th>Costo por mes</th><th className="num">Monotributo</th><th className="num">Inscripto</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Cuota{r.categoria && ` categoría ${r.categoria.letra}`}<small>Impuesto, jubilación y obra social</small></th><td className="num">{r.monotributo === null ? 'No aplica' : plata(r.monotributo)}</td><td className="num">—</td></tr>
                  <tr><th scope="row">IVA<small>El de tus ventas menos el de tus compras</small></th><td className="num">—</td><td className="num">{plata(r.inscripto.iva)}</td></tr>
                  <tr><th scope="row">Autónomos<small>Categoría {AUTONOMOS.categoria}</small></th><td className="num">—</td><td className="num">{plata(r.inscripto.autonomos)}</td></tr>
                  <tr><th scope="row">Ganancias<small>Promedio mensual del impuesto del año</small></th><td className="num">—</td><td className="num">{plata(r.inscripto.ganancias)}</td></tr>
                  <tr className="ma-fila-total"><th scope="row">Costo fiscal total</th><td className="num">{r.monotributo === null ? '—' : plata(r.monotributo)}</td><td className="num">{plata(r.inscripto.total)}</td></tr>
                  <tr><th scope="row">Sobre lo que facturás</th><td className="num">{r.monotributo === null ? '—' : porciento(r.monotributo / f)}</td><td className="num">{porciento(r.inscripto.total / f)}</td></tr>
                  <tr><th scope="row">Te queda<small>Facturación menos compras y estos impuestos</small></th><td className="num">{r.monotributo === null ? '—' : plata(f - c - r.monotributo)}</td><td className="num">{plata(f - c - r.inscripto.total)}</td></tr>
                </tbody>
              </table>
            </div>
            {c > f && <p className="ma-alerta">Tus compras superan lo que facturás. Revisá los importes.</p>}
          </>
        )}
      </div>
      {f > 0 && (
        <div className="ma-equilibrio">
          <div>
            <h2>Punto de equilibrio</h2>
            {r.monotributo !== null && (
              <p><b>Por compras:</b> {compraEq !== null && compraEq >= r.limiteCompras ? <>con esta facturación, el monotributo cuesta menos, pero si comprás {plata(r.limiteCompras)} o más por mes quedás afuera del régimen.</> : compraEq === null ? 'con esta facturación, el monotributo cuesta menos aunque tengas muchas compras.' : compraEq === 0 ? 'con esta facturación, ser Responsable Inscripto cuesta menos aun sin compras.' : <>con esta facturación, los dos regímenes cuestan lo mismo si comprás <b>{plata(compraEq)}</b> por mes ({porciento(compraEq / f, 0)} de lo que facturás). Con más compras conviene ser inscripto.</>}</p>
            )}
            <p><b>Por facturación:</b> {equilibrio(r)}</p>
          </div>
          <div><Curvas r={r} facturacion={f} actividad={actividad} /></div>
        </div>
      )}
    </div>
  );
}
