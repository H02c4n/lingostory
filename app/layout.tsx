import type { Metadata, Viewport } from "next";
import { Figtree, Newsreader } from "next/font/google";
import "./globals.css";

const sans = Figtree({ subsets: ["latin", "latin-ext"], variable: "--sans" });
const serif = Newsreader({ subsets: ["latin", "latin-ext"], variable: "--serif" });

export const metadata: Metadata = { title: "Hikaye ile Kelime", description: "İngilizce ve İsveççe kelime çalışma uygulaması" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
