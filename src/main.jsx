// Nombre: main.jsx
// Ruta: frontend/src/main.jsx
// Qué hace: monta la aplicación React de bluebook en el DOM.

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./styles/base.css";
import "./styles/app.css";
import "./styles/importacion.css";
import "./styles/ayuda.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
