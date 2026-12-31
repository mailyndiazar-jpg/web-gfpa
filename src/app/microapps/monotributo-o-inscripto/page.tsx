import { AUTONOMOS, GANANCIAS_PERSONAS, MONOTRIBUTO } from '@/core/microapps/parametros';
import { plata } from '@/core/microapps/numeros';
import Marco, { tituloApp } from '../Marco';
import Regimenes from './Regimenes';

export const metadata = tituloApp('monotributo-o-inscripto');

export default function Pagina() {
  return (
    <Marco id="monotributo-o-inscripto" notas={[
      `Valores: ${MONOTRIBUTO.vigencia}; ${AUTONOMOS.vigencia}; ${GANANCIAS_PERSONAS.vigencia}. Revisado el 31/12/2026.`,
      'La comparación mantiene tu precio final: como inscripto, el IVA sale de lo que hoy cobrás. Si tus clientes son inscriptos y descuentan el IVA, pasarte te puede convenir antes.',
      'Las compras son las que tienen factura A, con IVA del 21 %. Ganancias es para una persona sin cargas de familia, y no resta sueldos, alquiler ni otros gastos.',
      `La categoría se calcula solo por facturación. ARCA también mira la superficie, la energía y el alquiler del local, y para bienes un precio máximo de ${plata(MONOTRIBUTO.precioUnitario, 2)} por unidad.`,
      'Compras y gastos: si en 12 meses llegan al 40 % (servicios) o al 80 % (productos) del tope de la categoría K, ARCA te excluye del monotributo. La calculadora lo controla con las compras que cargás; sumá también tus otros gastos de la actividad.',
      'La cuota del monotributo incluye obra social; el aporte de autónomos no. Ingresos Brutos queda afuera de los dos lados.',
    ]}>
      <Regimenes />
    </Marco>
  );
}
