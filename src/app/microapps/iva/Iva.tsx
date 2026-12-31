'use client';
import { useState } from 'react';
import { ARCA } from '@/core/microapps/parametros';
import { costoAnualArca, invertirOFinanciar, type Inversion, type Tasas } from '@/core/microapps/calculos';
import { plata, porciento, valorCampo } from '@/core/microapps/numeros';
import { Ejemplo, Importe, Opciones, Porcentaje, Vacio } from '../Campos';

const NOMBRE: Record<Inversion, string> = { plazoFijo: 'Plazo fijo', fima: 'FIMA inmediato', spy: 'SPY500' };
const DIAS = 60;
const Resultado = ({ v }: { v: number }) => <span className={v >= 0 ? 'sube' : 'baja'}>{v >= 0 ? '+' : ''}{plata(v)}</span>;

export default function Iva({ iniciales }: { iniciales: Tasas }) {
  const [texto, setTexto] = useState('');
  const [diferido, setDiferido] = useState<'si' | 'no'>('si');
  const [cuotas, setCuotas] = useState('12');
  const [tasas, setTasas] = useState(iniciales);
  const monto = valorCampo(texto) ?? 0;
  const n = Number(cuotas);
  const r = invertirOFinanciar(monto, DIAS, n, tasas, diferido === 'si');
  const poner = (k: keyof Tasas) => (v: number) => setTasas((t) => ({ ...t, [k]: v }));
  const cambiadas = (Object.keys(tasas) as (keyof Tasas)[]).some((k) => tasas[k] !== iniciales[k]);
  const costo = costoAnualArca(tasas);
  const pesos = r.inversiones.filter((x) => x.inv !== 'spy').sort((a, b) => b.gana - a.gana)[0];
  const ganan = r.inversiones.filter((x) => x.resultadoPlan > 0).map((x) => NOMBRE[x.inv]);

  return (
    <div className="ma-dos">
      <div className="ma-form">
        <Importe titulo="IVA a pagar" texto={texto} cambiar={setTexto} />
        <Opciones titulo="¿Tu empresa tiene IVA diferido?" nombre="diferido" valor={diferido} cambiar={setDiferido} opciones={[{ v: 'si', texto: 'Sí' }, { v: 'no', texto: 'No' }]}
          ayuda="Es para micro y pequeñas empresas con Certificado MiPyME vigente: el IVA se paga dos meses después, sin intereses." />
        <Opciones titulo="Cuotas si lo financiás con ARCA" nombre="cuotas" valor={cuotas} cambiar={setCuotas} opciones={ARCA.cuotas.map((c) => ({ v: String(c), texto: String(c) }))}
          ayuda="Micro y pequeñas: hasta 12 u 8 cuotas, según tu perfil en ARCA. Medianas y grandes: hasta 8 o 6, con un pago a cuenta de 5 % a 15 %." />
        <details>
          <summary>Ver y cambiar las tasas</summary>
          <div className="ma-ajustes">
            <Porcentaje titulo="Plazo fijo (TNA)" valor={tasas.plazoFijo} cambiar={poner('plazoFijo')} />
            <Porcentaje titulo="FIMA inmediato (TNA)" valor={tasas.fima} cambiar={poner('fima')} />
            <Porcentaje titulo="SPY500, rendimiento anual en pesos" valor={tasas.spy} cambiar={poner('spy')} />
            <Porcentaje titulo="ARCA, tasa mensual" valor={tasas.arca} cambiar={poner('arca')} />
            {cambiadas && <button type="button" className="ma-ejemplo" onClick={() => setTasas(iniciales)}>Volver a las tasas de hoy</button>}
          </div>
        </details>
        {!monto && <Ejemplo usar={() => setTexto('5.000.000')} />}
      </div>
      <div className="ma-resultado" aria-live="polite">
        {!monto ? <Vacio>Poné el monto del IVA para comparar las opciones.</Vacio> : (
          <>
            <h2>Si invertís esa plata {DIAS} días</h2>
            <p className="ma-bajo">
              {diferido === 'si'
                ? <>Con IVA diferido, ARCA no cobra intereses en ese tiempo: lo que rinde la inversión es ganancia.</>
                : <>Sin IVA diferido, si no pagás en ese tiempo ARCA suma {plata(r.interesMora)} de intereses ({porciento(tasas.arca, 2)} mensual).</>}
            </p>
            <div className="ma-scroll">
              <table>
                <thead><tr><th>Inversión</th><th className="num">{diferido === 'si' ? 'Rinde en 60 días' : 'Rinde'}</th><th className="num">{diferido === 'si' ? 'Ganás' : 'Después de pagar el interés de ARCA'}</th></tr></thead>
                <tbody>{r.inversiones.map((x) => (
                  <tr key={x.inv}><th scope="row">{NOMBRE[x.inv]}</th><td className="num">{diferido === 'si' ? porciento(x.gana / monto, 2) : plata(x.gana)}</td><td className="num"><Resultado v={x.neto} /></td></tr>
                ))}</tbody>
              </table>
            </div>
            {diferido === 'si' && pesos.gana > 0 && <p className="ma-conclusion"><b>Conviene invertirlo hasta el vencimiento diferido.</b> En {pesos.inv === 'fima' ? 'FIMA' : 'plazo fijo'} ganás {plata(pesos.gana)} y después pagás el IVA sin recargo.</p>}
            <h2>{diferido === 'si' ? `Si después lo financiás en ${n} cuotas con ARCA` : `Si lo financiás en ${n} cuotas con ARCA`}</h2>
            <p className="ma-bajo">{diferido === 'si' && 'Cuenta desde el vencimiento diferido. '}Pagás {n} cuotas de <b>{plata(r.cuota)}</b>. En total, {plata(r.interesPlan)} de intereses.</p>
            {diferido === 'no' && <p className="ma-alerta">Las medianas tramo 2 y las grandes recién pueden poner el IVA en un plan desde el tercer mes posterior al vencimiento. Hasta entonces se suman intereses, que esta cuenta no incluye.</p>}
            {r.cuota < ARCA.cuotaMinima && <p className="ma-alerta">ARCA no acepta cuotas de menos de {plata(ARCA.cuotaMinima)}: con este monto tenés que elegir menos cuotas.</p>}
            <div className="ma-scroll" style={{ marginTop: 10 }}>
              <table>
                <thead><tr><th>Opción</th><th className="num">Tasa anual</th><th className="num">Resultado de invertir el IVA y pagar las cuotas</th></tr></thead>
                <tbody>
                  <tr className="ma-fila-total"><th scope="row">Lo que cobra ARCA</th><td className="num">{porciento(costo)}</td><td className="num" /></tr>
                  {r.inversiones.map((x) => (
                    <tr key={x.inv}><th scope="row">{NOMBRE[x.inv]}</th><td className="num">{porciento(x.anual)}</td><td className="num"><Resultado v={x.resultadoPlan} /></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="ma-conclusion">
              {ganan.length === 0
                ? <><b>{diferido === 'si' ? 'Al llegar el vencimiento diferido, conviene pagar el IVA.' : 'Con estas tasas, conviene pagar el IVA.'}</b> Ninguna de las tres inversiones rinde lo que cobra ARCA por financiarte.</>
                : <><b>Con estas tasas, {ganan.join(' y ')} rinde{ganan.length > 1 ? 'n' : ''} más de lo que cobra ARCA.</b> {ganan.includes(NOMBRE.spy) ? 'Tené en cuenta que el SPY500 puede bajar y no asegura ese rendimiento.' : 'Revisá que la tasa se mantenga durante todo el plan.'}</>}
            </p>
            <p className="ma-bajo" style={{ marginTop: 10 }}>Las tasas anuales son efectivas: incluyen la reinversión de los intereses. La de ARCA equivale a {porciento(tasas.arca * 12)} nominal anual.</p>
          </>
        )}
      </div>
    </div>
  );
}
