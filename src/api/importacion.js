// Nombre: importacion.js
// Ruta: frontend/src/api/importacion.js
// Qué hace: cliente del frontend para importación de planilla: preview (archivo o matriz TSV),
// commit y descarga de la plantilla CSV.

import { api, getToken } from "./client.js";

const BASE = import.meta.env.VITE_API_URL || "";

export async function previsualizarImportacion({ periodoId, tipo, sheet, archivo, matriz }) {
  if (archivo) {
    const fd = new FormData();
    fd.append("periodoId", periodoId);
    if (tipo) fd.append("tipo", tipo);
    if (sheet) fd.append("sheet", sheet);
    fd.append("archivo", archivo);
    return api("/api/importaciones/planilla/preview", { method: "POST", body: fd });
  }
  return api("/api/importaciones/planilla/preview", {
    method: "POST",
    body: { periodoId, tipo, sheet, matriz },
  });
}

export function confirmarImportacion(body) {
  return api("/api/importaciones/planilla/commit", { method: "POST", body });
}

export async function descargarPlantillaImportacion() {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`${BASE}/api/importaciones/planilla/plantilla`, { headers });
  } catch {
    throw new Error("Sin conexión con la API");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error || `Error ${res.status}`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "plantilla_importacion.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
