// Nombre: useAuth.jsx
// Ruta: frontend/src/hooks/useAuth.jsx
// Qué hace: contexto de sesión (token en localStorage), login/logout y perfil del usuario.

import { createContext, useContext, useEffect, useState } from "react";
import { api, clearToken, getToken, setToken } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setCargando(false);
      return;
    }
    api("/api/auth/me")
      .then((u) => setUsuario(u))
      .catch(() => {
        clearToken();
        setUsuario(null);
      })
      .finally(() => setCargando(false));
  }, []);

  async function login(email, password) {
    const res = await api("/api/auth/login", { method: "POST", body: { email, password } });
    setToken(res.token);
    setUsuario(res.usuario);
    return res.usuario;
  }

  function logout() {
    clearToken();
    setUsuario(null);
  }

  const valor = { usuario, cargando, login, logout, esAdmin: usuario?.rol === "ADMIN" };
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
