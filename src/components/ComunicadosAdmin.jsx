import { useEffect, useState } from 'react';
import {
  getVocerias, getMisComunicados, crearComunicado, borrarComunicado,
} from '../services/api';

const VACIO = {
  titulo: '', contenido: '', fecha_actividad: '', id_voceria: '', urgente: false,
};

export default function ComunicadosAdmin() {
  const rol = localStorage.getItem('rol');
  const [lista, setLista] = useState([]);
  const [vocerias, setVocerias] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [msg, setMsg] = useState('');

  const hoy = new Date().toLocaleDateString('en-CA'); // AAAA-MM-DD

  const cargar = () => getMisComunicados().then(d => Array.isArray(d) && setLista(d));

  useEffect(() => {
    cargar();
    if (rol === 'administrador') getVocerias().then(setVocerias);
  }, []);

  const cambiar = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function publicar(e) {
    e.preventDefault();
    setMsg('');
    const r = await crearComunicado(form);
    if (r.ok) {
      setForm(VACIO);
      setMsg('Publicado ✔');
      cargar();
    } else {
      setMsg(r.error || 'No se pudo publicar');
    }
  }

  async function borrar(id) {
    if (!window.confirm('¿Borrar este comunicado?')) return;
    await borrarComunicado(id);
    cargar();
  }

  return (
    <div>
      <form className="com-form" onSubmit={publicar}>
        <h3>Nuevo comunicado</h3>

        {rol === 'administrador' && (
          <select name="id_voceria" value={form.id_voceria} onChange={cambiar} required>
            <option value="">Elige la vocería</option>
            {vocerias.map(v => (
              <option key={v.id_voceria} value={v.id_voceria}>{v.nombre}</option>
            ))}
          </select>
        )}

        <input name="titulo" value={form.titulo} onChange={cambiar}
               placeholder="Título (ej: Llegada del gas)" required />
        <textarea name="contenido" value={form.contenido} onChange={cambiar}
                  placeholder="Detalles del aviso" rows="3" required />

        <label>Día de la actividad</label>
        <input type="date" name="fecha_actividad" value={form.fecha_actividad}
               min={form.urgente ? hoy : undefined}
               onChange={cambiar} required />

        <label className="com-check">
          <input type="checkbox" checked={form.urgente}
                 onChange={e => setForm({ ...form, urgente: e.target.checked })} />
          ⚠ Evento especial (urgente): se muestra destacado en la página de inicio
        </label>

        <button type="submit">Publicar</button>
        {msg && <span className="com-msg">{msg}</span>}
      </form>

      <h3>Publicados</h3>
      <div className="com-lista">
        {lista.length === 0 && <p>Todavía no hay comunicados.</p>}
        {lista.map(c => (
          <div key={c.id_comunicado} className="com-item">
            <div>
              <span>
                <span className="com-tag">{c.voceria}</span>
                {c.urgente && <span className="com-tag tag-rojo">⚠ Urgente</span>}
              </span>
              <strong>{c.titulo}</strong>
              <small>
                {c.fecha_actividad
                  ? new Date(c.fecha_actividad).toLocaleDateString('es-VE')
                  : 'Sin fecha'}
              </small>
            </div>
            <button onClick={() => borrar(c.id_comunicado)}>Borrar</button>
          </div>
        ))}
      </div>
    </div>
  );
}