import { useEffect, useState } from 'react';
import Modal from './Modal';
import { getVocerias, enviarPostulacion } from '../services/api';

const VACIO = { cedula: '', id_voceria: '', motivo: '' };

export default function PostulacionForm({ onClose }) {
  const [vocerias, setVocerias] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState('');
  const [enviada, setEnviada] = useState(false);

  useEffect(() => { getVocerias().then(setVocerias); }, []);

  const cambiar = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setError('');
    const r = await enviarPostulacion(form);
    if (r.ok) setEnviada(true);
    else setError(r.error || 'No se pudo enviar');
  }

  return (
    <Modal titulo="Postularme a una vocería" onClose={onClose}>
      {enviada ? (
        <div className="voc-ok">
          Postulación enviada ✔<br />
          <small>
            Para saber si fue aprobada, usa el botón “Consultar mi postulación”
            con tu cédula.
          </small>
        </div>
      ) : (
        <form className="modal-form" onSubmit={enviar}>
          <input name="cedula" value={form.cedula} onChange={cambiar}
                 placeholder="Tu cédula (debes estar en el censo)" required />
          <select name="id_voceria" value={form.id_voceria} onChange={cambiar} required>
            <option value="">¿A qué vocería te postulas?</option>
            {vocerias.map(v => (
              <option key={v.id_voceria} value={v.id_voceria}>{v.nombre}</option>
            ))}
          </select>
          <textarea name="motivo" rows="3" value={form.motivo} onChange={cambiar}
                    placeholder="¿Por qué quieres ser vocero?" required />
          {error && <span className="modal-error">{error}</span>}
          <button type="submit">Enviar postulación</button>
        </form>
      )}
    </Modal>
  );
}