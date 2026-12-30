import { ESTUDIO, MICROAPPS } from '@/core/estudio';
import { ultimoMesCerrado } from '@/core/microapps/calculos';
import { ipcPublicado } from '@/lib/microapps';
import Marco, { tituloApp } from '../Marco';
import VentasReales from './VentasReales';

export const revalidate = 3600;
export const metadata = tituloApp('ventas-reales');

export default async function Pagina() {
  const { ipc, respaldo } = await ipcPublicado();
  const inv = MICROAPPS.diagnosticoVentas;
  return (
    <Marco id="ventas-reales" cierre={false} notas={[
      'Los 12 meses avanzan solos: el día 1 se suma el mes que terminó y sale el más viejo.',
      'Moneda constante: cada venta se multiplica por el IPC del último mes dividido el IPC del mes de la venta. Índice: IPC nivel general nacional del INDEC (datos.gob.ar y ArgentinaDatos).',
      'El INDEC publica la inflación de cada mes a mediados del siguiente. Hasta entonces ese mes se estima repitiendo la última inflación publicada, y se corrige solo cuando sale el dato.',
      'Tendencia: la recta que mejor ajusta las ventas reales de los meses cargados. Si tu negocio es de temporada, parte de los cambios puede deberse a la época del año.',
      'Para que la comparación sea válida, cargá todos los meses con el mismo criterio: siempre sin IVA o siempre con IVA.',
      ...(respaldo ? ['En este momento no pudimos consultar el índice actualizado: usamos el último guardado.'] : []),
    ]}>
      <VentasReales publicado={ipc} cerradoServidor={ultimoMesCerrado(new Date())} />
      <div className="ma-invita">
        <div><b>{inv.titulo}</b><p>{inv.texto}</p></div>
        <a className="btn" href={`${ESTUDIO.whatsapp}?text=${encodeURIComponent(inv.mensaje)}`} target="_blank" rel="noopener noreferrer">{inv.boton}</a>
      </div>
    </Marco>
  );
}
