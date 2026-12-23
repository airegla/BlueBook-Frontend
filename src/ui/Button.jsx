// Nombre: Button.jsx
// Ruta: frontend/src/ui/Button.jsx
// Qué hace: botón reutilizable con variantes de estilo.

export default function Button({ variante = "primario", tipo = "button", className = "", children, ...props }) {
  return (
    <button type={tipo} className={`btn btn-${variante} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
