"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", etiqueta: "Inicio" },
  { href: "/libreria", etiqueta: "Librería" },
  { href: "/bazar", etiqueta: "Bazar" },
  { href: "/impresiones", etiqueta: "Impresiones" },
  { href: "/ofertas", etiqueta: "Ofertas" },
];

export function SeccionNav() {
  const path = usePathname();
  return (
    <nav className="aero-nav">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>
          {l.etiqueta}
        </Link>
      ))}
    </nav>
  );
}