"use client";

import { useEffect, useState } from "react";
import { getPeminjaman } from "@/lib/api";

const STATUS_LIST = ["Semua", "Menunggu", "Disetujui", "Ditolak", "Selesai"];

function getStatusBadgeClass(status) {
  if (status === "Disetujui" || status === "Selesai") {
    return "badge badge-success";
  }
  if (status === "Menunggu") return "badge badge-warning";
  if (status === "Ditolak") return "badge badge-danger";
  return "badge badge-neutral";
}

function getKondisiBadgeClass(kondisi) {
  if (kondisi === "Baik") return "badge badge-success";
  if (kondisi === "Rusak Ringan") return "badge badge-warning";
  if (kondisi === "Rusak Berat") return "badge badge-danger";
  return "badge badge-neutral";
}

export default function RiwayatPage() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("Semua");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRiwayat() {
      setLoading(true);
      setError("");
      try {
        const res = await getPeminjaman({ status, search });
        if (active) {
          setRows(res.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Gagal memuat riwayat peminjaman.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRiwayat();

    return () => {
      active = false;
    };
  }, [status, search]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Riwayat &amp; Status Peminjaman</h1>
          <p className="page-subtitle">
            Pantau status pengajuan peminjaman alat praktikum dan ruang
            laboratorium.
          </p>
        </div>
      </div>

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
            placeholder="Cari nama atau NPM/NIP peminjam..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Cari nama atau NPM/NIP peminjam"
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter status">
          {STATUS_LIST.map((st) => (
            <button
              key={st}
              type="button"
              className={`filter-btn${status === st ? " active" : ""}`}
              onClick={() => setStatus(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Memuat riwayat peminjaman...</div>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          Belum ada transaksi peminjaman yang sesuai dengan filter.
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Kode &amp; Nama Barang</th>
                <th>Peminjam</th>
                <th>Waktu Mulai</th>
                <th>Waktu Kembali</th>
                <th>Keperluan</th>
                <th>Status Peminjaman</th>
                <th>Kondisi Pengembalian</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id_peminjaman}>
                  <td>
                    <div className="card-code">{row.kode_barang}</div>
                    <div style={{ fontWeight: 600, marginTop: "4px" }}>
                      {row.nama_item}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{row.nama_lengkap}</div>
                    <div
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      {row.nomor_identitas}
                      {row.instansi_kelas ? ` • ${row.instansi_kelas}` : ""}
                    </div>
                  </td>
                  <td>{row.waktu_mulai}</td>
                  <td>{row.waktu_kembali}</td>
                  <td>{row.keperluan}</td>
                  <td>
                    <span className={getStatusBadgeClass(row.status_peminjaman)}>
                      {row.status_peminjaman}
                    </span>
                  </td>
                  <td>
                    <span
                      className={getKondisiBadgeClass(row.kondisi_pengembalian)}
                    >
                      {row.kondisi_pengembalian}
                    </span>
                    {row.catatan_kondisi && (
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-secondary)",
                          marginTop: "4px",
                        }}
                      >
                        {row.catatan_kondisi}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
