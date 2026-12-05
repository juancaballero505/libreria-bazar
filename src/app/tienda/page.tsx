"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { Catalogo } from "@/components/Catalogo";
import type { Item } from "@/components/ProductCard";
import Link from "next/link";
type PrintLine = {
  id: string;
  fileName: string;
  pages: number;
  copies: number;
  color: boolean;
  duplex: boolean;
  paper: "a4" | "foto";
  price: number;
};

export default function TiendaPage() {
  const { cart, add, remove } = useCart();
  const [detalle, setDetalle] = useState<Record<string, Item>>({});
  const [impresiones, setImpresiones] = useState<PrintLine[]>([]);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [opciones, setOpciones] = useState({
    copies: 1,
    color: false,
    duplex: false,
    paper: "a4" as "a4" | "foto",
  });
  const [subiendo, setSubiendo] = useState(false);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Trae nombre, precio rebajado y stock de los productos que están en el carrito
  const ids = Object.keys(cart).sort().join(",");
  useEffect(() => {
    if (!ids) {
      setDetalle({});
      return;
    }
    let vigente = true;
    fetch(`/api/catalogo?ids=${ids}`)
      .then((res) => res.json())
      .then((d: { items: Item[] }) => {
        if (vigente) setDetalle(Object.fromEntries(d.items.map((i) => [i.id, i])));
      })
      .catch(() => {
        /* se reintenta cuando cambie el carrito */
      });
    return () => {
      vigente = false;
    };
  }, [ids]);

  const lineas = Object.entries(cart).flatMap(([id, qty]) =>
    detalle[id] ? [{ item: detalle[id], qty }] : []
  );
  const totalProductos = lineas.reduce((s, l) => s + l.item.precioFinal * l.qty, 0);
  const totalImpresion = impresiones.reduce((s, p) => s + p.price, 0);
  const total = totalProductos + totalImpresion;

  async function subirArchivo() {
    if (!archivo) return;
    setError(null);
    setSubiendo(true);

    const form = new FormData();
    form.append("file", archivo);
    form.append("copies", String(opciones.copies));
    form.append("color", String(opciones.color || opciones.paper === "foto"));
    form.append("duplex", String(opciones.duplex));
    form.append("paper", opciones.paper);

    try {
      const res = await fetch("/api/prints/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo subir el archivo");

      setImpresiones((prev) => [
        ...prev,
        {
          id: data.id,
          fileName: archivo.name,
          pages: data.pages,
          copies: data.copies,
          color: data.color,
          duplex: data.duplex,
          paper: data.paper,
          price: data.price,
        },
      ]);
      setArchivo(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al subir el archivo");
    } finally {
      setSubiendo(false);
    }
  }

  function quitarImpresion(id: string) {
    setImpresiones((prev) => prev.filter((p) => p.id !== id));
  }

  async function pagar() {
    setError(null);

    if (lineas.length === 0 && impresiones.length === 0) {
      setError("Agregá al menos un producto o un archivo para imprimir");
      return;
    }
    if (!nombre.trim() || !email.includes("@")) {
      setError("Completá tu nombre y un email válido");
      return;
    }

    setEnviando(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: nombre,
          customerEmail: email,
          items: lineas.map((l) => ({ productId: l.item.id, quantity: l.qty })),
          printJobIds: impresiones.map((p) => p.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo crear el pedido");
      window.open(data.initPoint, "_blank", "noopener,noreferrer");
      setEnviando(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
      setEnviando(false);
    }
  }

  return (
    <main className="aero-main" style={{ maxWidth: 1000 }}>
      <p>
        <Link href="/">← Volver al inicio</Link>
      </p>
      <h1 className="aero-title">Armar pedido</h1>

      <Catalogo mostrarFiltros pageSize={12} />

      <h2 id="carrito" className="aero-subtitle">Tu carrito</h2>
      {lineas.length === 0 && <p className="aero-muted">Todavía no agregaste productos.</p>}

      {lineas.map((l) => (
        <div
          key={l.item.id}
          className="aero-card"
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}
        >
          <span>
            {l.item.name} x {l.qty}
            {l.item.porcentaje > 0 && (
              <span style={{ color: "#b42318" }}> (-{l.item.porcentaje}%)</span>
            )}
            <br />
            <strong>${(l.item.precioFinal * l.qty).toLocaleString("es-AR")}</strong>
          </span>
          <span>
            <button onClick={() => remove(l.item.id)} className="aero-btn aero-btn-small">−</button>
            <button
              onClick={() => add(l.item.id, l.item.disponible)}
              disabled={l.qty >= l.item.disponible}
              className="aero-btn aero-btn-small"
            >
              +
            </button>
          </span>
        </div>
      ))}

           
      <h2 id="imprimir" className="aero-subtitle">Imprimir un archivo</h2>
      <div className="aero-card">
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={(e) => setArchivo(e.target.files?.[0] ?? null)}
          className="aero-input"
        />

        <label className="aero-muted">Papel</label>
        <select
          value={opciones.paper}
          onChange={(e) => {
            const paper = e.target.value as "a4" | "foto";
            setOpciones((o) => ({
              ...o,
              paper,
              color: paper === "foto" ? true : o.color,
              duplex: paper === "foto" ? false : o.duplex,
            }));
          }}
          className="aero-input"
        >
          <option value="a4">A4</option>
          <option value="foto">Papel foto ($300 por hoja)</option>
        </select>

        <label className="aero-muted">
          <input
            type="checkbox"
            checked={opciones.color}
            disabled={opciones.paper === "foto"}
            onChange={(e) =>
              setOpciones((o) => ({ ...o, color: e.target.checked, duplex: e.target.checked ? false : o.duplex }))
            }
          />{" "}
          Color (solo simple faz)
        </label>

        <label className="aero-muted" style={{ display: "block" }}>
          <input
            type="checkbox"
            checked={opciones.duplex}
            disabled={opciones.color || opciones.paper === "foto"}
            onChange={(e) => setOpciones((o) => ({ ...o, duplex: e.target.checked }))}
          />{" "}
          Doble faz
        </label>

        <label className="aero-muted">Copias</label>
        <input
          type="number"
          min={1}
          value={opciones.copies}
          onChange={(e) =>
            setOpciones((o) => ({ ...o, copies: Math.max(1, Number(e.target.value) || 1) }))
          }
          className="aero-input"
        />

        <button onClick={subirArchivo} disabled={!archivo || subiendo} className="aero-btn aero-btn-block">
          {subiendo ? "Subiendo..." : "Agregar archivo al pedido"}
        </button>
      </div>

      {impresiones.map((p) => (
        <div
          key={p.id}
          className="aero-card"
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}
        >
          <span>
            {p.fileName} · {p.pages} pág · {p.copies} copia(s) · {p.paper === "foto" ? "foto" : "A4"}
            {p.color ? " · color" : " · B/N"}
            {p.duplex ? " · doble faz" : ""} — ${p.price}
          </span>
          <button onClick={() => quitarImpresion(p.id)} className="aero-btn aero-btn-small">
            Quitar
          </button>
        </div>
      ))}

      <p className="aero-total">Total: ${total.toLocaleString("es-AR")}</p>

      <h2 className="aero-subtitle">Tus datos</h2>
      <input
        placeholder="Nombre"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        className="aero-input"
      />
      <input
        placeholder="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="aero-input"
      />

      {error && <p className="aero-error" style={{ marginTop: 12 }}>{error}</p>}

      <button
        onClick={pagar}
        disabled={enviando || (lineas.length === 0 && impresiones.length === 0)}
        className="aero-btn aero-btn-block"
      >
        {enviando ? "Preparando el pago..." : "Pagar con Mercado Pago"}
      </button>
    </main>
  );
}