"use client";

import { useEffect, useState } from "react";
import { getInventaris } from "@/lib/api";
import ModalPinjam from "@/components/ModalPinjam";

const KATEGORI_LIST = [
  "Semua",
  "Alat Praktikum",
  "Jaringan",
  "Multimedia",
  "Ruangan",
];

function getStatusBadgeClass(status) {
  if (status === "Tersedia") return "badge badge-success";
  if (status === "Dipinjam") return "badge badge-warning";
  if (status === "Maintenance") return "badge badge-danger";
  return "badge badge-neutral";
}

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [kategori, setKategori] = useState("Semua");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadInventaris() {
      setLoading(true);
      setError("");
      try {
        const res = await getInventaris({ kategori, search });
        if (active) {
          setItems(res.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Gagal memuat data inventaris.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadInventaris();

    return () => {
      active = false;
    };
  }, [kategori, search]);

  function handlePilihPinjam(item) {
    setSuccessMessage("");
    setSelectedItem(item);
  }

  function handlePinjamSuccess(message) {
    setSelectedItem(null);
    setSuccessMessage(message);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Katalog Inventaris &amp; Ruang Lab</h1>
          <p className="page-subtitle">
            Cek ketersediaan alat praktikum dan ruang laboratorium sebelum
            mengajukan peminjaman.
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="toolbar">
        <div className="search-box">
          <input
            type="search"
            className="search-input"
            placeholder="Cari nama item atau kode barang..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Cari nama item atau kode barang"
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter kategori">
          {KATEGORI_LIST.map((kat) => (
            <button
              key={kat}
              type="button"
              className={`filter-btn${kategori === kat ? " active" : ""}`}
              onClick={() => setKategori(kat)}
            >
              {kat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Memuat daftar inventaris...</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          Tidak ada alat atau ruangan yang sesuai dengan pencarian Anda.
        </div>
      ) : (
        <div className="catalog-grid">
          {items.map((item) => {
            const isMaintenance = item.status_ketersediaan === "Maintenance";

            return (
              <article key={item.id_inventaris} className="card">
                <div>
                  <div className="card-top">
                    <span className="card-code">{item.kode_barang}</span>
                    <span className={getStatusBadgeClass(item.status_ketersediaan)}>
                      {item.status_ketersediaan}
                    </span>
                  </div>
                  <h2 className="card-title">{item.nama_item}</h2>
                  <p className="card-category">{item.kategori}</p>
                  <p className="card-desc">
                    {item.deskripsi || "Tidak ada deskripsi tambahan."}
                  </p>
                </div>

                <div className="card-footer">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={isMaintenance}
                    onClick={() => handlePilihPinjam(item)}
                  >
                    {isMaintenance ? "Maintenance" : "Pinjam"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedItem && (
        <ModalPinjam
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onSuccess={handlePinjamSuccess}
        />
      )}
    </div>
  );
}
