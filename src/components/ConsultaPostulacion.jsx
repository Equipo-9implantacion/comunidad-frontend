import { useState } from 'react';
import Modal from './Modal';
import { consultarPostulacion } from '../services/api';

const fecha = f => {
  const [y, m, d] = String(f).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
};

export default function ConsultaPostulacion({ onClose }) {
  const [cedula, setCedula] = useState('');
  const [res, setRes] = useState(null);

  async function buscar(e) {
    e.preventDefault();
    const r = await consultarPostulacion(cedula);
    setRes(Array.isArray(r) ? r : []);
  }

  return (
    <Modal titulo="Consultar mi postulación" onClose={onClose}>
      <form className="modal-form" onSubmit={buscar}>
        <input value={cedula} onChange={e => setCedula(e.target.value)}
               placeholder="Tu cédula" required />
        <button type="submit">Consultar</button>
      </form>

      {res && res.length === 0 && (
        <p className="post-nada">No hay postulaciones con esa cédula.</p>
      )}

      {res && res.map((p, i) => (
        <div key={i} className={`post-estado ${p.estado}`}>
          {p.estado === 'pendiente' && (
            <>⏳ <strong>En revisión</strong><br />
              Tu postulación a {p.voceria} está pendiente.</>
          )}
          {p.estado === 'aprobada' && (
            <>✅ <strong>¡Aprobada!</strong><br />
              Fuiste aceptado en la vocería de {p.voceria}. Acércate al
              administrador para recibir tu usuario y tu clave temporal.</>
          )}
          {p.estado === 'rechazada' && (
            <>❌ <strong>No aprobada</strong><br />
              Tu postulación a {p.voceria} no fue aprobada.
              {p.respuesta && <><br />Motivo: {p.respuesta}</>}</>
          )}
          <small>Enviada el {fecha(p.fecha)}</small>
        </div>
      ))}
    </Modal>
  );
}
