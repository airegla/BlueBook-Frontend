// Nombre: Auditoria.jsx
// Ruta: frontend/src/page/Auditoria.jsx
// Qué hace: consulta de auditoría (solo ADMIN) con filtros por actor, entidad, acción y fechas,
// búsqueda, paginador y detalle de cada registro.

import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/client.js";
import { useTabla } from "../hooks/useTabla.js";
import { fmtFechaHora } from "../utils/format.js";
import BarraTabla from "../block/BarraTabla.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Input from "../ui/Input.jsx";
import Modal from "../ui/Modal.jsx";
import Select from "../ui/Select.jsx";

const VACIO = { actor: "", entidad: "", accion: "", desde: "", hasta: "", take: "200" };
const ENTIDADES = [
  "",
  "Liquidacion",
  "Empleado",
  "Gremio",
  "ConceptoGremio",
  "Periodo",
  "Usuario",
  "ReciboBlanco",
  "HorasTrabajadas",
  "ConceptoIngreso",
  "MonotributoConfig",
  "Aguinaldo",
  "CategoriaMonotributo",
  "Auth",
];

function formatearDetalle(detalle) {
  if (!detalle) return "—";
  try {
    return JSON.stringify(JSON.parse(detalle), null, 2);
  } catch {
    return String(detalle);
  }
}

export default function Auditoria() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [aplicados, setAplicados] = useState(VACIO);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [detalle, setDetalle] = useState(null);

  const cargar = useCallback(async (filtros) => {
    setCargando(true);
    setError("");
    try {
      const query = {};
      for (const [k, v] of Object.entries(filtros)) {
        if (v !== "" && v !== undefined && v !== null) query[k] = v;
      }
      setItems(await api("/api/auditoria", { query }));
      setAplicados(filtros);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar(VACIO);
  }, [cargar]);

  const campos = useMemo(() => ["actor", "accion", "entidad", "entidadId", "detalle"], []);
  const tabla = useTabla(items, { campos, porPagina: 15, fechaDe: (a) => a.createdAt });

  function set(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function filtrar(e) {
    e.preventDefault();
    cargar(form);
  }

  function limpiar() {
    setForm(VACIO);
    cargar(VACIO);
  }

  return (
    <section>
      <div className="cabecera-pagina">
        <h1>Auditoría</h1>
        <Button variante="secundario" onClick={() => cargar(aplicados)} disabled={cargando}>
          Actualizar
        </Button>
      </div>
      {error && <p className="mensaje-error">{error}</p>}

      <form className="panel filtros filtros-auditoria" onSubmit={filtrar}>
        <Input label="Actor (email)" value={form.actor} onChange={(e) => set("actor", e.target.value)} />
        <Select label="Entidad" value={form.entidad} onChange={(e) => set("entidad", e.target.value)}>
          {ENTIDADES.map((ent) => (
            <option key={ent || "todas"} value={ent}>
              {ent || "Todas"}
            </option>
          ))}
        </Select>
        <Input label="Acción" value={form.accion} onChange={(e) => set("accion", e.target.value)} />
        <Input label="Desde" type="date" value={form.desde} onChange={(e) => set("desde", e.target.value)} />
        <Input label="Hasta" type="date" value={form.hasta} onChange={(e) => set("hasta", e.target.value)} />
        <Select label="Límite" value={form.take} onChange={(e) => set("take", e.target.value)}>
          <option value="100">100</option>
          <option value="200">200</option>
          <option value="500">500</option>
          <option value="1000">1000</option>
        </Select>
        <div className="campo-ancho acciones">
          <Button tipo="submit" disabled={cargando}>
            Filtrar
          </Button>
          <Button variante="secundario" onClick={limpiar} disabled={cargando}>
            Limpiar
          </Button>
        </div>
      </form>

      <BarraTabla tabla={tabla} placeholder="Buscar actor, acción, entidad o detalle..." />

      {cargando ? (
        <p className="cargando">Cargando...</p>
      ) : tabla.paginaItems.length === 0 ? (
        <EmptyState mensaje="No hay registros de auditoría para mostrar." />
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Actor</th>
              <th>Acción</th>
              <th>Entidad</th>
              <th>Entidad ID</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {tabla.paginaItems.map((a) => (
              <tr key={a.id}>
                <td>{fmtFechaHora(a.createdAt)}</td>
                <td>{a.actor}</td>
                <td>
                  <Badge tono="info">{a.accion}</Badge>
                </td>
                <td>{a.entidad}</td>
                <td className="texto-codigo">{a.entidadId || "—"}</td>
                <td>
                  <button type="button" className="enlace-detalle" onClick={() => setDetalle(a)}>
                    Ver detalle
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal abierto={Boolean(detalle)} titulo="Detalle de auditoría" ancho="grande" onCerrar={() => setDetalle(null)}>
        {detalle && (
          <div className="detalle-auditoria">
            <p className="detalle-datos">
              <strong>{detalle.accion}</strong> · {detalle.entidad} · {detalle.entidadId || "—"}
            </p>
            <p className="detalle-datos">
              Actor: {detalle.actor} · Fecha: {fmtFechaHora(detalle.createdAt)}
            </p>
            <pre className="bloque-codigo">{formatearDetalle(detalle.detalle)}</pre>
          </div>
        )}
      </Modal>
    </section>
  );
}
