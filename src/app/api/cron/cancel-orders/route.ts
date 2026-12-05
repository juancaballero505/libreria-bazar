import { NextRequest, NextResponse } from "next/server";
import { cancelExpiredOrders } from "@/lib/orders";
import { prisma } from "@/lib/prisma";

// GET /api/cron/cancel-orders
export async function GET(req: NextRequest) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || req.headers.get("authorization") !== `Bearer ${secreto}`) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const canceladas = await cancelExpiredOrders();

  // Archivos subidos que nunca se pagaron (más de 1 hora): se borran
  const hace1h = new Date(Date.now() - 60 * 60 * 1000);
  const huerfanos = await prisma.printJob.deleteMany({
    where: { orderId: null, createdAt: { lt: hace1h } },
  });

  // Archivos con más de 7 días: se borra el contenido, queda el registro
  const hace7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const viejos = await prisma.printFile.deleteMany({ where: { createdAt: { lt: hace7d } } });

  return NextResponse.json({ ok: true, canceladas, huerfanos: huerfanos.count, viejos: viejos.count });
}