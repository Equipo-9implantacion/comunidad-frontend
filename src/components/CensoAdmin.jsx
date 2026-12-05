import { useEffect, useState } from 'react';
import {
  getCalles, crearCalle, getViviendas, crearVivienda,
  getHabitantes, crearHabitante,
} from '../services/api';

function partes(f) {
  const [y, m, d] = String(f).slice(0, 10).split('-').map(Number);
  return { y, m, d };
}
function edad(f) {
  const { y, m, d } = partes(f);
  const h = new Date();
  let e = h.getFullYear() - y;
  if (h.getMonth() + 1 < m || (h.getMonth() + 1 === m && h.getDate() < d)) e--;
  return e;
}
const fechaCorta = f => {
  const { y, m, d } = partes(f);
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
};
const COLOR = { 'niño': 'b-nino', 'mayor de edad': 'b-adulto', 'adulto mayor': 'b-mayor' };

function Modal({ titulo, onClose, children }) {
  return (
    <div className="modal-fondo" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-cab">
          <h3>{titulo}</h3>
          <button type="button" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function CensoAdmin() {
  const rol = localStorage.getItem('rol');
  const [calles, setCalles] = useState([]);
  const [calle, setCalle] = useState('');
  const [viviendas, setViviendas] = useState([]);
  const [selId, setSelId] = useState(null);
  const [habs, setHabs] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [modal, setModal] = useState(null);
  const [error, setError] = useState('');
  const [fCalle, setFCalle] = useState({ nombre: '', sector: '' });
  const [fViv, setFViv] = useState({ numero: '', tipo: 'casa', id_calle: '' });
  const [fHab, setFHab] = useState({ cedula: '', nombres: '', fecha_nacimiento: '' });

  const sel = viviendas.find(v => v.id_vivienda === selId);

  const cargarCalles = () =>
    getCalles().then(d => {
      if (!Array.isArray(d)) return;
      setCalles(d);
      if (rol === 'vocero' && d[0]) setCalle(String(d[0].id_calle));
    });
  const cargarViviendas = () =>
    getViviendas(calle).then(d => Array.isArray(d) && setViviendas(d));
  const cargarHabs = () =>
    selId && getHabitantes(selId).then(d => Array.isArray(d) && setHabs(d));

  useEffect(() => { cargarCalles(); }, []);
  useEffect(() => { setSelId(null); cargarViviendas(); }, [calle]);
  useEffect(() => { setHabs([]); cargarHabs(); }, [selId]);

  const abrir = nombre => { setError(''); setModal(nombre); };
  const cerrar = () => setModal(null);

  async function addCalle(e) {
    e.preventDefault();
    const r = await crearCalle(fCalle);
    if (!r.ok) return setError(r.error || 'No se pudo crear');
    setFCalle({ nombre: '', sector: '' });
    cerrar();
    cargarCalles();
  }

  async function addVivienda(e) {
    e.preventDefault();
    const id_calle = rol === 'administrador' ? fViv.id_calle : calle;
    const r = await crearVivienda({ numero: fViv.numero, tipo: fViv.tipo, id_calle });
    if (!r.ok) return setError(r.error || 'No se pudo registrar');
    setFViv({ numero: '', tipo: 'casa', id_calle: '' });
    cerrar();
    cargarViviendas();
  }

  async function addHabitante(e) {
    e.preventDefault();
    const r = await crearHabitante({ ...fHab, id_vivienda: selId });
    if (!r.ok) return setError(r.error || 'No se pudo registrar');
    setFHab({ cedula: '', nombres: '', fecha_nacimiento: '' });
    cerrar();
    cargarHabs();
    cargarViviendas();
  }

  if (rol === 'vocero' && calles.length === 0)
    return <p>No tienes una calle asignada. Pídele al administrador que te la asigne.</p>;

  const filtradas = viviendas.filter(v =>
    v.numero.toLowerCase().includes(buscar.toLowerCase())
  );

  return (
    <div>
      {/* ===== Barra superior ===== */}
      <div className="censo-barra">
        {rol === 'administrador' ? (
          <select value={calle} onChange={e => setCalle(e.target.value)}>
            <option value="">Todas las calles</option>
            {calles.map(c => (
              <option key={c.id_calle} value={c.id_calle}>{c.nombre}</option>
            ))}
          </select>
        ) : (
          <strong className="censo-calle">📍 {calles[0]?.nombre}</strong>
        )}
        <div className="censo-acciones">
          {rol === 'administrador' && (
            <button className="btn-sec" onClick={() => abrir('calle')}>+ Calle</button>
          )}
          <button onClick={() => abrir('vivienda')}>+ Vivienda</button>
        </div>
      </div>

      {/* ===== Dos columnas ===== */}
      <div className="censo-grid">
        {/* Izquierda: viviendas */}
        <section className="censo-panel">
          <h3>Viviendas <span className="contador">{viviendas.length}</span></h3>
          <input
            className="censo-busca"
            placeholder="Buscar vivienda..."
            value={buscar}
            onChange={e => setBuscar(e.target.value)}
          />
          <div className="viv-lista">
            {filtradas.length === 0 && <p className="vacio">No hay viviendas.</p>}
            {filtradas.map(v => (
              <div
                key={v.id_vivienda}
                className={`viv-item ${selId === v.id_vivienda ? 'activa' : ''}`}
                onClick={() => setSelId(v.id_vivienda)}
              >
                <div>
                  <strong>Vivienda {v.numero}</strong>
                  <small>{v.calle} · {v.tipo}</small>
                </div>
                <span className="viv-num">{v.habitantes} 👤</span>
              </div>
            ))}
          </div>
        </section>

        {/* Derecha: habitantes */}
        <section className="censo-panel">
          {!sel ? (
            <div className="censo-vacio">
              <p>👈 Elige una vivienda para ver sus habitantes</p>
            </div>
          ) : (
            <>
              <div className="det-cab">
                <div>
                  <h3>Vivienda {sel.numero}</h3>
                  <small>{sel.calle} · {sel.tipo} · {sel.habitantes} habitante(s)</small>
                </div>
                <button onClick={() => abrir('habitante')}>+ Habitante</button>
              </div>

              {habs.length === 0 ? (
                <p className="vacio">Esta vivienda no tiene habitantes todavía.</p>
              ) : (
                <div className="tabla-caja">
                  <table className="tabla-hab">
                    <thead>
                      <tr>
                        <th>Nombre</th><th>Cédula</th><th>Edad</th>
                        <th>Nacimiento</th><th>Clase</th>
                      </tr>
                    </thead>
                    <tbody>
                      {habs.map(h => (
                        <tr key={h.id_habitante}>
                          <td><strong>{h.nombres}</strong></td>
                          <td>{h.cedula}</td>
                          <td>{edad(h.fecha_nacimiento)} años</td>
                          <td>{fechaCorta(h.fecha_nacimiento)}</td>
                          <td><span className={`badge ${COLOR[h.clase]}`}>{h.clase}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* ===== Ventanitas ===== */}
      {modal === 'calle' && (
        <Modal titulo="Nueva calle" onClose={cerrar}>
          <form className="modal-form" onSubmit={addCalle}>
            <input placeholder="Nombre (ej: Calle 3)" required value={fCalle.nombre}
                   onChange={e => setFCalle({ ...fCalle, nombre: e.target.value })} />
            <input placeholder="Sector" value={fCalle.sector}
                   onChange={e => setFCalle({ ...fCalle, sector: e.target.value })} />
            {error && <span className="modal-error">{error}</span>}
            <button type="submit">Crear calle</button>
          </form>
        </Modal>
      )}

      {modal === 'vivienda' && (
        <Modal titulo="Nueva vivienda" onClose={cerrar}>
          <form className="modal-form" onSubmit={addVivienda}>
            {rol === 'administrador' && (
              <select required value={fViv.id_calle}
                      onChange={e => setFViv({ ...fViv, id_calle: e.target.value })}>
                <option value="">Elige la calle</option>
                {calles.map(c => (
                  <option key={c.id_calle} value={c.id_calle}>{c.nombre}</option>
                ))}
              </select>
            )}
            <input placeholder="Número (ej: 1-C)" required value={fViv.numero}
                   onChange={e => setFViv({ ...fViv, numero: e.target.value })} />
            <select value={fViv.tipo}
                    onChange={e => setFViv({ ...fViv, tipo: e.target.value })}>
              <option value="casa">Casa</option>
              <option value="apartamento">Apartamento</option>
            </select>
            {error && <span className="modal-error">{error}</span>}
            <button type="submit">Registrar vivienda</button>
          </form>
        </Modal>
      )}

      {modal === 'habitante' && (
        <Modal titulo={`Nuevo habitante · Vivienda ${sel?.numero}`} onClose={cerrar}>
          <form className="modal-form" onSubmit={addHabitante}>
            <input placeholder="Cédula" required value={fHab.cedula}
                   onChange={e => setFHab({ ...fHab, cedula: e.target.value })} />
            <input placeholder="Nombres y apellidos" required value={fHab.nombres}
                   onChange={e => setFHab({ ...fHab, nombres: e.target.value })} />
            <label>Fecha de nacimiento</label>
            <input type="date" required value={fHab.fecha_nacimiento}
                   onChange={e => setFHab({ ...fHab, fecha_nacimiento: e.target.value })} />
            {error && <span className="modal-error">{error}</span>}
            <button type="submit">Agregar habitante</button>
          </form>
        </Modal>
      )}
    </div>
  );
}