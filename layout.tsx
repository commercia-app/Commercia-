import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Commercia — Ton commerce, mieux organisé",
  description: "L'assistant de gestion des petits commerces.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}