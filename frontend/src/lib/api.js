// Mock API di memori untuk Fase 1 (akan dihubungkan ke Native PHP API di Fase 2)

let nextInventarisId = 7;
let nextPeminjamId = 3;
let nextPeminjamanId = 3;

const mockInventaris = [
  {
    id_inventaris: 1,
    kode_barang: "PRJ-01",
    nama_item: "Proyektor Epson EB-X500",
    kategori: "Multimedia",
    deskripsi: "Proyektor XGA 3600 Lumens lengkap dengan kabel HDMI dan tas.",
    status_ketersediaan: "Tersedia",
    created_at: "2026-12-01 08:00:00",
  },
  {
    id_inventaris: 2,
    kode_barang: "RTR-04",
    nama_item: "Router MikroTik RB750Gr3",
    kategori: "Jaringan",
    deskripsi: "RouterBOARD hEX 5-Port Gigabit Ethernet untuk praktikum jaringan.",
    status_ketersediaan: "Dipinjam",
    created_at: "2026-12-01 08:05:00",
  },
  {
    id_inventaris: 3,
    kode_barang: "LAB-F8",
    nama_item: "Ruang Lab Pemrograman F8",
    kategori: "Ruangan",
    deskripsi: "Laboratorium komputer kapasitas 40 PC, AC, dan papan tulis.",
    status_ketersediaan: "Tersedia",
    created_at: "2026-12-01 08:10:00",
  },
  {
    id_inventaris: 4,
    kode_barang: "ALT-02",
    nama_item: "Oscilloscope Digital Rigol DS1054Z",
    kategori: "Alat Praktikum",
    deskripsi: "Oscilloscope 4-channel 50MHz beserta 4 probe standar.",
    status_ketersediaan: "Tersedia",
    created_at: "2026-12-01 08:15:00",
  },
  {
    id_inventaris: 5,
    kode_barang: "JAR-07",
    nama_item: "Switch Manageable Cisco Catalyst 2960",
    kategori: "Jaringan",
    deskripsi: "Switch 24-Port Fast Ethernet + 2 Gigabit uplink.",
    status_ketersediaan: "Maintenance",
    created_at: "2026-12-01 08:20:00",
  },
  {
    id_inventaris: 6,
    kode_barang: "ALT-09",
    nama_item: "Kit Mikrokontroler Arduino Mega 2560",
    kategori: "Alat Praktikum",
    deskripsi: "Paket board Arduino Mega, breadboard, kabel jumper, dan sensor.",
    status_ketersediaan: "Tersedia",
    created_at: "2026-12-01 08:25:00",
  },
];

const mockPeminjam = [
  {
    id_peminjam: 1,
    nomor_identitas: "50421001",
    nama_lengkap: "Budi Santoso",
    no_hp: "081234567890",
    instansi_kelas: "3IA01",
  },
  {
    id_peminjam: 2,
    nomor_identitas: "50421002",
    nama_lengkap: "Siti Aminah",
    no_hp: "085678901234",
    instansi_kelas: "Asisten LabTI",
  },
];

const mockPeminjaman = [
  {
    id_peminjaman: 1,
    id_inventaris: 2,
    id_peminjam: 1,
    waktu_mulai: "2026-12-12 09:00:00",
    waktu_kembali: "2026-12-12 12:00:00",
    waktu_dikembalikan_aktual: null,
    keperluan: "Praktikum Konfigurasi Routing Statis",
    status_peminjaman: "Disetujui",
    kondisi_pengembalian: "Belum Dikembalikan",
    catatan_kondisi: null,
  },
  {
    id_peminjaman: 2,
    id_inventaris: 1,
    id_peminjam: 2,
    waktu_mulai: "2026-12-10 13:00:00",
    waktu_kembali: "2026-12-10 15:30:00",
    waktu_dikembalikan_aktual: "2026-12-10 15:20:00",
    keperluan: "Presentasi Proyek Akhir Praktikum",
    status_peminjaman: "Selesai",
    kondisi_pengembalian: "Baik",
    catatan_kondisi: "Proyektor dan kabel HDMI kembali lengkap.",
  },
];

function formatDateTimeString(value) {
  if (!value) return "";
  return value.replace("T", " ").slice(0, 19);
}

function hydratePeminjaman(row) {
  const item = mockInventaris.find(
    (inv) => inv.id_inventaris === row.id_inventaris
  );
  const peminjam = mockPeminjam.find(
    (user) => user.id_peminjam === row.id_peminjam
  );

  return {
    ...row,
    kode_barang: item ? item.kode_barang : "-",
    nama_item: item ? item.nama_item : "Item tidak ditemukan",
    kategori: item ? item.kategori : "-",
    nomor_identitas: peminjam ? peminjam.nomor_identitas : "-",
    nama_lengkap: peminjam ? peminjam.nama_lengkap : "-",
    no_hp: peminjam ? peminjam.no_hp : "-",
    instansi_kelas: peminjam ? peminjam.instansi_kelas : "-",
  };
}

