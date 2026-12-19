"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Katalog" },
  { href: "/riwayat", label: "Riwayat Peminjaman" },
  { href: "/admin", label: "Dashboard Admin" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="navbar-brand">
          <span className="navbar-logo">LAB</span>
          <span>Inventaris &amp; Ruang Lab</span>
        </Link>

        <nav className="navbar-links" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${isActive ? " active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
