import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Taza A · Cata a ciegas",
  description: "Probamos el mismo café. Una cata a ciegas para descubrir cómo lo sintió tu mesa.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-SV"><body>{children}</body></html>;
}
