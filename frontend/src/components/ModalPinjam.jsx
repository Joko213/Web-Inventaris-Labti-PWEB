"use client";

import { useState } from "react";
import { createPeminjaman } from "@/lib/api";

const INITIAL_FORM = {
  nomor_identitas: "",
  nama_lengkap: "",
  no_hp: "",
  instansi_kelas: "",
  waktu_mulai: "",
  waktu_kembali: "",
  keperluan: "",
};

export default function ModalPinjam({ item, onClose, onSuccess }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!item) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await createPeminjaman({
        id_inventaris: item.id_inventaris,
        ...form,
      });
      onSuccess(
        res.message ||
          "Pengajuan peminjaman berhasil dikirim dan menunggu persetujuan admin."
      );
    } catch (err) {
      setError(err.message || "Gagal mengajukan peminjaman.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-pinjam-title"
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="modal-pinjam-title" className="modal-title">
            Form Pengajuan Peminjaman
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Tutup modal"
            disabled={submitting}
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="alert alert-info">
              <strong>
                [{item.kode_barang}] {item.nama_item}
              </strong>
              <div>
                Kategori: {item.kategori} &bull; Status:{" "}
                {item.status_ketersediaan}
              </div>
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="nomor_identitas" className="form-label">
                  NPM / NIP / NIK *
                </label>
                <input
                  id="nomor_identitas"
                  name="nomor_identitas"
                  type="text"
                  className="form-control"
                  placeholder="Contoh: 50421001"
                  value={form.nomor_identitas}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="nama_lengkap" className="form-label">
                  Nama Lengkap *
                </label>
                <input
                  id="nama_lengkap"
                  name="nama_lengkap"
                  type="text"
                  className="form-control"
                  placeholder="Nama lengkap peminjam"
                  value={form.nama_lengkap}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="no_hp" className="form-label">
                  No. HP / WhatsApp *
                </label>
                <input
                  id="no_hp"
                  name="no_hp"
                  type="text"
                  className="form-control"
                  placeholder="08xxxxxxxxxx"
                  value={form.no_hp}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="instansi_kelas" className="form-label">
                  Kelas / Jabatan / Instansi
                </label>
                <input
                  id="instansi_kelas"
                  name="instansi_kelas"
                  type="text"
                  className="form-control"
                  placeholder="Contoh: 3IA01 / Dosen"
                  value={form.instansi_kelas}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="waktu_mulai" className="form-label">
                  Waktu Mulai *
                </label>
                <input
                  id="waktu_mulai"
                  name="waktu_mulai"
                  type="datetime-local"
                  className="form-control"
                  value={form.waktu_mulai}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="waktu_kembali" className="form-label">
                  Waktu Kembali *
                </label>
                <input
                  id="waktu_kembali"
                  name="waktu_kembali"
                  type="datetime-local"
                  className="form-control"
                  value={form.waktu_kembali}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="keperluan" className="form-label">
                Keperluan Peminjaman *
              </label>
              <textarea
                id="keperluan"
                name="keperluan"
                className="form-control"
                placeholder="Jelaskan keperluan penggunaan alat/ruang..."
                value={form.keperluan}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Mengirim..." : "Kirim Pengajuan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
