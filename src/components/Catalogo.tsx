"use client";

import { useEffect, useState } from "react";
import { ProductCard, type Item } from "@/components/ProductCard";

const CATEGORIAS = [
  { valor: "", etiqueta: "Todo" },
  { valor: "libreria", etiqueta: "Librería" },
  { valor: "bazar", etiqueta: "Bazar" },
  { valor: "ofertas", etiqueta: "Ofertas" },
];

type Respuesta = { items: Item[]; total: number };

export function Catalogo({
  categoria = "",
  mostrarFiltros = false,
  mostrarBuscador = true,
  mensajeVacio = "No hay productos para mostrar.",
  pageSize = 12,
}: {
  categoria?: string;
  mostrarFiltros?: boolean;
  mostrarBuscador?: boolean;
  mensajeVacio?: string;
  pageSize?: number;
}) {
  const [cat, setCat] = useState(categoria);
  const [texto, setTexto] = useState("");
  const [buscar, setBuscar] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Respuesta | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Espera 300 ms después de escribir para no consultar en cada tecla
  useEffect(() => {
    const t = setTimeout(() => {
      setBuscar(texto.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [texto]);

  useEffect(() => {
    const qs = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (cat) qs.set("categoria", cat);
    if (buscar) qs.set("buscar", buscar);

    let vigente = true;
    fetch(`/api/catalogo?${qs.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error("fallo");
        return res.json();
      })
      .then((d: Respuesta) => {
        if (vigente) {
          setData(d);
          setError(null);
        }
      })
      .catch(() => {
        if (vigente) setError("No se pudieron cargar los productos");
      });
    return () => {
      vigente = false;
    };
  }, [cat, buscar, page, pageSize]);

  const totalPaginas = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1;

  return (
    <div>
      {mostrarBuscador && (
        <input
          placeholder="Buscar producto..."
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="aero-input"
        />
      )}

      {mostrarFiltros && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {CATEGORIAS.map((c) => (
            <button
              key={c.valor}
              onClick={() => {
                setCat(c.valor);
                setPage(1);
              }}
              className="aero-btn aero-btn-small"
              style={{ marginLeft: 0, opacity: cat === c.valor ? 1 : 0.6 }}
            >
              {c.etiqueta}
            </button>
          ))}
        </div>
      )}

      {error && <p className="aero-error">{error}</p>}
      {!data && !error && <p className="aero-muted">Cargando productos...</p>}
      {data && data.items.length === 0 && (
        <div className="aero-card" style={{ textAlign: "center", padding: 32 }}>
          <p className="aero-muted">{mensajeVacio}</p>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        {data?.items.map((item) => (
          <ProductCard key={item.id} item={item} />
        ))}
      </div>

      {data && totalPaginas > 1 && (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginTop: 16 }}>
          <button onClick={() => setPage((p) => p - 1)} disabled={page <= 1} className="aero-btn aero-btn-small">
            Anterior
          </button>
          <span>
            Página {page} de {totalPaginas}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPaginas}
            className="aero-btn aero-btn-small"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}