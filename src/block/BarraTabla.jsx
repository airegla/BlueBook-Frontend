// Nombre: BarraTabla.jsx
// Ruta: frontend/src/block/BarraTabla.jsx
// Qué hace: barra de búsqueda, corte por fecha y paginador para listados.

export default function BarraTabla({ tabla, placeholder = "Buscar...", conFechas = false, extra = null }) {
  return (
    <div className="barra-tabla">
      <div className="barra-filtros">
        <input
          type="search"
          className="buscador"
          placeholder={placeholder}
          value={tabla.buscar}
          onChange={(e) => tabla.setBuscar(e.target.value)}
        />
        {conFechas && (
          <>
            <label className="campo-fecha">
              <span>Desde</span>
              <input type="date" value={tabla.desde} onChange={(e) => tabla.setDesde(e.target.value)} />
            </label>
            <label className="campo-fecha">
              <span>Hasta</span>
              <input type="date" value={tabla.hasta} onChange={(e) => tabla.setHasta(e.target.value)} />
            </label>
          </>
        )}
        {extra}
      </div>
      <div className="paginador">
        <button type="button" disabled={tabla.pagina <= 1} onClick={() => tabla.setPagina(tabla.pagina - 1)}>
          ‹ Anterior
        </button>
        <span>
          Página {tabla.pagina} de {tabla.totalPaginas} ({tabla.total} registros)
        </span>
        <button
          type="button"
          disabled={tabla.pagina >= tabla.totalPaginas}
          onClick={() => tabla.setPagina(tabla.pagina + 1)}
        >
          Siguiente ›
        </button>
      </div>
    </div>
  );
}
