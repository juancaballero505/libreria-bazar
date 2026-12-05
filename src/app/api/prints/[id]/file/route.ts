import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { exigirAdmin } from "@/lib/admin";

// GET /api/prints/:id/file  (solo admin)
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const noAutorizado = exigirAdmin(req);
  if (noAutorizado) return noAutorizado;

  const { id } = await params;
  const file = await prisma.printFile.findUnique({ where: { printJobId: id } });
  if (!file) {
    return NextResponse.json({ error: "Archivo no encontrado o ya borrado" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mime,
      "Content-Disposition": "inline",
    },
  });
}