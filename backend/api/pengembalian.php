<?php

require_once __DIR__ . "/../helper.php";
require_once __DIR__ . "/../koneksi.php";

if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
    jsonResponse(["status" => "error", "message" => "Method tidak diizinkan."], 405);
}

$id = isset($_GET["id"]) ? (int) $_GET["id"] : 0;
if ($id <= 0) {
    jsonResponse(["status" => "error", "message" => "Parameter id tidak valid."], 400);
}

$body = getRequestBody();
$kondisi = trim($body["kondisi_pengembalian"] ?? "");
$catatan = trim($body["catatan_kondisi"] ?? "");

$kondisiValid = ["Baik", "Rusak Ringan", "Rusak Berat"];
if (!in_array($kondisi, $kondisiValid, true)) {
    jsonResponse(["status" => "error", "message" => "Kondisi pengembalian tidak valid."], 422);
}

$cekStmt = $conn->prepare("SELECT id_peminjaman, id_inventaris, status_peminjaman FROM peminjaman WHERE id_peminjaman = ? LIMIT 1");
$cekStmt->bind_param("i", $id);
$cekStmt->execute();
$row = $cekStmt->get_result()->fetch_assoc();
$cekStmt->close();

if (!$row) {
    jsonResponse(["status" => "error", "message" => "Data peminjaman tidak ditemukan."], 404);
}

$statusInventarisBaru = $kondisi === "Baik" ? "Tersedia" : "Maintenance";
$idInventaris = (int) $row["id_inventaris"];

$conn->begin_transaction();

try {
    $updPinjam = $conn->prepare(
        "UPDATE peminjaman
         SET status_peminjaman = 'Selesai',
             waktu_dikembalikan_aktual = NOW(),
             kondisi_pengembalian = ?,
             catatan_kondisi = ?
         WHERE id_peminjaman = ?"
    );
    $updPinjam->bind_param("ssi", $kondisi, $catatan, $id);
    $updPinjam->execute();
    $updPinjam->close();

    $updInv = $conn->prepare(
        "UPDATE inventaris SET status_ketersediaan = ? WHERE id_inventaris = ?"
    );
    $updInv->bind_param("si", $statusInventarisBaru, $idInventaris);
    $updInv->execute();
    $updInv->close();

    $conn->commit();

    jsonResponse([
        "status" => "success",
        "message" => "Pengembalian berhasil diproses.",
        "data" => [
            "id_peminjaman" => $id,
            "status_peminjaman" => "Selesai",
            "kondisi_pengembalian" => $kondisi,
            "status_ketersediaan" => $statusInventarisBaru
        ]
    ], 200);
} catch (Throwable $e) {
    $conn->rollback();
    jsonResponse([
        "status" => "error",
        "message" => "Gagal memproses pengembalian: " . $e->getMessage()
    ], 500);
}
