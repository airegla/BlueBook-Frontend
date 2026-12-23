// Nombre: Modal.jsx
// Ruta: frontend/src/ui/Modal.jsx
// Qué hace: ventana modal accesible con título, cuerpo desplazable y pie opcional.

export default function Modal({ abierto, titulo, onCerrar, children, pie, ancho = "normal" }) {
  if (!abierto) return null;
  return (
    <div className="modal-fondo" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className={`modal modal-${ancho}`}>
        <header className="modal-cabecera">
          <h2>{titulo}</h2>
          <button type="button" className="modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
            ×
          </button>
        </header>
        <div className="modal-cuerpo">{children}</div>
        {pie && <footer className="modal-pie">{pie}</footer>}
      </div>
    </div>
  );
}
