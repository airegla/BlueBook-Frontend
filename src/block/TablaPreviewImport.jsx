// Nombre: TablaPreviewImport.jsx
// Ruta: frontend/src/block/TablaPreviewImport.jsx
// Qué hace: tabla de previsualización por fila de la importación de planilla: nombre en planilla,
// empleado vinculado editable, importes leídos, estado, avisos/bloqueos e incluir/excluir.

import { fmtMonto } from "../utils/format.js";
import Badge from "../ui/Badge.jsx";

function tonoEstado(estado) {
  if (estado === "OK") return "ok";
  if (estado === "AVISO") return "aviso";
  return "error";
}

function nombreEmpleado(emp) {
  return `${emp.apellido}, ${emp.nombre}`;
}

export default function TablaPreviewImport({ filas, empleados, tipo, onAsignarEmpleado, onToggle }) {
  return (
    <div className="import-tabla-envoltura">
      <table className="tabla tabla-chica import-tabla">
        <thead>
          <tr>
            <th>Incluir</th>
            <th>Nombre en planilla</th>
            <th>Empleado vinculado</th>
            <th className="num">{tipo === "SAC" ? "SAC" : "Neto"}</th>
            <th className="num">Haberes</th>
            <th className="num">Descuentos</th>
            <th className="num">Transf. / Efect.</th>
            <th>Estado</th>
            <th>Detalle</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => {
            const bloqueada = fila.estado === "BLOQUEADO";
            const valor = tipo === "SAC" ? fila.sac : fila.neto;
            const esSugerido = fila.vinculacion === "sugerido" && fila.empleadoSugeridoId && !fila.empleadoId;
            const esManual = fila.vinculacion === "manual";
            return (
              <tr key={fila.indice} className={bloqueada ? "import-fila-bloqueada" : ""}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Incluir fila ${fila.fila}`}
                    checked={Boolean(fila.incluir)}
                    disabled={bloqueada}
                    onChange={(e) => onToggle(fila.indice, e.target.checked)}
                  />
                </td>
                <td>
                  <strong>{fila.nombrePlanilla || "—"}</strong>
                  {fila.documento && <div className="detalle-sub">Doc. {fila.documento}</div>}
                  <div className="detalle-sub">Fila {fila.fila}</div>
                </td>
                <td>
                  <select
                    aria-label={`Empleado para fila ${fila.fila}`}
                    className="import-select-empleado"
                    value={fila.empleadoId || ""}
                    onChange={(e) => onAsignarEmpleado(fila.indice, e.target.value)}
                  >
                    <option value="">
                      {esSugerido
                        ? `Sugerido: ${nombreEmpleado(
                            empleados.find((e) => e.id === fila.empleadoSugeridoId) || { apellido: "?", nombre: "?" }
                          )}`
                        : "— Seleccionar —"}
                    </option>
                    {empleados.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {nombreEmpleado(emp)} — DNI {emp.dni}
                      </option>
                    ))}
                  </select>
                  <div className="detalle-sub">
                    {fila.vinculacion}
                    {fila.score ? ` (score ${fila.score})` : ""}
                    {esManual ? " · recordado al confirmar" : ""}
                  </div>
                  {(fila.horas != null || fila.horasBlanco != null) && (
                    <div className="detalle-sub">
                      Horas: {fila.horas != null ? fila.horas : "—"} / blanco:{" "}
                      {fila.horasBlanco != null ? fila.horasBlanco : "default"}
                    </div>
                  )}
                </td>
                <td className="num">
                  {fmtMonto(valor)}
                  {fila.sobrescribeRecibo && <div className="detalle-sub">sobrescribe recibo</div>}
                </td>
                <td className="num">{fmtMonto(fila.haberes)}</td>
                <td className="num">{fmtMonto(fila.descuentos)}</td>
                <td className="num">
                  {fila.transferencia != null || fila.efectivo != null ? (
                    <>
                      <div>{fila.transferencia != null ? fmtMonto(fila.transferencia) : "—"}</div>
                      <div className="detalle-sub">
                        Efect.: {fila.efectivo != null ? fmtMonto(fila.efectivo) : "—"}
                      </div>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td>
                  <Badge tono={tonoEstado(fila.estado)}>{fila.estado}</Badge>
                </td>
                <td>
                  <ul className="import-detalle">
                    {(fila.bloqueos || []).map((b, i) => (
                      <li key={`b${i}`} className="import-bloqueo">
                        {b}
                      </li>
                    ))}
                    {(fila.avisos || []).map((a, i) => (
                      <li key={`a${i}`} className="import-aviso">
                        {a}
                      </li>
                    ))}
                    {fila.conceptos?.length > 0 && (
                      <li className="import-conceptos">
                        Conceptos:{" "}
                        {fila.conceptos
                          .map((c) => `${c.nombre} ${c.tipo} ${fmtMonto(c.monto)}${c.invertido ? " (inv.)" : ""}`)
                          .join(" · ")}
                      </li>
                    )}
                  </ul>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
