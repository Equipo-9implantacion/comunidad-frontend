import { useEffect, useState } from 'react';
import Header from '../../components/Header';
import BarraVocerias from '../../components/BarraVocerias';
import TarjetaComunicado from '../../components/TarjetaComunicado';
import PostulacionForm from '../../components/PostulacionForm';
import ConsultaPostulacion from '../../components/ConsultaPostulacion';
import Modal from '../../components/Modal';
import { getVocerias, getComunicados, getAvisos } from '../../services/api';
import './Inicio.css';

function leerCerrados() {
  try {
    return JSON.parse(localStorage.getItem('avisosCerrados')) || [];
  } catch {
    return [];
  }
}

const fecha = f => new Date(f).toLocaleDateString('es-VE', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

export default function Inicio() {
  const [vocerias, setVocerias] = useState([]);
  const [comunicados, setComunicados] = useState([]);
  const [avisos, setAvisos] = useState([]);
  const [cerrados, setCerrados] = useState(leerCerrados);
  const [activa, setActiva] = useState(null);
  const [modal, setModal] = useState(null); // 'postular' | 'consultar'
  const [detalle, setDetalle] = useState(null);

  useEffect(() => {
    getVocerias().then(setVocerias);
    getAvisos().then(d => Array.isArray(d) && setAvisos(d));
  }, []);

  useEffect(() => {
    getComunicados(activa).then(setComunicados);
  }, [activa]);

  function cerrarAviso(id) {
    const nuevos = [...cerrados, id];
    setCerrados(nuevos);
    try {
      localStorage.setItem('avisosCerrados', JSON.stringify(nuevos));
    } catch { /* si el navegador no deja guardar, solo se oculta ahora */ }
  }

  const visibles = avisos.filter(a => !cerrados.includes(a.id_comunicado));

  return (
    <div className="pantalla">
      <Header />

      {visibles.length > 0 && (
        <div className="avisos">
          {visibles.map(a => (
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
              <button className="aviso-cerrar" title="Cerrar aviso"
                      onClick={() => cerrarAviso(a.id_comunicado)}>✕</button>
            </div>
          ))}
        </div>
      )}

      <BarraVocerias vocerias={vocerias} activa={activa} onSelect={setActiva} />

      <div className="pub-acciones">
        <button onClick={() => setModal('postular')}>Postularme a una vocería</button>
        <button className="sec" onClick={() => setModal('consultar')}>
          Consultar mi postulación
        </button>
      </div>

      <h2 className="titulo">NUEVA INFORMACIÓN</h2>
      <section className="tarjetas">
        {comunicados.map(c => (
          <TarjetaComunicado key={c.id_comunicado} comunicado={c}
                             onClick={() => setDetalle(c)} />
        ))}
      </section>

      {detalle && (
        <Modal titulo={detalle.titulo} onClose={() => setDetalle(null)}>
          <div className="pub-detalle">
            <div className="pub-detalle-tags">
              <span className="pub-tag">{detalle.voceria}</span>
              {detalle.urgente && <span className="pub-tag rojo">⚠ Urgente</span>}
            </div>
            <p className="pub-detalle-texto">{detalle.contenido}</p>
            <div className="pub-detalle-fecha">
              📅 {detalle.fecha_actividad
                ? fecha(detalle.fecha_actividad)
                : 'Sin fecha definida'}
            </div>
          </div>
        </Modal>
      )}

      {modal === 'postular' && <PostulacionForm onClose={() => setModal(null)} />}
      {modal === 'consultar' && <ConsultaPostulacion onClose={() => setModal(null)} />}
    </div>
  );
}