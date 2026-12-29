import { RG830 } from '@/core/microapps/parametros';
import Marco, { tituloApp } from '../Marco';
import Retencion from './Retencion';

export const metadata = tituloApp('retencion-ganancias');

export default function Pagina() {
  return (
    <Marco id="retencion-ganancias" notas={[
      `Norma: ${RG830.vigencia}`,
      'El mínimo no sujeto a retención se aplica una sola vez por mes, por proveedor y por concepto: por eso se suman los pagos anteriores del mes.',
      'La retención se practica al momento del pago. Antes de retener, verificá la condición del proveedor y si tiene un certificado de exclusión.',
      'No incluye honorarios de profesiones liberales, comisiones, transporte de carga ni otros conceptos con reglas propias.',
    ]}>
      <Retencion />
    </Marco>
  );
}
