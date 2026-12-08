import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import "./globals.css";
import { Navbar } from "@/components/Navbar/Navbar";
import {ReactNode} from "react";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "My Dictionary — Платформа для вивчення мов",
  description:
    "Створюйте теми, вивчайте слова та практикуйте граматику в одному місці.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="uk" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="flex-1 bg-background text-foreground antialiased container-shell">
        <SessionProvider>
          <Navbar />
          <div className="flex flex-1 flex-col">{children}</div>
        </SessionProvider>
      </body>
    </html>
  );
}
