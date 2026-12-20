const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost/Sistem_Lab_Inventaris/backend/api";

async function requestJson(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  let result = null;
  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok) {
    const err = new Error(
      (result && result.message) || `Terjadi kesalahan (HTTP ${response.status}).`
    );
    err.status = response.status;
    throw err;
  }

  return result;
}

export async function getInventaris({ kategori = "", search = "" } = {}) {
  const params = new URLSearchParams();
  if (kategori && kategori !== "Semua") {
    params.set("kategori", kategori);
  }
  if (search && search.trim()) {
    params.set("search", search.trim());
  }

  const query = params.toString();
  return requestJson(`/inventaris.php${query ? `?${query}` : ""}`, {
    method: "GET",
  });
}

export async function createInventaris(data) {
  return requestJson("/inventaris.php", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateInventaris(id, data) {
  return requestJson(`/inventaris.php?id=${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteInventaris(id) {
  return requestJson(`/inventaris.php?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function getPeminjaman({ status = "", search = "" } = {}) {
  const params = new URLSearchParams();
  if (status && status !== "Semua") {
    params.set("status", status);
  }
  if (search && search.trim()) {
    params.set("search", search.trim());
  }

  const query = params.toString();
  return requestJson(`/peminjaman.php${query ? `?${query}` : ""}`, {
    method: "GET",
  });
}

export async function createPeminjaman(data) {
  return requestJson("/peminjaman.php", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateStatusPeminjaman(id, status_peminjaman) {
  return requestJson(`/peminjaman.php?id=${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ status_peminjaman }),
  });
}

export async function prosesPengembalian(id, data) {
  return requestJson(`/pengembalian.php?id=${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function loginAdmin(credentials) {
  return requestJson("/login.php", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}
