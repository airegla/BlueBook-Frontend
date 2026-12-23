// Nombre: Periodos.jsx
// Ruta: frontend/src/page/Periodos.jsx
// Qué hace: CRUD de períodos mensuales, cierre y reapertura (reapertura solo ADMIN).

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { actualizar, api, crear, eliminar, listar } from "../api/client.js";
import { useAuth } from "../hooks/useAuth.jsx";
import { useTabla } from "../hooks/useTabla.js";
import BarraTabla from "../block/BarraTabla.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Input from "../ui/Input.jsx";
import Modal from "../ui/Modal.jsx";
import Select from "../ui/Select.jsx";

const VACIO = { anio: new Date().getFullYear(), mes: new Date().getMonth() + 1, nombre: "" };

export default function Periodos() {
  const { esAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [errorForm, setErrorForm] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      setItems(await listar("periodos"));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  const campos = useMemo(() => ["nombre", "anio", "mes", "estado"], []);
  const tabla = useTabla(items, { campos, porPagina: 12 });

  function abrirNuevo() {
    setEditandoId(null);
    setForm(VACIO);
    setErrorForm("");
    setModal(true);
  }

  function abrirEditar(p) {
    setEditandoId(p.id);
    setForm({ anio: p.anio, mes: p.mes, nombre: p.nombre });
    setErrorForm("");
    setModal(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setErrorForm("");
    setGuardando(true);
    try {
      if (editandoId) {
        await actualizar("periodos", editandoId, { nombre: form.nombre });
      } else {
        await crear("periodos", {
          anio: Number(form.anio),
          mes: Number(form.mes),
          nombre: form.nombre || undefined,
        });
      }
      setModal(false);
      await cargar();
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(p, estado) {
    const texto = estado === "CERRADO" ? "cerrar" : "reabrir";
    if (!window.confirm(`¿${texto[0].toUpperCase() + texto.slice(1)} el período ${p.nombre}?`)) return;
    try {
      await api(`/api/periodos/${p.id}/${estado === "CERRADO" ? "cerrar" : "reabrir"}`, { method: "POST" });
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function borrar(p) {
    if (!window.confirm(`¿Eliminar el período ${p.nombre}? Solo es posible si no tiene datos.`)) return;
    try {
      await eliminar("periodos", p.id);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="cabecera-pagina">
        <h1>Períodos</h1>
        <Button onClick={abrirNuevo}>Nuevo período</Button>
      </div>
      {error && <p className="mensaje-error">{error}</p>}
      <BarraTabla tabla={tabla} placeholder="Buscar período..." />
      {tabla.paginaItems.length === 0 ? (
        <EmptyState mensaje="No hay períodos para mostrar." />
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Año</th>
              <th>Mes</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {tabla.paginaItems.map((p) => (
              <tr key={p.id}>
                <td>{p.nombre}</td>
                <td>{p.anio}</td>
                <td>{p.mes}</td>
                <td>
                  <Badge tono={p.estado === "ABIERTO" ? "ok" : "neutro"}>{p.estado}</Badge>
                </td>
                <td className="acciones-celda">
                  {p.estado === "ABIERTO" && (
                    <Link className="btn btn-chico" to={`/liquidacion?periodoId=${p.id}`}>
                      Liquidar
                    </Link>
                  )}
                  <Button variante="chico" onClick={() => abrirEditar(p)} disabled={p.estado === "CERRADO"}>
                    Editar
                  </Button>
                  {p.estado === "ABIERTO" ? (
                    <Button variante="chico" onClick={() => cambiarEstado(p, "CERRADO")}>
                      Cerrar
                    </Button>
                  ) : (
                    esAdmin && (
                      <Button variante="chico" onClick={() => cambiarEstado(p, "ABIERTO")}>
                        Reabrir
                      </Button>
                    )
                  )}
                  {p.estado === "ABIERTO" && (
                    <Button variante="chico peligro" onClick={() => borrar(p)}>
                      Eliminar
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal
        abierto={modal}
        titulo={editandoId ? "Editar período" : "Nuevo período"}
        onCerrar={() => setModal(false)}
        pie={
          <>
            <Button variante="secundario" onClick={() => setModal(false)}>
              Cancelar
            </Button>
            <Button tipo="submit" form="form-periodo" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Button>
          </>
        }
      >
        <form id="form-periodo" className="grilla-form" onSubmit={guardar}>
          <Input
            label="Año *"
            type="number"
            min="2000"
            max="2200"
            value={form.anio}
            onChange={(e) => setForm((f) => ({ ...f, anio: e.target.value }))}
            disabled={Boolean(editandoId)}
            required
          />
          <Select
            label="Mes *"
            value={form.mes}
            onChange={(e) => setForm((f) => ({ ...f, mes: Number(e.target.value) }))}
            disabled={Boolean(editandoId)}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
          <Input
            label="Nombre"
            value={form.nombre}
            onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
            ayuda="Si se deja vacío: AAAA-MM"
          />
          {errorForm && <p className="mensaje-error campo-ancho">{errorForm}</p>}
        </form>
      </Modal>
    </section>
  );
}
