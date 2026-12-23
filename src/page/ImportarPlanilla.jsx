// Nombre: ImportarPlanilla.jsx
// Ruta: frontend/src/page/ImportarPlanilla.jsx
// Qué hace: página de importación de planilla: selección de período/tipo, carga de archivo o TSV
// pegado, selector de hoja, mapeo de columnas, previsualización con vinculación manual, resumen
// de control y confirmación transaccional (sin generar liquidaciones ni PDF).

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listar } from "../api/client.js";
import {
  confirmarImportacion,
  descargarPlantillaImportacion,
  previsualizarImportacion,
} from "../api/importacion.js";
import { fmtMonto } from "../utils/format.js";
import TablaPreviewImport from "../block/TablaPreviewImport.jsx";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";

function parseTSV(texto) {
  const lineas = String(texto || "")
    .replace(/\r/g, "")
    .split("\n");
  while (lineas.length && !lineas[lineas.length - 1].trim()) lineas.pop();
  if (!lineas.length) return [];
  const delimitador = lineas.some((l) => l.includes("\t"))
    ? "\t"
    : lineas.some((l) => l.includes(";"))
      ? ";"
      : ",";
  return lineas.map((l) => l.split(delimitador));
}

function etiquetaDestino(c) {
  switch (c.destino) {
    case "nombre":
      return "Nombre (matching)";
    case "neto":
      return "ReciboBlanco.neto";
    case "horas":
      return "HorasTrabajadas.horas";
    case "horasBlanco":
      return "HorasTrabajadas.horasBlanco";
    case "documento":
      return "DNI/CUIL (control)";
    case "transferencia":
    case "efectivo":
      return "Informativo (forma de pago)";
    case "sac":
      return "Aguinaldo.monto (SAC)";
    case "base":
      return "Base de control (SAC)";
    case "concepto":
      return `Concepto: ${c.nombreConcepto} (${c.tipoConcepto})`;
    case "ignorada":
      return "Ignorada (aviso si tiene importes)";
    default:
      return c.destino;
  }
}

const CLAVE_HOJA = "bluebook_import_hoja";

