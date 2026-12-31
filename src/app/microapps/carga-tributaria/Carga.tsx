'use client';
import { useState, type ReactNode } from 'react';
import { CARGA } from '@/core/microapps/parametros';
import { CARGAS_SOCIALES, cargaTributaria, type Impuestos } from '@/core/microapps/calculos';
import { plata, porciento, valorCampo } from '@/core/microapps/numeros';
import { Ejemplo, Importe, Opciones, Porcentaje, Vacio } from '../Campos';

type Id = keyof Impuestos;
const NOMBRES: Record<Id, string> = { iva: 'IVA', ingresosBrutos: 'Ingresos Brutos', tasaMunicipal: 'Tasa municipal', cargasSociales: 'Cargas sociales', ganancias: 'Ganancias' };
const ORDEN = Object.keys(NOMBRES) as Id[];

function Item({ nombre, activo, cambiar, children, varios = false }: { varios?: boolean; nombre: string; activo: boolean; cambiar: (v: boolean) => void; children: ReactNode }) {
  return (
    <div className="ma-item">
      <label><input type="checkbox" checked={activo} onChange={(e) => cambiar(e.target.checked)} />{nombre}</label>
      {activo && <div className={varios ? 'ma-varios' : 'ma-uno'}>{children}</div>}
    </div>
  );
}

