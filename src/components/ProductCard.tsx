"use client";

import Image from "next/image";
import { useCart } from "@/lib/cart";

export type Item = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  porcentaje: number;
  precioFinal: number;
  imageUrl: string | null;
  disponible: number;
};

export function ProductCard({ item }: { item: Item }) {
  const { cart, add, remove } = useCart();
  const qty = cart[item.id] ?? 0;
  const agotado = item.disponible <= 0;

  return (
    <div className="aero-card" style={{ textAlign: "center" }}>
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "1 / 1",
          background: "#fff",
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        {item.imageUrl && (
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 600px) 100vw, 260px"
            style={{ objectFit: "contain" }}
          />
        )}
      </div>

      <p style={{ fontSize: 18, fontWeight: 700, marginTop: 10 }}>{item.name}</p>
      {item.description && <p className="aero-muted">{item.description}</p>}

      {item.porcentaje > 0 ? (
        <>
          <p style={{ textDecoration: "line-through", color: "#6b7b8c" }}>
            ${item.price.toLocaleString("es-AR")}
          </p>
          <p style={{ fontSize: 22, fontWeight: 800, color: "#0b5fa8" }}>
            ${item.precioFinal.toLocaleString("es-AR")}{" "}
            <span style={{ color: "#b42318", fontSize: 16 }}>-{item.porcentaje}%</span>
          </p>
        </>
      ) : (
        <p style={{ fontSize: 22, fontWeight: 800, color: "#0b5fa8" }}>
          ${item.precioFinal.toLocaleString("es-AR")}
        </p>
      )}

      <p className="aero-muted" style={{ marginBottom: 8 }}>
        {agotado ? "Sin stock" : `Quedan ${item.disponible}`}
      </p>

      {qty === 0 ? (
        <button
          onClick={() => add(item.id, item.disponible)}
          disabled={agotado}
          className="aero-btn aero-btn-block"
          style={{ marginTop: 0 }}
        >
          Agregar al carrito
        </button>
      ) : (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
          <button onClick={() => remove(item.id)} className="aero-btn aero-btn-small">−</button>
          <strong style={{ fontSize: 20 }}>{qty}</strong>
          <button
            onClick={() => add(item.id, item.disponible)}
            disabled={qty >= item.disponible}
            className="aero-btn aero-btn-small"
          >
            +
          </button>
        </div>
      )}
    </div>
  );
}