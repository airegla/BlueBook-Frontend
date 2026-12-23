## Encabezado
- Nombre: `README.md`
- Ruta: `README.md`
- Qué hace: presenta el frontend de BlueBook (SPA React/Vite), su puesta en marcha, estructura de carpetas, páginas, sesión y convenciones.

---

# BlueBook — Frontend

Interfaz web (SPA) del sistema interno de liquidación de sueldos "en negro" (blue) para empleadores monotributistas en Argentina. Permite administrar empleados, gremios, conceptos, períodos y categorías; cargar recibos blancos, horas y conceptos; liquidar; gestionar documentos y pagos; importar planillas; generar/descargar/enviar boletas PDF; consultar reportes con exportación CSV/PDF; y revisar la auditoría.

Por regla D9 nunca se muestran datos del empleador (nombre de empresa, logo, CUIT) en pantallas, PDF ni reportes.

Este repo es **público** y contiene solo el frontend. El backend vive en `BlueBook-Backend`; la documentación central del proyecto (plan, decisiones D1–D32, estado y scripts de verificación) permanece en el directorio central local, fuera de este repo.

## Stack
- React 18 + React Router 6 sobre Vite 6 (`@vitejs/plugin-react`).
- Cliente HTTP propio con `fetch` (sin librerías de estado externas): contexto de sesión + hooks.
- Estilos en archivos CSS dedicados dentro de `src/styles/`, importados explícitamente (sin estilos inline).
- Archivos de texto en UTF-8 sin BOM y LF. Terminal de desarrollo: Windows PowerShell 5.1.

## Puesta en marcha
```powershell
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # compila a dist/
npm run preview  # sirve la build
```
- El servidor de desarrollo usa el puerto 5173 y proxea `/api` → `http://localhost:4000` (`vite.config.js`), por lo que el backend debe estar levantado.
- Variable opcional `VITE_API_URL` (por defecto vacío: usa rutas relativas `/api` a través del proxy).

## Estructura
```
frontend/
├─ index.html
├─ vite.config.js            # React + proxy /api -> localhost:4000
└─ src/
   ├─ main.jsx               # punto de entrada; importa base.css, app.css, importacion.css y ayuda.css
   ├─ App.jsx                # AuthProvider + BrowserRouter + layout + rutas protegidas/RutaAdmin
   ├─ api/                   # client.js (fetch, token Bearer, query, errores), importacion.js, pdf.js, reporte.js
   ├─ hooks/                 # useAuth.jsx (sesión), useTabla.js (paginación/orden/búsqueda)
   ├─ page/                  # una pantalla por archivo (UpperCamelCase)
   ├─ block/                 # bloques compuestos reutilizables (BarraTabla, DetalleLiquidacion, TablaPreviewImport)
   ├─ ui/                    # primitivos (Button, Input, Select, Modal, Badge, EmptyState)
   ├─ utils/                 # format.js (moneda AR/fechas), ayudaContenido.js (Guía de operación)
   └─ styles/                # base.css, app.css, importacion.css, ayuda.css
```

## Pantallas
| Ruta | Página | Acceso | Función |
|---|---|---|---|
| `/login` | Login | Público | Inicio de sesión (email + contraseña). |
| `/` | Dashboard | ADMIN/USER | Resumen del sistema. |
| `/empleados` | Empleados | ADMIN/USER | CRUD de empleados, gremios y datos contractuales. |
| `/gremios` | Gremios | ADMIN/USER | CRUD de gremios. |
| `/conceptos` | Conceptos | ADMIN/USER | CRUD de conceptos por gremio y vínculos/versiones. |
| `/periodos` | Períodos | ADMIN/USER | CRUD y cierre/reapertura de períodos (reapertura solo ADMIN). |
| `/categorias` | Categorías | ADMIN/USER | Categorías de monotributo. |
| `/liquidacion` | Liquidación | ADMIN/USER | Carga de datos del período, liquidación y detalle (pagos, notas, reapertura, PDF). |
| `/historial` | Historial | ADMIN/USER | Búsqueda paginada de liquidaciones y documentos; descarga de boletas. |
| `/importar` | Importar planilla | ADMIN/USER | Plantilla, preview con scoring/estados y commit de planilla. |
| `/reportes` | Reportes | ADMIN/USER | Reporte con filtros, tablas paginadas y exportación CSV/PDF. |
| `/auditoria` | Auditoría | ADMIN | Consulta de eventos auditados con filtros. |
| `/usuarios` | Usuarios | ADMIN | CRUD de usuarios del sistema. |
| `/ayuda` | Guía de operación | ADMIN/USER | Manual interno con buscador sin tildes: inicio rápido, flujo, impacto por dato, referencia por pantalla y glosario. |

## Sesión y comunicación con la API
- `hooks/useAuth.jsx` mantiene la sesión: guarda el token JWT en `localStorage` (clave `bluebook_token`), lo recupera con `GET /api/auth/me` al iniciar y expone `login`, `logout` y `esAdmin`.
- `api/client.js` agrega `Authorization: Bearer <token>`, arma query strings, envía JSON o `FormData` y normaliza errores `{ error }` con su `status` (204 devuelve `null`).
- `App.jsx` exige login para el layout; `RutaAdmin` restringe `/auditoria` y `/usuarios` al rol `ADMIN`.
- Formatos: moneda `$ 1.234,56`, fechas `DD/MM/AAAA` (`utils/format.js`).

## Convenciones del proyecto
- Componentes y páginas en `UpperCamelCase`; hooks con prefijo `use*` (`useAuth.jsx`, `useTabla.js`).
- Un archivo de estilo por área en `src/styles/`, importado explícitamente en `main.jsx`; sin CSS inline.
- `api/` solo contiene funciones de acceso a la API; la lógica de pantalla vive en `page/` y `block/`.
- Encabezado breve en cada archivo (nombre, ruta y qué hace).
- La Guía de operación (`/ayuda`, contenido en `utils/ayudaContenido.js`) es la referencia funcional para operarios y testing.

## Verificación
- Build de comprobación: `cd frontend; npm run build`.
- Las verificaciones HTTP de negocio (Etapas 2–7) se corren contra el backend desde el directorio central (`.ai/scripts/`, cwd = `backend/`).

## Repositorio
- Repo: `git@github.com:airegla/BlueBook-Frontend.git` (público), rama `main`.
- Autenticación por deploy key SSH dedicada con write access (configurada localmente en `core.sshCommand`).
