import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';


export default function Header() {
  return (
    <header className="header">
      <img src={logo} alt="Logo" className="logo" />
      <h1>COMUNIDAD UNIDA</h1>
      <Link to="/login" className="btn-admin">ADMINISTRADOR</Link>
    </header>
  );
}