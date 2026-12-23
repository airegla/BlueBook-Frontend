// Nombre: Empleados.jsx
// Ruta: frontend/src/page/Empleados.jsx
// Qué hace: CRUD de empleados con gremios múltiples (M:N), búsqueda, corte por fecha y paginador.

import { useEffect, useMemo, useState } from "react";
import { actualizar, crear, eliminar, listar } from "../api/client.js";
import { useTabla } from "../hooks/useTabla.js";
import { aInputFecha, fmtFecha, nombreCompleto } from "../utils/format.js";
import BarraTabla from "../block/BarraTabla.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Input from "../ui/Input.jsx";
import Modal from "../ui/Modal.jsx";
import Select from "../ui/Select.jsx";

const VACIO = {
  apellido: "",
  nombre: "",
  dni: "",
  cuil: "",
  legajo: "",
  puesto: "",
  email: "",
  cbu: "",
  fechaIngreso: "",
  fechaEgreso: "",
  estado: "ACTIVO",
  horasAnotadas: "",
  categoriaConvenio: "",
  nombrePlanilla: "",
  observaciones: "",
  gremioIds: [],
};

export default function Empleados() {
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
      const [emps, grems] = await Promise.all([listar("empleados"), listar("gremios", { activo: "true" })]);
      setItems(emps);
      setGremios(grems);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  const campos = useMemo(() => ["apellido", "nombre", "dni", "legajo", "puesto", (e) => e.gremios?.map((g) => g.gremio?.nombre).join(" ")], []);
  const tabla = useTabla(items, { campos, porPagina: 10, fechaDe: (e) => e.fechaIngreso });

  function abrirNuevo() {
    setEditandoId(null);
    setForm(VACIO);
    setErrorForm("");
    setModal(true);
  }

  function abrirEditar(emp) {
    setEditandoId(emp.id);
    setForm({
      ...VACIO,
      ...emp,
      fechaIngreso: aInputFecha(emp.fechaIngreso),
      fechaEgreso: aInputFecha(emp.fechaEgreso),
      horasAnotadas: emp.horasAnotadas ?? "",
      gremioIds: (emp.gremios || []).map((g) => g.gremioId),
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
        apellido: form.apellido,
        nombre: form.nombre,
        dni: form.dni,
        cuil: form.cuil || null,
        legajo: form.legajo || null,
        puesto: form.puesto || null,
        email: form.email || null,
        cbu: form.cbu || null,
        fechaIngreso: form.fechaIngreso,
        fechaEgreso: form.fechaEgreso || null,
        estado: form.estado,
        horasAnotadas: form.horasAnotadas === "" ? null : form.horasAnotadas,
        categoriaConvenio: form.categoriaConvenio || null,
        nombrePlanilla: form.nombrePlanilla || null,
        observaciones: form.observaciones || null,
        gremioIds: form.gremioIds,
      };
      if (editandoId) await actualizar("empleados", editandoId, body);
      else await crear("empleados", body);
      setModal(false);
      await cargar();
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function borrar(emp) {
    if (!window.confirm(`¿Dar de baja a ${nombreCompleto(emp)}? (baja lógica)`)) return;
    try {
      await eliminar("empleados", emp.id);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="cabecera-pagina">
        <h1>Empleados</h1>
        <Button onClick={abrirNuevo}>Nuevo empleado</Button>
      </div>
      {error && <p className="mensaje-error">{error}</p>}
      <BarraTabla tabla={tabla} placeholder="Buscar por nombre, DNI, legajo..." conFechas />
      {tabla.paginaItems.length === 0 ? (
        <EmptyState mensaje="No hay empleados para mostrar." />
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Apellido y nombre</th>
              <th>DNI</th>
              <th>Legajo</th>
              <th>Puesto</th>
              <th>Gremios</th>
              <th>Ingreso</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {tabla.paginaItems.map((emp) => (
              <tr key={emp.id}>
                <td>{nombreCompleto(emp)}</td>
                <td>{emp.dni}</td>
                <td>{emp.legajo || "—"}</td>
                <td>{emp.puesto || "—"}</td>
                <td>{(emp.gremios || []).map((g) => g.gremio?.nombre).filter(Boolean).join(", ") || "—"}</td>
                <td>{fmtFecha(emp.fechaIngreso)}</td>
                <td>
                  <Badge tono={emp.estado === "ACTIVO" ? "ok" : "neutro"}>{emp.estado}</Badge>
                </td>
                <td className="acciones-celda">
                  <Button variante="chico" onClick={() => abrirEditar(emp)}>
                    Editar
                  </Button>
                  <Button variante="chico peligro" onClick={() => borrar(emp)}>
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
        titulo={editandoId ? "Editar empleado" : "Nuevo empleado"}
        onCerrar={() => setModal(false)}
        ancho="grande"
        pie={
          <>
            <Button variante="secundario" onClick={() => setModal(false)}>
              Cancelar
            </Button>
            <Button tipo="submit" form="form-empleado" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Button>
          </>
        }
      >
        <form id="form-empleado" className="grilla-form" onSubmit={guardar}>
          <Input label="Apellido *" value={form.apellido} onChange={(e) => set("apellido", e.target.value)} required />
          <Input label="Nombre *" value={form.nombre} onChange={(e) => set("nombre", e.target.value)} required />
          <Input label="DNI *" value={form.dni} onChange={(e) => set("dni", e.target.value)} required />
          <Input label="CUIL" value={form.cuil} onChange={(e) => set("cuil", e.target.value)} />
          <Input label="Legajo" value={form.legajo} onChange={(e) => set("legajo", e.target.value)} />
          <Input label="Puesto" value={form.puesto} onChange={(e) => set("puesto", e.target.value)} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          <Input label="CBU" value={form.cbu} onChange={(e) => set("cbu", e.target.value)} />
          <Input
            label="Fecha de ingreso *"
            type="date"
            value={form.fechaIngreso}
            onChange={(e) => set("fechaIngreso", e.target.value)}
            required
          />
          <Input
            label="Fecha de egreso"
            type="date"
            value={form.fechaEgreso}
            onChange={(e) => set("fechaEgreso", e.target.value)}
          />
          <Select label="Estado" value={form.estado} onChange={(e) => set("estado", e.target.value)}>
            <option value="ACTIVO">ACTIVO</option>
            <option value="DADO_DE_BAJA">DADO_DE_BAJA</option>
          </Select>
          <Input
            label="Horas anotadas (base)"
            value={form.horasAnotadas}
            onChange={(e) => set("horasAnotadas", e.target.value)}
            inputMode="decimal"
          />
          <Input
            label="Categoría convenio"
            value={form.categoriaConvenio}
            onChange={(e) => set("categoriaConvenio", e.target.value)}
          />
          <Input
            label="Nombre en planilla"
            value={form.nombrePlanilla}
            onChange={(e) => set("nombrePlanilla", e.target.value)}
          />
          <Input
            label="Observaciones"
            className="campo-ancho"
            value={form.observaciones}
            onChange={(e) => set("observaciones", e.target.value)}
          />
          <fieldset className="campo-ancho grupo-checks">
            <legend>Gremios</legend>
            {gremios.length === 0 && <span className="campo-ayuda">No hay gremios activos.</span>}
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
