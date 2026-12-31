'use client';
import { useState } from 'react';
import { RG830 } from '@/core/microapps/parametros';
import { retencionRg830, TOPE_MONOTRIBUTO, type Concepto, type Condicion } from '@/core/microapps/calculos';
import { plata, porciento, valorCampo } from '@/core/microapps/numeros';
import { Ejemplo, Importe, Opciones, Vacio } from '../Campos';

type Iva = '0' | '0.21' | '0.105';
const CONCEPTOS = Object.entries(RG830.conceptos).map(([v, c]) => ({ v: v as Concepto, texto: c.nombre }));

export default function Retencion() {
  const [concepto, setConcepto] = useState<Concepto>('bienes');
  const [condicion, setCondicion] = useState<Condicion>('inscripto');
  const [texto, setTexto] = useState('');
  const [iva, setIva] = useState<Iva>('0');
  const [previos, setPrevios] = useState('');
  const [retenido, setRetenido] = useState('');
  const monto = valorCampo(texto) ?? 0;
  const neto = monto / (1 + Number(iva));
  const total = monto;
  const c = RG830.conceptos[concepto];
  const pagosPrevios = condicion === 'inscripto' ? valorCampo(previos) ?? 0 : 0;
  const retenidoPrevio = condicion === 'inscripto' ? valorCampo(retenido) ?? 0 : 0;
  const r = retencionRg830({ neto, concepto, condicion, pagosPrevios, retenidoPrevio });

  return (
    <div className="ma-dos">
      <div className="ma-form">
        <Opciones titulo="¿Qué estás pagando?" nombre="concepto" valor={concepto} cambiar={setConcepto} opciones={CONCEPTOS} />
        <Importe titulo="Monto de la factura" texto={texto} cambiar={setTexto} />
        <Opciones titulo="Ese monto…" nombre="iva" valor={iva} cambiar={setIva} opciones={[{ v: '0', texto: 'No tiene IVA' }, { v: '0.21', texto: 'Incluye IVA 21 %' }, { v: '0.105', texto: 'Incluye IVA 10,5 %' }]} />
        <label className="ma-campo">
          <span>Condición del proveedor en Ganancias</span>
          <select value={condicion} onChange={(e) => setCondicion(e.target.value as Condicion)}>
            <option value="inscripto">Inscripto</option>
            <option value="persona">No inscripto: persona</option>
            <option value="sociedad">No inscripto: sociedad</option>
            <option value="monotributo">Monotributista</option>
          </select>
        </label>
        {condicion === 'inscripto' && (
          <details>
            <summary>¿Ya le pagaste este mes?</summary>
            <div className="ma-ajustes">
              <Importe titulo="Pagos anteriores del mes, sin IVA" ayuda="Mismo proveedor y mismo concepto." texto={previos} cambiar={setPrevios} />
              <Importe titulo="Retenciones que ya le hiciste" texto={retenido} cambiar={setRetenido} />
            </div>
          </details>
        )}
        {!monto && <Ejemplo usar={() => { setTexto('1.210.000'); setIva('0.21'); }} />}
      </div>
      <div className="ma-resultado" aria-live="polite">
        {!monto ? <Vacio>Poné el monto de la factura para calcular la retención.</Vacio> : (
          <>
            <div className="ma-total">
              <span>{r.retencion ? 'Retención de Ganancias a practicar' : 'No corresponde retener'}</span>
              <b>{plata(r.retencion, 2)}</b>
              <p>
                {r.retencion > 0 && <>Le pagás al proveedor {plata(total - r.retencion, 2)}, si no corresponden otras retenciones.</>}
                {r.motivo === 'minimo' && <>El monto no supera el mínimo no sujeto a retención de {plata(r.minimo)}.</>}
                {r.motivo === 'piso' && <>El cálculo da {plata(r.calculada, 2)}, menos que la retención mínima de {plata(condicion === 'inscripto' ? RG830.retencionMinima : c.retencionMinimaNoInscripto)}.</>}
                {r.motivo === 'monotributo' && <>Los monotributistas están fuera de este régimen. Pedile la constancia y controlá cuánto le pagaste en los últimos 12 meses: si pasa el tope máximo del monotributo ({plata(TOPE_MONOTRIBUTO * 12)}), hay que retenerle 35 % de Ganancias y 21 % de IVA (RG 2616).</>}
              </p>
            </div>
            {r.motivo !== 'monotributo' && (
              <>
                <h2>Cómo se calcula</h2>
                <div className="ma-scroll" style={{ marginTop: 10 }}>
                  <table><tbody>
                    <tr><th scope="row">Monto sin IVA</th><td className="num">{plata(neto, 2)}</td></tr>
                    {pagosPrevios > 0 && <tr><th scope="row">Pagos anteriores del mes</th><td className="num">{plata(pagosPrevios, 2)}</td></tr>}
                    <tr><th scope="row">Mínimo no sujeto a retención{condicion !== 'inscripto' && <small>No se aplica a proveedores no inscriptos</small>}</th><td className="num">{plata(-r.minimo, 2)}</td></tr>
                    <tr><th scope="row">Base de cálculo</th><td className="num">{plata(r.base, 2)}</td></tr>
                    <tr><th scope="row">Alícuota</th><td className="num">{porciento(r.alicuota, 0)}</td></tr>
                    {retenidoPrevio > 0 && <tr><th scope="row">Retenciones ya hechas en el mes</th><td className="num">{plata(-retenidoPrevio, 2)}</td></tr>}
                    <tr className="ma-fila-total"><th scope="row">Retención</th><td className="num">{plata(r.retencion, 2)}</td></tr>
                  </tbody></table>
                </div>
              </>
            )}
            {concepto === 'alquileres' && r.motivo !== 'monotributo' && condicion !== 'sociedad' && (
              <p className="ma-alerta">Si el dueño es una persona (no una sociedad) y el inmueble se alquila como vivienda única, familiar y permanente de quien lo habita, la renta está exenta de Ganancias desde 2026. Consultanos antes de retener.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
