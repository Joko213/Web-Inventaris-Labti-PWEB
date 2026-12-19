import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Sistem Peminjaman Inventaris & Ruang Laboratorium",
  description:
    "Aplikasi peminjaman alat praktikum dan ruang laboratorium dengan pengecekan jadwal anti-bentrok.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <Navbar />
        <main className="container main-content">{children}</main>
      </body>
    </html>
  );
}
