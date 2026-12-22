import { DIAGNOSTICO } from '@/core/estudio';
import Diagnostico from './Diagnostico';

export const metadata = {
  title: 'Diagnóstico Fiscal · GFPA Consultores',
  description: 'Respondé unas preguntas breves y enviá tu diagnóstico fiscal inicial a GFPA Consultores por WhatsApp. Es simple, confidencial y sin compromiso.',
};

export default function Pagina() {
  const { cierre } = DIAGNOSTICO;
  return (
    <div className="inst diag">
      <Diagnostico />
      <section className="diag-cierre">
        <div className="inst-ancho">
          <p>{cierre.frase}</p>
          <div><b>{cierre.firma}</b><span>{cierre.lema}</span></div>
        </div>
      </section>
    </div>
  );
}
