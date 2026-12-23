// Nombre: format.js
// Ruta: frontend/src/utils/format.js
// Qué hace: formateo y parseo de moneda/fechas en formato argentino y helpers de texto.

export function fmtMonto(valor) {
  const n = Number(valor ?? 0);
  if (!Number.isFinite(n)) return "$ 0,00";
  const negativo = n < 0;
  const abs = Math.abs(n);
  const [ent, dec] = abs.toFixed(2).split(".");
  const entFmt = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${negativo ? "-" : ""}$ ${entFmt},${dec}`;
}

// Acepta "1.234,56", "1234.56", "$ 1.234,56" y devuelve número o NaN.
export function parseMonto(texto) {
  if (typeof texto === "number") return texto;
  if (texto === undefined || texto === null) return NaN;
  let s = String(texto).trim().replace(/\$/g, "").replace(/\s/g, "");
  if (!s) return NaN;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

export function fmtFecha(valor) {
  if (!valor) return "";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

export function aInputFecha(valor) {
  if (!valor) return "";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(
    d.getUTCDate(),
  ).padStart(2, "0")}`;
}

export function fmtPorcentaje(fraccion) {
  const n = Number(fraccion ?? 0) * 100;
  return `${n.toLocaleString("es-AR", { maximumFractionDigits: 4 })} %`;
}

export function aFraccion(porcentaje) {
  const n = parseMonto(porcentaje);
  return Number.isFinite(n) ? n / 100 : 0;
}

export function fmtFechaHora(valor) {
  if (!valor) return "";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "";
  return `${fmtFecha(valor)} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function nombreCompleto(emp) {
  if (!emp) return "";
  return `${emp.apellido}, ${emp.nombre}`;
}
