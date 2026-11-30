import { useEffect, useState } from 'react';
import Header from '../../components/Header';
import BarraVocerias from '../../components/BarraVocerias';
import TarjetaComunicado from '../../components/TarjetaComunicado';
import { getVocerias, getComunicados } from '../../services/api';
import './Inicio.css';

export default function Inicio() {
  const [vocerias, setVocerias] = useState([]);
  const [comunicados, setComunicados] = useState([]);
  const [activa, setActiva] = useState(null);

  useEffect(() => {
    getVocerias().then(setVocerias);
  }, []);

  useEffect(() => {
    getComunicados(activa).then(setComunicados);
  }, [activa]);

  return (
    <div className="pantalla">
      <Header />
      <BarraVocerias vocerias={vocerias} activa={activa} onSelect={setActiva} />
      <h2 className="titulo">NUEVA INFORMACIÓN</h2>
      <section className="tarjetas">
        {comunicados.map(c => (
          <TarjetaComunicado key={c.id_comunicado} comunicado={c} />
        ))}
      </section>
    </div>
  );
}