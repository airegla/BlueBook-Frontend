// Nombre: Dashboard.jsx
// Ruta: frontend/src/page/Dashboard.jsx
// Qué hace: resumen inicial con totales de empleados, períodos y liquidaciones + accesos rápidos.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listar } from "../api/client.js";
import { fmtMonto, nombreCompleto, fmtFecha } from "../utils/format.js";
import { useAuth } from "../hooks/useAuth.jsx";
import Badge from "../ui/Badge.jsx";

export default function Dashboard() {
  const { usuario, esAdmin } = useAuth();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([listar("empleados"), listar("periodos"), listar("liquidaciones")])
      .then(([empleados, periodos, liquidaciones]) => {
        setDatos({ empleados, periodos, liquidaciones });
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="mensaje-error">{error}</p>;
  if (!datos) return <p className="cargando">Cargando...</p>;

  const activos = datos.empleados.filter((e) => e.estado === "ACTIVO").length;
  const abiertos = datos.periodos.filter((p) => p.estado === "ABIERTO").length;
  const liquidadas = datos.liquidaciones.filter((l) => l.estado === "LIQUIDADO").length;
  const cerradas = datos.liquidaciones.filter((l) => l.estado === "CERRADO").length;
  const pendientes = datos.liquidaciones.filter((l) => l.estado === "PENDIENTE").length;
  const ultimas = datos.liquidaciones.slice(0, 5);

  return (
    <section>
      <h1>Hola, {usuario?.nombre || usuario?.email}</h1>
      <div className="tarjetas">
        <div className="tarjeta">
          <span className="tarjeta-num">{activos}</span>
          <span className="tarjeta-label">Empleados activos</span>
        </div>
        <div className="tarjeta">
          <span className="tarjeta-num">{abiertos}</span>
          <span className="tarjeta-label">Períodos abiertos</span>
        </div>
        <div className="tarjeta">
          <span className="tarjeta-num">{liquidadas}</span>
          <span className="tarjeta-label">Liquidaciones LIQUIDADO</span>
        </div>
        <div className="tarjeta">
          <span className="tarjeta-num">{pendientes + cerradas}</span>
          <span className="tarjeta-label">Pendientes / cerradas</span>
        </div>
      </div>

      <div className="panel">
        <h2>Accesos rápidos</h2>
        <div className="acciones">
          <Link className="btn btn-primario" to="/liquidacion">
            Carga y liquidación
          </Link>
          <Link className="btn btn-secundario" to="/historial">
            Historial
          </Link>
          <Link className="btn btn-secundario" to="/reportes">
            Reportes
          </Link>
          <Link className="btn btn-secundario" to="/importar">
            Importar planilla
          </Link>
          {esAdmin && (
            <Link className="btn btn-secundario" to="/auditoria">
              Auditoría
            </Link>
          )}
        </div>
      </div>

      <div className="panel">
        <h2>Últimas liquidaciones</h2>
        {ultimas.length === 0 ? (
          <p className="vacio">Todavía no hay liquidaciones.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th>Empleado</th>
                <th>Período</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th className="num">Líquido real</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {ultimas.map((l) => (
                <tr key={l.id}>
                  <td>{nombreCompleto(l.empleado)}</td>
                  <td>{l.periodo?.nombre}</td>
                  <td>{l.tipo}</td>
                  <td>
                    <Badge tono={l.estado === "CERRADO" ? "ok" : l.estado === "LIQUIDADO" ? "info" : "aviso"}>
                      {l.estado}
                    </Badge>
                  </td>
                  <td className="num">{fmtMonto(l.liquidoReal)}</td>
                  <td>{fmtFecha(l.fechaPago || l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
