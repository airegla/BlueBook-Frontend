// Nombre: useTabla.js
// Ruta: frontend/src/hooks/useTabla.js
// Qué hace: filtro por texto, corte por fecha y paginación sobre un arreglo (buena práctica [8]).

import { useMemo, useState } from "react";

// items: arreglo; campos: claves o funciones para el buscador; fechaDe: fn(item) -> Date|string opcional.
export function useTabla(items, { campos = [], porPagina = 10, fechaDe = null } = {}) {
  const [buscar, setBuscar] = useState("");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [pagina, setPagina] = useState(1);

  const filtrados = useMemo(() => {
    const q = buscar.trim().toLowerCase();
    const d = desde ? new Date(`${desde}T00:00:00`) : null;
    const h = hasta ? new Date(`${hasta}T23:59:59`) : null;
    return (items || []).filter((item) => {
      if (q) {
        const texto = campos
          .map((c) => (typeof c === "function" ? c(item) : item?.[c]))
          .filter((v) => v !== undefined && v !== null)
          .join(" ")
          .toLowerCase();
        if (!texto.includes(q)) return false;
      }
      if (fechaDe && (d || h)) {
        const f = new Date(fechaDe(item));
        if (Number.isNaN(f.getTime())) return false;
        if (d && f < d) return false;
        if (h && f > h) return false;
      }
      return true;
    });
  }, [items, buscar, desde, hasta, campos, fechaDe]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const paginaItems = filtrados.slice((paginaActual - 1) * porPagina, paginaActual * porPagina);

  function cambiarBuscar(v) {
    setBuscar(v);
    setPagina(1);
  }
  function cambiarDesde(v) {
    setDesde(v);
    setPagina(1);
  }
  function cambiarHasta(v) {
    setHasta(v);
    setPagina(1);
  }

  return {
    buscar,
    setBuscar: cambiarBuscar,
    desde,
    setDesde: cambiarDesde,
    hasta,
    setHasta: cambiarHasta,
    pagina: paginaActual,
    setPagina,
    totalPaginas,
    paginaItems,
    total: filtrados.length,
  };
}
