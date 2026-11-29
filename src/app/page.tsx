import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { porcentajesVigentes, aplicarPorcentaje } from "@/lib/offers";

export const dynamic = "force-dynamic";

const LIBRERIA = [
  { nombre: "Lapicera BIC azul y negra", precio: 1200, img: "/imagenes/lapicera-bic.webp" },
  { nombre: "Lápiz BIC", precio: 600, img: "/imagenes/lapiz-bic.webp" },
  { nombre: "Bloc A4 Triunfante", precio: 4000, img: "/imagenes/bloc-a4.webp" },
  { nombre: "Corrector SDX", precio: 2000, img: "/imagenes/corrector-sdx.webp" },
];

const BAZAR = [
  { nombre: "Taza para regalo", precio: 3000, img: "/imagenes/tazas-regalo.webp" },
  { nombre: "Jarrón de vidrio", precio: 5000, img: "/imagenes/jarron.webp" },
];

const IMG: Record<string, string> = Object.fromEntries(
  [...LIBRERIA, ...BAZAR].map((p) => [p.nombre, p.img])
);

function Producto({
  nombre,
  precio,
  img,
  porcentaje,
}: {
  nombre: string;
  precio: number;
  img?: string;
  porcentaje?: number;
}) {
  return (
    <div className="aero-card" style={{ textAlign: "center" }}>
      {img && (
        <Image
          src={img}
          alt={nombre}
          width={400}
          height={400}
          style={{ width: "100%", height: "auto", borderRadius: 12 }}
        />
      )}
      <p style={{ fontSize: 18, fontWeight: 700, marginTop: 10 }}>{nombre}</p>
      {porcentaje ? (
        <>
          <p style={{ textDecoration: "line-through", color: "#6b7b8c" }}>
            ${precio.toLocaleString("es-AR")}
          </p>
          <p style={{ fontSize: 22, fontWeight: 800, color: "#0b5fa8" }}>
            ${aplicarPorcentaje(precio, porcentaje).toLocaleString("es-AR")}{" "}
            <span style={{ color: "#b42318", fontSize: 16 }}>-{porcentaje}%</span>
          </p>
        </>
      ) : (
        <p style={{ fontSize: 22, fontWeight: 800, color: "#0b5fa8" }}>
          ${precio.toLocaleString("es-AR")}
        </p>
      )}
    </div>
  );
}

function Frase({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        fontSize: 34,
        fontWeight: 800,
        color: "#0b4f86",
        textAlign: "center",
        textShadow: "0 2px 0 rgba(255,255,255,0.9)",
        margin: "8px 0 24px",
      }}
    >
      {children}
    </p>
  );
}

const grilla = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 20,
} as const;

const seccion = { padding: "40px 24px", maxWidth: 1100, margin: "0 auto" } as const;

export default async function HomePage() {
  // Ofertas vigentes hoy, calculadas en el servidor
  const mapa = await porcentajesVigentes();
  const productos = await prisma.product.findMany({ where: { active: true } });

  const pctPorNombre = new Map<string, number>();
  const enOferta: { nombre: string; precio: number; img?: string; porcentaje: number }[] = [];
  for (const p of productos) {
    const pct = mapa.get(p.id);
    if (pct) {
      pctPorNombre.set(p.name, pct);
      enOferta.push({ nombre: p.name, precio: p.price, img: IMG[p.name], porcentaje: pct });
    }
  }

  return (
    <>
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -2,
          backgroundImage: "url(/imagenes/fondo.webp)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div aria-hidden style={{ position: "fixed", inset: 0, zIndex: -1, background: "rgba(255,255,255,0.3)" }} />

      <header style={{ textAlign: "center", padding: "56px 24px 32px" }}>
        <h1 style={{ fontSize: 60, fontWeight: 800, color: "#0b4f86", textShadow: "0 3px 0 #fff" }}>
          Librería Bazar
        </h1>
        <p style={{ fontSize: 22, color: "#1a2b3c", marginBottom: 28 }}>Tu espacio, siempre.</p>
        <Link
          href="/tienda"
          className="aero-btn"
          style={{ fontSize: 22, padding: "18px 44px", textDecoration: "none", display: "inline-block" }}
        >
          Armar pedido
        </Link>
        <nav style={{ display: "flex", gap: 24, justifyContent: "center", flexWrap: "wrap", marginTop: 32, fontSize: 18, fontWeight: 700 }}>
          <a href="#libreria" style={{ color: "#0b4f86" }}>Librería</a>
          <a href="#bazar" style={{ color: "#0b4f86" }}>Bazar</a>
          <a href="#impresiones" style={{ color: "#0b4f86" }}>Impresiones</a>
          <a href="#ofertas" style={{ color: "#0b4f86" }}>Ofertas</a>
        </nav>
      </header>

      <section id="libreria" style={seccion}>
        <Frase>«Inspiración en cada página»</Frase>
        <div style={grilla}>
          {LIBRERIA.map((p) => (
            <Producto key={p.nombre} {...p} porcentaje={pctPorNombre.get(p.nombre)} />
          ))}
        </div>
      </section>

      <section id="bazar" style={seccion}>
        <Frase>«Dale color a tu hogar»</Frase>
        <div style={grilla}>
          {BAZAR.map((p) => (
            <Producto key={p.nombre} {...p} porcentaje={pctPorNombre.get(p.nombre)} />
          ))}
        </div>
      </section>

      <section id="impresiones" style={seccion}>
        <Frase>«Todo listo para seguir aprendiendo»</Frase>
        <div className="aero-card" style={{ padding: 12 }}>
          <Image
            src="/imagenes/impresiones.webp"
            alt="Servicio de impresiones: precios y tiempos de entrega"
            width={1024}
            height={1536}
            style={{ width: "100%", height: "auto", borderRadius: 12 }}
          />
        </div>
        <p style={{ textAlign: "center", marginTop: 16 }}>
          <Link href="/tienda" className="aero-btn" style={{ textDecoration: "none", display: "inline-block" }}>
            Subir mi archivo
          </Link>
        </p>
      </section>

      <section id="ofertas" style={seccion}>
        <Frase>«Grandes ideas, pequeños precios»</Frase>
        {enOferta.length === 0 ? (
          <div className="aero-card" style={{ textAlign: "center", padding: 32 }}>
            <p className="aero-muted">No hay ofertas por ahora. ¡Volvé pronto!</p>
          </div>
        ) : (
          <div style={grilla}>
            {enOferta.map((p) => (
              <Producto key={p.nombre} {...p} />
            ))}
          </div>
        )}
      </section>

      <footer className="aero-card" style={{ margin: "24px auto 40px", maxWidth: 1100, textAlign: "center" }}>
        <p style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Librería Bazar</p>
        <p className="aero-muted">Dirección: TODO</p>
        <p className="aero-muted">Horario de atención: TODO</p>
        <p className="aero-muted">Teléfono / WhatsApp: TODO</p>
        <p className="aero-muted">Email: TODO</p>
      </footer>
    </>
  );
}