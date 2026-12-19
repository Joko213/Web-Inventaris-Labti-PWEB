"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createInventaris,
  deleteInventaris,
  getInventaris,
  getPeminjaman,
  loginAdmin,
  prosesPengembalian,
  updateInventaris,
  updateStatusPeminjaman,
} from "@/lib/api";

const SESSION_KEY = "lab_admin_session";
const KATEGORI_OPTIONS = [
  "Alat Praktikum",
  "Jaringan",
  "Multimedia",
  "Ruangan",
];
const STATUS_INV_OPTIONS = ["Tersedia", "Dipinjam", "Maintenance"];
const KONDISI_OPTIONS = ["Baik", "Rusak Ringan", "Rusak Berat"];

const EMPTY_INV_FORM = {
  kode_barang: "",
  nama_item: "",
  kategori: "Alat Praktikum",
  deskripsi: "",
  status_ketersediaan: "Tersedia",
};

function getStatusBadgeClass(status) {
  if (status === "Tersedia" || status === "Disetujui" || status === "Selesai") {
    return "badge badge-success";
  }
  if (status === "Dipinjam" || status === "Menunggu") {
    return "badge badge-warning";
  }
  if (status === "Maintenance" || status === "Ditolak") {
    return "badge badge-danger";
  }
  return "badge badge-neutral";
}

