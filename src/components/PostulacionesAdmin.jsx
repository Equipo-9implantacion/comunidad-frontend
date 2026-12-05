import { useEffect, useState } from 'react';
import Modal from './Modal';
import {
  getPostulaciones, aprobarPostulacion, rechazarPostulacion,
} from '../services/api';

const fecha = f => {
  const [y, m, d] = String(f).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
};
const ETIQUETA = { pendiente: '⏳ Pendiente', aprobada: '✅ Aprobada', rechazada: '❌ Rechazada' };
const CLASE = { pendiente: 'est-pend', aprobada: 'est-ok', rechazada: 'est-no' };

export default function PostulacionesAdmin() {
  const [lista, setLista] = useState([]);
  const [soloPend, setSoloPend] = useState(true);
  const [rechazando, setRechazando] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [cred, setCred] = useState(null);
  const [error, setError] = useState('');

  const cargar = () => getPostulaciones().then(d => Array.isArray(d) && setLista(d));
  useEffect(() => { cargar(); }, []);

  async function aprobar(p) {
    if (!window.confirm(`¿Aprobar a ${p.nombres} como vocero de ${p.voceria}?`)) return;
    setError('');
    const r = await aprobarPostulacion(p.id_postulacion);
    if (r.ok) {
      setCred({ nombre: p.nombres, voceria: p.voceria, usuario: r.usuario, clave: r.clave });
      cargar();
    } else {
      setError(r.error || 'No se pudo aprobar');
    }
  }

  async function rechazar(e) {
    e.preventDefault();
    await rechazarPostulacion(rechazando.id_postulacion, motivo);
    setRechazando(null);
    setMotivo('');
    cargar();
  }

  const visibles = soloPend ? lista.filter(p => p.estado === 'pendiente') : lista;
  const pendientes = lista.filter(p => p.estado === 'pendiente').length;

  return (
    <div>
      <div className="pestanas">
        <button className={soloPend ? 'on' : ''} onClick={() => setSoloPend(true)}>
          Pendientes ({pendientes})
        </button>
        <button className={!soloPend ? 'on' : ''} onClick={() => setSoloPend(false)}>
          Todas ({lista.length})
        </button>
      </div>

      {error && <div className="modal-error" style={{ marginBottom: 12 }}>{error}</div>}

      <div className="com-lista">
        {visibles.length === 0 && <p className="vacio">No hay postulaciones.</p>}
        {visibles.map(p => (
          <div key={p.id_postulacion} className="com-item post-item">
            <div>
              <span>
                <span className="com-tag">{p.voceria || 'Sin vocería'}</span>
                <span className={`est ${CLASE[p.estado]}`}>{ETIQUETA[p.estado]}</span>
              </span>
              <strong>{p.nombres}</strong>
              <small>C.I. {p.cedula} · {p.calle} · Vivienda {p.vivienda}</small>
              <small>“{p.motivo}”</small>
              <small>Enviada el {fecha(p.fecha)}</small>
              {p.respuesta && <small>Motivo del rechazo: {p.respuesta}</small>}
            </div>
            {p.estado === 'pendiente' && (
              <div className="post-botones">
                <button className="b-aprobar" onClick={() => aprobar(p)}>Aprobar</button>
                <button onClick={() => setRechazando(p)}>Rechazar</button>
              </div>
            )}
          </div>
        ))}
      </div>

      {rechazando && (
        <Modal titulo={`Rechazar a ${rechazando.nombres}`} onClose={() => setRechazando(null)}>
          <form className="modal-form" onSubmit={rechazar}>
            <textarea rows="3" value={motivo} onChange={e => setMotivo(e.target.value)}
                      placeholder="Motivo (opcional, lo verá la persona al consultar)" />
            <button type="submit">Confirmar rechazo</button>
          </form>
        </Modal>
      )}

      {cred && (
        <Modal titulo="Vocero aprobado ✅" onClose={() => setCred(null)}>
          <div className="voc-info">
            <div><span>Nombre</span><strong>{cred.nombre}</strong></div>
            <div><span>Vocería</span><strong>{cred.voceria}</strong></div>
            <div><span>Usuario</span><strong>{cred.usuario}</strong></div>
            <div><span>Clave temporal</span><strong>{cred.clave}</strong></div>
          </div>
          <div className="voc-ok">
            Anota estos datos y entrégaselos en persona. <strong>No se vuelven a mostrar.</strong>{' '}
            El vocero puede cambiar la clave en <em>Mi cuenta</em>.
          </div>
        </Modal>
      )}
    </div>
  );
}