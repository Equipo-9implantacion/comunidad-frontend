import { useEffect, useState } from 'react';
import Header from '../../components/Header';
import BarraVocerias from '../../components/BarraVocerias';
import TarjetaComunicado from '../../components/TarjetaComunicado';
import { getVocerias, getComunicados, getAvisos } from '../../services/api';
import './Inicio.css';

export default function Inicio() {
  const [vocerias, setVocerias] = useState([]);
  const [comunicados, setComunicados] = useState([]);
  const [avisos, setAvisos] = useState([]);
  const [activa, setActiva] = useState(null);

  useEffect(() => {
    getVocerias().then(setVocerias);
    getAvisos().then(d => Array.isArray(d) && setAvisos(d));
  }, []);

  useEffect(() => {
    getComunicados(activa).then(setComunicados);
  }, [activa]);

  return (
    <div className="pantalla">
      <Header />

      {avisos.length > 0 && (
        <div className="avisos">
          {avisos.map(a => (
            <div key={a.id_comunicado} className="aviso">
              <span className="aviso-icono">⚠</span>
              <div>
                <strong>{a.titulo}</strong>
                <p>{a.contenido}</p>
                <small>
                  {a.voceria}
                  {a.fecha_actividad &&
                    ` · ${new Date(a.fecha_actividad).toLocaleDateString('es-VE')}`}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}

      <BarraVocerias vocerias={vocerias} activa={activa} onSelect={setActiva} />
      <h2 className="titulo">NUEVA INFORMACIÓN</h2>
      <section className="tarjetas">
        {comunicados.map(c => (
          <TarjetaComunicado key={c.id_comunicado} comunicado={c} />
        ))}
      </section>
    </div>
  );
}