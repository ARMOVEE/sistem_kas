import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { IntroSplash } from "@/components/ui/IntroSplash";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kas Kelas Digitech University - Portal Informasi Iuran Kas",
  description:
    "Platform transparansi dan pengecekan iuran kas mahasiswa Digitech University secara langsung, akurat, dan terpercaya.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body className="min-h-screen bg-neutral-25 text-neutral-900 font-sans antialiased selection:bg-brand-50 selection:text-brand-700">
        <IntroSplash />
        {children}
      </body>
    </html>
  );
}
