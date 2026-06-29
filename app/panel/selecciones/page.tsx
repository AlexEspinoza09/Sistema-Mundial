"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { useAuth } from "@/lib/client/auth";
import { useToast } from "@/lib/client/toast";
import { TeamBadge, Modal, Loading, Empty } from "@/lib/client/ui";

interface Seleccion {
  id: number;
  nombre: string;
  continente: string;
  grupo: string;
  ranking_fifa: number;
  entrenador: string | null;
}

const VACIO = { nombre: "", continente: "", grupo: "", ranking_fifa: "", entrenador: "" };

export default function SeleccionesPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState<Seleccion[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Seleccion | null>(null);
  const [form, setForm] = useState<typeof VACIO>(VACIO);
  const [saving, setSaving] = useState(false);
  const [confirmDel, setConfirmDel] = useState<Seleccion | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await api<{ selecciones: Seleccion[] }>("/api/selecciones");
    setItems(r.data?.selecciones ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditTarget(null);
    setForm(VACIO);
    setFormOpen(true);
  }

  function openEdit(s: Seleccion) {
    setEditTarget(s);
    setForm({
      nombre: s.nombre,
      continente: s.continente,
      grupo: s.grupo,
      ranking_fifa: String(s.ranking_fifa),
      entrenador: s.entrenador ?? "",
    });
    setFormOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      nombre: form.nombre.trim(),
      continente: form.continente.trim(),
      grupo: form.grupo.trim(),
      ranking_fifa: Number(form.ranking_fifa),
      entrenador: form.entrenador.trim() || null,
    };
    const r = editTarget
      ? await api(`/api/selecciones/${editTarget.id}`, { method: "PUT", body: payload })
      : await api("/api/selecciones", { method: "POST", body: payload });
    setSaving(false);

    if (r.ok) {
      toast.ok(editTarget ? "Seleccion actualizada" : "Seleccion creada", payload.nombre);
      setFormOpen(false);
      load();
    } else {
      toast.err(r.error ?? "Error", r.detalles?.map((d) => d.mensaje).join(" · "));
    }
  }

  async function remove() {
    if (!confirmDel) return;
    const r = await api(`/api/selecciones/${confirmDel.id}`, { method: "DELETE" });
    if (r.ok) {
      toast.ok("Seleccion eliminada", confirmDel.nombre);
      setConfirmDel(null);
      load();
    } else {
      toast.err(r.error ?? "No se pudo eliminar");
      setConfirmDel(null);
    }
  }

  return (
    <div className="stack gap-6">
      <div className="row between wrap gap-3">
        <div className="section-title">
          <div>
            <div className="eyebrow">Equipos</div>
            <h2>Selecciones</h2>
          </div>
          {!loading && <span className="badge">{items.length} registradas</span>}
        </div>
        {isAdmin && (
          <button className="btn btn--primary" onClick={openCreate}>
            + Nueva seleccion
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <Loading />
        ) : items.length === 0 ? (
          <Empty icon="⚑" title="Aun no hay selecciones" hint={isAdmin ? "Crea la primera con el boton de arriba." : undefined} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Seleccion</th>
                  <th>Continente</th>
                  <th className="num">Grupo</th>
                  <th className="num">Ranking</th>
                  <th>Entrenador</th>
                  {isAdmin && <th style={{ textAlign: "right" }}>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.id}>
                    <td><TeamBadge nombre={s.nombre} /></td>
                    <td className="muted">{s.continente}</td>
                    <td className="num num--key">{s.grupo}</td>
                    <td className="num">#{s.ranking_fifa}</td>
                    <td className="muted">{s.entrenador ?? "—"}</td>
                    {isAdmin && (
                      <td>
                        <div className="row gap-2" style={{ justifyContent: "flex-end" }}>
                          <button className="btn btn--sm btn--ghost" onClick={() => openEdit(s)}>Editar</button>
                          <button className="btn btn--sm btn--danger" onClick={() => setConfirmDel(s)}>Eliminar</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!isAdmin && !loading && items.length > 0 && (
        <p className="muted" style={{ fontSize: 13 }}>
          Tu rol es CONSULTA: puedes ver la informacion pero no modificarla.
        </p>
      )}

      {/* Modal crear / editar */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editTarget ? "Editar seleccion" : "Nueva seleccion"}
        footer={
          <div className="row gap-2">
            <button className="btn btn--ghost" onClick={() => setFormOpen(false)}>Cancelar</button>
            <button className="btn btn--primary" form="sel-form" type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        }
      >
        <form id="sel-form" onSubmit={save} className="form-grid">
          <div className="field col-span">
            <label>Nombre</label>
            <input className="input" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Argentina" required />
          </div>
          <div className="field">
            <label>Continente</label>
            <input className="input" value={form.continente} onChange={(e) => setForm({ ...form, continente: e.target.value })} placeholder="Sudamerica" required />
          </div>
          <div className="field">
            <label>Grupo</label>
            <input className="input" value={form.grupo} onChange={(e) => setForm({ ...form, grupo: e.target.value })} placeholder="A" required />
          </div>
          <div className="field">
            <label>Ranking FIFA</label>
            <input className="input" type="number" min={1} value={form.ranking_fifa} onChange={(e) => setForm({ ...form, ranking_fifa: e.target.value })} placeholder="1" required />
          </div>
          <div className="field">
            <label>Entrenador <span className="muted">(opcional)</span></label>
            <input className="input" value={form.entrenador} onChange={(e) => setForm({ ...form, entrenador: e.target.value })} placeholder="Lionel Scaloni" />
          </div>
        </form>
      </Modal>

      {/* Modal confirmar borrado */}
      <Modal
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        title="Eliminar seleccion"
        footer={
          <div className="row gap-2">
            <button className="btn btn--ghost" onClick={() => setConfirmDel(null)}>Cancelar</button>
            <button className="btn btn--danger" onClick={remove}>Si, eliminar</button>
          </div>
        }
      >
        <p style={{ margin: 0 }}>
          ¿Seguro que quieres eliminar <strong>{confirmDel?.nombre}</strong>? Esta accion no se puede deshacer.
          Si la seleccion tiene partidos asociados, no podra eliminarse.
        </p>
      </Modal>
    </div>
  );
}
