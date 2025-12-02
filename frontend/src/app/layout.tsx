import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import { GradualBlur } from "@/components/effects/GradualBlur";
import { Providers } from "@/components/Providers";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Prompt Builder | AI Görsel Üretim Aracı",
  description: "Midjourney, DALL-E, Stable Diffusion ve daha fazlası için profesyonel prompt oluşturucu",
  keywords: ["AI", "prompt", "Midjourney", "DALL-E", "Stable Diffusion", "görsel üretim"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className={`${figtree.variable} font-sans antialiased`}>
        <Providers>
          {children}
          {/* Global Footer Blur Effect */}
          <GradualBlur position="bottom" height="10rem" strength={8} opacity={0.6} />
        </Providers>
      </body>
    </html>
  );
}
