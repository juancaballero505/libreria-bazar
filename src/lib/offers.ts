import { prisma } from "@/lib/prisma";

export const PORCENTAJE_MAXIMO = 50;

// Tipo del cliente que se recibe dentro de prisma.$transaction
type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

// Valida el porcentaje que carga el admin: entero entre 1 y 50
export function validarPorcentaje(p: unknown): number | null {
  if (typeof p !== "number" || !Number.isInteger(p)) return null;
  if (p < 1 || p > PORCENTAJE_MAXIMO) return null;
  return p;
}

// Precio que se cobra hoy por un producto, considerando las promociones vigentes.
// Si hay varias activas para el mismo producto, gana la mayor.
export async function precioVigente(
  productId: string,
  precioBase: number,
  tx: Tx = prisma
): Promise<number> {
  const ahora = new Date();
  const promos = await tx.promotion.findMany({
    where: {
      active: true,
      startDate: { lte: ahora },
      endDate: { gte: ahora },
      productos: { some: { productId } },
    },
    select: { porcentaje: true },
  });

  if (promos.length === 0) return precioBase;
  const mayor = Math.max(...promos.map((p) => p.porcentaje));
  return Math.round(precioBase * (1 - mayor / 100));


  
}


// Mapa productId -> mayor porcentaje vigente hoy
export async function porcentajesVigentes(): Promise<Map<string, number>> {
  const ahora = new Date();
  const promos = await prisma.promotion.findMany({
    where: { active: true, startDate: { lte: ahora }, endDate: { gte: ahora } },
    select: { porcentaje: true, productos: { select: { productId: true } } },
  });

  const mapa = new Map<string, number>();
  for (const promo of promos) {
    for (const pp of promo.productos) {
      mapa.set(pp.productId, Math.max(mapa.get(pp.productId) ?? 0, promo.porcentaje));
    }
  }
  return mapa;
}

export function aplicarPorcentaje(precio: number, porcentaje: number): number {
  return Math.round(precio * (1 - porcentaje / 100));
}