export async function getInventaris({ kategori = "", search = "" } = {}) {
  let hasil = [...mockInventaris];

  if (kategori && kategori !== "Semua") {
    hasil = hasil.filter((item) => item.kategori === kategori);
  }

  if (search.trim()) {
    const keyword = search.trim().toLowerCase();
    hasil = hasil.filter(
      (item) =>
        item.nama_item.toLowerCase().includes(keyword) ||
        item.kode_barang.toLowerCase().includes(keyword)
    );
  }

  return {
    status: "success",
    message: "Data inventaris berhasil diambil.",
    data: hasil,
  };
}

export async function createInventaris(data) {
  const kode = (data.kode_barang || "").trim();
  const nama = (data.nama_item || "").trim();

  if (!kode || !nama || !data.kategori) {
    throw new Error("Kode barang, nama item, dan kategori wajib diisi.");
  }

  const duplikat = mockInventaris.some(
    (item) => item.kode_barang.toLowerCase() === kode.toLowerCase()
  );
  if (duplikat) {
    throw new Error(`Kode barang '${kode}' sudah terdaftar.`);
  }

  const baru = {
    id_inventaris: nextInventarisId++,
    kode_barang: kode,
    nama_item: nama,
    kategori: data.kategori,
    deskripsi: data.deskripsi || "",
    status_ketersediaan: data.status_ketersediaan || "Tersedia",
    created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
  };

  mockInventaris.unshift(baru);

  return {
    status: "success",
    message: "Data inventaris berhasil ditambahkan.",
    data: baru,
  };
}

export async function updateInventaris(id, data) {
  const index = mockInventaris.findIndex(
    (item) => item.id_inventaris === Number(id)
  );
  if (index === -1) {
    throw new Error("Data inventaris tidak ditemukan.");
  }

  const kode = (data.kode_barang || "").trim();
  const duplikat = mockInventaris.some(
    (item) =>
      item.id_inventaris !== Number(id) &&
      item.kode_barang.toLowerCase() === kode.toLowerCase()
  );
  if (duplikat) {
    throw new Error(`Kode barang '${kode}' sudah digunakan item lain.`);
  }

  mockInventaris[index] = {
    ...mockInventaris[index],
    kode_barang: kode || mockInventaris[index].kode_barang,
    nama_item: (data.nama_item || "").trim() || mockInventaris[index].nama_item,
    kategori: data.kategori || mockInventaris[index].kategori,
    deskripsi:
      data.deskripsi !== undefined
        ? data.deskripsi
        : mockInventaris[index].deskripsi,
    status_ketersediaan:
      data.status_ketersediaan || mockInventaris[index].status_ketersediaan,
  };

  return {
    status: "success",
    message: "Data inventaris berhasil diperbarui.",
    data: mockInventaris[index],
  };
}

export async function deleteInventaris(id) {
  const index = mockInventaris.findIndex(
    (item) => item.id_inventaris === Number(id)
  );
  if (index === -1) {
    throw new Error("Data inventaris tidak ditemukan.");
  }

  const dipakai = mockPeminjaman.some(
    (row) => row.id_inventaris === Number(id)
  );
  if (dipakai) {
    throw new Error(
      "Inventaris tidak dapat dihapus karena memiliki riwayat transaksi peminjaman."
    );
  }

  mockInventaris.splice(index, 1);

  return {
    status: "success",
    message: "Data inventaris berhasil dihapus.",
    data: null,
  };
}

export async function getPeminjaman({ status = "", search = "" } = {}) {
  let hasil = mockPeminjaman.map(hydratePeminjaman);

  if (status && status !== "Semua") {
    hasil = hasil.filter((row) => row.status_peminjaman === status);
  }

  if (search.trim()) {
    const keyword = search.trim().toLowerCase();
    hasil = hasil.filter(
      (row) =>
        row.nama_lengkap.toLowerCase().includes(keyword) ||
        row.nomor_identitas.toLowerCase().includes(keyword) ||
        row.nama_item.toLowerCase().includes(keyword) ||
        row.kode_barang.toLowerCase().includes(keyword)
    );
  }

  hasil.sort((a, b) => b.id_peminjaman - a.id_peminjaman);

  return {
    status: "success",
    message: "Data peminjaman berhasil diambil.",
    data: hasil,
  };
}

