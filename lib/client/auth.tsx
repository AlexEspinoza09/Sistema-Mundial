"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, tokenStore } from "./api";

export type Rol = "ADMIN" | "CONSULTA";

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  created_at?: string;
}

type Status = "loading" | "authed" | "guest";

interface AuthContextValue {
  user: Usuario | null;
  status: Status;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  // Validacion inicial del token guardado
  useEffect(() => {
    let cancel = false;
    (async () => {
      if (!tokenStore.get()) {
        setStatus("guest");
        return;
      }
      const r = await api<{ usuario: Usuario }>("/api/auth/me");
      if (cancel) return;
      if (r.ok && r.data) {
        setUser(r.data.usuario);
        setStatus("authed");
      } else {
        tokenStore.clear();
        setStatus("guest");
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  // Sesion expirada/revocada en medio del uso
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setStatus("guest");
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  async function login(email: string, password: string) {
    const r = await api<{ token: string; usuario: Usuario }>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    if (r.ok && r.data) {
      tokenStore.set(r.data.token);
      setUser(r.data.usuario);
      setStatus("authed");
      return { ok: true };
    }
    return { ok: false, error: r.error ?? "No se pudo iniciar sesion" };
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    tokenStore.clear();
    setUser(null);
    setStatus("guest");
  }

  return (
    <AuthContext.Provider value={{ user, status, isAdmin: user?.rol === "ADMIN", login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
