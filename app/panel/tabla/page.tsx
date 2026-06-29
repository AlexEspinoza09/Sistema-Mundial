"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { TeamBadge, Loading, Empty } from "@/lib/client/ui";

interface Fila {
  posicion: number;
  seleccion_id: number;
  nombre: string;
  PJ: number; PG: number; PE: number; PP: number;
  GF: number; GC: number; DG: number; PTS: number;
}

export default function TablaPage() {
  const [grupos, setGrupos] = useState<string[]>([]);
  const [grupo, setGrupo] = useState<string | null>(null);
  const [tabla, setTabla] = useState<Fila[]>([]);
  const [loadingGrupos, setLoadingGrupos] = useState(true);
  const [loadingTabla, setLoadingTabla] = useState(false);

  // Deriva los grupos disponibles a partir de las selecciones
  useEffect(() => {
    (async () => {
      const r = await api<{ selecciones: { grupo: string }[] }>("/api/selecciones");
      const gs = Array.from(new Set((r.data?.selecciones ?? []).map((s) => s.grupo))).sort();
      setGrupos(gs);
      setGrupo(gs[0] ?? null);
      setLoadingGrupos(false);
    })();
  }, []);

  const loadTabla = useCallback(async (g: string) => {
    setLoadingTabla(true);
    const r = await api<{ tabla: Fila[] }>(`/api/grupos/${g}/tabla`);
    setTabla(r.data?.tabla ?? []);
    setLoadingTabla(false);
  }, []);

  useEffect(() => {
    if (grupo) loadTabla(grupo);
  }, [grupo, loadTabla]);

  return (
    <div className="stack gap-6">
      <div className="section-title">
        <div>
          <div className="eyebrow">Clasificacion</div>
          <h2>Tabla de posiciones</h2>
        </div>
      </div>

      {loadingGrupos ? (
        <div className="card"><Loading /></div>
      ) : grupos.length === 0 ? (
        <div className="card"><Empty icon="≡" title="No hay grupos" hint="Registra selecciones para ver la tabla." /></div>
      ) : (
        <>
          <div className="row between wrap gap-3">
            <div className="seg" role="tablist" aria-label="Grupo">
              {grupos.map((g) => (
                <button key={g} className={grupo === g ? "on" : ""} onClick={() => setGrupo(g)}>
                  GRUPO {g}
                </button>
              ))}
            </div>
            <span className="qz-note"><span className="swatch" /> Zona de clasificacion (top 2)</span>
          </div>

          <div className="card">
            {loadingTabla ? (
              <Loading />
            ) : tabla.length === 0 ? (
              <Empty icon="≡" title="Grupo sin datos" />
            ) : (
              <div className="table-wrap">
                <table className="table standings">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Seleccion</th>
                      <th className="num">PJ</th>
                      <th className="num">PG</th>
                      <th className="num">PE</th>
                      <th className="num">PP</th>
                      <th className="num">GF</th>
                      <th className="num">GC</th>
                      <th className="num">DG</th>
                      <th className="num">PTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tabla.map((f) => (
                      <tr key={f.seleccion_id} className={f.posicion <= 2 ? "qualified" : ""}>
                        <td><span className="pos">{f.posicion}</span></td>
                        <td><TeamBadge nombre={f.nombre} /></td>
                        <td className="num">{f.PJ}</td>
                        <td className="num">{f.PG}</td>
                        <td className="num">{f.PE}</td>
                        <td className="num">{f.PP}</td>
                        <td className="num">{f.GF}</td>
                        <td className="num">{f.GC}</td>
                        <td className="num">{f.DG > 0 ? `+${f.DG}` : f.DG}</td>
                        <td className="num num--key">{f.PTS}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <p className="muted" style={{ fontSize: 13 }}>
            Calculado con partidos de fase GRUPOS finalizados. Orden: puntos → diferencia de goles → goles a favor.
          </p>
        </>
      )}
    </div>
  );
}
