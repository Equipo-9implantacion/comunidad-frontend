export default function Modal({ titulo, onClose, children }) {
  return (
    <div className="modal-fondo" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-cab">
          <h3>{titulo}</h3>
          <button type="button" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}