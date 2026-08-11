import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/cn";
import { useAuth } from "@/lib/auth";
import { RolBadge } from "@/components/ui/Badge";

const LINKS = [
  { to: "/panel", label: "Resumen", end: true },
  { to: "/panel/selecciones", label: "Selecciones", end: false },
  { to: "/panel/partidos", label: "Partidos", end: false },
  { to: "/panel/posiciones", label: "Posiciones", end: false },
];

const linkClase = ({ isActive }: { isActive: boolean }) =>
  cn(
    "relative py-1 font-sans text-[13px] font-bold uppercase tracking-[0.8px] transition-colors",
    "after:absolute after:inset-x-0 after:-bottom-1 after:h-[2px] after:transition-colors",
    isActive
      ? "text-white after:bg-brick"
      : "text-muted after:bg-transparent hover:text-white"
  );

function IconUser() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden fill="none" stroke="currentColor">
      <circle cx="8" cy="5" r="2.75" strokeWidth="1.4" />
      <path d="M2.5 14c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5" strokeWidth="1.4" />
    </svg>
  );
}

function IconLogout() {
  return (
    <svg viewBox="0 0 18 18" className="size-[18px]" aria-hidden fill="none" stroke="currentColor">
      <path d="M11 5V3.5A1.5 1.5 0 009.5 2h-5A1.5 1.5 0 003 3.5v11A1.5 1.5 0 004.5 16h5a1.5 1.5 0 001.5-1.5V13" strokeWidth="1.4" />
      <path d="M7.5 9h8m0 0l-2.5-2.5M15.5 9L13 11.5" strokeWidth="1.4" />
    </svg>
  );
}

export function TopNav() {
  const { user, logout, isAdmin } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();

  // El diseno no contempla movil: cerramos el panel al navegar.
  useEffect(() => setAbierto(false), [pathname]);

  useEffect(() => {
    if (!abierto) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previo;
    };
  }, [abierto]);

  if (!user) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink/85 backdrop-blur-md">
      <div className="container-app flex h-[75px] items-center justify-between gap-4">
        {/* Movil: boton de menu. Escritorio: espaciador para centrar la nav. */}
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          aria-controls="nav-movil"
          aria-label={abierto ? "Cerrar menu" : "Abrir menu"}
          className="grid size-9 place-items-center text-white md:hidden"
        >
          <svg viewBox="0 0 20 20" className="size-5" aria-hidden fill="none" stroke="currentColor">
            {abierto ? (
              <path d="M4 4l12 12M16 4L4 16" strokeWidth="1.6" />
            ) : (
              <path d="M3 6h14M3 10h14M3 14h14" strokeWidth="1.6" />
            )}
          </svg>
        </button>

        <nav className="hidden flex-1 items-center justify-center gap-8 md:flex" aria-label="Principal">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClase}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-2 sm:flex">
            <span className="font-sans text-[13px] font-bold uppercase tracking-[0.8px] text-white">
              {user.nombre.split(" ")[0]}
            </span>
            <span className="text-muted">
              <IconUser />
            </span>
          </span>

          <button
            type="button"
            onClick={logout}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className="grid size-9 place-items-center text-muted transition-colors hover:text-white"
          >
            <IconLogout />
          </button>
        </div>
      </div>

      {/* Panel movil */}
      {abierto && (
        <div id="nav-movil" className="border-t border-white/5 bg-ink md:hidden">
          <nav className="container-app flex flex-col py-2" aria-label="Principal (movil)">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn(
                    "border-l-2 py-3.5 pl-4 font-sans text-[14px] font-bold uppercase tracking-[0.8px] transition-colors",
                    isActive
                      ? "border-brick text-white"
                      : "border-transparent text-muted hover:text-white"
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="container-app flex items-center gap-2 border-t border-white/5 py-4">
            <IconUser />
            <span className="font-sans text-[13px] text-white">{user.nombre}</span>
            <RolBadge rol={isAdmin ? "ADMIN" : "CONSULTA"} className="ml-auto" />
          </div>
        </div>
      )}
    </header>
  );
}
