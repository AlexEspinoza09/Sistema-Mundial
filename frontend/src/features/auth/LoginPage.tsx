import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { Field, Input } from "@/components/ui/Field";
import { Loading } from "@/components/ui/States";
import { IconEye, IconLock, IconMail } from "@/components/icons/LoginIcons";

/**
 * Pantalla de acceso. Nodo 5:308 de Figma (el que vino con capas completas).
 *
 * Split 50/50: foto con degradado a la izquierda, formulario sobre #f9fafb a
 * la derecha. Por debajo de lg la foto se oculta y el formulario ocupa todo.
 */

// Refleja loginSchema del backend (lib/validation.ts) para validar antes de salir.
const schema = z.object({
  email: z.string().trim().min(1, "El correo es obligatorio").email("El correo no es valido"),
  password: z.string().min(1, "La contrasena es obligatoria"),
});

type Campos = z.infer<typeof schema>;

const DEMO = {
  admin: { email: "admin@mundial.com", password: "Admin1234" },
  consulta: { email: "consulta@mundial.com", password: "Consulta1234" },
} as const;

export function LoginPage() {
  const { status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [verPass, setVerPass] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<Campos>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  if (status === "loading") {
    return (
      <main className="grid min-h-dvh place-items-center bg-paper">
        <Loading label="Verificando sesión..." />
      </main>
    );
  }

  if (status === "authed") return <Navigate to="/panel" replace />;

  const destino = (location.state as { from?: string } | null)?.from ?? "/panel";

  async function onSubmit(datos: Campos) {
    setErrorServidor(null);
    const r = await login(datos.email.trim(), datos.password);
    if (r.ok) navigate(destino, { replace: true });
    else setErrorServidor(r.error ?? "No se pudo iniciar sesion");
  }

  function rellenar(tipo: keyof typeof DEMO) {
    setValue("email", DEMO[tipo].email);
    setValue("password", DEMO[tipo].password);
    clearErrors();
    setErrorServidor(null);
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      {/* ---------------- Izquierda: foto + reclamo ---------------- */}
      <div
        className="relative hidden bg-cover bg-center lg:block"
        style={{ backgroundImage: "url(/img/login-stadium.png)" }}
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[rgba(84,21,10,0.9)] via-[rgba(42,15,15,0.4)] via-50% to-[#ece1dd]"
        />

        <div className="absolute inset-x-12 bottom-12 flex flex-col gap-4">
          <h1 className="max-w-[12ch] font-hero text-[48px] leading-[48px] font-medium tracking-[-1.2px] text-white">
            Gestiona la élite del fútbol
          </h1>
          <p className="max-w-[448px] font-hero text-[18px] leading-[28px] text-hairline">
            Accede al panel de control avanzado para analizar, gestionar y optimizar el
            rendimiento de tu equipo con precisión.
          </p>

          {/* Carrusel decorativo del diseno: sin funcionalidad asociada */}
          <div className="flex items-center gap-2 pt-4" aria-hidden>
            <span className="h-1.5 w-8 rounded-full bg-white" />
            <span className="size-2 rounded-full bg-white/50" />
            <span className="size-2 rounded-full bg-white/50" />
          </div>
        </div>
      </div>

      {/* ---------------- Derecha: formulario ---------------- */}
      <div className="flex flex-col justify-center bg-paper px-6 py-16 sm:px-12 lg:pl-[119px] lg:pr-[96px]">
        <div className="flex w-full max-w-[448px] flex-col gap-10">
          <header className="flex flex-col gap-1">
            <h2 className="pt-5 text-[35px] leading-8 font-bold text-ink-strong">
              Iniciar Sesión
            </h2>
            <p className="text-[14px] leading-5 text-muted-alt">
              Ingresa tus credenciales para acceder al sistema.
            </p>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6 pb-2">
            <Field label="Correo Electrónico" tone="light" error={errors.email?.message}>
              {(a) => (
                <div className="relative">
                  <Input
                    {...a}
                    {...register("email")}
                    tone="light"
                    withIcon
                    type="email"
                    autoComplete="username"
                    placeholder="admin@futbolpro.com"
                  />
                  <span className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-muted">
                    <IconMail />
                  </span>
                </div>
              )}
            </Field>

            <Field label="Contraseña" tone="light" error={errors.password?.message}>
              {(a) => (
                <div className="relative">
                  <Input
                    {...a}
                    {...register("password")}
                    tone="light"
                    withIcon
                    type={verPass ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="........"
                    className="pr-[49px]"
                  />
                  <span className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-muted">
                    <IconLock />
                  </span>
                  <button
                    type="button"
                    onClick={() => setVerPass((v) => !v)}
                    aria-label={verPass ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="absolute inset-y-0 right-4 grid place-items-center text-muted transition-colors hover:text-ink-strong"
                  >
                    <IconEye off={verPass} />
                  </button>
                </div>
              )}
            </Field>

            {errorServidor && (
              <p
                role="alert"
                className="border-l-2 border-brick bg-brick/5 py-2 pl-3 text-[13px] text-brick"
              >
                {errorServidor}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                "w-full bg-brick/90 px-[17px] py-[15px]",
                "text-[14px] leading-5 font-bold tracking-[0.35px] text-white uppercase",
                "shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] transition-colors",
                "hover:bg-brick disabled:opacity-60"
              )}
            >
              {isSubmitting ? "Entrando..." : "Entrar al panel"}
            </button>

            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <span className="h-px flex-1 bg-soft" />
                <span className="text-[10px] leading-[15px] font-bold tracking-[1px] text-muted-alt uppercase">
                  Acceso de prueba
                </span>
                <span className="h-px flex-1 bg-soft" />
              </div>

              <div className="flex gap-4">
                {(["admin", "consulta"] as const).map((tipo) => (
                  <button
                    key={tipo}
                    type="button"
                    onClick={() => rellenar(tipo)}
                    className={cn(
                      "flex-1 border border-soft bg-white py-[11px]",
                      "text-[14px] leading-5 font-semibold text-faint capitalize",
                      "transition-colors hover:bg-paper-alt"
                    )}
                  >
                    {tipo}
                  </button>
                ))}
              </div>
            </div>
          </form>

          <footer className="border-t border-hairline pt-8">
            <p className="text-center text-[12px] leading-4 text-muted-alt">
              Uso exclusivo para personal autorizado.
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
