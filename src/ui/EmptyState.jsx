// Nombre: EmptyState.jsx
// Ruta: frontend/src/ui/EmptyState.jsx
// Qué hace: mensaje de lista vacía o sin resultados.

export default function EmptyState({ mensaje = "Sin registros" }) {
  return <p className="vacio">{mensaje}</p>;
}
