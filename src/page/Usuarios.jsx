// Nombre: Usuarios.jsx
// Ruta: frontend/src/page/Usuarios.jsx
// Qué hace: CRUD de usuarios (solo ADMIN): roles ADMIN/USER, alta, edición de contraseña y baja lógica.

import { useEffect, useState } from "react";
import { actualizar, crear, eliminar, listar } from "../api/client.js";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Input from "../ui/Input.jsx";
import Modal from "../ui/Modal.jsx";
import Select from "../ui/Select.jsx";

const VACIO = { nombre: "", email: "", password: "", rol: "USER", activo: true };

export default function Usuarios() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [errorForm, setErrorForm] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      setItems(await listar("usuarios"));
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

  function abrirEditar(u) {
    setEditandoId(u.id);
    setForm({ nombre: u.nombre || "", email: u.email, password: "", rol: u.rol, activo: u.activo });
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
      if (editandoId) {
        const body = { nombre: form.nombre || null, email: form.email, rol: form.rol, activo: form.activo };
        if (form.password) body.password = form.password;
        await actualizar("usuarios", editandoId, body);
      } else {
        await crear("usuarios", {
          nombre: form.nombre || null,
          email: form.email,
          password: form.password,
          rol: form.rol,
          activo: form.activo,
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

  async function borrar(u) {
    if (!window.confirm(`¿Desactivar al usuario ${u.email}?`)) return;
    try {
      await eliminar("usuarios", u.id);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="cabecera-pagina">
        <h1>Usuarios</h1>
        <Button onClick={abrirNuevo}>Nuevo usuario</Button>
      </div>
      {error && <p className="mensaje-error">{error}</p>}
      {items.length === 0 ? (
        <EmptyState mensaje="No hay usuarios." />
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Email</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map((u) => (
              <tr key={u.id}>
                <td>{u.nombre || "—"}</td>
                <td>{u.email}</td>
                <td>
                  <Badge tono={u.rol === "ADMIN" ? "info" : "neutro"}>{u.rol}</Badge>
                </td>
                <td>
                  <Badge tono={u.activo ? "ok" : "neutro"}>{u.activo ? "ACTIVO" : "INACTIVO"}</Badge>
                </td>
                <td className="acciones-celda">
                  <Button variante="chico" onClick={() => abrirEditar(u)}>
                    Editar
                  </Button>
                  <Button variante="chico peligro" onClick={() => borrar(u)} disabled={!u.activo}>
                    Desactivar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal
        abierto={modal}
        titulo={editandoId ? "Editar usuario" : "Nuevo usuario"}
        onCerrar={() => setModal(false)}
        pie={
          <>
            <Button variante="secundario" onClick={() => setModal(false)}>
              Cancelar
            </Button>
            <Button tipo="submit" form="form-usuario" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Button>
          </>
        }
      >
        <form id="form-usuario" className="grilla-form" onSubmit={guardar}>
          <Input label="Nombre" value={form.nombre} onChange={(e) => set("nombre", e.target.value)} />
          <Input label="Email *" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
          <Input
            label={editandoId ? "Nueva contraseña (opcional)" : "Contraseña *"}
            type="password"
            value={form.password}
            onChange={(e) => set("password", e.target.value)}
            required={!editandoId}
            minLength={6}
            autoComplete="new-password"
          />
          <Select label="Rol" value={form.rol} onChange={(e) => set("rol", e.target.value)}>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </Select>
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
