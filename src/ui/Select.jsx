// Nombre: Select.jsx
// Ruta: frontend/src/ui/Select.jsx
// Qué hace: selector etiquetado; acepta children (options) o arreglo options [{valor, texto}].

export default function Select({ label, options, className = "", children, ...props }) {
  return (
    <label className={`campo ${className}`.trim()}>
      {label && <span className="campo-label">{label}</span>}
      <select {...props}>
        {children ??
          (options || []).map((o) => (
            <option key={String(o.valor)} value={o.valor}>
              {o.texto}
            </option>
          ))}
      </select>
    </label>
  );
}
