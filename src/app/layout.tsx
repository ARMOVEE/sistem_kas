import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sistem Kas Kelas C3.25 — Portal Transparansi & Bendahara",
  description:
    "Platform manajemen dan pengecekan uang kas mahasiswa Kelas C3.25 secara real-time, transparan, dan terintegrasi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen text-slate-900 antialiased selection:bg-indigo-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
