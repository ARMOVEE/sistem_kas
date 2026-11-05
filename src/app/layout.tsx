import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sistem Kas Kelas C3.25 — Cek Status & Rekap Bendahara",
  description:
    "Aplikasi resmi pengelolaan dan pengecekan status uang kas mahasiswa Kelas C3.25.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}

