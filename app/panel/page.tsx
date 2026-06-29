"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client/api";
import { useAuth } from "@/lib/client/auth";
import { TeamBadge, EstadoBadge, FaseBadge, Loading, Empty } from "@/lib/client/ui";

interface Partido {
  id: number;
  fecha: string;
  estadio: string | null;
  fase: string;
  goles_local: number | null;
  goles_visitante: number | null;
  estado: string;
  local: string;
  visitante: string;
}

function fmtFecha(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("es", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function ResumenPage() {
  const { user } = useAuth();
  const [partidos, setPartidos] = useState<Partido[]>([]);
  const [numSel, setNumSel] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [p, s] = await Promise.all([
        api<{ partidos: Partido[] }>("/api/partidos"),
        api<{ selecciones: unknown[] }>("/api/selecciones"),
      ]);
      setPartidos(p.data?.partidos ?? []);
      setNumSel(s.data?.selecciones?.length ?? 0);
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="card"><Loading label="Cargando resumen..." /></div>;

  const finalizados = partidos.filter((p) => p.estado === "FINALIZADO");
  const programados = partidos.filter((p) => p.estado === "PROGRAMADO");
  const enJuego = partidos.filter((p) => p.estado === "EN_JUEGO");
  const featured = enJuego[0] ?? programados[0] ?? finalizados[finalizados.length - 1] ?? partidos[0] ?? null;
  const recientes = finalizados.slice(-3).reverse();

  return (
    <div className="stack gap-6">
      {/* HERO */}
      <section className="card" style={{ overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: featured ? "1.1fr 1fr" : "1fr", gap: 0 }} className="hero-grid">
          <div className="card__body stack gap-4" style={{ justifyContent: "center" }}>
            <div className="eyebrow">Centro de control · Mundial</div>
            <h1 style={{ fontSize: 40, lineHeight: 0.98 }}>
              Hola, {user?.nombre.split(" ")[0]}.<br />
              <span style={{ color: "var(--muted)" }}>Aqui se dirige el torneo.</span>
            </h1>
            <p className="muted" style={{ maxWidth: 420, margin: 0 }}>
              Administra selecciones, programa partidos, registra resultados y sigue la
              clasificacion de cada grupo en tiempo real.
            </p>
            <div className="row gap-3 wrap">
              <Link href="/panel/partidos" className="btn btn--primary">Ver partidos</Link>
              <Link href="/panel/tabla" className="btn btn--ghost">Tabla de posiciones</Link>
            </div>
          </div>

          {featured && (
            <div style={{ borderLeft: "1px solid var(--line-soft)", background: "rgba(255,255,255,0.015)" }}>
              <div className="card__body stack gap-3" style={{ height: "100%", justifyContent: "center" }}>
                <div className="row between">
                  <FaseBadge fase={featured.fase} />
                  <EstadoBadge estado={featured.estado} />
                </div>
                <div className="scorebug__main" style={{ padding: "6px 0" }}>
                  <div className="scorebug__side"><TeamBadge nombre={featured.local} size="lg" /></div>
                  {featured.goles_local != null && featured.goles_visitante != null ? (
                    <div className="scorebug__score" style={{ fontSize: 38 }}>
                      {featured.goles_local}<span className="sep">:</span>{featured.goles_visitante}
                    </div>
                  ) : (
                    <div className="scorebug__vs">VS</div>
                  )}
                  <div className="scorebug__side scorebug__side--away"><TeamBadge nombre={featured.visitante} size="lg" /></div>
                </div>
                <div className="center muted" style={{ fontSize: 13 }}>
                  {fmtFecha(featured.fecha)}{featured.estadio ? ` · ${featured.estadio}` : ""}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* METRICAS */}
      <div className="tiles">
        <div className="card tile"><div className="tile__num">{numSel}</div><div className="tile__label">Selecciones</div></div>
        <div className="card tile"><div className="tile__num">{partidos.length}</div><div className="tile__label">Partidos</div></div>
        <div className="card tile"><div className="tile__num" style={{ color: "var(--turf)" }}>{finalizados.length}</div><div className="tile__label">Finalizados</div></div>
        <div className="card tile"><div className="tile__num" style={{ color: "var(--blue)" }}>{programados.length}</div><div className="tile__label">Programados</div></div>
      </div>

      {/* RESULTADOS RECIENTES */}
      <section className="stack gap-4">
        <div className="row between">
          <h3 style={{ fontSize: 20 }}>Resultados recientes</h3>
          <Link href="/panel/partidos" className="muted" style={{ fontSize: 13 }}>Ver todos →</Link>
        </div>
        {recientes.length === 0 ? (
          <div className="card"><Empty icon="⚽" title="Aun no hay resultados" hint="Registra el marcador de un partido para verlo aqui." /></div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
            {recientes.map((p) => (
              <article className="scorebug" key={p.id}>
                <div className="scorebug__top">
                  <FaseBadge fase={p.fase} />
                  <EstadoBadge estado={p.estado} />
                </div>
                <div className="scorebug__main">
                  <div className="scorebug__side"><TeamBadge nombre={p.local} /></div>
                  <div className="scorebug__score">{p.goles_local}<span className="sep">:</span>{p.goles_visitante}</div>
                  <div className="scorebug__side scorebug__side--away"><TeamBadge nombre={p.visitante} /></div>
                </div>
                <div className="scorebug__foot"><span>{fmtFecha(p.fecha)}{p.estadio ? ` · ${p.estadio}` : ""}</span></div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
