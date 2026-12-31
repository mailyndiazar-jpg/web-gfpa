import { SUELDOS } from '@/core/microapps/parametros';
import { plata } from '@/core/microapps/numeros';
import Marco, { tituloApp } from '../Marco';
import Costo from './Costo';

export const metadata = tituloApp('costo-salarial');

export default function Pagina() {
  return (
    <Marco id="costo-salarial" notas={[
      `Normas y valores: ${SUELDOS.vigencia}`,
      `Las contribuciones se calculan después de restar ${plata(SUELDOS.detraccion, 2)} por trabajador. El Fondo de Asistencia Laboral (FAL) ya está incluido en ellas: no suma costo en el régimen general. Con hasta 25 empleados, la empresa resta además $ 10.000 por mes en total, que acá no se cuentan.`,
      'La ART depende de tu actividad y de tu contrato: usamos 3 % como referencia y podés cambiarla. El aguinaldo se reparte en 12 meses.',
      'No contempla retención de Impuesto a las Ganancias, sumas no remunerativas, adicionales de convenio, plus vacacional ni indemnizaciones.',
      'Para altas nuevas puede haber contribuciones reducidas (RIFL); mientras dura ese beneficio, el FAL se paga aparte. Consultanos si tu caso aplica.',
    ]}>
      <Costo />
    </Marco>
  );
}
