// Nombre: Conceptos.jsx
// Ruta: frontend/src/page/Conceptos.jsx
// Qué hace: CRUD de conceptos flexibles vinculados a 1+ gremios (tipo, fórmula, defaults, activo).

import { useEffect, useMemo, useState } from "react";
import { actualizar, crear, eliminar, listar } from "../api/client.js";
import { useTabla } from "../hooks/useTabla.js";
import { fmtMonto } from "../utils/format.js";
import BarraTabla from "../block/BarraTabla.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Input from "../ui/Input.jsx";
import Modal from "../ui/Modal.jsx";
import Select from "../ui/Select.jsx";

const VACIO = {
  nombre: "",
  codigo: "",
  tipo: "HABER",
  categoria: "SUELDO",
  formula: "MANUAL",
  esBlue: true,
  esHoras: false,
  esFijo: true,
  esCategoriaConvenio: false,
  unidad: false,
  mostrarEnRecibo: true,
  activo: true,
  ultimoValor: "",
  cantidadDefecto: "",
  importeDefecto: "",
  orden: "0",
  observaciones: "",
  gremioIds: [],
};

const CHECKBOXES = [
  ["esBlue", "Es blue"],
  ["esHoras", "Es horas"],
  ["esFijo", "Es fijo"],
  ["esCategoriaConvenio", "Es categoría de convenio"],
  ["unidad", "Muestra unidades"],
  ["mostrarEnRecibo", "Mostrar en recibo"],
  ["activo", "Activo"],
];

