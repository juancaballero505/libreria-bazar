import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { porcentajesVigentes, aplicarPorcentaje } from "@/lib/offers";

const CATEGORIAS: Record<string, string> = { libreria: "librería", bazar: "bazar" };

// GET /api/catalogo?categoria=libreria|bazar|ofertas&buscar=&page=1&pageSize=12&ids=a,b
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const categoria = p.get("categoria");
  const buscar = p.get("buscar")?.trim();
  const ids = p.get("ids")?.split(",").filter(Boolean).slice(0, 100);
  const page = Math.max(1, Number(p.get("page")) || 1);
  const pageSize = Math.min(48, Math.max(1, Number(p.get("pageSize")) || 12));

  const mapa = await porcentajesVigentes();

  const where: Prisma.ProductWhereInput = { active: true };
  if (ids && ids.length > 0) {
    where.id = { in: ids };
  } else if (categoria === "ofertas") {
    where.id = { in: Array.from(mapa.keys()) };
  } else if (categoria && CATEGORIAS[categoria]) {
    where.category = { name: CATEGORIAS[categoria] };
  }
  if (buscar) where.name = { contains: buscar, mode: "insensitive" };

  const [total, productos] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { name: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const items = productos.map((prod) => {
    const porcentaje = mapa.get(prod.id) ?? 0;
    return {
      id: prod.id,
      name: prod.name,
      description: prod.description,
      price: prod.price,
      porcentaje,
      precioFinal: porcentaje ? aplicarPorcentaje(prod.price, porcentaje) : prod.price,
      imageUrl: prod.imageUrl,
      disponible: prod.stock - prod.reserved,
    };
  });

  return NextResponse.json({ items, total, page, pageSize });
}