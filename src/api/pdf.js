// Nombre: pdf.js
// Ruta: frontend/src/api/pdf.js
// Qué hace: acciones de boleta PDF del frontend: consultar (abrir inline), descargar, imprimir tras
// descarga (abre el PDF en una pestaña) y enviar por mail, con token Bearer y errores {error}.

import { api, getToken } from "./client.js";

const BASE = import.meta.env.VITE_API_URL || "";

function nombreDesdeRespuesta(res, porDefecto) {
  const cd = res.headers.get("content-disposition") || "";
  const m = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(cd);
  return m ? decodeURIComponent(m[1].trim()) : porDefecto;
}

async function obtenerPdf(id, accion) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const sufijo = accion === "descargar" ? "/descargar" : "";
  let res;
  try {
    res = await fetch(`${BASE}/api/liquidaciones/${id}/boleta${sufijo}`, { headers });
  } catch {
    throw new Error("Sin conexión con la API");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error || `Error ${res.status}`);
  }
  const blob = await res.blob();
  return { blob, filename: nombreDesdeRespuesta(res, `recibo-${id}.pdf`) };
}

function descargarBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function abrirBlob(blob) {
  const url = URL.createObjectURL(blob);
  const ventana = window.open(url, "_blank", "noopener");
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return Boolean(ventana);
}

export async function consultarBoletaPdf(id) {
  const { blob } = await obtenerPdf(id, "consultar");
  return { abierta: abrirBlob(blob) };
}

export async function descargarBoletaPdf(id) {
  const { blob, filename } = await obtenerPdf(id, "descargar");
  descargarBlob(blob, filename);
  return { filename };
}

// Imprime tras descargar: descarga el PDF y lo abre en el visor del navegador (sin window.print()).
export async function imprimirBoletaPdf(id) {
  const { blob, filename } = await obtenerPdf(id, "descargar");
  descargarBlob(blob, filename);
  const abierta = abrirBlob(blob);
  return { filename, abierta };
}

export async function enviarBoletaPdf(id) {
  return api(`/api/liquidaciones/${id}/boleta/enviar`, { method: "POST" });
}
