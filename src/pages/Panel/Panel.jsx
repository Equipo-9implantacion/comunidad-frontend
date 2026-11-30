import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ComunicadosAdmin from '../../components/ComunicadosAdmin';
import UsuariosAdmin from '../../components/UsuariosAdmin';
import './Panel.css';

const MENU = {
  administrador: ['Comunicados', 'Vocerías', 'Usuarios', 'Calles', 'Censo', 'Postulaciones', 'Reportes'],
  vocero: ['Comunicados', 'Censo'],
};

export default function Panel() {
  const navigate = useNavigate();
  const rol = localStorage.getItem('rol');
  const opciones = MENU[rol] || [];
  const [seccion, setSeccion] = useState(opciones[0]);

  function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
    navigate('/login');
  }

  return (
    <div className="panel">
      <aside className="panel-lado">
        <h2>Comunidad Unida</h2>
        <span className="panel-rol">{rol}</span>
        <nav>
          {opciones.map(o => (
            <button
              key={o}
              className={seccion === o ? 'activo' : ''}
              onClick={() => setSeccion(o)}
            >
              {o}
            </button>
          ))}
        </nav>
        <button className="panel-salir" onClick={cerrarSesion}>Cerrar sesión</button>
      </aside>

      <main className="panel-contenido">
        <h1>{seccion}</h1>
        {seccion === 'Comunicados' && <ComunicadosAdmin />}
        {seccion === 'Usuarios' && <UsuariosAdmin />}
        {!['Comunicados', 'Usuarios'].includes(seccion) && (
          <p>Aquí va el módulo de {seccion?.toLowerCase()} (próximamente).</p>
        )}
      </main>
    </div>
  );
}