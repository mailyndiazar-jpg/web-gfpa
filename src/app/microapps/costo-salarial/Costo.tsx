'use client';
import { useState } from 'react';
import { SUELDOS } from '@/core/microapps/parametros';
import { costoSalarial, NETO_CON_GANANCIAS } from '@/core/microapps/calculos';
import { plata, porciento, valorCampo } from '@/core/microapps/numeros';
import { Ejemplo, Importe, Opciones, Porcentaje, Vacio } from '../Campos';

export default function Costo() {
  const [texto, setTexto] = useState('');
  const [empresa, setEmpresa] = useState<'pyme' | 'grande'>('pyme');
  const [art, setArt] = useState(SUELDOS.art);
  const [sindicato, setSindicato] = useState(0);
  const neto = valorCampo(texto) ?? 0;
  const r = costoSalarial({ neto, pyme: empresa === 'pyme', art, sindicato: Math.min(sindicato, 0.2) });
  const contribucion = empresa === 'pyme' ? SUELDOS.contribucionPyme : SUELDOS.contribucionGrande;

  return (
    <div className="ma-dos">
      <div className="ma-form">
        <Importe titulo="Sueldo en mano, por mes" ayuda="Lo que recibe la persona, sin contar el aguinaldo." texto={texto} cambiar={setTexto} />
        <Opciones titulo="Tu empresa es…" nombre="empresa" valor={empresa} cambiar={setEmpresa} opciones={[{ v: 'pyme', texto: 'PyME' }, { v: 'grande', texto: 'Grande, de comercio o servicios' }]} />
        <details>
          <summary>Ajustar ART y sindicato</summary>
          <div className="ma-ajustes">
            <Porcentaje titulo="Alícuota de ART" ayuda="Está en tu contrato de ART o en el F.931." valor={art} cambiar={setArt} />
            <Porcentaje titulo="Descuento sindical al empleado" ayuda="Si el convenio lo tiene. Suele ser de 2 % a 3 %." valor={sindicato} cambiar={setSindicato} />
          </div>
        </details>
        {!neto && <Ejemplo usar={() => setTexto('1.500.000')} />}
      </div>
      <div className="ma-resultado" aria-live="polite">
        {!neto ? <Vacio>Poné el sueldo en mano para ver el costo total de la empresa.</Vacio> : (
          <>
            <div className="ma-total">
              <span>Costo mensual para la empresa, con aguinaldo</span>
              <b>{plata(r.total)}</b>
              <p>Por cada $ 100 que recibe la persona, la empresa gasta {plata(r.porPeso * 100)}. En el año son {plata(r.anual)}.</p>
            </div>
            <div className="ma-scroll">
              <table><tbody>
                <tr><th scope="row">Sueldo en mano</th><td className="num">{plata(neto)}</td></tr>
                <tr><th scope="row">Aportes del empleado<small>Jubilación 11 %, PAMI 3 % y obra social 3 %</small></th><td className="num">{plata(r.aportes)}</td></tr>
                {r.sindicato > 0 && <tr><th scope="row">Descuento sindical</th><td className="num">{plata(r.sindicato)}</td></tr>}
                <tr className="ma-fila-total"><th scope="row">Sueldo bruto</th><td className="num">{plata(r.bruto)}</td></tr>
                <tr><th scope="row">Contribuciones patronales<small>{porciento(contribucion)} del bruto, menos la detracción</small></th><td className="num">{plata(r.contribuciones)}</td></tr>
                <tr><th scope="row">Obra social<small>{porciento(SUELDOS.obraSocial, 0)} a cargo de la empresa</small></th><td className="num">{plata(r.obraSocial)}</td></tr>
                <tr><th scope="row">ART<small>{porciento(art, 2)} más {plata(SUELDOS.artFijo)} fijos</small></th><td className="num">{plata(r.art)}</td></tr>
                <tr><th scope="row">Seguro de vida obligatorio</th><td className="num">{plata(r.seguroVida)}</td></tr>
                <tr className="ma-fila-total"><th scope="row">Costo de un mes sin aguinaldo</th><td className="num">{plata(r.mensual)}</td></tr>
                <tr><th scope="row">Aguinaldo y sus cargas<small>La doceava parte de cada mes</small></th><td className="num">{plata(r.aguinaldo)}</td></tr>
                <tr className="ma-fila-total"><th scope="row">Costo mensual total</th><td className="num">{plata(r.total)}</td></tr>
              </tbody></table>
            </div>
            {neto >= NETO_CON_GANANCIAS && <p className="ma-alerta">Desde unos {plata(Math.floor(NETO_CON_GANANCIAS / 1e5) * 1e5)} en mano, a la persona le pueden retener Ganancias según sus cargas de familia y deducciones. En ese caso el bruto y el costo son más altos que los que ves acá.</p>}
          </>
        )}
      </div>
    </div>
  );
}
