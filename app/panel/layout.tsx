"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/client/auth";
import { RolBadge, Loading } from "@/lib/client/ui";

const LINKS = [
  { href: "/panel", label: "Resumen" },
  { href: "/panel/selecciones", label: "Selecciones" },
  { href: "/panel/partidos", label: "Partidos" },
  { href: "/panel/tabla", label: "Posiciones" },
];

export default function PanelLayout({ children }: { children: ReactNode }) {
  const { user, status, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "guest") router.replace("/login");
  }, [status, router]);

  if (status !== "authed" || !user) {
    return (
      <main style={{ minHeight: "100vh" }}>
        <Loading label="Verificando sesion..." />
      </main>
    );
  }

  const inicial = user.nombre.trim().charAt(0).toUpperCase();

  async function onLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <>
      <header className="topbar">
        <div className="container topbar__inner">
          <Link href="/panel" className="brand">
            <span className="brand__mark">M</span>
            <span>
              MUNDIAL
              <small>CENTRO DE CONTROL</small>
            </span>
          </Link>

          <nav className="nav grow">
            {LINKS.map((l) => {
              const active = l.href === "/panel" ? pathname === "/panel" : pathname.startsWith(l.href);
              return (
                <Link key={l.href} href={l.href} className={active ? "active" : ""}>
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="userchip">
            <div className="row gap-2" style={{ flexDirection: "column", alignItems: "flex-end", lineHeight: 1.2 }}>
              <span style={{ fontWeight: 650, fontSize: 14 }}>{user.nombre}</span>
              <RolBadge rol={user.rol} />
            </div>
            <div className="avatar" title={user.email}>{inicial}</div>
            <button className="btn btn--ghost btn--sm" onClick={onLogout} title="Cerrar sesion">
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: "32px 0 64px" }}>
        {children}
      </main>
    </>
  );
}
