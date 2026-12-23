// Nombre: Gremios.jsx
// Ruta: frontend/src/page/Gremios.jsx
// Qué hace: CRUD de gremios (agrupador flexible) con porcentaje de antigüedad y baja lógica.

import { useEffect, useMemo, useState } from "react";
import { actualizar, crear, eliminar, listar } from "../api/client.js";
import { useTabla } from "../hooks/useTabla.js";
import { aFraccion, fmtPorcentaje } from "../utils/format.js";
import BarraTabla from "../block/BarraTabla.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Input from "../ui/Input.jsx";
import Modal from "../ui/Modal.jsx";
import Select from "../ui/Select.jsx";

const VACIO = {
  nombre: "",
  scope: "PROVINCIAL",
  provincia: "",
  ciudad: "",
  porcentajeAntiguedad: "1",
  descripcion: "",
  activo: true,
};

export default function Gremios() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [errorForm, setErrorForm] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      setItems(await listar("gremios"));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  const campos = useMemo(() => ["nombre", "provincia", "ciudad", "descripcion"], []);
  const tabla = useTabla(items, { campos, porPagina: 10 });

  function abrirNuevo() {
    setEditandoId(null);
    setForm(VACIO);
    setErrorForm("");
    setModal(true);
  }

  function abrirEditar(g) {
    setEditandoId(g.id);
    setForm({
      nombre: g.nombre,
      scope: g.scope,
      provincia: g.provincia || "",
      ciudad: g.ciudad || "",
      porcentajeAntiguedad: String(Number(g.porcentajeAntiguedad) * 100),
      descripcion: g.descripcion || "",
      activo: g.activo,
    });
    setErrorForm("");
    setModal(true);
  }

  function set(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function guardar(e) {
    e.preventDefault();
    setErrorForm("");
    setGuardando(true);
    try {
      const body = {
        nombre: form.nombre,
        scope: form.scope,
        provincia: form.provincia || null,
        ciudad: form.ciudad || null,
        porcentajeAntiguedad: aFraccion(form.porcentajeAntiguedad),
        descripcion: form.descripcion || null,
        activo: form.activo,
      };
      if (editandoId) await actualizar("gremios", editandoId, body);
      else await crear("gremios", body);
      setModal(false);
      await cargar();
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function baja(g) {
    if (!window.confirm(`¿Dar de baja el gremio ${g.nombre}? (activo=false)`)) return;
    try {
      await eliminar("gremios", g.id);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="cabecera-pagina">
        <h1>Gremios</h1>
        <Button onClick={abrirNuevo}>Nuevo gremio</Button>
      </div>
      {error && <p className="mensaje-error">{error}</p>}
      <BarraTabla tabla={tabla} placeholder="Buscar gremio..." />
      {tabla.paginaItems.length === 0 ? (
        <EmptyState mensaje="No hay gremios para mostrar." />
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Scope</th>
              <th>Provincia / Ciudad</th>
              <th className="num">Antigüedad</th>
              <th className="num">Empleados</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {tabla.paginaItems.map((g) => (
              <tr key={g.id}>
                <td>{g.nombre}</td>
                <td>{g.scope}</td>
                <td>{[g.ciudad, g.provincia].filter(Boolean).join(", ") || "—"}</td>
                <td className="num">{fmtPorcentaje(g.porcentajeAntiguedad)}</td>
                <td className="num">{g._count?.empleados ?? 0}</td>
                <td>
                  <Badge tono={g.activo ? "ok" : "neutro"}>{g.activo ? "ACTIVO" : "INACTIVO"}</Badge>
                </td>
                <td className="acciones-celda">
                  <Button variante="chico" onClick={() => abrirEditar(g)}>
                    Editar
                  </Button>
                  <Button variante="chico peligro" onClick={() => baja(g)} disabled={!g.activo}>
                    Baja
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal
        abierto={modal}
        titulo={editandoId ? "Editar gremio" : "Nuevo gremio"}
        onCerrar={() => setModal(false)}
        pie={
          <>
            <Button variante="secundario" onClick={() => setModal(false)}>
              Cancelar
            </Button>
            <Button tipo="submit" form="form-gremio" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Button>
          </>
        }
      >
        <form id="form-gremio" className="grilla-form" onSubmit={guardar}>
          <Input label="Nombre *" value={form.nombre} onChange={(e) => set("nombre", e.target.value)} required />
          <Select label="Scope" value={form.scope} onChange={(e) => set("scope", e.target.value)}>
            <option value="PROVINCIAL">PROVINCIAL</option>
            <option value="NACIONAL">NACIONAL</option>
          </Select>
          <Input label="Provincia" value={form.provincia} onChange={(e) => set("provincia", e.target.value)} />
          <Input label="Ciudad" value={form.ciudad} onChange={(e) => set("ciudad", e.target.value)} />
          <Input
            label="Antigüedad (% anual)"
            value={form.porcentajeAntiguedad}
            onChange={(e) => set("porcentajeAntiguedad", e.target.value)}
            inputMode="decimal"
            ayuda="Ej.: 1 = 1% del sueldo por año"
          />
          <Input
            label="Descripción"
            className="campo-ancho"
            value={form.descripcion}
            onChange={(e) => set("descripcion", e.target.value)}
          />
          <Input
            label="Activo"
            type="checkbox"
            checked={form.activo}
            onChange={(e) => set("activo", e.target.checked)}
          />
          {errorForm && <p className="mensaje-error campo-ancho">{errorForm}</p>}
        </form>
      </Modal>
    </section>
  );
}
