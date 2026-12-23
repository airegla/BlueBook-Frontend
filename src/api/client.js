// Nombre: client.js
// Ruta: frontend/src/api/client.js
// Qué hace: cliente HTTP del frontend; agrega el token Bearer, arma query y normaliza errores {error}.

const TOKEN_KEY = "bluebook_token";
const BASE = import.meta.env.VITE_API_URL || "";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function armarUrl(ruta, query) {
  const url = `${BASE}${ruta}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") params.append(k, v);
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

export async function api(ruta, { method = "GET", body, query } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(armarUrl(ruta, query), { method, headers, body: payload });
  } catch {
    const err = new Error("Sin conexión con la API");
    err.status = 0;
    throw err;
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || `Error ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Atajos CRUD sobre un recurso REST (/api/<recurso>).
export const listar = (recurso, query) => api(`/api/${recurso}`, { query });
export const obtener = (recurso, id) => api(`/api/${recurso}/${id}`);
export const crear = (recurso, body) => api(`/api/${recurso}`, { method: "POST", body });
export const actualizar = (recurso, id, body) => api(`/api/${recurso}/${id}`, { method: "PUT", body });
export const eliminar = (recurso, id) => api(`/api/${recurso}/${id}`, { method: "DELETE" });
