import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

type ToastKind = "ok" | "err";

interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  detail?: string;
}

interface ToastContextValue {
  ok: (title: string, detail?: string) => void;
  err: (title: string, detail?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);
const DURACION_MS = 4200;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const siguienteId = useRef(0);
  // El provider anterior no limpiaba los timers al desmontar.
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pendientes = timers.current;
    return () => {
      pendientes.forEach(clearTimeout);
      pendientes.clear();
    };
  }, []);

  const notify = useCallback((kind: ToastKind, title: string, detail?: string) => {
    const id = siguienteId.current++;
    setToasts((prev) => [...prev, { id, kind, title, detail }]);

    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      timers.current.delete(timer);
    }, DURACION_MS);
    timers.current.add(timer);
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      ok: (title, detail) => notify("ok", title, detail),
      err: (title, detail) => notify("err", title, detail),
    }),
    [notify]
  );

  return (
    <ToastContext value={value}>
      {children}

      <div
        className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-[min(360px,calc(100vw-2.5rem))] flex-col gap-2.5"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex gap-3 border bg-elev p-3.5 shadow-2xl",
              "motion-safe:animate-[modal-in_0.16s_ease-out]",
              t.kind === "ok" ? "border-brick/60" : "border-brick"
            )}
          >
            <span
              className={cn("w-1 shrink-0", t.kind === "ok" ? "bg-brick" : "bg-brick-hover")}
              aria-hidden
            />
            <div className="min-w-0">
              <p className="font-sans text-[14px] font-semibold text-white">{t.title}</p>
              {t.detail && <p className="mt-0.5 text-[13px] text-muted">{t.detail}</p>}
            </div>
          </div>
        ))}
      </div>
    </ToastContext>
  );
}

export function useToast(): ToastContextValue {
  const ctx = use(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de ToastProvider");
  return ctx;
}