export default function Carga() {
  const [venta, setVenta] = useState('');
  const [costos, setCostos] = useState('');
  const [sueldos, setSueldos] = useState('');
  const [activos, setActivos] = useState<Record<Id, boolean>>({ iva: true, ingresosBrutos: true, tasaMunicipal: false, cargasSociales: false, ganancias: true });
  const [tasas, setTasas] = useState<Record<Id, number>>({ iva: CARGA.iva, ingresosBrutos: CARGA.ingresosBrutos, tasaMunicipal: CARGA.tasaMunicipal, cargasSociales: CARGAS_SOCIALES, ganancias: CARGA.ganancias });
  const tasa = (id: Id) => (v: number) => setTasas((t) => ({ ...t, [id]: v }));
  const item = (id: Id) => ({ nombre: NOMBRES[id], activo: activos[id], cambiar: (v: boolean) => setActivos((a) => ({ ...a, [id]: v })) });

  const v = valorCampo(venta) ?? 0, c = valorCampo(costos) ?? 0;
  const r = cargaTributaria({ venta: v, costos: c, sueldos: valorCampo(sueldos) ?? 0, impuestos: Object.fromEntries(ORDEN.map((id) => [id, activos[id] ? tasas[id] : null])) as Impuestos });
  const parte = (x: number) => porciento(x / v);
  const grupos = [['costos', r.sueldos ? 'Costos y sueldos' : 'Costos', c + r.sueldos], ['impuestos', 'Impuestos', r.impuestos], ['limpio', 'Te queda', r.limpio]] as const;
  const detalle: Record<Id, string> = {
    iva: `${plata(r.debito)} de la venta menos ${plata(r.credito)} de tus costos`,
    ingresosBrutos: `${porciento(tasas.ingresosBrutos, 2)} de la venta sin IVA`,
    tasaMunicipal: `${porciento(tasas.tasaMunicipal, 2)} de la venta sin IVA`,
    cargasSociales: `${porciento(tasas.cargasSociales)} de los sueldos brutos`,
    ganancias: `${porciento(tasas.ganancias)} de una ganancia de ${plata(Math.max(0, r.utilidad))}`,
  };

  return (
    <div className="ma-dos">
      <div className="ma-form">
        <Importe titulo="Precio final de la venta" ayuda="Lo que paga tu cliente. También podés poner lo que facturás en un mes." texto={venta} cambiar={setVenta} />
        <Importe titulo="Costos de esa venta (opcional)" ayuda="Mercadería y gastos con factura, con IVA incluido." texto={costos} cambiar={setCostos} />
        <fieldset className="ma-items">
          <legend>¿Qué impuestos querés incluir?</legend>
          <Item {...item('iva')}>
            <Opciones titulo="Alícuota de la venta" nombre="iva" valor={String(tasas.iva)} cambiar={(x) => tasa('iva')(Number(x))} opciones={[{ v: String(CARGA.iva), texto: '21 %' }, { v: String(CARGA.ivaReducido), texto: '10,5 %' }]} />
          </Item>
          <Item {...item('ingresosBrutos')}><Porcentaje titulo="Alícuota" ayuda="Depende de tu provincia y actividad." valor={tasas.ingresosBrutos} cambiar={tasa('ingresosBrutos')} /></Item>
          <Item {...item('tasaMunicipal')}><Porcentaje titulo="Alícuota" ayuda="Seguridad e higiene, según tu municipio. En CABA no se paga." valor={tasas.tasaMunicipal} cambiar={tasa('tasaMunicipal')} /></Item>
          <Item {...item('cargasSociales')} varios>
            <Importe titulo="Sueldos brutos" ayuda="Los que corresponden a esa venta o a ese mes." texto={sueldos} cambiar={setSueldos} />
            <Porcentaje titulo="Cargas" valor={tasas.cargasSociales} cambiar={tasa('cargasSociales')} />
          </Item>
          <Item {...item('ganancias')}><Porcentaje titulo="Alícuota" ayuda={`Sociedades: 25 % hasta ${plata(CARGA.gananciasPrimerTramo)} de ganancia por año; después, 30 % y 35 % sobre lo que exceda. Personas: de 5 % a 35 %.`} valor={tasas.ganancias} cambiar={tasa('ganancias')} /></Item>
        </fieldset>
        {!v && <Ejemplo usar={() => { setVenta('1.000.000'); setCostos('500.000'); }} />}
      </div>
      <div className="ma-resultado" aria-live="polite">
        {!v ? <Vacio>Poné el precio final para ver cuánto te queda limpio.</Vacio> : (
          <>
            <div className="ma-total">
              <span>Te queda limpio</span>
              <b>{plata(r.limpio)}</b>
              <p>{r.limpio >= 0 ? `Es el ${parte(r.limpio)} de la venta. Los impuestos se llevan ${plata(r.impuestos)}: ${plata((r.impuestos / v) * 100, 1)} de cada $ 100.` : 'Los costos y los impuestos superan el precio: con estos números perdés plata.'}</p>
            </div>
            {r.limpio >= 0 && (
              <>
                <div className="ma-reparto" aria-hidden="true">{grupos.map(([id, , x]) => x > 0 && <i key={id} className={`c-${id}`} style={{ flex: `${x / v} 1 0` }} />)}</div>
                <div className="ma-claves">{grupos.map(([id, n, x]) => x > 0 && <span key={id}><i className={`c-${id}`} />{n} <b>{parte(x)}</b></span>)}</div>
              </>
            )}
            <div className="ma-scroll">
              <table>
                <thead><tr><th>Concepto</th><th className="num">Importe</th><th className="num">% de la venta</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Precio final</th><td className="num">{plata(v)}</td><td className="num">{porciento(1)}</td></tr>
                  {c > 0 && <tr><th scope="row">Costos</th><td className="num">{plata(-c)}</td><td className="num">{parte(c)}</td></tr>}
                  {r.sueldos > 0 && <tr><th scope="row">Sueldos brutos</th><td className="num">{plata(-r.sueldos)}</td><td className="num">{parte(r.sueldos)}</td></tr>}
                  {ORDEN.filter((id) => activos[id]).map((id) => <tr key={id}><th scope="row">{NOMBRES[id]}<small>{detalle[id]}</small></th><td className="num">{plata(-r[id])}</td><td className="num">{parte(r[id])}</td></tr>)}
                  <tr className="ma-fila-total"><th scope="row">Total de impuestos</th><td className="num">{plata(r.impuestos)}</td><td className="num">{parte(r.impuestos)}</td></tr>
                  <tr className="ma-fila-total"><th scope="row">Te queda limpio</th><td className="num">{plata(r.limpio)}</td><td className="num">{parte(r.limpio)}</td></tr>
                </tbody>
              </table>
            </div>
            {r.saldoAFavor > 0 && <p className="ma-alerta">El IVA de tus costos supera al de la venta: te quedan {plata(r.saldoAFavor)} a favor para usar contra el IVA de otras ventas.</p>}
            {!c && activos.ganancias && <p className="ma-alerta">No cargaste costos, así que Ganancias se calcula sobre toda la venta. Agregalos para tener un resultado más real.</p>}
            {activos.cargasSociales && !r.sueldos && <p className="ma-alerta">Para calcular las cargas sociales, poné los sueldos brutos.</p>}
          </>
        )}
      </div>
    </div>
  );
}
