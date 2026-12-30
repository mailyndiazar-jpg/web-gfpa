import { ARCA, RESPALDO_FECHA } from '@/core/microapps/parametros';
import { tasasIniciales } from '@/core/microapps/calculos';
import { tasasDelDia } from '@/lib/microapps';
import Marco, { tituloApp } from '../Marco';
import Iva from './Iva';

export const revalidate = 3600;
export const metadata = tituloApp('iva');

export default async function Pagina() {
  const { tasas, respaldo } = await tasasDelDia();
  return (
    <Marco id="iva" notas={[
      'IVA diferido: Ley 27.264 y RG 3945/2016. La declaración jurada se presenta todos los meses; el pago pasa al vencimiento del segundo mes siguiente, unos 60 días después. Se puede perder si vence el certificado o hay incumplimientos.',
      'Plazo fijo: tasa de Banco Nación a 60 días para empresas, por canal electrónico (Nación Empresa 24 y BNA+ Empresas). FIMA: Fima Premium Clase A, el fondo de rescate inmediato, según su rendimiento de los últimos 30 días.',
      'SPY500: rendimiento de los últimos 12 meses medido en pesos (precio del SPY con dividendos y dólar MEP). Es renta variable: puede perder valor, y lo que rindió no asegura lo que va a rendir.',
      `ARCA: ${ARCA.vigencia} La cantidad de cuotas y el pago a cuenta dependen del tamaño de la empresa y de su perfil de cumplimiento. La cuenta supone que financiás el total, sin pago a cuenta.`,
      'Los rendimientos son antes de impuestos y comisiones. No es una recomendación de inversión.',
      ...(respaldo.length ? [`En este momento no pudimos actualizar: ${respaldo.join(', ')}. Usamos la tasa de ${RESPALDO_FECHA}.`] : []),
    ]}>
      <Iva iniciales={tasasIniciales(tasas)} />
    </Marco>
  );
}
