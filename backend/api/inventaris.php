<?php

require_once __DIR__ . "/../helper.php";
require_once __DIR__ . "/../koneksi.php";

$method = $_SERVER["REQUEST_METHOD"];
$kategoriValid = ["Alat Praktikum", "Jaringan", "Multimedia", "Ruangan"];
$statusValid = ["Tersedia", "Dipinjam", "Maintenance"];

switch ($method) {
    case "GET":
        $kategori = trim($_GET["kategori"] ?? "");
        $search = trim($_GET["search"] ?? "");

        $sql = "SELECT id_inventaris, kode_barang, nama_item, kategori, deskripsi, status_ketersediaan, created_at
                FROM inventaris
                WHERE 1=1";
        $types = "";
        $params = [];

        if ($kategori !== "" && $kategori !== "Semua") {
            $sql .= " AND kategori = ?";
            $types .= "s";
            $params[] = $kategori;
        }

        if ($search !== "") {
            $sql .= " AND (kode_barang LIKE ? OR nama_item LIKE ?)";
            $like = "%" . $search . "%";
            $types .= "ss";
            $params[] = $like;
            $params[] = $like;
        }

        $sql .= " ORDER BY id_inventaris DESC";

        $stmt = $conn->prepare($sql);
        if (!$stmt) {
            jsonResponse(["status" => "error", "message" => "Gagal menyiapkan query: " . $conn->error], 500);
        }

        if ($types !== "") {
            $stmt->bind_param($types, ...$params);
        }

        $stmt->execute();
        $result = $stmt->get_result();
        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        $stmt->close();

        jsonResponse([
            "status" => "success",
            "message" => "Data inventaris berhasil diambil.",
            "data" => $data
        ], 200);
        break;

    case "POST":
        $body = getRequestBody();
        $kode = trim($body["kode_barang"] ?? "");
        $nama = trim($body["nama_item"] ?? "");
        $kategori = trim($body["kategori"] ?? "");
        $deskripsi = trim($body["deskripsi"] ?? "");
        $status = trim($body["status_ketersediaan"] ?? "Tersedia");

        if ($kode === "" || $nama === "" || $kategori === "") {
            jsonResponse(["status" => "error", "message" => "Kode barang, nama item, dan kategori wajib diisi."], 422);
        }

        if (!in_array($kategori, $kategoriValid, true)) {
            jsonResponse(["status" => "error", "message" => "Kategori tidak valid."], 422);
        }

        if (!in_array($status, $statusValid, true)) {
            jsonResponse(["status" => "error", "message" => "Status ketersediaan tidak valid."], 422);
        }

        $cekStmt = $conn->prepare("SELECT id_inventaris FROM inventaris WHERE kode_barang = ? LIMIT 1");
        $cekStmt->bind_param("s", $kode);
        $cekStmt->execute();
        $cekStmt->store_result();
        if ($cekStmt->num_rows > 0) {
            $cekStmt->close();
            jsonResponse(["status" => "error", "message" => "Kode barang '$kode' sudah terdaftar."], 409);
        }
        $cekStmt->close();

        $stmt = $conn->prepare(
            "INSERT INTO inventaris (kode_barang, nama_item, kategori, deskripsi, status_ketersediaan)
             VALUES (?, ?, ?, ?, ?)"
        );
        $stmt->bind_param("sssss", $kode, $nama, $kategori, $deskripsi, $status);

        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            jsonResponse(["status" => "error", "message" => "Gagal menambah inventaris: " . $err], 500);
        }

        $newId = $conn->insert_id;
        $stmt->close();

        $getStmt = $conn->prepare("SELECT * FROM inventaris WHERE id_inventaris = ?");
        $getStmt->bind_param("i", $newId);
        $getStmt->execute();
        $created = $getStmt->get_result()->fetch_assoc();
        $getStmt->close();

        jsonResponse([
            "status" => "success",
            "message" => "Data inventaris berhasil ditambahkan.",
            "data" => $created
        ], 201);
        break;

    case "PUT":
        $id = isset($_GET["id"]) ? (int) $_GET["id"] : 0;
        if ($id <= 0) {
            jsonResponse(["status" => "error", "message" => "Parameter id tidak valid."], 400);
        }

        $existStmt = $conn->prepare("SELECT * FROM inventaris WHERE id_inventaris = ? LIMIT 1");
        $existStmt->bind_param("i", $id);
        $existStmt->execute();
        $existing = $existStmt->get_result()->fetch_assoc();
        $existStmt->close();

        if (!$existing) {
            jsonResponse(["status" => "error", "message" => "Data inventaris tidak ditemukan."], 404);
        }

        $body = getRequestBody();
        $kode = trim($body["kode_barang"] ?? $existing["kode_barang"]);
        $nama = trim($body["nama_item"] ?? $existing["nama_item"]);
        $kategori = trim($body["kategori"] ?? $existing["kategori"]);
        $deskripsi = array_key_exists("deskripsi", $body) ? trim((string) $body["deskripsi"]) : $existing["deskripsi"];
        $status = trim($body["status_ketersediaan"] ?? $existing["status_ketersediaan"]);

        if ($kode === "" || $nama === "" || !in_array($kategori, $kategoriValid, true) || !in_array($status, $statusValid, true)) {
            jsonResponse(["status" => "error", "message" => "Data pembaruan inventaris tidak valid."], 422);
        }

        $dupStmt = $conn->prepare("SELECT id_inventaris FROM inventaris WHERE kode_barang = ? AND id_inventaris != ? LIMIT 1");
        $dupStmt->bind_param("si", $kode, $id);
        $dupStmt->execute();
        $dupStmt->store_result();
        if ($dupStmt->num_rows > 0) {
            $dupStmt->close();
            jsonResponse(["status" => "error", "message" => "Kode barang '$kode' sudah digunakan item lain."], 409);
        }
        $dupStmt->close();

        $stmt = $conn->prepare(
            "UPDATE inventaris
             SET kode_barang = ?, nama_item = ?, kategori = ?, deskripsi = ?, status_ketersediaan = ?
             WHERE id_inventaris = ?"
        );
        $stmt->bind_param("sssssi", $kode, $nama, $kategori, $deskripsi, $status, $id);

        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            jsonResponse(["status" => "error", "message" => "Gagal memperbarui inventaris: " . $err], 500);
        }
        $stmt->close();

        $getStmt = $conn->prepare("SELECT * FROM inventaris WHERE id_inventaris = ?");
        $getStmt->bind_param("i", $id);
        $getStmt->execute();
        $updated = $getStmt->get_result()->fetch_assoc();
        $getStmt->close();

        jsonResponse([
            "status" => "success",
            "message" => "Data inventaris berhasil diperbarui.",
            "data" => $updated
        ], 200);
        break;

    case "DELETE":
        $id = isset($_GET["id"]) ? (int) $_GET["id"] : 0;
        if ($id <= 0) {
            jsonResponse(["status" => "error", "message" => "Parameter id tidak valid."], 400);
        }

        $existStmt = $conn->prepare("SELECT id_inventaris FROM inventaris WHERE id_inventaris = ? LIMIT 1");
        $existStmt->bind_param("i", $id);
        $existStmt->execute();
        $existStmt->store_result();
        if ($existStmt->num_rows === 0) {
            $existStmt->close();
            jsonResponse(["status" => "error", "message" => "Data inventaris tidak ditemukan."], 404);
        }
        $existStmt->close();

        $aktifStmt = $conn->prepare(
            "SELECT COUNT(*) AS total_aktif
             FROM peminjaman
             WHERE id_inventaris = ? AND status_peminjaman IN ('Menunggu', 'Disetujui')"
        );
        $aktifStmt->bind_param("i", $id);
        $aktifStmt->execute();
        $aktifRow = $aktifStmt->get_result()->fetch_assoc();
        $aktifStmt->close();

        if ((int) ($aktifRow["total_aktif"] ?? 0) > 0) {
            jsonResponse([
                "status" => "error",
                "message" => "Inventaris tidak dapat dihapus karena masih memiliki peminjaman aktif."
            ], 400);
        }

        $delStmt = $conn->prepare("DELETE FROM inventaris WHERE id_inventaris = ?");
        $delStmt->bind_param("i", $id);

        if (!$delStmt->execute()) {
            $delStmt->close();
            jsonResponse([
                "status" => "error",
                "message" => "Inventaris tidak dapat dihapus karena masih memiliki riwayat transaksi peminjaman."
            ], 400);
        }
        $delStmt->close();

        jsonResponse([
            "status" => "success",
            "message" => "Data inventaris berhasil dihapus.",
            "data" => null
        ], 200);
        break;

    default:
        jsonResponse(["status" => "error", "message" => "Method tidak diizinkan."], 405);
        break;
}
