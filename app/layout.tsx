import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Teras Belajar | Panel Admin",
  description: "Panel administrasi Teras Belajar",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
