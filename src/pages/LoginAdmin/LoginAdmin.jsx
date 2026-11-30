import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../../services/api';
import logo from '../../assets/logo.png';
import fondo from '../../assets/fondo-login.mp4';
import './LoginAdmin.css';

function useEsEscritorio() {
  const consulta = '(min-width: 769px)';
  const [es, setEs] = useState(window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const cambio = e => setEs(e.matches);
    mq.addEventListener('change', cambio);
    return () => mq.removeEventListener('change', cambio);
  }, []);
  return es;
}

export default function LoginAdmin() {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const esEscritorio = useEsEscritorio();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const data = await login(usuario, clave);
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('rol', data.rol);
        navigate('/panel'); // lo creamos en el siguiente paso
      } else {
        setError(data.error || 'No se pudo iniciar sesión');
      }
    } catch {
      setError('No hay conexión con el servidor');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="login-pantalla">
      {/* Tarjeta con video: solo en PC */}
      {esEscritorio && (
        <div className="login-tarjeta">
          <video src={fondo} autoPlay loop muted playsInline />
          <div className="login-tarjeta-capa" />
          <Link to="/" className="login-tarjeta-marca">
            <img src={logo} alt="Comunidad Unida" />
            <div>
              <strong>Comunidad Unida</strong>
              <span>Voceros y residentes</span>
            </div>
          </Link>
        </div>
      )}

      {/* Formulario */}
      <div className="login-lado">
        <form className="login-form" onSubmit={handleSubmit}>
          {!esEscritorio && (
            <Link to="/" className="login-logo-movil">
              <img src={logo} alt="Comunidad Unida" />
            </Link>
          )}

          <h2>Bienvenido de vuelta</h2>
          <p>Acceso para administrador y voceros</p>

          <div className="campo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
            </svg>
            <input
              type="text"
              value={usuario}
              onChange={e => setUsuario(e.target.value)}
              placeholder="Usuario"
              required
            />
          </div>

          <div className="campo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            <input
              type="password"
              value={clave}
              onChange={e => setClave(e.target.value)}
              placeholder="Contraseña"
              required
            />
          </div>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" disabled={cargando}>
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>

          <Link to="/" className="login-volver">← Volver al inicio</Link>
        </form>
      </div>
    </div>
  );
}