export async function createPeminjaman(data) {
  const idInventaris = Number(data.id_inventaris);
  const item = mockInventaris.find((inv) => inv.id_inventaris === idInventaris);
  if (!item) {
    throw new Error("Item inventaris tidak ditemukan.");
  }

  if (item.status_ketersediaan === "Maintenance") {
    throw new Error("Item sedang dalam status Maintenance dan tidak dapat dipinjam.");
  }

  const mulaiDate = new Date(data.waktu_mulai);
  const kembaliDate = new Date(data.waktu_kembali);

  if (Number.isNaN(mulaiDate.getTime()) || Number.isNaN(kembaliDate.getTime())) {
    throw new Error("Format waktu mulai dan waktu kembali tidak valid.");
  }

  if (kembaliDate <= mulaiDate) {
    throw new Error("Waktu kembali harus lebih besar daripada waktu mulai.");
  }

  if (mulaiDate < new Date()) {
    throw new Error("Waktu mulai tidak boleh berada di masa lalu.");
  }

  // Simulasi pengecekan irisan jadwal (409 Conflict)
  const bentrok = mockPeminjaman.some((row) => {
    if (row.id_inventaris !== idInventaris) return false;
    if (!["Menunggu", "Disetujui"].includes(row.status_peminjaman)) return false;

    const existingMulai = new Date(row.waktu_mulai.replace(" ", "T"));
    const existingKembali = new Date(row.waktu_kembali.replace(" ", "T"));
    return existingMulai < kembaliDate && existingKembali > mulaiDate;
  });

  if (bentrok) {
    const err = new Error(
      `Jadwal bentrok (409 Conflict): ${item.nama_item} sudah dipinjam atau sedang menunggu persetujuan pada rentang waktu tersebut.`
    );
    err.status = 409;
    throw err;
  }

  const nomorIdentitas = (data.nomor_identitas || "").trim();
  let peminjam = mockPeminjam.find(
    (p) => p.nomor_identitas === nomorIdentitas
  );

  if (peminjam) {
    peminjam.nama_lengkap = data.nama_lengkap.trim();
    peminjam.no_hp = data.no_hp.trim();
    peminjam.instansi_kelas = (data.instansi_kelas || "").trim();
  } else {
    peminjam = {
      id_peminjam: nextPeminjamId++,
      nomor_identitas: nomorIdentitas,
      nama_lengkap: data.nama_lengkap.trim(),
      no_hp: data.no_hp.trim(),
      instansi_kelas: (data.instansi_kelas || "").trim(),
    };
    mockPeminjam.push(peminjam);
  }

  const transaksiBaru = {
    id_peminjaman: nextPeminjamanId++,
    id_inventaris: idInventaris,
    id_peminjam: peminjam.id_peminjam,
    waktu_mulai: formatDateTimeString(data.waktu_mulai),
    waktu_kembali: formatDateTimeString(data.waktu_kembali),
    waktu_dikembalikan_aktual: null,
    keperluan: (data.keperluan || "").trim(),
    status_peminjaman: "Menunggu",
    kondisi_pengembalian: "Belum Dikembalikan",
    catatan_kondisi: null,
  };

  mockPeminjaman.unshift(transaksiBaru);

  return {
    status: "success",
    message: "Pengajuan peminjaman berhasil dikirim dan menunggu persetujuan admin.",
    data: hydratePeminjaman(transaksiBaru),
  };
}

export async function updateStatusPeminjaman(id, status_peminjaman) {
  const row = mockPeminjaman.find((p) => p.id_peminjaman === Number(id));
  if (!row) {
    throw new Error("Data peminjaman tidak ditemukan.");
  }

  if (!["Disetujui", "Ditolak"].includes(status_peminjaman)) {
    throw new Error("Status persetujuan tidak valid.");
  }

  row.status_peminjaman = status_peminjaman;

  if (status_peminjaman === "Disetujui") {
    const item = mockInventaris.find(
      (inv) => inv.id_inventaris === row.id_inventaris
    );
    if (item) {
      item.status_ketersediaan = "Dipinjam";
    }
  }

  return {
    status: "success",
    message: `Pengajuan peminjaman berhasil diubah menjadi ${status_peminjaman}.`,
    data: hydratePeminjaman(row),
  };
}

export async function prosesPengembalian(
  id,
  { kondisi_pengembalian, catatan_kondisi = "" }
) {
  const row = mockPeminjaman.find((p) => p.id_peminjaman === Number(id));
  if (!row) {
    throw new Error("Data peminjaman tidak ditemukan.");
  }

  const kondisiValid = ["Baik", "Rusak Ringan", "Rusak Berat"];
  if (!kondisiValid.includes(kondisi_pengembalian)) {
    throw new Error("Kondisi pengembalian tidak valid.");
  }

  row.status_peminjaman = "Selesai";
  row.waktu_dikembalikan_aktual = new Date()
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
  row.kondisi_pengembalian = kondisi_pengembalian;
  row.catatan_kondisi = catatan_kondisi.trim();

  const item = mockInventaris.find(
    (inv) => inv.id_inventaris === row.id_inventaris
  );
  if (item) {
    item.status_ketersediaan =
      kondisi_pengembalian === "Baik" ? "Tersedia" : "Maintenance";
  }

  return {
    status: "success",
    message: "Pengembalian berhasil diproses.",
    data: hydratePeminjaman(row),
  };
}

export async function loginAdmin({ username, password }) {
  if (username === "admin" && password === "admin123") {
    return {
      status: "success",
      message: "Login admin berhasil.",
      data: { username: "admin", role: "Admin Laboratorium" },
    };
  }

  throw new Error("Username atau password salah.");
}
