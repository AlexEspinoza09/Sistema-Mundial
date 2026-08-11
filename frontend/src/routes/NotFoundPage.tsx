import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";

export function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-gradient-to-b from-brick-hero to-ink px-6">
      <div className="text-center">
        <p className="font-sans text-[14px] font-black uppercase tracking-[1.4px] text-muted">
          Error 404
        </p>
        <h1 className="mt-2 font-display text-[clamp(3rem,12vw,7rem)] uppercase leading-[0.8] text-white">
          Fuera de juego
        </h1>
        <p className="mx-auto mt-4 max-w-[42ch] text-[16px] leading-[26px] text-muted">
          La página que buscas no existe o cambió de sitio.
        </p>
        <Link to="/panel" className="mt-8 inline-block">
          <Button size="lg">Volver al panel</Button>
        </Link>
      </div>
    </main>
  );
}
