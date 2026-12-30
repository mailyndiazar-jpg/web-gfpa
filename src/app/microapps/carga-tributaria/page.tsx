import { CARGA } from '@/core/microapps/parametros';
import Marco, { tituloApp } from '../Marco';
import Carga from './Carga';

export const metadata = tituloApp('carga-tributaria');

export default function Pagina() {
  return (
    <Marco id="carga-tributaria" notas={[
      `Normas y valores: ${CARGA.vigencia}`,
      'IVA a pagar: el de la venta menos el de tus costos, que se toman con IVA del 21 %. Si vendés sin IVA, el de tus costos pasa a ser un gasto.',
      'Ingresos Brutos y la tasa municipal se calculan sobre la venta sin IVA. Sus alícuotas dependen de la provincia, el municipio y la actividad: las que ves son de referencia.',
      'Cargas sociales: contribuciones patronales de una PyME (18 %), obra social (6 %) y ART (3 % de referencia), sin detracción ni aguinaldo. Para un empleado puntual usá la MicroApp de Costo salarial.',
      'Ganancias: se aplica sobre lo que queda después de costos, sueldos y los demás impuestos. No contempla deducciones personales, retenciones, percepciones ni el impuesto al cheque.',
    ]}>
      <Carga />
    </Marco>
  );
}
