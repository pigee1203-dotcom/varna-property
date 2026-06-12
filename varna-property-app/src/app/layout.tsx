import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VARNA PROPERTY",
  description: "Votre centre de gestion immobilière",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr-CA">
      <body>{children}</body>
    </html>
  );
}