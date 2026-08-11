import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { TopNav } from "@/components/layout/TopNav";
import { Loading } from "@/components/ui/States";

/**
 * Layout del panel + guardia de sesion.
 *
 * La proteccion real vive en el backend (requireAuth / requireAdmin en
 * lib/guard.ts). Esto solo evita mostrar pantallas vacias a un invitado.
 */
export function PanelLayout() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <main className="grid min-h-dvh place-items-center">
        <Loading label="Verificando sesión..." />
      </main>
    );
  }

  if (status === "guest") {
    // Guardamos el destino para volver despues de iniciar sesion.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <div className="min-h-dvh">
      <TopNav />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
