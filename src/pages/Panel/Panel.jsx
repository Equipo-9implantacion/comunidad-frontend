import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Dashboard from '../../components/Dashboard';
import ComunicadosAdmin from '../../components/ComunicadosAdmin';
import UsuariosAdmin from '../../components/UsuariosAdmin';
import CensoAdmin from '../../components/CensoAdmin';
import ServiciosAdmin from '../../components/ServiciosAdmin';
import PostulacionesAdmin from '../../components/PostulacionesAdmin';
import MiCuenta from '../../components/MiCuenta';
import './Panel.css';

const MENU = {
  administrador: ['Inicio', 'Comunicados', 'Censo', 'Servicios', 'Usuarios', 'Postulaciones', 'Reportes', 'Mi cuenta'],
  vocero: ['Inicio', 'Comunicados', 'Censo', 'Servicios', 'Mi cuenta'],
};
const LISTOS = ['Inicio', 'Comunicados', 'Censo', 'Servicios', 'Usuarios', 'Postulaciones', 'Mi cuenta'];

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
        {seccion === 'Inicio' && <Dashboard />}
        {seccion === 'Comunicados' && <ComunicadosAdmin />}
        {seccion === 'Censo' && <CensoAdmin />}
        {seccion === 'Servicios' && <ServiciosAdmin />}
        {seccion === 'Usuarios' && <UsuariosAdmin />}
        {seccion === 'Postulaciones' && <PostulacionesAdmin />}
        {seccion === 'Mi cuenta' && <MiCuenta />}
        {!LISTOS.includes(seccion) && (
          <p>Aquí va el módulo de {seccion?.toLowerCase()} (próximamente).</p>
        )}
      </main>
    </div>
  );
}