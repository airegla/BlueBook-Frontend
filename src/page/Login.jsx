// Nombre: Login.jsx
// Ruta: frontend/src/page/Login.jsx
// Qué hace: pantalla de login obligatorio (sin registro público ni landing de recibos).

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await login(email, password);
      const destino = location.state?.from?.pathname || "/";
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login-fondo">
      <form className="login-caja" onSubmit={enviar}>
        <h1>bluebook</h1>
        <p className="login-sub">Liquidación interna · acceso restringido</p>
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          required
          autoFocus
        />
        <Input
          label="Contraseña"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
        {error && <p className="mensaje-error">{error}</p>}
        <Button tipo="submit" disabled={enviando} className="btn-bloque">
          {enviando ? "Ingresando..." : "Ingresar"}
        </Button>
      </form>
    </main>
  );
}
