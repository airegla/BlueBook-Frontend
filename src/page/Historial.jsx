// Nombre: Historial.jsx
// Ruta: frontend/src/page/Historial.jsx
// Qué hace: historial de liquidaciones con filtros por período/empleado/gremio, búsqueda,
// corte por fecha, paginador y detalle (asientos, pagos, reapertura, notas/ajustes).

import { useCallback, useEffect, useMemo, useState } from "react";
import { listar } from "../api/client.js";
import { descargarBoletaPdf } from "../api/pdf.js";
import { useTabla } from "../hooks/useTabla.js";
import { fmtFecha, fmtMonto, nombreCompleto } from "../utils/format.js";
import BarraTabla from "../block/BarraTabla.jsx";
import DetalleLiquidacion from "../block/DetalleLiquidacion.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Modal from "../ui/Modal.jsx";
import Select from "../ui/Select.jsx";

function tonoEstado(estado) {
  if (estado === "CERRADO") return "ok";
  if (estado === "LIQUIDADO") return "info";
  return "aviso";
}

export default function Historial() {
  const [liquidaciones, setLiquidaciones] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [periodos, setPeriodos] = useState([]);
  const [gremios, setGremios] = useState([]);
  const [filtros, setFiltros] = useState({ periodoId: "", empleadoId: "", gremioId: "" });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [detalleId, setDetalleId] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [liqs, emps, pers, grems] = await Promise.all([
        listar("liquidaciones"),
        listar("empleados"),
        listar("periodos"),
        listar("gremios"),
      ]);
      setLiquidaciones(liqs);
      setEmpleados(emps);
      setPeriodos(pers);
      setGremios(grems);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const gremiosPorEmpleado = useMemo(() => {
    const mapa = new Map();
    for (const emp of empleados) {
      mapa.set(emp.id, (emp.gremios || []).map((g) => g.gremioId));
    }
    return mapa;
  }, [empleados]);

  const filtradas = useMemo(() => {
    return liquidaciones.filter((l) => {
      if (filtros.periodoId && l.periodoId !== filtros.periodoId) return false;
      if (filtros.empleadoId && l.empleadoId !== filtros.empleadoId) return false;
      if (filtros.gremioId) {
        const gids = gremiosPorEmpleado.get(l.empleadoId) || [];
        if (!gids.includes(filtros.gremioId)) return false;
      }
      return true;
    });
  }, [liquidaciones, filtros, gremiosPorEmpleado]);

  const campos = useMemo(
    () => [
      (l) => `${l.empleado?.apellido} ${l.empleado?.nombre}`,
      (l) => l.empleado?.dni,
      (l) => l.periodo?.nombre,
      "tipo",
      "estado",
    ],
    []
  );
  const tabla = useTabla(filtradas, {
    campos,
    porPagina: 10,
    fechaDe: (l) => l.fechaPago,
  });

  function setFiltro(campo, valor) {
    setFiltros((f) => ({ ...f, [campo]: valor }));
  }

  return (
    <section>
      <div className="cabecera-pagina">
        <h1>Historial de liquidaciones</h1>
        <Button variante="secundario" onClick={cargar} disabled={cargando}>
          Actualizar
        </Button>
      </div>
      {error && <p className="mensaje-error">{error}</p>}

      <div className="panel filtros">
        <Select label="Período" value={filtros.periodoId} onChange={(e) => setFiltro("periodoId", e.target.value)}>
          <option value="">Todos</option>
          {periodos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
            </option>
          ))}
        </Select>
        <Select label="Empleado" value={filtros.empleadoId} onChange={(e) => setFiltro("empleadoId", e.target.value)}>
          <option value="">Todos</option>
          {empleados.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {nombreCompleto(emp)} — DNI {emp.dni}
            </option>
          ))}
        </Select>
        <Select label="Gremio" value={filtros.gremioId} onChange={(e) => setFiltro("gremioId", e.target.value)}>
          <option value="">Todos</option>
          {gremios.map((g) => (
            <option key={g.id} value={g.id}>
              {g.nombre}
            </option>
          ))}
        </Select>
      </div>

      <BarraTabla tabla={tabla} placeholder="Buscar empleado, período, tipo o estado..." conFechas />

      {cargando ? (
        <p className="cargando">Cargando...</p>
      ) : tabla.paginaItems.length === 0 ? (
        <EmptyState mensaje="No hay liquidaciones para mostrar con esos filtros." />
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Empleado</th>
              <th>Período</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th className="num">Neto blanco</th>
              <th className="num">Sueldo bruto</th>
              <th className="num">Líquido real</th>
              <th className="num">Saldo</th>
              <th>Fecha pago</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {tabla.paginaItems.map((l) => (
              <tr key={l.id}>
                <td>
                  {nombreCompleto(l.empleado)}
                  {l.empleado?.dni && <div className="detalle-sub">DNI {l.empleado.dni}</div>}
                </td>
                <td>{l.periodo?.nombre || "—"}</td>
                <td>{l.tipo}</td>
                <td>
                  <Badge tono={tonoEstado(l.estado)}>{l.estado}</Badge>
                  {l.version > 1 && <span className="marca"> v{l.version}</span>}
                  {l.reabierta && <span className="marca"> reabierta</span>}
                </td>
                <td className="num">{fmtMonto(l.netoReciboBlanco)}</td>
                <td className="num">{fmtMonto(l.sueldoBruto)}</td>
                <td className="num">{fmtMonto(l.liquidoReal)}</td>
                <td className="num">{fmtMonto(l.saldoAdeudado)}</td>
                <td>{fmtFecha(l.fechaPago)}</td>
                <td className="acciones-celda">
                  <Button variante="chico" onClick={() => setDetalleId(l.id)}>
                    Ver detalle
                  </Button>
                  {l.estado !== "PENDIENTE" && (
                    <Button
                      variante="chico"
                      onClick={() =>
                        descargarBoletaPdf(l.id).catch((err) => setError(err.message))
                      }
                    >
                      PDF
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal
        abierto={Boolean(detalleId)}
        titulo="Detalle de liquidación"
        ancho="grande"
        onCerrar={() => setDetalleId(null)}
      >
        {detalleId && (
          <DetalleLiquidacion
            id={detalleId}
            onCambio={() => {
              cargar();
            }}
          />
        )}
      </Modal>
    </section>
  );
}
