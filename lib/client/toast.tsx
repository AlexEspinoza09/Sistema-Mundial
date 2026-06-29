"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type ToastKind = "ok" | "err";
interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  detail?: string;
}

interface ToastContextValue {
  notify: (kind: ToastKind, title: string, detail?: string) => void;
  ok: (title: string, detail?: string) => void;
  err: (title: string, detail?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((kind: ToastKind, title: string, detail?: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, title, detail }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const ok = useCallback((t: string, d?: string) => notify("ok", t, d), [notify]);
  const err = useCallback((t: string, d?: string) => notify("err", t, d), [notify]);

  return (
    <ToastContext.Provider value={{ notify, ok, err }}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.kind}`}>
            <span className="toast__bar" />
            <div>
              <div style={{ fontWeight: 650 }}>{t.title}</div>
              {t.detail && <div className="muted" style={{ fontSize: 13 }}>{t.detail}</div>}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de ToastProvider");
  return ctx;
}
