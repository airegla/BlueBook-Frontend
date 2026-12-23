// Nombre: Liquidacion.jsx
// Ruta: frontend/src/page/Liquidacion.jsx
// Qué hace: página "Carga y liquidación": por empleado y período carga recibo blanco, horas,
// conceptos, monotributo y aguinaldo, muestra el valor hora sugerido y ejecuta la liquidación.

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { actualizar, api, crear, eliminar, listar } from "../api/client.js";
import { useAuth } from "../hooks/useAuth.jsx";
import { fmtFecha, fmtMonto, nombreCompleto, parseMonto } from "../utils/format.js";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";
import Modal from "../ui/Modal.jsx";
import Select from "../ui/Select.jsx";
import DetalleLiquidacion from "../block/DetalleLiquidacion.jsx";

const FORMULAS = ["MANUAL", "CANTIDAD_IMPORTE", "PORCENTAJE", "PROPORCIONAL_30"];

export default function Liquidacion() {
  const { esAdmin } = useAuth();
  const [searchParams] = useSearchParams();
  const [periodoId, setPeriodoId] = useState(searchParams.get("periodoId") || "");
  const [empleadoId, setEmpleadoId] = useState(searchParams.get("empleadoId") || "");

  const [periodos, setPeriodos] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [conceptos, setConceptos] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [recibo, setRecibo] = useState(null);
  const [horas, setHoras] = useState(null);
  const [aplicados, setAplicados] = useState([]);
  const [monotributo, setMonotributo] = useState(null);
  const [aguinaldo, setAguinaldo] = useState(null);
  const [liquidaciones, setLiquidaciones] = useState([]);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [detalleId, setDetalleId] = useState(null);

  const [rbForm, setRbForm] = useState({ neto: "", observaciones: "" });
  const [horasForm, setHorasForm] = useState({ horas: "", horasBlanco: "", valorHora: "", valorHoraManual: false });
  const [ciForm, setCiForm] = useState({
    id: null,
    conceptoGremioId: "",
    formula: "MANUAL",
    cantidad: "",
    importeUnitario: "",
    monto: "",
    observaciones: "",
  });
  const [monoForm, setMonoForm] = useState({ categoria: "1", pagadoPor: "EMPRESA", monto: "", observaciones: "" });
  const [agForm, setAgForm] = useState({ monto: "" });
  const [liqForm, setLiqForm] = useState({
    tipo: "LIQUIDACION",
    motivoBaja: "RENUNCIA",
    fechaBaja: "",
    formaPago: "EFECTIVO",
    montoTransferencia: "",
    fechaPago: "",
  });

  useEffect(() => {
    Promise.all([
      listar("periodos"),
      listar("empleados"),
      listar("conceptos-gremio", { activo: "true" }),
      listar("categorias-monotributo"),
    ])
      .then(([p, e, c, cat]) => {
        setPeriodos(p);
        setEmpleados(e);
        setConceptos(c);
        setCategorias(cat);
      })
      .catch((err) => setError(err.message));
  }, []);

  const cargarDatos = useCallback(async () => {
    if (!empleadoId || !periodoId) return;
    setOcupado(true);
    setError("");
    try {
      const q = { empleadoId, periodoId };
      const [rbs, hs, cis, monos, ags, liqs] = await Promise.all([
        listar("recibos-blancos", q),
        listar("horas-trabajadas", q),
        listar("concepto-ingresos", q),
        listar("monotributo-config", q),
        listar("aguinaldos", q),
        listar("liquidaciones", q),
      ]);
      const rb = rbs[0] || null;
      const h = hs[0] || null;
      const mono = monos[0] || null;
      const ag = ags[0] || null;
      setRecibo(rb);
      setHoras(h);
      setAplicados(cis);
      setMonotributo(mono);
      setAguinaldo(ag);
      setLiquidaciones(liqs);

      setRbForm({ neto: rb ? String(rb.neto) : "", observaciones: rb?.observaciones || "" });
      setHorasForm({
        horas: h ? String(h.horas) : "",
        horasBlanco: h ? String(h.horasBlanco) : "",
        valorHora: h?.valorHora != null ? String(h.valorHora) : "",
        valorHoraManual: Boolean(h?.valorHoraManual),
      });
      setMonoForm({
        categoria: mono ? String(mono.categoria) : "1",
        pagadoPor: mono?.pagadoPor || "EMPRESA",
        monto: mono ? String(mono.monto) : "",
        observaciones: mono?.observaciones || "",
      });
      setAgForm({ monto: ag ? String(ag.monto) : "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }, [empleadoId, periodoId]);

  useEffect(() => {
    setMensaje("");
    setCiForm({ id: null, conceptoGremioId: "", formula: "MANUAL", cantidad: "", importeUnitario: "", monto: "", observaciones: "" });
    cargarDatos();
  }, [cargarDatos]);

  const empleado = useMemo(() => empleados.find((e) => e.id === empleadoId) || null, [empleados, empleadoId]);
  const periodo = useMemo(() => periodos.find((p) => p.id === periodoId) || null, [periodos, periodoId]);
  const periodoAbierto = periodo?.estado === "ABIERTO";
  const editable = Boolean(empleado && periodo && periodoAbierto);

  const conceptosEmpleado = useMemo(() => {
    if (!empleado) return conceptos;
    const ids = new Set((empleado.gremios || []).map((g) => g.gremioId));
    const propios = conceptos.filter((c) => (c.gremios || []).some((l) => ids.has(l.gremioId)));
    return propios.length ? propios : conceptos;
  }, [conceptos, empleado]);

  const valorHoraSugerido = useMemo(() => {
    const horasBase = Number(parseMonto(horasForm.horasBlanco) || 0) || Number(empleado?.horasAnotadas || 0);
    if (!(horasBase > 0)) return 0;
    let base = 0;
    if (recibo) {
      base = Number(recibo.neto);
    } else {
      base = aplicados.reduce((acc, ci) => {
        const monto = Number(ci.monto);
        return ci.conceptoGremio?.tipo === "HABER" ? acc + monto : acc;
      }, 0);
    }
    return base / horasBase;
  }, [horasForm.horasBlanco, empleado, recibo, aplicados]);

  async function ejecutar(fn, okMsg) {
    setOcupado(true);
    setError("");
    setMensaje("");
    try {
      await fn();
      setMensaje(okMsg);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }

  function guardarRecibo(e) {
    e.preventDefault();
    ejecutar(async () => {
      const body = { neto: rbForm.neto, observaciones: rbForm.observaciones || null };
      if (recibo) await actualizar("recibos-blancos", recibo.id, body);
      else await crear("recibos-blancos", { empleadoId, periodoId, ...body });
    }, "Recibo blanco guardado.");
  }

  function guardarHoras(e) {
    e.preventDefault();
    ejecutar(async () => {
      const horasBlanco = horasForm.horasBlanco === "" ? undefined : horasForm.horasBlanco;
      const body = {
        horas: horasForm.horas,
        ...(horasBlanco !== undefined ? { horasBlanco } : {}),
        valorHoraManual: horasForm.valorHoraManual,
        valorHora: horasForm.valorHoraManual ? horasForm.valorHora : null,
        origen: horas?.origen || "MANUAL",
      };
      if (horas) await actualizar("horas-trabajadas", horas.id, body);
      else await crear("horas-trabajadas", { empleadoId, periodoId, ...body });
    }, "Horas guardadas.");
  }

  function elegirConcepto(id) {
    const c = conceptos.find((x) => x.id === id);
    setCiForm((f) => ({
      ...f,
      conceptoGremioId: id,
      formula: c?.formula || "MANUAL",
      cantidad: c?.cantidadDefecto != null ? String(c.cantidadDefecto) : "",
      importeUnitario: c?.importeDefecto != null ? String(c.importeDefecto) : "",
      monto: c?.tipo === "HABER" ? c?.ultimoValor ?? "" : c?.importeDefecto ?? "",
    }));
  }

  function guardarConcepto(e) {
    e.preventDefault();
    if (!ciForm.conceptoGremioId) {
      setError("Elegí un concepto.");
      return;
    }
    ejecutar(async () => {
      const body = {
        conceptoGremioId: ciForm.conceptoGremioId,
        formula: ciForm.formula,
        cantidad: ciForm.cantidad === "" ? null : ciForm.cantidad,
        importeUnitario: ciForm.importeUnitario === "" ? null : ciForm.importeUnitario,
        monto: ciForm.monto === "" ? null : ciForm.monto,
        observaciones: ciForm.observaciones || null,
      };
      if (ciForm.id) await actualizar("concepto-ingresos", ciForm.id, body);
      else await crear("concepto-ingresos", { empleadoId, periodoId, ...body });
      setCiForm({ id: null, conceptoGremioId: "", formula: "MANUAL", cantidad: "", importeUnitario: "", monto: "", observaciones: "" });
    }, "Concepto guardado.");
  }

  function editarConcepto(ci) {
    setCiForm({
      id: ci.id,
      conceptoGremioId: ci.conceptoGremioId,
      formula: ci.formula,
      cantidad: ci.cantidad != null ? String(ci.cantidad) : "",
      importeUnitario: ci.importeUnitario != null ? String(ci.importeUnitario) : "",
      monto: ci.monto != null ? String(ci.monto) : "",
      observaciones: ci.observaciones || "",
    });
  }

  function quitarConcepto(ci) {
    if (!window.confirm(`¿Quitar el concepto ${ci.conceptoGremio?.nombre}?`)) return;
    ejecutar(() => eliminar("concepto-ingresos", ci.id), "Concepto quitado.");
  }

  function guardarMonotributo(e) {
    e.preventDefault();
    ejecutar(async () => {
      const body = {
        categoria: Number(monoForm.categoria),
        pagadoPor: monoForm.pagadoPor,
        monto: monoForm.monto,
        observaciones: monoForm.observaciones || null,
      };
      if (monotributo) await actualizar("monotributo-config", monotributo.id, body);
      else await crear("monotributo-config", { empleadoId, periodoId, ...body });
    }, "Monotributo guardado.");
  }

  function quitarMonotributo() {
    if (!monotributo || !window.confirm("¿Quitar la configuración de monotributo del período?")) return;
    ejecutar(() => eliminar("monotributo-config", monotributo.id), "Monotributo quitado.");
  }

  function calcularAguinaldo(forzar) {
    ejecutar(
      () => api("/api/aguinaldos/calcular", { method: "POST", body: { empleadoId, periodoId, forzar } }),
      "Aguinaldo calculado."
    );
  }

  function guardarAguinaldoManual(e) {
    e.preventDefault();
    ejecutar(async () => {
      const body = {
        semestre: periodo.mes <= 6 ? "PRIMER" : "SEGUNDO",
        monto: agForm.monto,
        calculado: false,
        nota: "importe manual",
      };
      if (aguinaldo) await actualizar("aguinaldos", aguinaldo.id, body);
      else await crear("aguinaldos", { empleadoId, periodoId, ...body });
    }, "Aguinaldo manual guardado.");
  }

  function quitarAguinaldo() {
    if (!aguinaldo || !window.confirm("¿Quitar el aguinaldo del período?")) return;
    ejecutar(() => eliminar("aguinaldos", aguinaldo.id), "Aguinaldo quitado.");
  }

  function liquidar(e) {
    e.preventDefault();
    const texto =
      liqForm.tipo === "LIQUIDACION_FINAL"
        ? "¿Liquidar FINAL (baja)? Es inmutable una vez liquidado."
        : "¿Liquidar el período? La liquidación quedará LIQUIDADA (inmutable).";
    if (!window.confirm(texto)) return;
    ejecutar(async () => {
      const body = {
        empleadoId,
        periodoId,
        tipo: liqForm.tipo,
        formaPago: liqForm.formaPago,
        montoTransferencia: liqForm.formaPago === "MIXTO" ? liqForm.montoTransferencia : undefined,
        fechaPago: liqForm.fechaPago || undefined,
      };
      if (liqForm.tipo === "LIQUIDACION_FINAL") {
        body.motivoBaja = liqForm.motivoBaja;
        body.fechaBaja = liqForm.fechaBaja || undefined;
      }
      const res = await api("/api/liquidaciones/liquidar", { method: "POST", body });
      setDetalleId(res.id);
    }, "Liquidación generada.");
  }

  const opcionesPeriodo = periodos.filter((p) => p.estado === "ABIERTO" || p.id === periodoId);

  return (
    <section>
      <h1>Carga y liquidación</h1>
      {error && <p className="mensaje-error">{error}</p>}
      {mensaje && <p className="mensaje-ok">{mensaje}</p>}

      <div className="panel seleccion">
        <Select label="Período" value={periodoId} onChange={(e) => setPeriodoId(e.target.value)}>
          <option value="">— Elegir período —</option>
          {opcionesPeriodo.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre} ({p.estado})
            </option>
          ))}
        </Select>
        <Select label="Empleado" value={empleadoId} onChange={(e) => setEmpleadoId(e.target.value)}>
          <option value="">— Elegir empleado —</option>
          {empleados.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {nombreCompleto(emp)} — DNI {emp.dni} ({emp.estado})
            </option>
          ))}
        </Select>
      </div>

      {!periodoId || !empleadoId ? (
        <p className="vacio">Elegí período y empleado para cargar la liquidación.</p>
      ) : (
        <>
          {!periodoAbierto && (
            <p className="mensaje-error">El período está {periodo?.estado}: la carga está bloqueada.</p>
          )}
          {empleado && (
            <div className="panel ficha-empleado">
              <strong>{nombreCompleto(empleado)}</strong> · DNI {empleado.dni}
              {empleado.legajo && ` · Legajo ${empleado.legajo}`}
              {empleado.categoriaConvenio && ` · Categoría ${empleado.categoriaConvenio}`}
              <div className="detalle-sub">
                Gremios: {(empleado.gremios || []).map((g) => g.gremio?.nombre).join(", ") || "ninguno"} · Ingreso{" "}
                {fmtFecha(empleado.fechaIngreso)} · Horas anotadas {empleado.horasAnotadas ?? "—"}
              </div>
            </div>
          )}

          <fieldset className="panel grupo-form" disabled={!editable || ocupado}>
            <legend>1. Recibo blanco (NETO)</legend>
            <form className="grilla-form" onSubmit={guardarRecibo}>
              <Input
                label="NETO recibo blanco *"
                value={rbForm.neto}
                onChange={(e) => setRbForm((f) => ({ ...f, neto: e.target.value }))}
                inputMode="decimal"
                required
              />
              <Input
                label="Observaciones"
                value={rbForm.observaciones}
                onChange={(e) => setRbForm((f) => ({ ...f, observaciones: e.target.value }))}
              />
              <div className="campo-ancho acciones">
                <Button tipo="submit">{recibo ? "Actualizar recibo blanco" : "Guardar recibo blanco"}</Button>
                {recibo && <Badge tono="info">Origen {recibo.origen}</Badge>}
              </div>
            </form>
          </fieldset>

          <fieldset className="panel grupo-form" disabled={!editable || ocupado}>
            <legend>2. Horas trabajadas</legend>
            <form className="grilla-form" onSubmit={guardarHoras}>
              <Input
                label="Horas trabajadas *"
                value={horasForm.horas}
                onChange={(e) => setHorasForm((f) => ({ ...f, horas: e.target.value }))}
                inputMode="decimal"
                required
              />
              <Input
                label="Horas en blanco"
                value={horasForm.horasBlanco}
                onChange={(e) => setHorasForm((f) => ({ ...f, horasBlanco: e.target.value }))}
                inputMode="decimal"
                ayuda={empleado?.horasAnotadas != null ? `Default ficha: ${empleado.horasAnotadas}` : "Vacío = horas anotadas de ficha"}
              />
              <Input
                label="Valor hora (manual)"
                value={horasForm.valorHora}
                onChange={(e) => setHorasForm((f) => ({ ...f, valorHora: e.target.value }))}
                inputMode="decimal"
                disabled={!horasForm.valorHoraManual}
                ayuda={`Sugerido: ${fmtMonto(valorHoraSugerido)}`}
              />
              <Input
                label="Valor hora manual (fijar)"
                type="checkbox"
                checked={horasForm.valorHoraManual}
                onChange={(e) => setHorasForm((f) => ({ ...f, valorHoraManual: e.target.checked }))}
              />
              <div className="campo-ancho acciones">
                <Button tipo="submit">{horas ? "Actualizar horas" : "Guardar horas"}</Button>
                {horas?.valorHora != null && (
                  <span className="nota">
                    Valor hora guardado: {fmtMonto(horas.valorHora)} {horas.valorHoraManual ? "(manual)" : "(calculado)"}
                  </span>
                )}
              </div>
            </form>
          </fieldset>

          <fieldset className="panel grupo-form" disabled={!editable || ocupado}>
            <legend>3. Conceptos aplicados ({aplicados.length})</legend>
            {aplicados.length === 0 ? (
              <p className="vacio">Sin conceptos cargados.</p>
            ) : (
              <table className="tabla tabla-chica">
                <thead>
                  <tr>
                    <th>Concepto</th>
                    <th>Tipo</th>
                    <th>Fórmula</th>
                    <th className="num">Cant.</th>
                    <th className="num">Importe unit.</th>
                    <th className="num">Monto</th>
                    <th>Origen</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {aplicados.map((ci) => (
                    <tr key={ci.id}>
                      <td>{ci.conceptoGremio?.nombre}</td>
                      <td>
                        <Badge tono={ci.conceptoGremio?.tipo === "HABER" ? "ok" : "error"}>
                          {ci.conceptoGremio?.tipo}
                        </Badge>
                      </td>
                      <td>{ci.formula}</td>
                      <td className="num">{ci.cantidad != null ? Number(ci.cantidad) : "—"}</td>
                      <td className="num">{ci.importeUnitario != null ? fmtMonto(ci.importeUnitario) : "—"}</td>
                      <td className="num">{fmtMonto(ci.monto)}</td>
                      <td>{ci.origen}</td>
                      <td className="acciones-celda">
                        <Button variante="chico" onClick={() => editarConcepto(ci)}>
                          Editar
                        </Button>
                        <Button variante="chico peligro" onClick={() => quitarConcepto(ci)}>
                          Quitar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {editable && (
              <form className="grilla-form" onSubmit={guardarConcepto}>
                <Select
                  label="Concepto *"
                  className="campo-ancho"
                  value={ciForm.conceptoGremioId}
                  onChange={(e) => elegirConcepto(e.target.value)}
                  disabled={Boolean(ciForm.id)}
                >
                  <option value="">— Elegir concepto —</option>
                  {conceptosEmpleado.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.tipo} · {c.categoria})
                    </option>
                  ))}
                </Select>
                <Select
                  label="Fórmula"
                  value={ciForm.formula}
                  onChange={(e) => setCiForm((f) => ({ ...f, formula: e.target.value }))}
                >
                  {FORMULAS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Cantidad"
                  value={ciForm.cantidad}
                  onChange={(e) => setCiForm((f) => ({ ...f, cantidad: e.target.value }))}
                  inputMode="decimal"
                />
                <Input
                  label="Importe unitario"
                  value={ciForm.importeUnitario}
                  onChange={(e) => setCiForm((f) => ({ ...f, importeUnitario: e.target.value }))}
                  inputMode="decimal"
                />
                <Input
                  label="Monto *"
                  value={ciForm.monto}
                  onChange={(e) => setCiForm((f) => ({ ...f, monto: e.target.value }))}
                  inputMode="decimal"
                  ayuda="Editar monto recalcula cantidad/importe según fórmula"
                />
                <Input
                  label="Observaciones"
                  value={ciForm.observaciones}
                  onChange={(e) => setCiForm((f) => ({ ...f, observaciones: e.target.value }))}
                />
                <div className="campo-ancho acciones">
                  <Button tipo="submit">{ciForm.id ? "Actualizar concepto" : "Agregar concepto"}</Button>
                  {ciForm.id && (
                    <Button
                      variante="secundario"
                      onClick={() =>
                        setCiForm({ id: null, conceptoGremioId: "", formula: "MANUAL", cantidad: "", importeUnitario: "", monto: "", observaciones: "" })
                      }
                    >
                      Cancelar edición
                    </Button>
                  )}
                </div>
              </form>
            )}
          </fieldset>

          <fieldset className="panel grupo-form" disabled={!editable || ocupado}>
            <legend>4. Monotributo</legend>
            <form className="grilla-form" onSubmit={guardarMonotributo}>
              <Select
                label="Categoría"
                value={monoForm.categoria}
                onChange={(e) => setMonoForm((f) => ({ ...f, categoria: e.target.value }))}
              >
                {categorias.length === 0 && <option value="1">Sin categorías cargadas</option>}
                {categorias.map((c) => (
                  <option key={c.id} value={c.categoria}>
                    {c.letra} ({c.categoria}){c.topeIngresosBrutos != null ? ` · tope ${fmtMonto(c.topeIngresosBrutos)}` : ""}
                  </option>
                ))}
              </Select>
              <Select
                label="Pagado por"
                value={monoForm.pagadoPor}
                onChange={(e) => setMonoForm((f) => ({ ...f, pagadoPor: e.target.value }))}
              >
                <option value="EMPRESA">EMPRESA (ingreso + egreso, neto 0)</option>
                <option value="EMPLEADO">EMPLEADO (solo ingreso)</option>
              </Select>
              <Input
                label="Monto *"
                value={monoForm.monto}
                onChange={(e) => setMonoForm((f) => ({ ...f, monto: e.target.value }))}
                inputMode="decimal"
                required
              />
              <Input
                label="Observaciones"
                value={monoForm.observaciones}
                onChange={(e) => setMonoForm((f) => ({ ...f, observaciones: e.target.value }))}
              />
              <div className="campo-ancho acciones">
                <Button tipo="submit">{monotributo ? "Actualizar monotributo" : "Guardar monotributo"}</Button>
                {monotributo && (
                  <Button variante="peligro" onClick={quitarMonotributo}>
                    Quitar monotributo
                  </Button>
                )}
                {categorias.some((c) => c.montoCuota == null) && (
                  <span className="nota">Aviso: faltan valores AFIP en categorías (cargar en Categorías).</span>
                )}
              </div>
            </form>
          </fieldset>

          <fieldset className="panel grupo-form" disabled={!editable || ocupado}>
            <legend>5. Aguinaldo {periodo?.mes === 6 || periodo?.mes === 12 ? "(mes de SAC)" : "(solo manual)"}</legend>
            {aguinaldo ? (
              <p className="detalle-datos">
                Guardado: {fmtMonto(aguinaldo.monto)} · semestre {aguinaldo.semestre} ·{" "}
                {aguinaldo.calculado ? "calculado" : "manual"}
                {aguinaldo.nota && ` · ${aguinaldo.nota}`}
              </p>
            ) : (
              <p className="vacio">Sin aguinaldo cargado.</p>
            )}
            <div className="acciones">
              {(periodo?.mes === 6 || periodo?.mes === 12) && (
                <Button variante="secundario" onClick={() => calcularAguinaldo(false)}>
                  Calcular automático (D7)
                </Button>
              )}
              {aguinaldo && (periodo?.mes === 6 || periodo?.mes === 12) && (
                <Button variante="secundario" onClick={() => calcularAguinaldo(true)}>
                  Recalcular forzando
                </Button>
              )}
              {aguinaldo && (
                <Button variante="peligro" onClick={quitarAguinaldo}>
                  Quitar aguinaldo
                </Button>
              )}
            </div>
            <form className="grilla-form" onSubmit={guardarAguinaldoManual}>
              <Input
                label="Monto manual"
                value={agForm.monto}
                onChange={(e) => setAgForm({ monto: e.target.value })}
                inputMode="decimal"
              />
              <div className="campo-ancho">
                <Button tipo="submit">Guardar aguinaldo manual</Button>
              </div>
            </form>
          </fieldset>

          <fieldset className="panel grupo-form" disabled={!editable || ocupado}>
            <legend>6. Liquidar</legend>
            <form className="grilla-form" onSubmit={liquidar}>
              <Select
                label="Tipo de documento"
                value={liqForm.tipo}
                onChange={(e) => setLiqForm((f) => ({ ...f, tipo: e.target.value }))}
              >
                <option value="LIQUIDACION">LIQUIDACION</option>
                <option value="LIQUIDACION_FINAL">LIQUIDACION_FINAL (baja)</option>
              </Select>
              {liqForm.tipo === "LIQUIDACION_FINAL" && (
                <>
                  <Select
                    label="Motivo de baja"
                    value={liqForm.motivoBaja}
                    onChange={(e) => setLiqForm((f) => ({ ...f, motivoBaja: e.target.value }))}
                  >
                    <option value="RENUNCIA">RENUNCIA</option>
                    <option value="DESPIDO">DESPIDO</option>
                  </Select>
                  <Input
                    label="Fecha de baja"
                    type="date"
                    value={liqForm.fechaBaja}
                    onChange={(e) => setLiqForm((f) => ({ ...f, fechaBaja: e.target.value }))}
                  />
                </>
              )}
              <Select
                label="Forma de pago"
                value={liqForm.formaPago}
                onChange={(e) => setLiqForm((f) => ({ ...f, formaPago: e.target.value }))}
              >
                <option value="EFECTIVO">EFECTIVO</option>
                <option value="TRANSFERENCIA">TRANSFERENCIA</option>
                <option value="MIXTO">MIXTO</option>
              </Select>
              {liqForm.formaPago === "MIXTO" && (
                <Input
                  label="Monto transferencia *"
                  value={liqForm.montoTransferencia}
                  onChange={(e) => setLiqForm((f) => ({ ...f, montoTransferencia: e.target.value }))}
                  inputMode="decimal"
                  required
                />
              )}
              <Input
                label="Fecha de pago"
                type="date"
                value={liqForm.fechaPago}
                onChange={(e) => setLiqForm((f) => ({ ...f, fechaPago: e.target.value }))}
              />
              <div className="campo-ancho acciones">
                <Button tipo="submit">Liquidar</Button>
                <span className="nota">
                  Al liquidar se genera asiento, snapshot y el empleado queda LIQUIDADO (inmutable).
                </span>
              </div>
            </form>
          </fieldset>

          <div className="panel">
            <h2>Documentos del empleado en el período ({liquidaciones.length})</h2>
            {liquidaciones.length === 0 ? (
              <p className="vacio">Sin documentos generados.</p>
            ) : (
              <table className="tabla tabla-chica">
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Estado</th>
                    <th className="num">Versión</th>
                    <th className="num">Sueldo bruto</th>
                    <th className="num">Líquido real</th>
                    <th className="num">Saldo</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {liquidaciones.map((l) => (
                    <tr key={l.id}>
                      <td>{l.tipo}</td>
                      <td>
                        <Badge tono={l.estado === "CERRADO" ? "ok" : l.estado === "LIQUIDADO" ? "info" : "aviso"}>
                          {l.estado}
                        </Badge>
                      </td>
                      <td className="num">{l.version}</td>
                      <td className="num">{fmtMonto(l.sueldoBruto)}</td>
                      <td className="num">{fmtMonto(l.liquidoReal)}</td>
                      <td className="num">{fmtMonto(l.saldoAdeudado)}</td>
                      <td className="acciones-celda">
                        <Button variante="chico" onClick={() => setDetalleId(l.id)}>
                          Ver detalle
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      <Modal abierto={Boolean(detalleId)} titulo="Detalle de liquidación" ancho="grande" onCerrar={() => setDetalleId(null)}>
        {detalleId && (
          <DetalleLiquidacion
            id={detalleId}
            onCambio={() => {
              cargarDatos();
            }}
          />
        )}
      </Modal>
    </section>
  );
}
