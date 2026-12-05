import { useEffect, useState } from 'react';
import Modal from './Modal';
import {
  getViviendas, getVocerias, getServicios, crearServicio,
  getNecesidades, crearNecesidad, cambiarEstadoNecesidad,
} from '../services/api';

const fecha = f => {
  const [y, m, d] = String(f).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
};

export default function ServiciosAdmin() {
  const rol = localStorage.getItem('rol');
  const [viviendas, setViviendas] = useState([]);
  const [vocerias, setVocerias] = useState([]);
  const [selId, setSelId] = useState(null);
  const [buscar, setBuscar] = useState('');
  const [pestana, setPestana] = useState('servicios');
  const [servicios, setServicios] = useState([]);
  const [necesidades, setNecesidades] = useState([]);
  const [modal, setModal] = useState(null); // 'servicio' | 'necesidad'
  const [error, setError] = useState('');
  const [tipo, setTipo] = useState('gas');
  const [fNec, setFNec] = useState({ descripcion: '', id_voceria: '' });

  const sel = viviendas.find(v => v.id_vivienda === selId);

  const cargarServicios = () =>
    selId && getServicios(selId).then(d => Array.isArray(d) && setServicios(d));
  const cargarNecesidades = () =>
    selId && getNecesidades(selId).then(d => Array.isArray(d) && setNecesidades(d));

  useEffect(() => {
    getViviendas('').then(d => Array.isArray(d) && setViviendas(d));
    if (rol === 'administrador') getVocerias().then(setVocerias);
  }, []);

  useEffect(() => {
    setServicios([]);
    setNecesidades([]);
    cargarServicios();
    cargarNecesidades();
  }, [selId]);

  const abrir = m => { setError(''); setModal(m); };
  const cerrar = () => setModal(null);

  async function addServicio(e) {
    e.preventDefault();
    const r = await crearServicio({ id_vivienda: selId, tipo });
    if (!r.ok) return setError(r.error || 'No se pudo registrar');
    cerrar();
    cargarServicios();
  }

  async function addNecesidad(e) {
    e.preventDefault();
    const r = await crearNecesidad({ id_vivienda: selId, ...fNec });
    if (!r.ok) return setError(r.error || 'No se pudo registrar');
    setFNec({ descripcion: '', id_voceria: '' });
    cerrar();
    cargarNecesidades();
  }

  async function alternar(id) {
    await cambiarEstadoNecesidad(id);
    cargarNecesidades();
  }

  const filtradas = viviendas.filter(v =>
    v.numero.toLowerCase().includes(buscar.toLowerCase())
  );
  const pendientes = necesidades.filter(n => n.estado === 'pendiente').length;

  return (
    <div>
      <div className="censo-grid">
        {/* Izquierda: viviendas */}
        <section className="censo-panel">
          <h3>Viviendas <span className="contador">{viviendas.length}</span></h3>
          <input className="censo-busca" placeholder="Buscar vivienda..."
                 value={buscar} onChange={e => setBuscar(e.target.value)} />
          <div className="viv-lista">
            {filtradas.length === 0 && <p className="vacio">No hay viviendas.</p>}
            {filtradas.map(v => (
              <div key={v.id_vivienda}
                   className={`viv-item ${selId === v.id_vivienda ? 'activa' : ''}`}
                   onClick={() => setSelId(v.id_vivienda)}>
                <div>
                  <strong>Vivienda {v.numero}</strong>
                  <small>{v.calle} · {v.tipo}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Derecha: servicios y necesidades */}
        <section className="censo-panel">
          {!sel ? (
            <div className="censo-vacio">
              <p>👈 Elige una vivienda para ver sus servicios y necesidades</p>
            </div>
          ) : (
            <>
              <div className="det-cab">
                <div>
                  <h3>Vivienda {sel.numero}</h3>
                  <small>{sel.calle} · {sel.tipo}</small>
                </div>
                {pestana === 'servicios'
                  ? <button onClick={() => abrir('servicio')}>+ Servicio</button>
                  : <button onClick={() => abrir('necesidad')}>+ Necesidad</button>}
              </div>

              <div className="pestanas">
                <button className={pestana === 'servicios' ? 'on' : ''}
                        onClick={() => setPestana('servicios')}>
                  Servicios entregados ({servicios.length})
                </button>
                <button className={pestana === 'necesidades' ? 'on' : ''}
                        onClick={() => setPestana('necesidades')}>
                  Necesidades ({pendientes} pendientes)
                </button>
              </div>

              {pestana === 'servicios' && (
                servicios.length === 0
                  ? <p className="vacio">No se ha entregado ningún servicio.</p>
                  : (
                    <div className="tabla-caja">
                      <table className="tabla-hab">
                        <thead>
                          <tr><th>Servicio</th><th>Fecha</th><th>Registrado por</th></tr>
                        </thead>
                        <tbody>
                          {servicios.map(s => (
                            <tr key={s.id_registro}>
                              <td>
                                <span className={`badge ${s.tipo === 'gas' ? 'b-gas' : 'b-ali'}`}>
                                  {s.tipo === 'gas' ? '🔥 Gas' : '🍞 Alimento'}
                                </span>
                              </td>
                              <td>{fecha(s.fecha)}</td>
                              <td>{s.entregado_por}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
              )}

              {pestana === 'necesidades' && (
                necesidades.length === 0
                  ? <p className="vacio">Esta vivienda no ha reportado necesidades.</p>
                  : (
                    <div className="nec-lista">
                      {necesidades.map(n => (
                        <div key={n.id_necesidad} className="nec-item">
                          <div>
                            <strong>{n.descripcion}</strong>
                            <small>
                              {n.voceria ? `Vocería: ${n.voceria} · ` : ''}{fecha(n.fecha)}
                            </small>
                          </div>
                          <button
                            className={n.estado === 'pendiente' ? 'b-pend' : 'b-ok'}
                            onClick={() => alternar(n.id_necesidad)}
                            title="Cambiar estado"
                          >
                            {n.estado === 'pendiente' ? 'Pendiente' : 'Atendida ✔'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )
              )}
            </>
          )}
        </section>
      </div>

      {modal === 'servicio' && (
        <Modal titulo={`Servicio entregado · Vivienda ${sel?.numero}`} onClose={cerrar}>
          <form className="modal-form" onSubmit={addServicio}>
            <select value={tipo} onChange={e => setTipo(e.target.value)}>
              <option value="gas">Gas</option>
              <option value="alimento">Alimento</option>
            </select>
            {error && <span className="modal-error">{error}</span>}
            <button type="submit">Registrar entrega</button>
          </form>
        </Modal>
      )}

      {modal === 'necesidad' && (
        <Modal titulo={`Nueva necesidad · Vivienda ${sel?.numero}`} onClose={cerrar}>
          <form className="modal-form" onSubmit={addNecesidad}>
            <textarea rows="3" required placeholder="¿Qué necesitan?" value={fNec.descripcion}
                      onChange={e => setFNec({ ...fNec, descripcion: e.target.value })} />
            {rol === 'administrador' && (
              <select value={fNec.id_voceria}
                      onChange={e => setFNec({ ...fNec, id_voceria: e.target.value })}>
                <option value="">Sin vocería asignada</option>
                {vocerias.map(v => (
                  <option key={v.id_voceria} value={v.id_voceria}>{v.nombre}</option>
                ))}
              </select>
            )}
            {error && <span className="modal-error">{error}</span>}
            <button type="submit">Registrar necesidad</button>
          </form>
        </Modal>
      )}
    </div>
  );
}