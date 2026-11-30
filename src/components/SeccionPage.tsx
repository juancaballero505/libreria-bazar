import { Fondo } from "@/components/Fondo";
import { SeccionNav } from "@/components/SeccionNav";
import { Catalogo } from "@/components/Catalogo";
import { Pie } from "@/components/Pie";

export function SeccionPage({
  titulo,
  frase,
  categoria,
  mensajeVacio,
}: {
  titulo: string;
  frase: string;
  categoria: string;
  mensajeVacio?: string;
}) {
  return (
    <>
      <Fondo />
      <SeccionNav />
      <header style={{ padding: "24px 24px 0" }}>
        <h1 className="aero-glow-title">{titulo}</h1>
        <p className="aero-glow-phrase">{frase}</p>
      </header>
      <main className="aero-main" style={{ maxWidth: 1100 }}>
        <Catalogo categoria={categoria} mensajeVacio={mensajeVacio} />
      </main>
      <Pie />
    </>
  );
}