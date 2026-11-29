"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";

export function CartLink() {
  const { count } = useCart();
  const path = usePathname();

  // No se muestra en el panel de admin ni en la pantalla del carrito
  if (path.startsWith("/admin") || path.startsWith("/pedidos") || path.startsWith("/tienda")) {
    return null;
  }

  return (
    <Link
      href="/tienda#carrito"
      className="aero-btn"
      style={{ position: "fixed", top: 16, right: 16, zIndex: 50, textDecoration: "none" }}
    >
      Ir al carrito ({count})
    </Link>
  );
}