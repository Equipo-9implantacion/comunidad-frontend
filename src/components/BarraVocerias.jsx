export default function BarraVocerias({ vocerias, activa, onSelect }) {
  return (
    <nav className="barra">
      <button className={!activa ? 'activo' : ''} onClick={() => onSelect(null)}>
        TODO
      </button>
      {vocerias.map(v => (
        <button
          key={v.id_voceria}
          className={activa === v.id_voceria ? 'activo' : ''}
          onClick={() => onSelect(v.id_voceria)}
        >
          {v.nombre.toUpperCase()}
        </button>
      ))}
    </nav>
  );
}