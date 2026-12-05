import { useEffect, useState } from 'react';
import { getDashboard } from '../services/api';

const fecha = f => {
  const [y, m, d] = String(f).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
};

export default function Dashboard() {
  const rol = localStorage.getItem('rol');
  const [d, setD] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard().then(r => (r.error ? setError(r.error) : setD(r)));
  }, []);

  if (error) return <p>{error}</p>;
  if (!d) return <p>Cargando...</p>;

  const total = d.habitantes.total || 1;
  const clases = [
    ['Niños', d.habitantes.ninos, 'barra-nino'],
    ['Mayores de edad', d.habitantes.adultos, 'barra-adulto'],
    ['Adultos mayores', d.habitantes.mayores, 'barra-mayor'],
  ];
  const entregas = d.servicios.gas + d.servicios.alimento;

  return (
    <div>
      <p className="dash-saludo">
        {rol === 'administrador'
          ? 'Resumen general de la comunidad'
          : 'Resumen de tu calle'}
      </p>

      <div className="dash-cards">
        <div className="dash-card">
          <span>🏠</span><strong>{d.viviendas}</strong><small>Viviendas</small>
        </div>
        <div className="dash-card">
          <span>👥</span><strong>{d.habitantes.total}</strong><small>Habitantes</small>
        </div>
        <div className="dash-card alerta">
          <span>⏳</span><strong>{d.necesidades.pendientes}</strong>
          <small>Necesidades pendientes</small>
        </div>
        <div className="dash-card">
          <span>📦</span><strong>{entregas}</strong><small>Entregas este mes</small>
        </div>
        <div className="dash-card">
          <span>📢</span><strong>{d.comunicados}</strong><small>Comunicados</small>
        </div>
      </div>

      <div className="dash-grid">
        <section className="censo-panel">
          <h3>Habitantes por edad</h3>
          {d.habitantes.total === 0 ? (
            <p className="vacio">Aún no hay habitantes registrados.</p>
          ) : (
            clases.map(([nombre, n, clase]) => (
              <div key={nombre} className="dash-fila">
                <div className="dash-fila-cab">
                  <span>{nombre}</span><strong>{n}</strong>
                </div>
                <div className="dash-pista">
                  <div className={`dash-barra ${clase}`}
                       style={{ width: `${(n / total) * 100}%` }} />
                </div>
              </div>
            ))
          )}
        </section>

        <section className="censo-panel">
          <h3>Entregas del mes</h3>
          <div className="dash-entregas">
            <div className="dash-ent gas">
              <strong>{d.servicios.gas}</strong><span>🔥 Gas</span>
            </div>
            <div className="dash-ent ali">
              <strong>{d.servicios.alimento}</strong><span>🍞 Alimento</span>
            </div>
          </div>
          <p className="dash-nota">
            Necesidades atendidas en total: <strong>{d.necesidades.atendidas}</strong>
          </p>
        </section>
      </div>

      <section className="censo-panel dash-pend">
        <h3>Últimas necesidades pendientes</h3>
        {d.pendientes.length === 0 ? (
          <p className="vacio">No hay necesidades pendientes 🎉</p>
        ) : (
          <div className="nec-lista">
            {d.pendientes.map((n, i) => (
              <div key={i} className="nec-item">
                <div>
                  <strong>{n.descripcion}</strong>
                  <small>{n.calle} · Vivienda {n.numero} · {fecha(n.fecha)}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}