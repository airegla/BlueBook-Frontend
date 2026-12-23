// Nombre: Badge.jsx
// Ruta: frontend/src/ui/Badge.jsx
// Qué hace: etiqueta de estado con color según tono (ok, aviso, error, neutro, info).

export default function Badge({ tono = "neutro", children }) {
  return <span className={`badge badge-${tono}`}>{children}</span>;
}
