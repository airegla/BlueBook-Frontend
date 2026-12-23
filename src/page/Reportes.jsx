// Nombre: Reportes.jsx
// Ruta: frontend/src/page/Reportes.jsx
// Qué hace: reportes agregados (GET /api/reportes) con filtros por período, empleado, gremio,
// estado y fechas; totales generales y tablas por empleado, período, gremio y detalle.

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, listar } from "../api/client.js";
import { exportarReporteCsv, exportarReportePdf } from "../api/reporte.js";
import { useTabla } from "../hooks/useTabla.js";
import { fmtFecha, fmtMonto, nombreCompleto } from "../utils/format.js";
import BarraTabla from "../block/BarraTabla.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Select from "../ui/Select.jsx";
import Input from "../ui/Input.jsx";

const VACIO = { periodoId: "", empleadoId: "", gremioId: "", estado: "", desde: "", hasta: "" };

export default function Reportes() {
  const [periodos, setPeriodos] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [gremios, setGremios] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [reporte, setReporte] = useState(null);
  const [filtrosUsados, setFiltrosUsados] = useState({});
  const [exportando, setExportando] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  const generar = useCallback(async (filtros) => {
    setCargando(true);
    setError("");
    try {
      const query = {};
      for (const [k, v] of Object.entries(filtros)) {
        if (v !== "" && v !== undefined && v !== null) query[k] = v;
      }
      const data = await api("/api/reportes", { query });
      setReporte(data);
      setFiltrosUsados(query);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  async function exportar(formato) {
    setExportando(formato);
    setError("");
    try {
      if (formato === "csv") await exportarReporteCsv(filtrosUsados);
      else await exportarReportePdf(filtrosUsados);
    } catch (err) {
      setError(err.message);
    } finally {
      setExportando("");
    }
  }

  useEffect(() => {
    Promise.all([listar("periodos"), listar("empleados"), listar("gremios")])
      .then(([pers, emps, grems]) => {
        setPeriodos(pers);
        setEmpleados(emps);
        setGremios(grems);
      })
      .catch((err) => setError(err.message));
    generar(VACIO);
  }, [generar]);

  const camposEmpleado = useMemo(() => ["apellido", "nombre", "dni", "categoriaConvenio"], []);
  const camposPeriodo = useMemo(() => ["nombre", "anio", "mes"], []);
  const camposGremio = useMemo(() => ["nombre"], []);
  const camposDetalle = useMemo(
    () => [(d) => `${d.empleado?.apellido} ${d.empleado?.nombre}`, (d) => d.periodo?.nombre, "tipo", "estado"],
    []
  );
  const tablaEmpleado = useTabla(reporte?.porEmpleado || [], { campos: camposEmpleado, porPagina: 10 });
  const tablaPeriodo = useTabla(reporte?.porPeriodo || [], { campos: camposPeriodo, porPagina: 10 });
  const tablaGremio = useTabla(reporte?.porGremio || [], { campos: camposGremio, porPagina: 10 });
  const tablaDetalle = useTabla(reporte?.detalle || [], {
    campos: camposDetalle,
    porPagina: 10,
    fechaDe: (d) => d.fechaPago,
  });

  function set(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function filtrar(e) {
    e.preventDefault();
    generar(form);
  }

  function limpiar() {
    setForm(VACIO);
    generar(VACIO);
  }

  const t = reporte?.totales;
  const h = reporte?.horas;
  const ag = reporte?.aguinaldos;
  const mo = reporte?.monotributo;

  return (
    <section>
      <div className="cabecera-pagina">
        <h1>Reportes</h1>
        <div className="acciones">
          <Button
            variante="secundario"
            disabled={!reporte || cargando || Boolean(exportando)}
            onClick={() => exportar("csv")}
          >
            {exportando === "csv" ? "Exportando..." : "Exportar CSV"}
          </Button>
          <Button
            variante="secundario"
            disabled={!reporte || cargando || Boolean(exportando)}
            onClick={() => exportar("pdf")}
          >
            {exportando === "pdf" ? "Exportando..." : "Exportar PDF"}
          </Button>
        </div>
      </div>
      {error && <p className="mensaje-error">{error}</p>}

      <form className="panel filtros filtros-reportes" onSubmit={filtrar}>
        <Select label="Período" value={form.periodoId} onChange={(e) => set("periodoId", e.target.value)}>
          <option value="">Todos</option>
          {periodos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
            </option>
          ))}
        </Select>
        <Select label="Empleado" value={form.empleadoId} onChange={(e) => set("empleadoId", e.target.value)}>
          <option value="">Todos</option>
          {empleados.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {nombreCompleto(emp)} — DNI {emp.dni}
            </option>
          ))}
        </Select>
        <Select label="Gremio" value={form.gremioId} onChange={(e) => set("gremioId", e.target.value)}>
          <option value="">Todos</option>
          {gremios.map((g) => (
            <option key={g.id} value={g.id}>
              {g.nombre}
            </option>
          ))}
        </Select>
        <Select label="Estado" value={form.estado} onChange={(e) => set("estado", e.target.value)}>
          <option value="">Todos</option>
          <option value="PENDIENTE">PENDIENTE</option>
          <option value="LIQUIDADO">LIQUIDADO</option>
          <option value="CERRADO">CERRADO</option>
        </Select>
        <Input label="Desde" type="date" value={form.desde} onChange={(e) => set("desde", e.target.value)} />
        <Input label="Hasta" type="date" value={form.hasta} onChange={(e) => set("hasta", e.target.value)} />
        <div className="campo-ancho acciones">
          <Button tipo="submit" disabled={cargando}>
            {cargando ? "Generando..." : "Generar reporte"}
          </Button>
          <Button variante="secundario" onClick={limpiar} disabled={cargando}>
            Limpiar filtros
          </Button>
        </div>
      </form>

      {cargando && !reporte ? (
        <p className="cargando">Cargando reporte...</p>
      ) : !reporte ? (
        <EmptyState mensaje="Sin datos para el reporte." />
      ) : (
        <>
          <div className="tarjetas">
            <div className="tarjeta">
              <span className="tarjeta-num">{t.documentos}</span>
              <span className="tarjeta-label">Documentos</span>
            </div>
            <div className="tarjeta">
              <span className="tarjeta-num">{fmtMonto(t.sueldoBruto)}</span>
              <span className="tarjeta-label">Sueldo bruto</span>
            </div>
            <div className="tarjeta">
              <span className="tarjeta-num">{fmtMonto(t.liquidoReal)}</span>
              <span className="tarjeta-label">Líquido real</span>
            </div>
            <div className="tarjeta">
              <span className="tarjeta-num">{fmtMonto(t.netoReciboBlanco)}</span>
              <span className="tarjeta-label">Neto recibo blanco</span>
            </div>
            <div className="tarjeta">
              <span className="tarjeta-num">{fmtMonto(t.saldoAdeudado)}</span>
              <span className="tarjeta-label">Saldo adeudado</span>
            </div>
            <div className="tarjeta">
              <span className="tarjeta-num">{fmtMonto(t.totalPagado)}</span>
              <span className="tarjeta-label">Pagado</span>
            </div>
          </div>

          <div className="panel resumen-extra">
            <div className="linea-resumen">
              <span>Horas trabajadas: <strong>{h.horasTrabajadas}</strong></span>
              <span>Horas blanco: <strong>{h.horasBlanco}</strong></span>
              <span>Delta horas: <strong>{h.horasDelta}</strong></span>
              <span>Valor hora promedio: <strong>{fmtMonto(h.valorHoraPromedio)}</strong></span>
            </div>
            <div className="linea-resumen">
              <span>Aguinaldos ({ag.cantidad}): <strong>{fmtMonto(ag.total)}</strong></span>
              <span>Monotributo ({mo.cantidad}): <strong>{fmtMonto(mo.total)}</strong></span>
              <span>Pagado por empresa: <strong>{fmtMonto(mo.empresa)}</strong></span>
              <span>Pagado por empleado: <strong>{fmtMonto(mo.empleado)}</strong></span>
              <span>Antigüedad ({t.antiguedadDocumentos} doc.): <strong>{fmtMonto(t.antiguedadTotal)}</strong></span>
            </div>
          </div>

          <div className="panel">
            <h2>Por empleado</h2>
            <BarraTabla tabla={tablaEmpleado} placeholder="Buscar empleado..." />
            {tablaEmpleado.paginaItems.length === 0 ? (
              <EmptyState mensaje="Sin datos por empleado." />
            ) : (
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Empleado</th>
                    <th>DNI</th>
                    <th>Categoría</th>
                    <th>Gremios</th>
                    <th className="num">Docs</th>
                    <th className="num">Bruto</th>
                    <th className="num">Líquido real</th>
                    <th className="num">Neto blanco</th>
                    <th className="num">Saldo</th>
                    <th className="num">Horas</th>
                    <th className="num">Aguinaldo</th>
                    <th className="num">Monotributo</th>
                  </tr>
                </thead>
                <tbody>
                  {tablaEmpleado.paginaItems.map((e) => (
                    <tr key={e.empleadoId}>
                      <td>{e.apellido}, {e.nombre}</td>
                      <td>{e.dni}</td>
                      <td>{e.categoriaConvenio || "—"}</td>
                      <td>{(e.gremios || []).join(", ") || "—"}</td>
                      <td className="num">{e.documentos}</td>
                      <td className="num">{fmtMonto(e.sueldoBruto)}</td>
                      <td className="num">{fmtMonto(e.liquidoReal)}</td>
                      <td className="num">{fmtMonto(e.netoReciboBlanco)}</td>
                      <td className="num">{fmtMonto(e.saldoAdeudado)}</td>
                      <td className="num">{e.horasTrabajadas}</td>
                      <td className="num">{fmtMonto(e.aguinaldo)}</td>
                      <td className="num">{fmtMonto(e.monotributo)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="panel">
            <h2>Por período</h2>
            <BarraTabla tabla={tablaPeriodo} placeholder="Buscar período..." />
            {tablaPeriodo.paginaItems.length === 0 ? (
              <EmptyState mensaje="Sin datos por período." />
            ) : (
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Período</th>
                    <th className="num">Docs</th>
                    <th className="num">Bruto</th>
                    <th className="num">Líquido real</th>
                    <th className="num">Neto blanco</th>
                    <th className="num">Saldo</th>
                    <th className="num">Horas</th>
                    <th className="num">Aguinaldo</th>
                    <th className="num">Monotributo</th>
                  </tr>
                </thead>
                <tbody>
                  {tablaPeriodo.paginaItems.map((p) => (
                    <tr key={p.periodoId}>
                      <td>{p.nombre}</td>
                      <td className="num">{p.documentos}</td>
                      <td className="num">{fmtMonto(p.sueldoBruto)}</td>
                      <td className="num">{fmtMonto(p.liquidoReal)}</td>
                      <td className="num">{fmtMonto(p.netoReciboBlanco)}</td>
                      <td className="num">{fmtMonto(p.saldoAdeudado)}</td>
                      <td className="num">{p.horasTrabajadas}</td>
                      <td className="num">{fmtMonto(p.aguinaldo)}</td>
                      <td className="num">{fmtMonto(p.monotributo)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="panel">
            <h2>Por gremio</h2>
            <BarraTabla tabla={tablaGremio} placeholder="Buscar gremio..." />
            {tablaGremio.paginaItems.length === 0 ? (
              <EmptyState mensaje="Sin datos por gremio." />
            ) : (
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Gremio</th>
                    <th className="num">Docs</th>
                    <th className="num">Bruto</th>
                    <th className="num">Líquido real</th>
                    <th className="num">Neto blanco</th>
                    <th className="num">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {tablaGremio.paginaItems.map((g) => (
                    <tr key={g.gremioId}>
                      <td>{g.nombre}</td>
                      <td className="num">{g.documentos}</td>
                      <td className="num">{fmtMonto(g.sueldoBruto)}</td>
                      <td className="num">{fmtMonto(g.liquidoReal)}</td>
                      <td className="num">{fmtMonto(g.netoReciboBlanco)}</td>
                      <td className="num">{fmtMonto(g.saldoAdeudado)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="panel">
            <h2>Detalle de documentos</h2>
            <BarraTabla tabla={tablaDetalle} placeholder="Buscar empleado, período, tipo o estado..." conFechas />
            {tablaDetalle.paginaItems.length === 0 ? (
              <EmptyState mensaje="Sin documentos." />
            ) : (
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Empleado</th>
                    <th>Período</th>
                    <th>Tipo</th>
                    <th>Estado</th>
                    <th className="num">Bruto</th>
                    <th className="num">Líquido real</th>
                    <th className="num">Saldo</th>
                    <th>Fecha pago</th>
                  </tr>
                </thead>
                <tbody>
                  {tablaDetalle.paginaItems.map((d) => (
                    <tr key={d.id}>
                      <td>{nombreCompleto(d.empleado)}</td>
                      <td>{d.periodo?.nombre}</td>
                      <td>{d.tipo}</td>
                      <td>
                        <Badge tono={d.estado === "CERRADO" ? "ok" : d.estado === "LIQUIDADO" ? "info" : "aviso"}>
                          {d.estado}
                        </Badge>
                      </td>
                      <td className="num">{fmtMonto(d.sueldoBruto)}</td>
                      <td className="num">{fmtMonto(d.liquidoReal)}</td>
                      <td className="num">{fmtMonto(d.saldoAdeudado)}</td>
                      <td>{fmtFecha(d.fechaPago)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </section>
  );
}
