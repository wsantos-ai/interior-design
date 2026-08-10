import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stylish Interior",
  description:
    "Transforme o interior dos seus ambientes com Inteligência Artificial: envie uma foto, escolha um estilo e veja o antes e o depois.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-stone-50 font-sans text-stone-900 antialiased">
        {children}
      </body>
    </html>
  );
}
