// 404 editorial — página, grupo o card que no existe en el álbum.
import Pill from "@/components/Pill";

export default function NotFound() {
  return (
    <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-6 text-center">
      <p className="section-subtitle">Fuera de juego</p>
      <h1 className="section-title text-[clamp(4rem,18vw,10rem)] text-line/15">
        404
      </h1>
      <p className="max-w-sm text-sm text-line/60">
        Esta página no está pegada en el álbum — quizá el cromo todavía no
        salió, o nunca existió.
      </p>
      <Pill href="/" solid>
        Volver al álbum
      </Pill>
    </div>
  );
}
