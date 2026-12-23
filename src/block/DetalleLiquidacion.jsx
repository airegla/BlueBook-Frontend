// Nombre: DetalleLiquidacion.jsx
// Ruta: frontend/src/block/DetalleLiquidacion.jsx
// Qué hace: detalle de una liquidación (asientos, pagos, versiones, advertencias) y acciones:
// pagos parciales, reabrir (ADMIN), crear nota/ajuste y eliminar si está PENDIENTE.

import { useCallback, useEffect, useState } from "react";
import { api, actualizar, eliminar, listar, obtener } from "../api/client.js";
import {
  consultarBoletaPdf,
  descargarBoletaPdf,
  enviarBoletaPdf,
  imprimirBoletaPdf,
} from "../api/pdf.js";
import { useAuth } from "../hooks/useAuth.jsx";
import { fmtFecha, fmtMonto, nombreCompleto } from "../utils/format.js";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";

export default function DetalleLiquidacion({ id, onCambio }) {
  const { esAdmin } = useAuth();
  const [liq, setLiq] = useState(null);
  const [pagos, setPagos] = useState([]);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [pagoForm, setPagoForm] = useState({ monto: "", fecha: "", formaPago: "EFECTIVO", observaciones: "" });
  const [notaForm, setNotaForm] = useState({ tipo: "NOTA_CREDITO", conceptoLabel: "", monto: "", observaciones: "" });
  const [mostrarNota, setMostrarNota] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [detalle, listaPagos] = await Promise.all([
        obtener("liquidaciones", id),
        api(`/api/liquidaciones/${id}/pagos`),
      ]);
      setLiq(detalle);
      setPagos(listaPagos);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    setMensaje("");
    setMostrarNota(false);
    cargar();
  }, [cargar]);

  async function recargar() {
    await cargar();
    if (onCambio) onCambio();
  }

  async function registrarPago(e) {
    e.preventDefault();
    setError("");
    setMensaje("");
    setOcupado(true);
    try {
      const res = await api(`/api/liquidaciones/${id}/pagos`, {
        method: "POST",
        body: {
          monto: pagoForm.monto,
          fecha: pagoForm.fecha || undefined,
          formaPago: pagoForm.formaPago,
          observaciones: pagoForm.observaciones || undefined,
        },
      });
      setPagoForm({ monto: "", fecha: "", formaPago: "EFECTIVO", observaciones: "" });
      setMensaje(`Pago registrado. Saldo adeudado: ${fmtMonto(res.saldoAdeudado)} (${res.estado})`);
      await recargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }

  async function reabrir() {
    if (!window.confirm("¿Reabrir la liquidación? Pasará a PENDIENTE y deberá re-liquidarse.")) return;
    setOcupado(true);
    setError("");
    try {
      await api(`/api/liquidaciones/${id}/reabrir`, { method: "POST" });
      setMensaje("Liquidación reabierta (PENDIENTE). Re-liquídela desde Carga y liquidación.");
      await recargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }

  async function borrar() {
    if (!window.confirm("¿Eliminar la liquidación PENDIENTE? Se borran sus asientos, pagos y versiones.")) return;
    setOcupado(true);
    setError("");
    try {
      await eliminar("liquidaciones", id);
      setMensaje("Liquidación eliminada.");
      await recargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }

  async function accionPdf(tarea) {
    setOcupado(true);
    setError("");
    setMensaje("");
    try {
      const aviso = await tarea();
      if (aviso) setMensaje(aviso);
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }

  async function crearNota(e) {
    e.preventDefault();
    setOcupado(true);
    setError("");
    setMensaje("");
    try {
      await api("/api/liquidaciones/documentos", {
        method: "POST",
        body: {
          empleadoId: liq.empleadoId,
          periodoId: liq.periodoId,
          tipo: notaForm.tipo,
          conceptoLabel: notaForm.conceptoLabel,
          monto: notaForm.monto,
          observaciones: notaForm.observaciones || undefined,
        },
      });
      setNotaForm({ tipo: "NOTA_CREDITO", conceptoLabel: "", monto: "", observaciones: "" });
      setMostrarNota(false);
      setMensaje("Documento creado.");
      await recargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }

  if (error && !liq) return <p className="mensaje-error">{error}</p>;
  if (!liq) return <p className="cargando">Cargando detalle...</p>;

  const pendiente = liq.estado === "PENDIENTE";
  const periodoAbierto = liq.periodo?.estado === "ABIERTO";
  const puedeReabrir = esAdmin && liq.estado === "LIQUIDADO" && pagos.length === 0 && periodoAbierto;
  const puedePagar = liq.estado === "LIQUIDADO" && Number(liq.saldoAdeudado) > 0 && periodoAbierto;
  const puedeNota = !pendiente && periodoAbierto;
  const advertencias = Array.isArray(liq.advertencias) ? liq.advertencias : [];

  return (
    <div className="detalle-liq">
      {error && <p className="mensaje-error">{error}</p>}
      {mensaje && <p className="mensaje-ok">{mensaje}</p>}

      <div className="detalle-cabecera">
        <div>
          <strong>{nombreCompleto(liq.empleado)}</strong>
          <span> · {liq.periodo?.nombre}</span>
          <div className="detalle-sub">
            {liq.tipo}
            {liq.version > 1 && ` · v${liq.version}`}
            {liq.reabierta && " · reabierta"}
            {liq.motivoBaja && ` · ${liq.motivoBaja}`}
          </div>
        </div>
        <Badge tono={liq.estado === "CERRADO" ? "ok" : liq.estado === "LIQUIDADO" ? "info" : "aviso"}>
          {liq.estado}
        </Badge>
      </div>

      <div className="totales-liq">
        <div>
          <span>NETO recibo blanco</span>
          <strong>{fmtMonto(liq.netoReciboBlanco)}</strong>
        </div>
        <div>
          <span>Sueldo bruto</span>
          <strong>{fmtMonto(liq.sueldoBruto)}</strong>
        </div>
        <div>
          <span>Líquido real</span>
          <strong>{fmtMonto(liq.liquidoReal)}</strong>
        </div>
        <div>
          <span>Saldo adeudado</span>
          <strong>{fmtMonto(liq.saldoAdeudado)}</strong>
        </div>
      </div>
      <p className="detalle-datos">
        Forma de pago: {liq.formaPago}
        {Number(liq.montoTransferencia) > 0 && ` (transferencia ${fmtMonto(liq.montoTransferencia)})`}
        {liq.fechaPago && ` · Fecha de pago: ${fmtFecha(liq.fechaPago)}`}
        {liq.cerrado && ` · Cerrado: ${fmtFecha(liq.cerrado)}`}
      </p>

      {advertencias.length > 0 && (
        <ul className="advertencias">
          {advertencias.map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
      )}

      {!pendiente && (
        <div className="panel-chico">
          <h3>Boleta / recibo PDF</h3>
          <div className="acciones">
            <Button
              variante="secundario"
              disabled={ocupado}
              onClick={() =>
                accionPdf(async () => {
                  const r = await consultarBoletaPdf(id);
                  return r.abierta
                    ? "Boleta abierta para consulta."
                    : "Habilitá ventanas emergentes para abrir la boleta.";
                })
              }
            >
              Consultar PDF
            </Button>
            <Button
              variante="secundario"
              disabled={ocupado}
              onClick={() =>
                accionPdf(async () => {
                  const r = await descargarBoletaPdf(id);
                  return `Boleta descargada: ${r.filename}`;
                })
              }
            >
              Descargar PDF
            </Button>
            <Button
              variante="secundario"
              disabled={ocupado}
              onClick={() =>
                accionPdf(async () => {
                  const r = await imprimirBoletaPdf(id);
                  return `Boleta descargada: ${r.filename}. ${
                    r.abierta
                      ? "Abierta en el visor para imprimir."
                      : "Habilitá ventanas emergentes para abrirla e imprimir."
                  }`;
                })
              }
            >
              Imprimir (descargar)
            </Button>
            <Button
              variante="secundario"
              disabled={ocupado}
              onClick={() =>
                accionPdf(async () => {
                  const r = await enviarBoletaPdf(id);
                  return `${r.mensaje || "Boleta enviada"} a ${r.destinatario}`;
                })
              }
            >
              Enviar por mail
            </Button>
          </div>
        </div>
      )}

      <h3>Asientos</h3>
      <table className="tabla tabla-chica">
        <thead>
          <tr>
            <th>#</th>
            <th>Cód.</th>
            <th>Concepto</th>
            <th className="num">Unidades</th>
            <th className="num">HABER</th>
            <th className="num">DEBE</th>
            <th className="num">Saldo</th>
          </tr>
        </thead>
        <tbody>
          {(liq.asientos || []).map((a, i) => (
            <tr key={a.id}>
              <td>{i + 1}</td>
              <td>{a.codigo || "—"}</td>
              <td>{a.conceptoLabel}</td>
              <td className="num">{a.unidades != null ? Number(a.unidades) : "—"}</td>
              <td className="num">{a.tipo === "INGRESO" ? fmtMonto(a.monto) : ""}</td>
              <td className="num">{a.tipo === "EGRESO" ? fmtMonto(a.monto) : ""}</td>
              <td className="num">{fmtMonto(a.saldoAcumulado)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Pagos ({pagos.length})</h3>
      {pagos.length === 0 ? (
        <p className="vacio">Sin pagos registrados.</p>
      ) : (
        <table className="tabla tabla-chica">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Forma</th>
              <th>Observaciones</th>
              <th className="num">Monto</th>
            </tr>
          </thead>
          <tbody>
            {pagos.map((p) => (
              <tr key={p.id}>
                <td>{fmtFecha(p.fecha)}</td>
                <td>{p.formaPago}</td>
                <td>{p.observaciones || "—"}</td>
                <td className="num">{fmtMonto(p.monto)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {puedePagar && (
        <form className="grilla-form panel-chico" onSubmit={registrarPago}>
          <h3 className="campo-ancho">Registrar pago</h3>
          <Input
            label="Monto *"
            value={pagoForm.monto}
            onChange={(e) => setPagoForm((f) => ({ ...f, monto: e.target.value }))}
            inputMode="decimal"
            required
          />
          <Input
            label="Fecha"
            type="date"
            value={pagoForm.fecha}
            onChange={(e) => setPagoForm((f) => ({ ...f, fecha: e.target.value }))}
          />
          <Select
            label="Forma de pago"
            value={pagoForm.formaPago}
            onChange={(e) => setPagoForm((f) => ({ ...f, formaPago: e.target.value }))}
          >
            <option value="EFECTIVO">EFECTIVO</option>
            <option value="TRANSFERENCIA">TRANSFERENCIA</option>
            <option value="MIXTO">MIXTO</option>
          </Select>
          <Input
            label="Observaciones"
            value={pagoForm.observaciones}
            onChange={(e) => setPagoForm((f) => ({ ...f, observaciones: e.target.value }))}
          />
          <div className="campo-ancho">
            <Button tipo="submit" disabled={ocupado}>
              Registrar pago
            </Button>
          </div>
        </form>
      )}

      {puedeNota && (
        <div className="panel-chico">
          {!mostrarNota ? (
            <Button variante="secundario" onClick={() => setMostrarNota(true)}>
              Nueva nota / ajuste
            </Button>
          ) : (
            <form className="grilla-form" onSubmit={crearNota}>
              <h3 className="campo-ancho">Nueva nota / ajuste</h3>
              <Select
                label="Tipo"
                value={notaForm.tipo}
                onChange={(e) => setNotaForm((f) => ({ ...f, tipo: e.target.value }))}
              >
                <option value="NOTA_CREDITO">NOTA_CREDITO (suma)</option>
                <option value="NOTA_DEBITO">NOTA_DEBITO (resta)</option>
                <option value="AJUSTE">AJUSTE (signo del monto)</option>
              </Select>
              <Input
                label="Concepto *"
                value={notaForm.conceptoLabel}
                onChange={(e) => setNotaForm((f) => ({ ...f, conceptoLabel: e.target.value }))}
                required
              />
              <Input
                label="Monto *"
                value={notaForm.monto}
                onChange={(e) => setNotaForm((f) => ({ ...f, monto: e.target.value }))}
                inputMode="decimal"
                required
              />
              <Input
                label="Observaciones"
                value={notaForm.observaciones}
                onChange={(e) => setNotaForm((f) => ({ ...f, observaciones: e.target.value }))}
              />
              <div className="campo-ancho acciones">
                <Button tipo="submit" disabled={ocupado}>
                  Crear documento
                </Button>
                <Button variante="secundario" onClick={() => setMostrarNota(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

      {(liq.versiones || []).length > 0 && (
        <>
          <h3>Versiones archivadas</h3>
          <table className="tabla tabla-chica">
            <thead>
              <tr>
                <th>Versión</th>
                <th>Motivo</th>
                <th className="num">Bruto</th>
                <th className="num">Líquido</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {liq.versiones.map((v) => (
                <tr key={v.id}>
                  <td>v{v.version}</td>
                  <td>{v.motivo || "—"}</td>
                  <td className="num">{fmtMonto(v.sueldoBruto)}</td>
                  <td className="num">{fmtMonto(v.liquidoReal)}</td>
                  <td>{fmtFecha(v.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <div className="acciones pie-detalle">
        {pendiente && !liq.reabierta && periodoAbierto && (
          <Button variante="peligro" onClick={borrar} disabled={ocupado}>
            Eliminar PENDIENTE
          </Button>
        )}
        {pendiente && liq.reabierta && (
          <span className="nota">Reabierta: re-liquídela desde Carga y liquidación.</span>
        )}
        {puedeReabrir && (
          <Button variante="secundario" onClick={reabrir} disabled={ocupado}>
            Reabrir (ADMIN)
          </Button>
        )}
      </div>
    </div>
  );
}
