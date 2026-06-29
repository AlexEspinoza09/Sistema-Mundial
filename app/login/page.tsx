"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/client/auth";

export default function LoginPage() {
  const router = useRouter();
  const { login, status } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status === "authed") router.replace("/panel");
  }, [status, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await login(email.trim(), password);
    setBusy(false);
    if (r.ok) router.replace("/panel");
    else setError(r.error ?? "No se pudo iniciar sesion");
  }

  function quickFill(kind: "admin" | "consulta") {
    if (kind === "admin") {
      setEmail("admin@mundial.com");
      setPassword("Admin1234");
    } else {
      setEmail("consulta@mundial.com");
      setPassword("Consulta1234");
    }
    setError(null);
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}>
      <div style={{ width: "min(420px, 100%)" }}>
        <div className="stack" style={{ alignItems: "center", marginBottom: 22, textAlign: "center" }}>
          <div className="brand" style={{ fontSize: 26 }}>
            <span className="brand__mark" style={{ width: 42, height: 42, fontSize: 18 }}>M</span>
            <span>
              MUNDIAL
              <small>CENTRO DE CONTROL</small>
            </span>
          </div>
        </div>

        <form className="card" onSubmit={onSubmit}>
          <div className="card__body stack gap-4">
            <div>
              <div className="eyebrow">Acceso</div>
              <h1 style={{ fontSize: 28, marginTop: 6 }}>Inicia sesion</h1>
            </div>

            <div className="field">
              <label htmlFor="email">Correo electronico</label>
              <input
                id="email"
                className="input"
                type="email"
                autoComplete="username"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Contrasena</label>
              <input
                id="password"
                className="input"
                type="password"
                autoComplete="current-password"
                placeholder="········"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="toast toast--err" style={{ boxShadow: "none" }}>
                <span className="toast__bar" />
                <div>{error}</div>
              </div>
            )}

            <button className="btn btn--primary" type="submit" disabled={busy} style={{ width: "100%", padding: "12px" }}>
              {busy ? "Entrando..." : "Entrar al panel"}
            </button>

            <div className="stack gap-2" style={{ marginTop: 2 }}>
              <div className="eyebrow" style={{ textAlign: "center" }}>Acceso de prueba</div>
              <div className="row gap-2" style={{ justifyContent: "center" }}>
                <button type="button" className="btn btn--sm btn--ghost" onClick={() => quickFill("admin")}>
                  Admin
                </button>
                <button type="button" className="btn btn--sm btn--ghost" onClick={() => quickFill("consulta")}>
                  Consulta
                </button>
              </div>
            </div>
          </div>
        </form>

        <p className="muted center" style={{ fontSize: 12.5, marginTop: 16 }}>
          Mundial de Futbol · API REST protegida con JWT
        </p>
      </div>
    </main>
  );
}