export default function ImportarPlanilla() {
  const [periodos, setPeriodos] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [periodoId, setPeriodoId] = useState("");
  const [tipo, setTipo] = useState("HABERES");
  const [archivo, setArchivo] = useState(null);
  const [texto, setTexto] = useState("");
  const [sheet, setSheet] = useState("");
  const [preview, setPreview] = useState(null);
  const [filas, setFilas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    let activo = true;
    Promise.all([listar("periodos"), listar("empleados")])
      .then(([pers, emps]) => {
        if (!activo) return;
        setPeriodos(pers);
        setEmpleados(emps);
        const abierto = pers.find((p) => p.estado === "ABIERTO") || pers[0];
        if (abierto) setPeriodoId(abierto.id);
      })
      .catch((err) => activo && setError(err.message));
    return () => {
      activo = false;
    };
  }, []);

  async function ejecutarPreview(hoja, { autoHoja = true } = {}) {
    setError("");
    if (!periodoId) {
      setError("Seleccioná un período");
      return;
    }
    let matriz = null;
    if (!archivo) {
      if (!texto.trim()) {
        setError("Seleccioná un archivo o pegá los datos de la planilla (TSV)");
        return;
      }
      matriz = parseTSV(texto);
    }
    setCargando(true);
    setResultado(null);
    try {
      const res = await previsualizarImportacion({
        periodoId,
        tipo,
        sheet: hoja || sheet || undefined,
        archivo,
        matriz,
      });
      if (autoHoja && !hoja && !sheet && res.hojas.length > 1) {
        const ultima = localStorage.getItem(CLAVE_HOJA);
        if (ultima && ultima !== res.hoja && res.hojas.some((h) => h.nombre === ultima)) {
          setSheet(ultima);
          await ejecutarPreview(ultima, { autoHoja: false });
          return;
        }
      }
      setPreview(res);
      setFilas(res.filas);
      setTipo(res.tipo);
      setSheet(res.hoja);
      localStorage.setItem(CLAVE_HOJA, res.hoja);
    } catch (err) {
      setError(err.message);
      setPreview(null);
      setFilas([]);
    } finally {
      setCargando(false);
    }
  }

  function onAsignarEmpleado(indice, empleadoId) {
    setFilas((prev) => {
      let copia = prev.map((f) => {
        if (f.indice !== indice) return f;
        const nuevo = {
          ...f,
          empleadoId: empleadoId || null,
          vinculacion: empleadoId ? "manual" : "ninguno",
          empleadoSugeridoId: empleadoId ? null : f.empleadoSugeridoId,
          avisos: [...(f.avisos || [])],
          bloqueos: [...(f.bloqueos || [])],
        };
        nuevo.bloqueos = nuevo.bloqueos.filter(
          (b) => !/empleado vinculado|vinculación ambigua|empleado asignado a más de una fila/i.test(b)
        );
        nuevo.avisos = nuevo.avisos.filter((a) => !/empleado asignado a más de una fila/i.test(a));
        return nuevo;
      });

      // Recalcular duplicados por empleado asignado.
      const conteo = new Map();
      for (const f of copia) {
        if (f.empleadoId) conteo.set(f.empleadoId, (conteo.get(f.empleadoId) || 0) + 1);
      }
      const vistos = new Set();
      copia = copia.map((f) => {
        if (!f.empleadoId || (conteo.get(f.empleadoId) || 0) <= 1) return f;
        if (!vistos.has(f.empleadoId)) {
          vistos.add(f.empleadoId);
          return { ...f, avisos: [...f.avisos, "empleado asignado a más de una fila"] };
        }
        return { ...f, bloqueos: [...f.bloqueos, "empleado asignado a más de una fila (duplicado)"] };
      });

      return copia.map((f) => {
        const estado = f.bloqueos.length ? "BLOQUEADO" : f.avisos.length ? "AVISO" : "OK";
        let incluir = f.incluir;
        if (estado === "BLOQUEADO") incluir = false;
        else if (f.indice === indice) incluir = estado === "OK" ? Boolean(f.empleadoId) : false;
        return { ...f, estado, incluir };
      });
    });
  }

  function onToggle(indice, checked) {
    setFilas((prev) =>
      prev.map((f) => (f.indice === indice && f.estado !== "BLOQUEADO" ? { ...f, incluir: checked } : f))
    );
  }

  function seleccionarTodas() {
    setFilas((prev) =>
      prev.map((f) => ({ ...f, incluir: f.estado !== "BLOQUEADO" && Boolean(f.empleadoId) }))
    );
  }

  function quitarTodas() {
    setFilas((prev) => prev.map((f) => ({ ...f, incluir: false })));
  }

  const resumen = useMemo(() => {
    const vinculadas = filas.filter((f) => Boolean(f.empleadoId)).length;
    const ok = filas.filter((f) => f.estado === "OK").length;
    const conAvisos = filas.filter((f) => f.estado === "AVISO").length;
    const bloqueadas = filas.filter((f) => f.estado === "BLOQUEADO").length;
    const incluidas = filas.filter((f) => f.incluir && f.empleadoId && !(f.bloqueos || []).length);
    const netoSeleccionado = incluidas.reduce(
      (acc, f) => acc + Number(preview?.tipo === "SAC" ? f.sac || 0 : f.neto || 0),
      0
    );
    return { vinculadas, ok, conAvisos, bloqueadas, incluidas: incluidas.length, netoSeleccionado };
  }, [filas, preview]);

  async function confirmar() {
    setError("");
    const incluidas = filas.filter((f) => f.incluir && f.empleadoId && !(f.bloqueos || []).length);
    if (!incluidas.length) {
      setError("No hay filas seleccionadas para importar");
      return;
    }
    const sobrescribe = incluidas.some((f) => f.sobrescribeRecibo);
    const mensaje =
      `¿Confirmar la importación de ${incluidas.length} fila(s) en el período ${preview.periodo.nombre}?` +
      (sobrescribe ? "\n\nHay empleados que ya tienen ReciboBlanco del período: se sobrescribirá su neto." : "");
    if (!window.confirm(mensaje)) return;
    setCargando(true);
    try {
      const r = await confirmarImportacion({
        periodoId,
        tipo: preview.tipo,
        advertencias: preview.advertencias,
        filas: incluidas.map((f) => ({
          empleadoId: f.empleadoId,
          neto: preview.tipo === "HABERES" ? f.neto : undefined,
          sac: preview.tipo === "SAC" ? f.sac : undefined,
          horas: f.horas != null ? f.horas : undefined,
          horasBlanco: f.horasBlanco != null ? f.horasBlanco : undefined,
          conceptos: (f.conceptos || []).map((c) => ({
            conceptoGremioId: c.conceptoGremioId,
            monto: c.monto,
            invertido: Boolean(c.invertido),
          })),
        })),
      });
      setResultado(r);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <section>
      <div className="cabecera-pagina">
        <h1>Importar planilla</h1>
        <Button
          variante="secundario"
          onClick={() => descargarPlantillaImportacion().catch((err) => setError(err.message))}
        >
          Descargar plantilla CSV
        </Button>
      </div>

      <p className="nota">
        La importación solo precarga datos blue del período (ReciboBlanco, HorasTrabajadas, ConceptoIngreso
        y Aguinaldo en modo SAC). No crea liquidaciones, no calcula el líquido real y no genera PDF.
      </p>

      {error && <p className="mensaje-error">{error}</p>}

      {resultado && (
        <div className="panel import-resultado">
          <h2>Importación confirmada</h2>
          <p>
            Período <strong>{resultado.periodo.nombre}</strong> · Tipo <strong>{resultado.tipo}</strong> · Filas{" "}
            {resultado.filas} (creadas {resultado.filasCreadas}, actualizadas {resultado.filasActualizadas},
            omitidas {resultado.filasOmitidas})
          </p>
          <p>
            Recibo blanco: {resultado.resumen.recibos.creados + resultado.resumen.recibos.actualizados} · Horas:{" "}
            {resultado.resumen.horas.creados + resultado.resumen.horas.actualizados} · Conceptos:{" "}
            {resultado.resumen.conceptos.creados + resultado.resumen.conceptos.actualizados} · Aguinaldos:{" "}
            {resultado.resumen.aguinaldos.creados + resultado.resumen.aguinaldos.actualizados}
          </p>
          <p className="nota">Liquidaciones creadas: {resultado.liquidacionesCreadas}. No se generó ningún PDF.</p>
          <div className="acciones">
            <Link className="btn btn-primario" to={`/liquidacion?periodoId=${resultado.periodo.id}`}>
              Ir a liquidación del período
            </Link>
          </div>
        </div>
      )}

      <div className="panel import-form">
        <h2>1. Período, tipo y origen de datos</h2>
        <div className="grilla-form">
          <Select label="Período *" value={periodoId} onChange={(e) => setPeriodoId(e.target.value)}>
            <option value="">Seleccionar...</option>
            {periodos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
                {p.estado === "CERRADO" ? " (CERRADO)" : ""}
              </option>
            ))}
          </Select>
          <Select label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="HABERES">Haberes mensuales</option>
            <option value="SAC">SAC / Aguinaldo</option>
          </Select>
          <Input
            label="Archivo (.xlsx, .xls, .csv)"
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => {
              setArchivo(e.target.files?.[0] || null);
              setSheet("");
              setPreview(null);
              setFilas([]);
            }}
          />
          <label className="campo campo-ancho">
            <span className="campo-label">O pegar celdas desde Excel (TSV)</span>
            <textarea
              rows={4}
              value={texto}
              placeholder="Pegá acá las celdas copiadas (separadas por tabulaciones)..."
              onChange={(e) => {
                setTexto(e.target.value);
                setSheet("");
                setPreview(null);
                setFilas([]);
              }}
            />
          </label>
          <div className="campo-ancho acciones">
            <Button onClick={() => ejecutarPreview()} disabled={cargando}>
              {cargando ? "Procesando..." : "Previsualizar"}
            </Button>
            {archivo && <span className="nota">Archivo seleccionado: {archivo.name}</span>}
          </div>
        </div>
      </div>

      {preview && (
        <>
          <div className="panel import-mapa">
            <h2>2. Hoja y mapeo de columnas</h2>
            {preview.hojas.length > 1 && (
              <div className="grilla-form">
                <Select
                  label="Hoja"
                  value={sheet}
                  onChange={(e) => {
                    const nueva = e.target.value;
                    setSheet(nueva);
                    if (nueva) ejecutarPreview(nueva, { autoHoja: false });
                  }}
                >
                  {preview.hojas.map((h) => (
                    <option key={h.nombre} value={h.nombre}>
                      {h.nombre}
                      {h.sugerida ? " (sugerida)" : ""}
                    </option>
                  ))}
                </Select>
              </div>
            )}
            <p className="detalle-datos">
              Hoja usada: <strong>{preview.hoja}</strong> · Tipo: <strong>{preview.tipo}</strong> · Encabezado en
              fila {preview.encabezado.fila}
            </p>
            <table className="tabla tabla-chica">
              <thead>
                <tr>
                  <th>Columna detectada</th>
                  <th>Destino</th>
                </tr>
              </thead>
              <tbody>
                {preview.encabezado.columnas.map((c, i) => (
                  <tr key={i} className={c.destino === "ignorada" ? "import-col-ignorada" : ""}>
                    <td>{c.titulo}</td>
                    <td>{etiquetaDestino(c)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.advertencias.length > 0 && (
              <ul className="advertencias">
                {preview.advertencias.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="panel import-preview">
            <h2>3. Resumen y previsualización</h2>
            <div className="import-resumen">
              <div className="import-resumen-item">
                <span>Filas</span>
                <strong>{filas.length}</strong>
              </div>
              <div className="import-resumen-item">
                <span>Vinculadas</span>
                <strong>{resumen.vinculadas}</strong>
              </div>
              <div className="import-resumen-item">
                <span>OK</span>
                <strong>{resumen.ok}</strong>
              </div>
              <div className="import-resumen-item">
                <span>Con avisos</span>
                <strong>{resumen.conAvisos}</strong>
              </div>
              <div className="import-resumen-item">
                <span>Bloqueadas</span>
                <strong>{resumen.bloqueadas}</strong>
              </div>
              <div className="import-resumen-item">
                <span>Seleccionadas</span>
                <strong>{resumen.incluidas}</strong>
              </div>
              <div className="import-resumen-item">
                <span>{preview.tipo === "SAC" ? "SAC seleccionado" : "Neto seleccionado"}</span>
                <strong>{fmtMonto(resumen.netoSeleccionado)}</strong>
              </div>
              <div className="import-resumen-item">
                <span>Total planilla</span>
                <strong>{preview.totales.totalPlanilla != null ? fmtMonto(preview.totales.totalPlanilla) : "—"}</strong>
              </div>
              <div className="import-resumen-item">
                <span>Suma filas</span>
                <strong>{fmtMonto(preview.totales.sumaFilas)}</strong>
              </div>
            </div>

            <div className="acciones import-acciones">
              <Button variante="secundario" onClick={seleccionarTodas}>
                Seleccionar todas
              </Button>
              <Button variante="secundario" onClick={quitarTodas}>
                Quitar todas
              </Button>
            </div>

            <p className="nota">
              Por defecto se incluyen solo filas OK. Podés incluir filas con avisos o excluir filas OK; las
              bloqueadas no se pueden importar hasta corregir el archivo o asignar un empleado. Las
              observaciones de la planilla son internas y no se imprimen en el recibo.
            </p>

            <TablaPreviewImport
              filas={filas}
              empleados={empleados}
              tipo={preview.tipo}
              onAsignarEmpleado={onAsignarEmpleado}
              onToggle={onToggle}
            />

            <div className="acciones import-confirmar">
              <Button onClick={confirmar} disabled={cargando || resumen.incluidas === 0}>
                {cargando ? "Importando..." : `Confirmar importación (${resumen.incluidas})`}
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
