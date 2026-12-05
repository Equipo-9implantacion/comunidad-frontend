import { useEffect, useState } from 'react';
import Modal from './Modal';
import { cambiarMiClave, getUsuarios, restablecerClave } from '../services/api';

const ICONOS = { gas: '🔥', comida: '🍞', salud: '🩺', deporte: '⚽' };
const icono = nombre => ICONOS[String(nombre || '').toLowerCase()] || '👤';
const VACIO = { actual: '', nueva: '', repetir: '' };

export default function MiCuenta() {
  const rol = localStorage.getItem('rol');

  const [form, setForm] = useState(VACIO);
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);
  const cambiar = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function guardar(e) {
    e.preventDefault();
    setMsg('');
    setOk(false);
    if (form.nueva !== form.repetir) return setMsg('Las claves nuevas no coinciden');
    const r = await cambiarMiClave(form.actual, form.nueva);
    if (r.ok) {
      setForm(VACIO);
      setOk(true);
      setMsg('Clave actualizada ✔');
    } else {
      setMsg(r.error || 'No se pudo cambiar');
    }
  }

  const [voceros, setVoceros] = useState([]);
  const [sel, setSel] = useState(null);
  const [nueva, setNueva] = useState('');
  const [errorV, setErrorV] = useState('');
  const [guardada, setGuardada] = useState('');

  useEffect(() => {
    if (rol !== 'administrador') return;
    getUsuarios().then(d => Array.isArray(d) && setVoceros(d.filter(u => u.rol === 'vocero')));
  }, []);

  function abrir(u) {
    setSel(u);
    setNueva('');
    setErrorV('');
    setGuardada('');
  }

  async function restablecer(e) {
    e.preventDefault();
    setErrorV('');
    const r = await restablecerClave(sel.id_usuario, nueva);
    if (r.ok) {
      setGuardada(nueva);
      setNueva('');
    } else {
      setErrorV(r.error || 'No se pudo cambiar');
    }
  }

  return (
    <div>
      <form className="com-form" onSubmit={guardar}>
        <h3>Cambiar mi contraseña</h3>
        <input type="password" name="actual" value={form.actual} onChange={cambiar}
               placeholder="Clave actual" required />
        <input type="password" name="nueva" value={form.nueva} onChange={cambiar}
               placeholder="Clave nueva (mínimo 4 caracteres)" required />
        <input type="password" name="repetir" value={form.repetir} onChange={cambiar}
               placeholder="Repite la clave nueva" required />
        <button type="submit">Guardar clave</button>
        {msg && <span className={ok ? 'com-msg' : 'modal-error'}>{msg}</span>}
      </form>

      {rol === 'administrador' && (
        <>
          <h3>Voceros</h3>
          <p className="vacio-izq">Toca una ventanita para ver su información o ponerle una clave nueva.</p>
          <div className="voc-grid">
            {voceros.length === 0 && <p>No hay voceros creados.</p>}
            {voceros.map(u => (
              <button key={u.id_usuario}
                      className={`voc-card ${u.activo ? '' : 'inactivo'}`}
                      onClick={() => abrir(u)}>
                <span className="voc-icono">{icono(u.voceria)}</span>
                <strong>{u.voceria || 'Sin vocería'}</strong>
                <small>{u.usuario}</small>
              </button>
            ))}
          </div>
        </>
      )}

      {sel && (
        <Modal titulo={`${icono(sel.voceria)} ${sel.voceria || 'Vocero'}`} onClose={() => setSel(null)}>
          <div className="voc-info">
            <div><span>Usuario</span><strong>{sel.usuario}</strong></div>
            <div><span>Vocería</span><strong>{sel.voceria || '—'}</strong></div>
            <div><span>Calle</span><strong>{sel.calle || '—'}</strong></div>
            <div><span>Estado</span><strong>{sel.activo ? 'Activo' : 'Desactivado'}</strong></div>
            <div><span>Clave</span><strong>••••••••</strong></div>
          </div>
          <p className="voc-nota">
            La clave se guarda cifrada y no se puede ver, pero puedes ponerle una nueva.
          </p>

          <form className="modal-form" onSubmit={restablecer}>
            <input type="text" value={nueva} onChange={e => setNueva(e.target.value)}
                   placeholder="Clave nueva (mínimo 4 caracteres)" required />
            {errorV && <span className="modal-error">{errorV}</span>}
            {guardada && (
              <div className="voc-ok">
                Clave actualizada ✔<br />
                Nueva clave: <strong>{guardada}</strong><br />
                <small>Anótala y entrégasela al vocero. No se vuelve a mostrar.</small>
              </div>
            )}
            <button type="submit">Poner clave nueva</button>
          </form>
        </Modal>
      )}
    </div>
  );
}