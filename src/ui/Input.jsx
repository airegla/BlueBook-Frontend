// Nombre: Input.jsx
// Ruta: frontend/src/ui/Input.jsx
// Qué hace: campo de texto etiquetado, con soporte de checkbox y ancho completo.

export default function Input({ label, type = "text", className = "", ayuda, ...props }) {
  if (type === "checkbox") {
    return (
      <label className={`campo campo-check ${className}`.trim()}>
        <input type="checkbox" {...props} />
        <span>{label}</span>
      </label>
    );
  }
  return (
    <label className={`campo ${className}`.trim()}>
      {label && <span className="campo-label">{label}</span>}
      <input type={type} {...props} />
      {ayuda && <small className="campo-ayuda">{ayuda}</small>}
    </label>
  );
}
