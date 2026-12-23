// Nombre: Pendiente.jsx
// Ruta: frontend/src/page/Pendiente.jsx
// Qué hace: placeholder reutilizable para secciones todavía no implementadas o rutas inexistentes.

import { Link } from "react-router-dom";

export default function Pendiente({ titulo = "Sección pendiente", descripcion = "" }) {
  return (
    <section>
      <div className="cabecera-pagina">
        <h1>{titulo}</h1>
      </div>
      <div className="panel">
        <p>{descripcion || "Esta sección todavía no está implementada."}</p>
        <div className="acciones">
          <Link className="btn btn-secundario" to="/">
            Volver al dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}
