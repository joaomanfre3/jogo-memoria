import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Jogo da Memória",
  description:
    "Vire as cartas, encontre os pares e treine sua memória. Três níveis, cronômetro, contador de jogadas e recorde. Funciona offline.",
  applicationName: "Jogo da Memória",
  openGraph: {
    title: "Jogo da Memória",
    description: "Encontre todos os pares no menor tempo. Três níveis. Offline.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#6366f1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
