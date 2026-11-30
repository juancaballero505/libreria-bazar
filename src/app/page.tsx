import Image from "next/image";
import Link from "next/link";
import { Fondo } from "@/components/Fondo";
import { Catalogo } from "@/components/Catalogo";
import { Pie } from "@/components/Pie";

type TileProps = {
  href: string;
  titulo: string;
  frase: string;
  img?: string;
  pos?: string;
};

function Tile({ href, titulo, frase, img, pos = "center" }: TileProps) {
  return (
    <Link href={href} className="aero-card aero-tile">
      <div
        style={{
          position: "relative",
          aspectRatio: "16 / 10",
          borderRadius: 12,
          overflow: "hidden",
          background: img ? "#fff" : "linear-gradient(135deg, #5cb8f5, #3fb950)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {img ? (
          <Image
            src={img}
            alt=""
            fill
            sizes="(max-width: 700px) 100vw, 260px"
            style={{ objectFit: "cover", objectPosition: pos }}
          />
        ) : (
          <span style={{ fontSize: 80, fontWeight: 800, color: "#fff", textShadow: "0 3px 0 #0b4f86" }}>%</span>
        )}
      </div>
      <p className="aero-tile-title">{titulo}</p>
      <p className="aero-muted">{frase}</p>
    </Link>
  );
}

const grilla = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: 20,
} as const;

const seccion = { padding: "40px 24px", maxWidth: 1100, margin: "0 auto" } as const;

export default function HomePage() {
  return (
    <>
      <Fondo />

      <header style={{ textAlign: "center", padding: "64px 24px 24px" }}>
        <h1 className="aero-glow-title" style={{ fontSize: "clamp(44px, 10vw, 96px)" }}>
          Librería Bazar
        </h1>
        <p className="aero-glow-phrase">Tu espacio, siempre.</p>
        <Link
          href="/tienda"
          className="aero-btn"
          style={{ fontSize: 22, padding: "18px 44px", textDecoration: "none", display: "inline-block" }}
        >
          Armar pedido
        </Link>
      </header>

      <section style={seccion}>
        <div style={grilla}>
          <Tile href="/libreria" titulo="Librería" frase="«Inspiración en cada página»" img="/imagenes/lapicera-bic.webp" />
          <Tile href="/bazar" titulo="Bazar" frase="«Dale color a tu hogar»" img="/imagenes/tazas-regalo.webp" />
          <Tile
            href="/impresiones"
            titulo="Impresiones"
            frase="«Todo listo para seguir aprendiendo»"
            img="/imagenes/impresiones.webp"
            pos="center top"
          />
          <Tile href="/ofertas" titulo="Ofertas" frase="«Grandes ideas, pequeños precios»" />
        </div>
      </section>

      <section style={seccion}>
        <h2 className="aero-glow-title" style={{ fontSize: "clamp(32px, 6vw, 56px)" }}>Ofertas del momento</h2>
        <div style={{ marginTop: 24 }}>
          <Catalogo
            categoria="ofertas"
            mostrarBuscador={false}
            pageSize={4}
            mensajeVacio="No hay ofertas por ahora. ¡Volvé pronto!"
          />
        </div>
        <p style={{ textAlign: "center", marginTop: 16 }}>
          <Link href="/ofertas" className="aero-btn" style={{ textDecoration: "none", display: "inline-block" }}>
            Ver todas las ofertas
          </Link>
        </p>
      </section>

      <section style={seccion}>
        <h2 className="aero-glow-title" style={{ fontSize: "clamp(32px, 6vw, 56px)" }}>Nuestros productos</h2>
        <div style={{ marginTop: 24 }}>
          <Catalogo mostrarBuscador={false} pageSize={8} />
        </div>
      </section>

      <Pie />
    </>
  );
}