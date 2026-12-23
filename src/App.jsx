// Nombre: App.jsx
// Ruta: frontend/src/App.jsx
// Qué hace: raíz de la aplicación: AuthProvider, router, login obligatorio, layout con navegación
// y rutas protegidas, con usuarios y auditoría reservados a ADMIN.

import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth.jsx";
import Badge from "./ui/Badge.jsx";
import Button from "./ui/Button.jsx";
import Login from "./page/Login.jsx";
import Dashboard from "./page/Dashboard.jsx";
import Empleados from "./page/Empleados.jsx";
import Gremios from "./page/Gremios.jsx";
import Conceptos from "./page/Conceptos.jsx";
import Periodos from "./page/Periodos.jsx";
import Categorias from "./page/Categorias.jsx";
import Liquidacion from "./page/Liquidacion.jsx";
import Historial from "./page/Historial.jsx";
import Reportes from "./page/Reportes.jsx";
import Auditoria from "./page/Auditoria.jsx";
import Usuarios from "./page/Usuarios.jsx";
import ImportarPlanilla from "./page/ImportarPlanilla.jsx";
import Ayuda from "./page/Ayuda.jsx";
import Pendiente from "./page/Pendiente.jsx";

const NAV_PRINCIPAL = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/liquidacion", label: "Carga y liquidación" },
  { to: "/historial", label: "Historial" },
  { to: "/reportes", label: "Reportes" },
  { to: "/empleados", label: "Empleados" },
  { to: "/gremios", label: "Gremios" },
  { to: "/conceptos", label: "Conceptos" },
  { to: "/periodos", label: "Períodos" },
  { to: "/categorias", label: "Categorías" },
  { to: "/importar", label: "Importar planilla" },
];

const NAV_ADMIN = [
  { to: "/auditoria", label: "Auditoría" },
  { to: "/usuarios", label: "Usuarios" },
];

function Layout() {
  const { usuario, esAdmin, logout } = useAuth();
  const claseEnlace = ({ isActive }) => `nav-enlace${isActive ? " nav-activo" : ""}`;

  return (
    <div className="layout">
      <aside className="barra-lateral">
        <div className="marca-app">
          <strong>bluebook</strong>
          <span>Liquidación interna</span>
        </div>
        <nav className="nav" aria-label="Navegación principal">
          {NAV_PRINCIPAL.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={claseEnlace}>
              {item.label}
            </NavLink>
          ))}
          {esAdmin && (
            <>
              <span className="nav-grupo">Administración</span>
              {NAV_ADMIN.map((item) => (
                <NavLink key={item.to} to={item.to} className={claseEnlace}>
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
          <span className="nav-grupo">Ayuda</span>
          <NavLink to="/ayuda" className={claseEnlace}>
            Guía de operación
          </NavLink>
        </nav>
      </aside>
      <div className="layout-contenido">
        <header className="barra-superior">
          <div className="usuario-info">
            <span>{usuario?.nombre || usuario?.email}</span>
            <Badge tono={esAdmin ? "info" : "neutro"}>{usuario?.rol}</Badge>
          </div>
          <Button variante="secundario" onClick={logout}>
            Salir
          </Button>
        </header>
        <main className="contenido">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function RutaProtegida() {
  const { usuario, cargando } = useAuth();
  const location = useLocation();
  if (cargando) return <p className="cargando pantalla-carga">Cargando sesión...</p>;
  if (!usuario) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Layout />;
}

function RutaPublica() {
  const { usuario, cargando } = useAuth();
  if (cargando) return <p className="cargando pantalla-carga">Cargando sesión...</p>;
  if (usuario) return <Navigate to="/" replace />;
  return <Login />;
}

function RutaAdmin() {
  const { esAdmin } = useAuth();
  return esAdmin ? <Outlet /> : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<RutaPublica />} />
          <Route element={<RutaProtegida />}>
            <Route index element={<Dashboard />} />
            <Route path="/empleados" element={<Empleados />} />
            <Route path="/gremios" element={<Gremios />} />
            <Route path="/conceptos" element={<Conceptos />} />
            <Route path="/periodos" element={<Periodos />} />
            <Route path="/categorias" element={<Categorias />} />
            <Route path="/liquidacion" element={<Liquidacion />} />
            <Route path="/historial" element={<Historial />} />
            <Route path="/reportes" element={<Reportes />} />
            <Route path="/ayuda" element={<Ayuda />} />
            <Route path="/importar" element={<ImportarPlanilla />} />
            <Route element={<RutaAdmin />}>
              <Route path="/auditoria" element={<Auditoria />} />
              <Route path="/usuarios" element={<Usuarios />} />
            </Route>
            <Route
              path="*"
              element={
                <Pendiente
                  titulo="Página no encontrada"
                  descripcion="La ruta solicitada no existe o todavía no está implementada."
                />
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