export default function Conceptos() {
  const [items, setItems] = useState([]);
  const [gremios, setGremios] = useState([]);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [errorForm, setErrorForm] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      const [conceptos, grems] = await Promise.all([listar("conceptos-gremio"), listar("gremios")]);
      setItems(conceptos);
      setGremios(grems);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  const campos = useMemo(() => ["nombre", "codigo", "categoria", (c) => c.gremios?.map((g) => g.gremio?.nombre).join(" ")], []);
  const tabla = useTabla(items, { campos, porPagina: 10 });

  function abrirNuevo() {
    setEditandoId(null);
    setForm(VACIO);
    setErrorForm("");
    setModal(true);
  }

  function abrirEditar(c) {
    setEditandoId(c.id);
    setForm({
      nombre: c.nombre,
      codigo: c.codigo || "",
      tipo: c.tipo,
      categoria: c.categoria,
      formula: c.formula,
      esBlue: c.esBlue,
      esHoras: c.esHoras,
      esFijo: c.esFijo,
      esCategoriaConvenio: c.esCategoriaConvenio,
      unidad: c.unidad,
      mostrarEnRecibo: c.mostrarEnRecibo,
      activo: c.activo,
      ultimoValor: c.ultimoValor ?? "",
      cantidadDefecto: c.cantidadDefecto ?? "",
      importeDefecto: c.importeDefecto ?? "",
      orden: String(c.orden ?? 0),
      observaciones: c.observaciones || "",
      gremioIds: (c.gremios || []).map((g) => g.gremioId),
    });
    setErrorForm("");
    setModal(true);
  }

  function set(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function toggleGremio(id) {
    setForm((f) => ({
      ...f,
      gremioIds: f.gremioIds.includes(id) ? f.gremioIds.filter((x) => x !== id) : [...f.gremioIds, id],
    }));
  }

  async function guardar(e) {
    e.preventDefault();
    setErrorForm("");
    setGuardando(true);
    try {
      const body = {
        nombre: form.nombre,
        codigo: form.codigo || null,
        tipo: form.tipo,
        categoria: form.categoria,
        formula: form.formula,
        esBlue: form.esBlue,
        esHoras: form.esHoras,
        esFijo: form.esFijo,
        esCategoriaConvenio: form.esCategoriaConvenio,
        unidad: form.unidad,
        mostrarEnRecibo: form.mostrarEnRecibo,
        activo: form.activo,
        ultimoValor: form.ultimoValor === "" ? null : form.ultimoValor,
        cantidadDefecto: form.cantidadDefecto === "" ? null : form.cantidadDefecto,
        importeDefecto: form.importeDefecto === "" ? null : form.importeDefecto,
        orden: Number(form.orden) || 0,
        observaciones: form.observaciones || null,
        gremioIds: form.gremioIds,
      };
      if (editandoId) await actualizar("conceptos-gremio", editandoId, body);
      else await crear("conceptos-gremio", body);
      setModal(false);
      await cargar();
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function borrar(c) {
    if (!window.confirm(`¿Eliminar el concepto ${c.nombre}? Si está en uso se rechazará: desactívelo.`)) return;
    try {
      await eliminar("conceptos-gremio", c.id);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="cabecera-pagina">
        <h1>Conceptos</h1>
        <Button onClick={abrirNuevo}>Nuevo concepto</Button>
      </div>
      {error && <p className="mensaje-error">{error}</p>}
      <BarraTabla tabla={tabla} placeholder="Buscar por nombre o código..." />
      {tabla.paginaItems.length === 0 ? (
        <EmptyState mensaje="No hay conceptos para mostrar." />
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Orden</th>
              <th>Nombre</th>
              <th>Código</th>
              <th>Tipo</th>
              <th>Categoría</th>
              <th>Fórmula</th>
              <th>Gremios</th>
              <th className="num">Último valor</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {tabla.paginaItems.map((c) => (
              <tr key={c.id}>
                <td>{c.orden}</td>
                <td>
                  {c.nombre}
                  {c.esCategoriaConvenio && <span className="marca"> · cat. convenio</span>}
                </td>
                <td>{c.codigo || "—"}</td>
                <td>
                  <Badge tono={c.tipo === "HABER" ? "ok" : "error"}>{c.tipo}</Badge>
                </td>
                <td>{c.categoria}</td>
                <td>{c.formula}</td>
                <td>{(c.gremios || []).map((g) => g.gremio?.nombre).filter(Boolean).join(", ") || "—"}</td>
                <td className="num">{c.ultimoValor != null ? fmtMonto(c.ultimoValor) : "—"}</td>
                <td>
                  <Badge tono={c.activo ? "ok" : "neutro"}>{c.activo ? "ACTIVO" : "INACTIVO"}</Badge>
                </td>
                <td className="acciones-celda">
                  <Button variante="chico" onClick={() => abrirEditar(c)}>
                    Editar
                  </Button>
                  <Button variante="chico peligro" onClick={() => borrar(c)}>
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal
        abierto={modal}
        titulo={editandoId ? "Editar concepto" : "Nuevo concepto"}
        onCerrar={() => setModal(false)}
        ancho="grande"
        pie={
          <>
            <Button variante="secundario" onClick={() => setModal(false)}>
              Cancelar
            </Button>
            <Button tipo="submit" form="form-concepto" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Button>
          </>
        }
      >
        <form id="form-concepto" className="grilla-form" onSubmit={guardar}>
          <Input label="Nombre *" value={form.nombre} onChange={(e) => set("nombre", e.target.value)} required />
          <Input label="Código" value={form.codigo} onChange={(e) => set("codigo", e.target.value)} />
          <Select label="Tipo" value={form.tipo} onChange={(e) => set("tipo", e.target.value)}>
            <option value="HABER">HABER (suma)</option>
            <option value="DEBE">DEBE (resta)</option>
          </Select>
          <Select label="Categoría" value={form.categoria} onChange={(e) => set("categoria", e.target.value)}>
            <option value="SUELDO">SUELDO</option>
            <option value="APORTES">APORTES</option>
            <option value="SERVICIO">SERVICIO</option>
            <option value="OTRO">OTRO</option>
          </Select>
          <Select label="Fórmula" value={form.formula} onChange={(e) => set("formula", e.target.value)}>
            <option value="MANUAL">MANUAL</option>
            <option value="CANTIDAD_IMPORTE">CANTIDAD_IMPORTE</option>
            <option value="PORCENTAJE">PORCENTAJE</option>
            <option value="PROPORCIONAL_30">PROPORCIONAL_30</option>
          </Select>
          <Input
            label="Orden"
            type="number"
            min="0"
            value={form.orden}
            onChange={(e) => set("orden", e.target.value)}
          />
          <Input
            label="Último valor"
            value={form.ultimoValor}
            onChange={(e) => set("ultimoValor", e.target.value)}
            inputMode="decimal"
          />
          <Input
            label="Cantidad por defecto"
            value={form.cantidadDefecto}
            onChange={(e) => set("cantidadDefecto", e.target.value)}
            inputMode="decimal"
          />
          <Input
            label="Importe por defecto"
            value={form.importeDefecto}
            onChange={(e) => set("importeDefecto", e.target.value)}
            inputMode="decimal"
          />
          <Input
            label="Observaciones"
            className="campo-ancho"
            value={form.observaciones}
            onChange={(e) => set("observaciones", e.target.value)}
          />
          <fieldset className="campo-ancho grupo-checks">
            <legend>Opciones</legend>
            {CHECKBOXES.map(([clave, texto]) => (
              <label key={clave} className="campo-check">
                <input type="checkbox" checked={form[clave]} onChange={(e) => set(clave, e.target.checked)} />
                <span>{texto}</span>
              </label>
            ))}
          </fieldset>
          <fieldset className="campo-ancho grupo-checks">
            <legend>Gremios (al menos uno si el concepto está activo)</legend>
            {gremios.map((g) => (
              <label key={g.id} className="campo-check">
                <input
                  type="checkbox"
                  checked={form.gremioIds.includes(g.id)}
                  onChange={() => toggleGremio(g.id)}
                />
                <span>{g.nombre}</span>
              </label>
            ))}
          </fieldset>
          {errorForm && <p className="mensaje-error campo-ancho">{errorForm}</p>}
        </form>
      </Modal>
    </section>
  );
}