export default function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  // Login state
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState("peminjaman");
  const [peminjamanList, setPeminjamanList] = useState([]);
  const [inventarisList, setInventarisList] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  // Modal Pengembalian state
  const [returnTarget, setReturnTarget] = useState(null);
  const [returnForm, setReturnForm] = useState({
    kondisi_pengembalian: "Baik",
    catatan_kondisi: "",
  });
  const [returnSubmitting, setReturnSubmitting] = useState(false);

  // Modal Tambah/Edit Inventaris state
  const [invModalOpen, setInvModalOpen] = useState(false);
  const [editingInvId, setEditingInvId] = useState(null);
  const [invForm, setInvForm] = useState(EMPTY_INV_FORM);
  const [invSubmitting, setInvSubmitting] = useState(false);
  const [invModalError, setInvModalError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(SESSION_KEY);
        if (saved) {
          setAdminUser(JSON.parse(saved));
        }
      } catch {
        window.localStorage.removeItem(SESSION_KEY);
      } finally {
        setAuthChecked(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [resPinjam, resInv] = await Promise.all([
        getPeminjaman(),
        getInventaris(),
      ]);
      setPeminjamanList(resPinjam.data || []);
      setInventarisList(resInv.data || []);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Gagal memuat data dashboard.",
      });
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!adminUser) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        loadDashboardData();
      }
    });
    return () => {
      active = false;
    };
  }, [adminUser, loadDashboardData]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await loginAdmin(loginForm);
      const user = res.data || { username: loginForm.username };
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      setAdminUser(user);
      setLoginForm({ username: "", password: "" });
    } catch (err) {
      setLoginError(err.message || "Login gagal.");
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    window.localStorage.removeItem(SESSION_KEY);
    setAdminUser(null);
    setFeedback({ type: "", message: "" });
  }

  async function handleUbahStatus(id, statusBaru) {
    setFeedback({ type: "", message: "" });
    try {
      const res = await updateStatusPeminjaman(id, statusBaru);
      setFeedback({ type: "success", message: res.message });
      await loadDashboardData();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Gagal memperbarui status peminjaman.",
      });
    }
  }

  function openReturnModal(row) {
    setReturnTarget(row);
    setReturnForm({ kondisi_pengembalian: "Baik", catatan_kondisi: "" });
  }

  async function handleProsesPengembalian(e) {
    e.preventDefault();
    if (!returnTarget) return;
    setReturnSubmitting(true);
    setFeedback({ type: "", message: "" });

    try {
      const res = await prosesPengembalian(
        returnTarget.id_peminjaman,
        returnForm
      );
      setReturnTarget(null);
      setFeedback({ type: "success", message: res.message });
      await loadDashboardData();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Gagal memproses pengembalian.",
      });
    } finally {
      setReturnSubmitting(false);
    }
  }

  function openAddInventarisModal() {
    setEditingInvId(null);
    setInvForm(EMPTY_INV_FORM);
    setInvModalError("");
    setInvModalOpen(true);
  }

  function openEditInventarisModal(item) {
    setEditingInvId(item.id_inventaris);
    setInvForm({
      kode_barang: item.kode_barang,
      nama_item: item.nama_item,
      kategori: item.kategori,
      deskripsi: item.deskripsi || "",
      status_ketersediaan: item.status_ketersediaan,
    });
    setInvModalError("");
    setInvModalOpen(true);
  }

  async function handleSaveInventaris(e) {
    e.preventDefault();
    setInvModalError("");
    setInvSubmitting(true);
    setFeedback({ type: "", message: "" });

    try {
      const res = editingInvId
        ? await updateInventaris(editingInvId, invForm)
        : await createInventaris(invForm);
      setInvModalOpen(false);
      setFeedback({ type: "success", message: res.message });
      await loadDashboardData();
    } catch (err) {
      setInvModalError(err.message || "Gagal menyimpan data inventaris.");
    } finally {
      setInvSubmitting(false);
    }
  }

  async function handleDeleteInventaris(item) {
    const confirmed = window.confirm(
      `Hapus inventaris [${item.kode_barang}] ${item.nama_item}?`
    );
    if (!confirmed) return;

    setFeedback({ type: "", message: "" });
    try {
      const res = await deleteInventaris(item.id_inventaris);
      setFeedback({ type: "success", message: res.message });
      await loadDashboardData();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Gagal menghapus data inventaris.",
      });
    }
  }

  if (!authChecked) {
    return <div className="loading-state">Memeriksa sesi admin...</div>;
  }

  if (!adminUser) {
    return (
      <div className="auth-card">
        <h1 className="page-title" style={{ marginBottom: "6px" }}>
          Login Admin Laboratorium
        </h1>
        <p className="page-subtitle" style={{ marginBottom: "20px" }}>
          Masuk untuk mengelola pengajuan peminjaman dan master inventaris.
        </p>

        {loginError && (
          <div className="alert alert-error" role="alert">
            {loginError}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              Username
            </label>
            <input
              id="username"
              type="text"
              className="form-control"
              placeholder="admin"
              value={loginForm.username}
              onChange={(e) =>
                setLoginForm((prev) => ({ ...prev, username: e.target.value }))
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={loginForm.password}
              onChange={(e) =>
                setLoginForm((prev) => ({ ...prev, password: e.target.value }))
              }
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "6px" }}
            disabled={loginLoading}
          >
            {loginLoading ? "Memproses..." : "Masuk Dashboard"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Admin Laboratorium</h1>
          <p className="page-subtitle">
            Masuk sebagai <strong>{adminUser.username}</strong>. Kelola
            persetujuan peminjaman, pengembalian, dan master inventaris.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      {feedback.message && (
        <div
          className={`alert ${
            feedback.type === "error" ? "alert-error" : "alert-success"
          }`}
          role="status"
        >
          {feedback.message}
        </div>
      )}

      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "peminjaman"}
          className={`tab-btn${activeTab === "peminjaman" ? " active" : ""}`}
          onClick={() => setActiveTab("peminjaman")}
        >
          Kelola Peminjaman &amp; Pengembalian
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "inventaris"}
          className={`tab-btn${activeTab === "inventaris" ? " active" : ""}`}
          onClick={() => setActiveTab("inventaris")}
        >
          Master Inventaris
        </button>
      </div>

      {loadingData ? (
        <div className="loading-state">Memuat data dashboard...</div>
      ) : activeTab === "peminjaman" ? (
        peminjamanList.length === 0 ? (
          <div className="empty-state">Belum ada pengajuan peminjaman.</div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Kode &amp; Barang</th>
                  <th>Peminjam</th>
                  <th>Jadwal Pinjam</th>
                  <th>Keperluan</th>
                  <th>Status</th>
                  <th>Kondisi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {peminjamanList.map((row) => (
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
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {row.no_hp}
                      </div>
                    </td>
                    <td>
                      <div>{row.waktu_mulai}</div>
                      <div
                        style={{
                          fontSize: "0.82rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        s/d {row.waktu_kembali}
                      </div>
                    </td>
                    <td>{row.keperluan}</td>
                    <td>
                      <span
                        className={getStatusBadgeClass(row.status_peminjaman)}
                      >
                        {row.status_peminjaman}
                      </span>
                    </td>
                    <td>
                      <div>{row.kondisi_pengembalian}</div>
                      {row.catatan_kondisi && (
                        <div
                          style={{
                            fontSize: "0.8rem",
                            color: "var(--text-secondary)",
                          }}
                        >
                          {row.catatan_kondisi}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="btn-group">
                        {row.status_peminjaman === "Menunggu" && (
                          <>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() =>
                                handleUbahStatus(row.id_peminjaman, "Disetujui")
                              }
                            >
                              Setujui
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() =>
                                handleUbahStatus(row.id_peminjaman, "Ditolak")
                              }
                            >
                              Tolak
                            </button>
                          </>
                        )}

                        {row.status_peminjaman === "Disetujui" && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => openReturnModal(row)}
                          >
                            Proses Pengembalian
                          </button>
                        )}

                        {(row.status_peminjaman === "Ditolak" ||
                          row.status_peminjaman === "Selesai") && (
                          <span
                            style={{
                              fontSize: "0.82rem",
                              color: "var(--text-muted)",
                            }}
                          >
                            Tidak ada aksi
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "14px",
            }}
          >
            <button
              type="button"
              className="btn btn-primary"
              onClick={openAddInventarisModal}
            >
              + Tambah Inventaris
            </button>
          </div>

          {inventarisList.length === 0 ? (
            <div className="empty-state">Belum ada data inventaris.</div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Nama Item</th>
                    <th>Kategori</th>
                    <th>Deskripsi</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {inventarisList.map((item) => (
                    <tr key={item.id_inventaris}>
                      <td>
                        <span className="card-code">{item.kode_barang}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{item.nama_item}</td>
                      <td>{item.kategori}</td>
                      <td>{item.deskripsi || "-"}</td>
                      <td>
                        <span
                          className={getStatusBadgeClass(
                            item.status_ketersediaan
                          )}
                        >
                          {item.status_ketersediaan}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEditInventarisModal(item)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteInventaris(item)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {returnTarget && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-return-title"
        >
          <div className="modal">
            <div className="modal-header">
              <h2 id="modal-return-title" className="modal-title">
                Proses Pengembalian Barang
              </h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setReturnTarget(null)}
                disabled={returnSubmitting}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleProsesPengembalian}>
              <div className="modal-body">
                <div className="alert alert-info">
                  <strong>
                    [{returnTarget.kode_barang}] {returnTarget.nama_item}
                  </strong>
                  <div>Peminjam: {returnTarget.nama_lengkap}</div>
                </div>

                <div className="form-group">
                  <label htmlFor="kondisi_pengembalian" className="form-label">
                    Kondisi Pengembalian *
                  </label>
                  <select
                    id="kondisi_pengembalian"
                    className="form-control"
                    value={returnForm.kondisi_pengembalian}
                    onChange={(e) =>
                      setReturnForm((prev) => ({
                        ...prev,
                        kondisi_pengembalian: e.target.value,
                      }))
                    }
                  >
                    {KONDISI_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="catatan_kondisi" className="form-label">
                    Catatan Kondisi
                  </label>
                  <textarea
                    id="catatan_kondisi"
                    className="form-control"
                    placeholder="Contoh: Lengkap dan berfungsi baik, atau jelaskan kerusakan..."
                    value={returnForm.catatan_kondisi}
                    onChange={(e) =>
                      setReturnForm((prev) => ({
                        ...prev,
                        catatan_kondisi: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setReturnTarget(null)}
                  disabled={returnSubmitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={returnSubmitting}
                >
                  {returnSubmitting ? "Menyimpan..." : "Selesaikan Pengembalian"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {invModalOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-inv-title"
        >
          <div className="modal">
            <div className="modal-header">
              <h2 id="modal-inv-title" className="modal-title">
                {editingInvId ? "Edit Data Inventaris" : "Tambah Inventaris Baru"}
              </h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setInvModalOpen(false)}
                disabled={invSubmitting}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveInventaris}>
              <div className="modal-body">
                {invModalError && (
                  <div className="alert alert-error" role="alert">
                    {invModalError}
                  </div>
                )}

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="kode_barang" className="form-label">
                      Kode Barang *
                    </label>
                    <input
                      id="kode_barang"
                      type="text"
                      className="form-control"
                      placeholder="Contoh: PRJ-02"
                      value={invForm.kode_barang}
                      onChange={(e) =>
                        setInvForm((prev) => ({
                          ...prev,
                          kode_barang: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="kategori" className="form-label">
                      Kategori *
                    </label>
                    <select
                      id="kategori"
                      className="form-control"
                      value={invForm.kategori}
                      onChange={(e) =>
                        setInvForm((prev) => ({
                          ...prev,
                          kategori: e.target.value,
                        }))
                      }
                    >
                      {KATEGORI_OPTIONS.map((kat) => (
                        <option key={kat} value={kat}>
                          {kat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="nama_item" className="form-label">
                    Nama Item / Ruangan *
                  </label>
                  <input
                    id="nama_item"
                    type="text"
                    className="form-control"
                    placeholder="Contoh: Proyektor BenQ"
                    value={invForm.nama_item}
                    onChange={(e) =>
                      setInvForm((prev) => ({
                        ...prev,
                        nama_item: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="status_ketersediaan" className="form-label">
                    Status Ketersediaan *
                  </label>
                  <select
                    id="status_ketersediaan"
                    className="form-control"
                    value={invForm.status_ketersediaan}
                    onChange={(e) =>
                      setInvForm((prev) => ({
                        ...prev,
                        status_ketersediaan: e.target.value,
                      }))
                    }
                  >
                    {STATUS_INV_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="deskripsi" className="form-label">
                    Deskripsi
                  </label>
                  <textarea
                    id="deskripsi"
                    className="form-control"
                    placeholder="Spesifikasi singkat atau kelengkapan item..."
                    value={invForm.deskripsi}
                    onChange={(e) =>
                      setInvForm((prev) => ({
                        ...prev,
                        deskripsi: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setInvModalOpen(false)}
                  disabled={invSubmitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={invSubmitting}
                >
                  {invSubmitting ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
