"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client/api";
import { useAuth } from "@/lib/client/auth";
import { useToast } from "@/lib/client/toast";
import { TeamBadge, EstadoBadge, FaseBadge, Modal, Loading, Empty } from "@/lib/client/ui";

const FASES = ["GRUPOS", "OCTAVOS", "CUARTOS", "SEMIFINAL", "FINAL"] as const;
const ESTADOS = ["PROGRAMADO", "EN_JUEGO", "FINALIZADO"] as const;

interface Partido {
  id: number;
  seleccion_local_id: number;
  seleccion_visitante_id: number;
  fecha: string;
  estadio: string | null;
  fase: string;
  goles_local: number | null;
  goles_visitante: number | null;
  estado: string;
  local: string;
  visitante: string;
}
interface SeleccionLite { id: number; nombre: string }

function fmtFecha(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("es", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

const FORM_VACIO = {
  seleccion_local_id: "",
  seleccion_visitante_id: "",
  fecha: "",
  estadio: "",
  fase: "GRUPOS",
  estado: "PROGRAMADO",
};

export default function PartidosPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [partidos, setPartidos] = useState<Partido[]>([]);
  const [selecciones, setSelecciones] = useState<SeleccionLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState<string>("TODAS");

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Partido | null>(null);
  const [form, setForm] = useState<typeof FORM_VACIO>(FORM_VACIO);
  const [saving, setSaving] = useState(false);

  const [resTarget, setResTarget] = useState<Partido | null>(null);
  const [res, setRes] = useState({ goles_local: "", goles_visitante: "" });
  const [confirmDel, setConfirmDel] = useState<Partido | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [p, s] = await Promise.all([
      api<{ partidos: Partido[] }>("/api/partidos"),
      api<{ selecciones: SeleccionLite[] }>("/api/selecciones"),
    ]);
    setPartidos(p.data?.partidos ?? []);
    setSelecciones(s.data?.selecciones ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visibles = useMemo(
    () => (filtro === "TODAS" ? partidos : partidos.filter((p) => p.fase === filtro)),
    [partidos, filtro]
  );

  function openCreate() {
    setEditTarget(null);
    setForm(FORM_VACIO);
    setFormOpen(true);
  }

  function openEdit(p: Partido) {
    setEditTarget(p);
    setForm({
      seleccion_local_id: String(p.seleccion_local_id),
      seleccion_visitante_id: String(p.seleccion_visitante_id),
      fecha: p.fecha?.slice(0, 16) ?? "",
      estadio: p.estadio ?? "",
      fase: p.fase,
      estado: p.estado,
    });
    setFormOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      seleccion_local_id: Number(form.seleccion_local_id),
      seleccion_visitante_id: Number(form.seleccion_visitante_id),
      fecha: form.fecha,
      estadio: form.estadio.trim() || null,
      fase: form.fase,
      estado: form.estado,
    };
    const r = editTarget
      ? await api(`/api/partidos/${editTarget.id}`, { method: "PUT", body: payload })
      : await api("/api/partidos", { method: "POST", body: payload });
    setSaving(false);

    if (r.ok) {
      toast.ok(editTarget ? "Partido actualizado" : "Partido creado");
      setFormOpen(false);
      load();
    } else {
      toast.err(r.error ?? "Error", r.detalles?.map((d) => d.mensaje).join(" · "));
    }
  }

  function openResultado(p: Partido) {
    setResTarget(p);
    setRes({
      goles_local: p.goles_local != null ? String(p.goles_local) : "",
      goles_visitante: p.goles_visitante != null ? String(p.goles_visitante) : "",
    });
  }

  async function saveResultado(e: React.FormEvent) {
    e.preventDefault();
    if (!resTarget) return;
    const r = await api(`/api/partidos/${resTarget.id}/resultado`, {
      method: "PUT",
      body: { goles_local: Number(res.goles_local), goles_visitante: Number(res.goles_visitante) },
    });
    if (r.ok) {
      toast.ok("Resultado registrado", "El partido quedo FINALIZADO");
      setResTarget(null);
      load();
    } else {
      toast.err(r.error ?? "Error", r.detalles?.map((d) => d.mensaje).join(" · "));
    }
  }

  async function remove() {
    if (!confirmDel) return;
    const r = await api(`/api/partidos/${confirmDel.id}`, { method: "DELETE" });
    if (r.ok) {
      toast.ok("Partido eliminado");
      setConfirmDel(null);
      load();
    } else {
      toast.err(r.error ?? "No se pudo eliminar");
      setConfirmDel(null);
    }
  }

  const sinSelecciones = selecciones.length < 2;

  return (
    <div className="stack gap-6">
      <div className="row between wrap gap-3">
        <div className="section-title">
          <div>
            <div className="eyebrow">Calendario</div>
            <h2>Partidos</h2>
          </div>
          {!loading && <span className="badge">{partidos.length} en total</span>}
        </div>
        {isAdmin && (
          <button className="btn btn--primary" onClick={openCreate} disabled={sinSelecciones} title={sinSelecciones ? "Crea al menos 2 selecciones primero" : ""}>
            + Nuevo partido
          </button>
        )}
      </div>

      <div className="seg" role="tablist" aria-label="Filtrar por fase">
        {["TODAS", ...FASES].map((f) => (
          <button key={f} className={filtro === f ? "on" : ""} onClick={() => setFiltro(f)}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card"><Loading /></div>
      ) : visibles.length === 0 ? (
        <div className="card">
          <Empty icon="◷" title={filtro === "TODAS" ? "No hay partidos todavia" : `Sin partidos en ${filtro}`} hint={isAdmin && filtro === "TODAS" ? "Programa el primer partido." : undefined} />
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
          {visibles.map((p) => {
            const jugado = p.goles_local != null && p.goles_visitante != null;
            return (
              <article className="scorebug" key={p.id}>
                <div className="scorebug__top">
                  <FaseBadge fase={p.fase} />
                  <EstadoBadge estado={p.estado} />
                </div>
                <div className="scorebug__main">
                  <div className="scorebug__side">
                    <TeamBadge nombre={p.local} />
                  </div>
                  {jugado ? (
                    <div className="scorebug__score">
                      {p.goles_local}<span className="sep">:</span>{p.goles_visitante}
                    </div>
                  ) : (
                    <div className="scorebug__vs">VS</div>
                  )}
                  <div className="scorebug__side scorebug__side--away">
                    <TeamBadge nombre={p.visitante} />
                  </div>
                </div>
                <div className="scorebug__foot">
                  <span>{fmtFecha(p.fecha)}{p.estadio ? ` · ${p.estadio}` : ""}</span>
                  {isAdmin && (
                    <div className="row gap-2">
                      <button className="btn btn--sm btn--ghost" onClick={() => openResultado(p)} title="Registrar resultado">⚽</button>
                      <button className="btn btn--sm btn--ghost" onClick={() => openEdit(p)} title="Editar">✎</button>
                      <button className="btn btn--sm btn--danger" onClick={() => setConfirmDel(p)} title="Eliminar">✕</button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!isAdmin && !loading && (
        <p className="muted" style={{ fontSize: 13 }}>Tu rol es CONSULTA: solo lectura.</p>
      )}

      {/* Modal crear / editar partido */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editTarget ? "Editar partido" : "Nuevo partido"}
        footer={
          <div className="row gap-2">
            <button className="btn btn--ghost" onClick={() => setFormOpen(false)}>Cancelar</button>
            <button className="btn btn--primary" form="part-form" type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        }
      >
        <form id="part-form" onSubmit={save} className="form-grid">
          <div className="field">
            <label>Local</label>
            <select className="select" value={form.seleccion_local_id} onChange={(e) => setForm({ ...form, seleccion_local_id: e.target.value })} required>
              <option value="">Selecciona...</option>
              {selecciones.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Visitante</label>
            <select className="select" value={form.seleccion_visitante_id} onChange={(e) => setForm({ ...form, seleccion_visitante_id: e.target.value })} required>
              <option value="">Selecciona...</option>
              {selecciones.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Fecha y hora</label>
            <input className="input" type="datetime-local" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} required />
          </div>
          <div className="field">
            <label>Estadio <span className="muted">(opcional)</span></label>
            <input className="input" value={form.estadio} onChange={(e) => setForm({ ...form, estadio: e.target.value })} placeholder="Estadio Monumental" />
          </div>
          <div className="field">
            <label>Fase</label>
            <select className="select" value={form.fase} onChange={(e) => setForm({ ...form, fase: e.target.value })}>
              {FASES.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Estado</label>
            <select className="select" value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })}>
              {ESTADOS.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
            </select>
          </div>
        </form>
      </Modal>

      {/* Modal registrar resultado */}
      <Modal
        open={!!resTarget}
        onClose={() => setResTarget(null)}
        title="Registrar resultado"
        footer={
          <div className="row gap-2">
            <button className="btn btn--ghost" onClick={() => setResTarget(null)}>Cancelar</button>
            <button className="btn btn--primary" form="res-form" type="submit">Registrar (FINALIZADO)</button>
          </div>
        }
      >
        {resTarget && (
          <form id="res-form" onSubmit={saveResultado} className="stack gap-4">
            <div className="row between gap-3" style={{ alignItems: "center" }}>
              <TeamBadge nombre={resTarget.local} />
              <span className="eyebrow">marcador</span>
              <TeamBadge nombre={resTarget.visitante} />
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Goles {resTarget.local}</label>
                <input className="input" type="number" min={0} value={res.goles_local} onChange={(e) => setRes({ ...res, goles_local: e.target.value })} required />
              </div>
              <div className="field">
                <label>Goles {resTarget.visitante}</label>
                <input className="input" type="number" min={0} value={res.goles_visitante} onChange={(e) => setRes({ ...res, goles_visitante: e.target.value })} required />
              </div>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal confirmar borrado */}
      <Modal
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        title="Eliminar partido"
        footer={
          <div className="row gap-2">
            <button className="btn btn--ghost" onClick={() => setConfirmDel(null)}>Cancelar</button>
            <button className="btn btn--danger" onClick={remove}>Si, eliminar</button>
          </div>
        }
      >
        <p style={{ margin: 0 }}>
          ¿Eliminar el partido <strong>{confirmDel?.local}</strong> vs <strong>{confirmDel?.visitante}</strong>?
        </p>
      </Modal>
    </div>
  );
}
