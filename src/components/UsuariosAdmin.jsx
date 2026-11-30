import { useEffect, useState } from 'react';
import {
  getVocerias, getUsuarios, crearUsuario, cambiarActivo, cambiarVoceria,
} from '../services/api';

const VACIO = { usuario: '', clave: '', rol: 'vocero', id_voceria: '' };

export default function UsuariosAdmin() {
  const [lista, setLista] = useState([]);
  const [vocerias, setVocerias] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [msg, setMsg] = useState('');

  const cargar = () => getUsuarios().then(d => Array.isArray(d) && setLista(d));

  useEffect(() => {
    cargar();
    getVocerias().then(setVocerias);
  }, []);

  const cambiar = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function crear(e) {
    e.preventDefault();
    setMsg('');
    const r = await crearUsuario(form);
    if (r.ok) {
      setForm(VACIO);
      setMsg('Usuario creado ✔');
      cargar();
    } else {
      setMsg(r.error || 'No se pudo crear');
    }
  }

  async function alternar(id) {
    const r = await cambiarActivo(id);
    if (r.error) setMsg(r.error);
    cargar();
  }

  async function reasignar(id, id_voceria) {
    const r = await cambiarVoceria(id, id_voceria);
    setMsg(r.ok ? 'Vocería actualizada ✔' : r.error || 'No se pudo cambiar');
    cargar();
  }

  return (
    <div>
      <form className="com-form" onSubmit={crear}>
        <h3>Nuevo usuario</h3>
        <input name="usuario" value={form.usuario} onChange={cambiar}
               placeholder="Usuario" required />
        <input type="password" name="clave" value={form.clave} onChange={cambiar}
               placeholder="Contraseña" required />
        <select name="rol" value={form.rol} onChange={cambiar}>
          <option value="vocero">Vocero</option>
          <option value="administrador">Administrador</option>
        </select>
        {form.rol === 'vocero' && (
          <select name="id_voceria" value={form.id_voceria} onChange={cambiar} required>
            <option value="">Elige su vocería</option>
            {vocerias.map(v => (
              <option key={v.id_voceria} value={v.id_voceria}>{v.nombre}</option>
            ))}
          </select>
        )}
        <button type="submit">Crear usuario</button>
        {msg && <span className="com-msg">{msg}</span>}
      </form>

      <h3>Usuarios</h3>
      <div className="com-lista">
        {lista.map(u => (
          <div key={u.id_usuario} className="com-item">
            <div>
              <span className="com-tag">{u.rol}</span>
              <strong>{u.usuario}</strong>
              {u.rol === 'vocero' ? (
                <select
                  value={u.id_voceria || ''}
                  onChange={e => reasignar(u.id_usuario, e.target.value)}
                >
                  {vocerias.map(v => (
                    <option key={v.id_voceria} value={v.id_voceria}>{v.nombre}</option>
                  ))}
                </select>
              ) : (
                <small>Ve todas las vocerías</small>
              )}
            </div>
            <button
              className={u.activo ? '' : 'btn-activar'}
              onClick={() => alternar(u.id_usuario)}
            >
              {u.activo ? 'Desactivar' : 'Activar'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}