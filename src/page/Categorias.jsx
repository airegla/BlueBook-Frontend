// Nombre: Categorias.jsx
// Ruta: frontend/src/page/Categorias.jsx
// Qué hace: CRUD manual de categorías de monotributo (A-G) con topes/cuotas AFIP.

import { useEffect, useState } from "react";
import { actualizar, crear, eliminar, listar } from "../api/client.js";
import { fmtFecha, fmtMonto } from "../utils/format.js";
import Button from "../ui/Button.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Input from "../ui/Input.jsx";
import Modal from "../ui/Modal.jsx";

const VACIO = {
  categoria: "",
  letra: "",
  topeIngresosBrutos: "",
  montoCuota: "",
  fuente: "",
  nota: "",
};

export default function Categorias() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [errorForm, setErrorForm] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      setItems(await listar("categorias-monotributo"));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  function abrirNuevo() {
    setEditandoId(null);
    setForm(VACIO);
    setErrorForm("");
    setModal(true);
  }

  function abrirEditar(c) {
    setEditandoId(c.id);
    setForm({
      categoria: String(c.categoria),
      letra: c.letra,
      topeIngresosBrutos: c.topeIngresosBrutos ?? "",
      montoCuota: c.montoCuota ?? "",
      fuente: c.fuente || "",
      nota: c.nota || "",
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
        categoria: Number(form.categoria),
        letra: form.letra,
        topeIngresosBrutos: form.topeIngresosBrutos === "" ? null : form.topeIngresosBrutos,
        montoCuota: form.montoCuota === "" ? null : form.montoCuota,
        fuente: form.fuente || null,
        nota: form.nota || null,
      };
      if (editandoId) await actualizar("categorias-monotributo", editandoId, body);
      else await crear("categorias-monotributo", body);
      setModal(false);
      await cargar();
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function borrar(c) {
    if (!window.confirm(`¿Eliminar la categoría ${c.letra} (${c.categoria})?`)) return;
    try {
      await eliminar("categorias-monotributo", c.id);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="cabecera-pagina">
        <h1>Categorías de monotributo</h1>
        <Button onClick={abrirNuevo}>Nueva categoría</Button>
      </div>
      <p className="nota">Valores AFIP cargados manualmente. Si topes/cuotas están vacíos, cárguelos desde AFIP.</p>
      {error && <p className="mensaje-error">{error}</p>}
      {items.length === 0 ? (
        <EmptyState mensaje="No hay categorías cargadas." />
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th className="num">Categoría</th>
              <th>Letra</th>
              <th className="num">Tope ingresos brutos</th>
              <th className="num">Cuota</th>
              <th>Fuente</th>
              <th>Actualizado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id}>
                <td className="num">{c.categoria}</td>
                <td>{c.letra}</td>
                <td className="num">{c.topeIngresosBrutos != null ? fmtMonto(c.topeIngresosBrutos) : "—"}</td>
                <td className="num">{c.montoCuota != null ? fmtMonto(c.montoCuota) : "—"}</td>
                <td>{c.fuente || "—"}</td>
                <td>{fmtFecha(c.actualizadoEn) || "—"}</td>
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
        titulo={editandoId ? "Editar categoría" : "Nueva categoría"}
        onCerrar={() => setModal(false)}
        pie={
          <>
            <Button variante="secundario" onClick={() => setModal(false)}>
              Cancelar
            </Button>
            <Button tipo="submit" form="form-categoria" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Button>
          </>
        }
      >
        <form id="form-categoria" className="grilla-form" onSubmit={guardar}>
          <Input
            label="Categoría (1-7) *"
            type="number"
            min="1"
            max="7"
            value={form.categoria}
            onChange={(e) => set("categoria", e.target.value)}
            required
          />
          <Input label="Letra *" maxLength={1} value={form.letra} onChange={(e) => set("letra", e.target.value)} required />
          <Input
            label="Tope ingresos brutos"
            value={form.topeIngresosBrutos}
            onChange={(e) => set("topeIngresosBrutos", e.target.value)}
            inputMode="decimal"
          />
          <Input
            label="Monto cuota"
            value={form.montoCuota}
            onChange={(e) => set("montoCuota", e.target.value)}
            inputMode="decimal"
          />
          <Input label="Fuente" value={form.fuente} onChange={(e) => set("fuente", e.target.value)} />
          <Input label="Nota" value={form.nota} onChange={(e) => set("nota", e.target.value)} />
          {errorForm && <p className="mensaje-error campo-ancho">{errorForm}</p>}
        </form>
      </Modal>
    </section>
  );
}
