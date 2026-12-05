import { Inicio } from './Institucional';

// Las cotizaciones y titulares se vuelven a consultar cada 10 minutos.
export const revalidate = 600;

export default function Pagina() {
  return <Inicio />;
}
