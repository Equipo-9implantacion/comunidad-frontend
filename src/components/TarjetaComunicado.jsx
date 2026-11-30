
export default function TarjetaComunicado({ comunicado }) {
  const { voceria, titulo, fecha_actividad } = comunicado;
  return (
    <article className="tarjeta">
      <div className="cuadro">
        <strong>{voceria}</strong>
        <span>{titulo}</span>
      </div>
      <p>
        {fecha_actividad
          ? new Date(fecha_actividad).toLocaleDateString('es-VE')
          : 'Sin fecha'}
      </p>
    </article>
  );
}