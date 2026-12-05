export default function TarjetaComunicado({ comunicado }) {
  const { voceria, titulo, fecha_actividad, urgente } = comunicado;
  return (
    <article className={`tarjeta ${urgente ? 'urgente' : ''}`}>
      <div className="cuadro">
        {urgente && <em className="tag-urgente">⚠ Urgente</em>}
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