import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "700"],
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "La clave está al final del video",
  description: "Dura minuto y medio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es" className={montserrat.variable}>
      <body
        className={`${montserrat.className} min-h-screen bg-rose-200 text-rose-700 antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
