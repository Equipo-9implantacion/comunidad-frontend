import { Routes, Route } from 'react-router-dom';
import Inicio from './pages/Inicio/Inicio';
import LoginAdmin from './pages/LoginAdmin/LoginAdmin';
import Panel from './pages/Panel/Panel';
import RutaProtegida from './components/RutaProtegida';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/login" element={<LoginAdmin />} />
      <Route
        path="/panel"
        element={<RutaProtegida><Panel /></RutaProtegida>}
      />
    </Routes>
  );
}