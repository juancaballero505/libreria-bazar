import Image from "next/image";
import Link from "next/link";
import { Fondo } from "@/components/Fondo";
import { SeccionNav } from "@/components/SeccionNav";
import { Pie } from "@/components/Pie";

export default function ImpresionesPage() {
  return (
    <>
      <Fondo />
      <SeccionNav />
      <header style={{ padding: "24px 24px 0" }}>
        <h1 className="aero-glow-title">Impresiones</h1>
        <p className="aero-glow-phrase">«Todo listo para seguir aprendiendo»</p>
      </header>

      <main className="aero-main" style={{ maxWidth: 640 }}>
        <div className="aero-card" style={{ padding: 12 }}>
          <Image
            src="/imagenes/impresiones.webp"
            alt="Servicio de impresiones: blanco y negro simple $100 por página, doble faz $150 por hoja, color $200 por página, papel foto $300 por hoja. Retiro en el local dentro de las 24 horas."
            width={1024}
            height={1536}
            style={{ width: "100%", height: "auto", borderRadius: 12 }}
            priority
          />
        </div>
        <p style={{ textAlign: "center", marginTop: 16 }}>
          <Link
            href="/tienda#imprimir"
            className="aero-btn"
            style={{ textDecoration: "none", display: "inline-block", fontSize: 20, padding: "16px 36px" }}
          >
            Subir mi archivo
          </Link>
        </p>
      </main>
      <Pie />
    </>
  );
}