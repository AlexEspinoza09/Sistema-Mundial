"use client";

import { useEffect, type ReactNode } from "react";
import { teamCode, teamGradient } from "./teams";

/* ---------- Escudo / badge de equipo ---------- */
export function TeamBadge({ nombre, size }: { nombre: string; size?: "lg" }) {
  return (
    <span className={`team ${size === "lg" ? "team--lg" : ""}`}>
      <span className="team__crest" style={{ background: teamGradient(nombre) }} aria-hidden>
        {teamCode(nombre)}
      </span>
      <span className="team__name">{nombre}</span>
    </span>
  );
}

/* ---------- Badges semanticos ---------- */
export function EstadoBadge({ estado }: { estado: string }) {
  return (
    <span className={`badge badge--${estado.toLowerCase()}`}>
      <span className="dot" />
      {estado.replace("_", " ")}
    </span>
  );
}

export function FaseBadge({ fase }: { fase: string }) {
  return <span className="badge badge--fase">{fase}</span>;
}

export function RolBadge({ rol }: { rol: string }) {
  return <span className={`badge badge--${rol.toLowerCase()}`}>{rol}</span>;
}

/* ---------- Modal ---------- */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal card" onClick={(e) => e.stopPropagation()}>
        <div className="card__head">
          <h3 className="card__title">{title}</h3>
          <button className="btn btn--ghost btn--icon" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </div>
        <div className="card__body">{children}</div>
        {footer && (
          <div className="card__head" style={{ borderBottom: "none", borderTop: "1px solid var(--line-soft)", justifyContent: "flex-end" }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Estados de pantalla ---------- */
export function Loading({ label = "Cargando..." }: { label?: string }) {
  return (
    <div className="loading">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  );
}

export function Empty({ icon = "○", title, hint }: { icon?: string; title: string; hint?: string }) {
  return (
    <div className="empty">
      <div className="empty__icon">{icon}</div>
      <div style={{ fontWeight: 650, color: "var(--text)" }}>{title}</div>
      {hint && <div style={{ marginTop: 4 }}>{hint}</div>}
    </div>
  );
}
