import type { Metadata } from "next";
import "@fontsource/barlow-condensed/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Taza A · Cata a ciegas de café",
  description: "Una cata a ciegas de café salvadoreño. Votá por las notas que sentís y descubrí cómo probó el mismo café tu mesa.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-SV"><body>{children}</body></html>;
}
