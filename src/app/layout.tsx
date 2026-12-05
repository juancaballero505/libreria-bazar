import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { CartLink } from "@/components/CartLink";
import Link from "next/link";
import MusicPlayer from "@/components/MusicPlayer";
const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "librería-bazar | Lujan de Cuyo",
  description: "Artículos de librería, bazar, regalos e impresiones en Luján de Cuyo.",
  verification: {
  google: "yP9kO6JJvlYL5av523_nDM-yiaw_tObJ1JkROda7tic",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <CartProvider>
          <div style={{ position: "fixed", top: 16, left: 16, zIndex: 50 }}>
  <Link href="/" className="aero-btn aero-btn-small" style={{ textDecoration: "none" }}>
    🏠 Inicio
  </Link>
</div>
    {children}
    <MusicPlayer />
    <CartLink />
  </CartProvider>
      </body>
    </html>
  );
}

