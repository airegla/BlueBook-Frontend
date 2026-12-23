// Nombre: Ayuda.jsx
// Ruta: frontend/src/page/Ayuda.jsx
// Qué hace: guía de operación con buscador, inicio rápido de cargas iniciales, flujo de trabajo,
// matriz de impacto, referencia por pantalla (qué hace, impacto, opciones) y glosario.

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FLUJO_PASOS,
  GLOSARIO,
  INICIO_RAPIDO,
  MATRIZ_IMPACTO,
  SECCIONES,
} from "../utils/ayudaContenido.js";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";

function normalizar(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export default function Ayuda() {
  const [busqueda, setBusqueda] = useState("");
  const q = normalizar(busqueda.trim());

  const seccionesFiltradas = useMemo(() => {
    if (!q) return SECCIONES;
    return SECCIONES.filter((s) => normalizar(JSON.stringify(s)).includes(q));
  }, [q]);

  const glosarioFiltrado = useMemo(() => {
    if (!q) return GLOSARIO;
    return GLOSARIO.filter((g) => normalizar(`${g.termino} ${g.definicion}`).includes(q));
  }, [q]);

  const mostrarGenerales = !q;

  return (
    <section className="ayuda">
      <div className="cabecera-pagina">
        <h1>Ayuda y guía de operación</h1>
      </div>

      <p className="ayuda-intro">
        bluebook calcula el líquido real blue de cada empleado a partir del NETO del recibo blanco y de
        los datos del período, y genera boletas PDF, pagos, notas, reportes y auditoría. Esta guía explica
        qué hace cada pantalla, qué significa cada opción y cómo impacta en la liquidación, con un paso a
        paso para las cargas iniciales. No muestra nombre de empresa en ningún documento (D9).
      </p>

      <div className="panel ayuda-buscador">
        <Input
          label="Buscar en la ayuda"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Ej.: recibo blanco, antigüedad, monotributo, importar planilla, estados..."
        />
        {q && (
          <div className="ayuda-buscador-info">
            <span className="nota">
              Mostrando resultados para “{busqueda.trim()}”: {seccionesFiltradas.length} pantalla(s) y{" "}
              {glosarioFiltrado.length} término(s).
            </span>
            <Button variante="secundario" className="btn-chico" onClick={() => setBusqueda("")}>
              Limpiar búsqueda
            </Button>
          </div>
        )}
      </div>

      <div className="ayuda-layout">
        <aside className="ayuda-indice panel">
          <h2>Contenido</h2>
          <nav className="ayuda-indice-lista" aria-label="Índice de ayuda">
            {mostrarGenerales && (
              <>
                <a href="#inicio-rapido">Inicio rápido</a>
                <a href="#flujo">Flujo de trabajo</a>
                <a href="#impacto">Matriz de impacto</a>
              </>
            )}
            {seccionesFiltradas.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.titulo}
              </a>
            ))}
            {glosarioFiltrado.length > 0 && <a href="#glosario">Glosario</a>}
          </nav>
          <div className="ayuda-indice-pie">
            <Link className="btn btn-secundario btn-chico" to="/">
              Volver al dashboard
            </Link>
          </div>
        </aside>

        <div className="ayuda-contenido">
          {mostrarGenerales && (
            <>
              <article id="inicio-rapido" className="ayuda-seccion panel">
                <h2>Inicio rápido: cargas iniciales paso a paso</h2>
                <p className="ayuda-bajada">
                  Seguí este orden la primera vez que usás el sistema. Cada paso indica a qué pantalla ir.
                </p>
                <div className="ayuda-pasos">
                  {INICIO_RAPIDO.map((p) => (
                    <div className="ayuda-paso" key={p.numero}>
                      <span className="ayuda-paso-num">{p.numero}</span>
                      <div className="ayuda-paso-cuerpo">
                        <h3>{p.titulo}</h3>
                        <p>{p.detalle}</p>
                        {p.ruta && (
                          <Link className="enlace-detalle" to={p.ruta}>
                            {p.accion || "Ir a la pantalla"}
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article id="flujo" className="ayuda-seccion panel">
                <h2>Flujo de trabajo</h2>
                <p className="ayuda-bajada">
                  Los datos maestros se cargan una vez; cada mes se crea un período, se precargan datos, se
                  liquida, se entrega y controla, y al final se cierra.
                </p>
                <div className="ayuda-flujo">
                  {FLUJO_PASOS.map((f, i) => (
                    <div className="ayuda-flujo-item" key={i}>
                      <h3>{f.titulo}</h3>
                      <p className="ayuda-flujo-ruta">{f.detalle}</p>
                      <p>{f.impacto}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article id="impacto" className="ayuda-seccion panel">
                <h2>Matriz de impacto: qué dato afecta qué</h2>
                <p className="ayuda-bajada">
                  Antes de tocar una configuración, ubicala acá para ver dónde se carga y cómo impacta en
                  la liquidación.
                </p>
                <div className="ayuda-tabla-envoltura">
                  <table className="tabla tabla-chica ayuda-tabla">
                    <thead>
                      <tr>
                        <th>Dato / configuración</th>
                        <th>Dónde se carga</th>
                        <th>Cómo impacta en la liquidación</th>
                      </tr>
                    </thead>
                    <tbody>
                      {MATRIZ_IMPACTO.map((m, i) => (
                        <tr key={i}>
                          <td>
                            <strong>{m.dato}</strong>
                          </td>
                          <td>{m.donde}</td>
                          <td>{m.impacto}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            </>
          )}

          {seccionesFiltradas.map((s) => (
            <article id={s.id} key={s.id} className="ayuda-seccion panel">
              <div className="ayuda-seccion-head">
                <h2>{s.titulo}</h2>
                {s.ruta && (
                  <Link className="btn btn-secundario btn-chico" to={s.ruta}>
                    Ir a la pantalla
                  </Link>
                )}
              </div>

              <div className="ayuda-bloque">
                <h3>Qué hace</h3>
                <p>{s.queHace}</p>
              </div>

              <div className="ayuda-bloque ayuda-impacto">
                <h3>Cómo impacta en la liquidación y el flujo</h3>
                <p>{s.impacto}</p>
              </div>

              {s.opciones?.length > 0 && (
                <div className="ayuda-bloque">
                  <h3>Opciones y campos</h3>
                  <div className="ayuda-tabla-envoltura">
                    <table className="tabla tabla-chica ayuda-tabla">
                      <thead>
                        <tr>
                          <th>Opción / campo</th>
                          <th>Qué es y cómo impacta</th>
                        </tr>
                      </thead>
                      <tbody>
                        {s.opciones.map((o, i) => (
                          <tr key={i}>
                            <td>
                              <strong>{o.nombre}</strong>
                            </td>
                            <td>{o.detalle}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {s.notas?.length > 0 && (
                <div className="ayuda-bloque">
                  <h3>Para tener en cuenta</h3>
                  <ul className="ayuda-notas">
                    {s.notas.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}

          {seccionesFiltradas.length === 0 && q && (
            <p className="panel vacio">
              No se encontraron secciones para “{busqueda.trim()}”. Probá con otra palabra o revisá el
              glosario.
            </p>
          )}

          {glosarioFiltrado.length > 0 && (
            <article id="glosario" className="ayuda-seccion panel">
              <h2>Glosario</h2>
              <dl className="ayuda-glosario">
                {glosarioFiltrado.map((g, i) => (
                  <div className="ayuda-glosario-item" key={i}>
                    <dt>{g.termino}</dt>
                    <dd>{g.definicion}</dd>
                  </div>
                ))}
              </dl>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
