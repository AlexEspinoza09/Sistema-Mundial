import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, tokenStore, AUTH_EXPIRED_EVENT } from "./api";
import type { Usuario } from "@/types";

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
    const ctrl = new AbortController();

    (async () => {
      if (!tokenStore.get()) {
        setStatus("guest");
        return;
      }
      const r = await api<{ usuario: Usuario }>("/api/auth/me", { signal: ctrl.signal });
      if (ctrl.signal.aborted) return;

      if (r.ok && r.data) {
        setUser(r.data.usuario);
        setStatus("authed");
      } else {
        tokenStore.clear();
        setStatus("guest");
      }
    })();

    return () => ctrl.abort();
  }, []);

  // Sesion expirada o revocada en medio del uso (la emite api.ts ante un 401)
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setStatus("guest");
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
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
  }, []);

  const logout = useCallback(async () => {
    // Si el logout del servidor falla igual cerramos sesion en el cliente.
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    tokenStore.clear();
    setUser(null);
    setStatus("guest");
  }, []);

  const value = useMemo(
    () => ({ user, status, isAdmin: user?.rol === "ADMIN", login, logout }),
    [user, status, login, logout]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const ctx = use(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
