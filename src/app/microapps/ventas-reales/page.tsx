import { nombreMes } from '@/core/microapps/numeros';
import { ipcUltimos12 } from '@/lib/microapps';
import Marco, { tituloApp } from '../Marco';
import VentasReales from './VentasReales';

export const revalidate = 3600;
export const metadata = tituloApp('ventas-reales');

export default async function Pagina() {
  const { ipc, respaldo } = await ipcUltimos12();
  const ultimo = nombreMes(ipc[11].mes).toLowerCase();
  return (
    <Marco id="ventas-reales" notas={[
      `Moneda homogénea de ${ultimo}, el último mes con inflación publicada. Cada venta se multiplica por el IPC de ese mes dividido el IPC del mes de la venta.`,
      'Índice: IPC nivel general nacional del INDEC (datos.gob.ar y ArgentinaDatos). Se actualiza solo cuando sale el dato nuevo.',
      'Para que la comparación sea válida, cargá todos los meses con el mismo criterio: siempre sin IVA o siempre con IVA.',
      ...(respaldo ? ['En este momento no pudimos consultar el índice actualizado: usamos el último guardado.'] : []),
    ]}>
      <VentasReales ipc={ipc} />
    </Marco>
  );
}
