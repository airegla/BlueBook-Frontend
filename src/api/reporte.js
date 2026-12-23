// Nombre: reporte.js
// Ruta: frontend/src/api/reporte.js
// Qué hace: descarga de reportes exportados (CSV/PDF) con los filtros aplicados, usando token
// Bearer y respetando el nombre de archivo que envía el backend.

import { getToken } from "./client.js";

const BASE = import.meta.env.VITE_API_URL || "";

function nombreDesdeRespuesta(res, porDefecto) {
  const cd = res.headers.get("content-disposition") || "";
  const m = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(cd);
  return m ? decodeURIComponent(m[1].trim()) : porDefecto;
}

async function descargarReporte(ruta, query = {}, nombreDefecto = "reporte-liquidaciones") {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query || {})) {
    if (v !== undefined && v !== null && v !== "") params.append(k, v);
  }
  const qs = params.toString();
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${ruta}${qs ? `?${qs}` : ""}`, { headers });
  } catch {
    throw new Error("Sin conexión con la API");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error || `Error ${res.status}`);
  }
  const blob = await res.blob();
  const filename = nombreDesdeRespuesta(res, nombreDefecto);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { filename };
}

export function exportarReporteCsv(query) {
  return descargarReporte("/api/reportes/export.csv", query, "reporte-liquidaciones.csv");
}

export function exportarReportePdf(query) {
  return descargarReporte("/api/reportes/export.pdf", query, "reporte-liquidaciones.pdf");
}
