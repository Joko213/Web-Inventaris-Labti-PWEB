<?php

require_once __DIR__ . "/../helper.php";
require_once __DIR__ . "/../koneksi.php";

$method = $_SERVER["REQUEST_METHOD"];

function normalizeDateTime($input)
{
    $clean = trim((string) $input);
    if ($clean === "") {
        return false;
    }
    $clean = str_replace("T", " ", $clean);
    $dt = date_create($clean);
    if (!$dt) {
        return false;
    }
    return $dt->format("Y-m-d H:i:s");
}

switch ($method) {
    case "GET":
        $status = trim($_GET["status"] ?? "");
        $search = trim($_GET["search"] ?? "");

        $sql = "SELECT
                    p.id_peminjaman,
                    p.id_inventaris,
                    p.id_peminjam,
                    p.waktu_mulai,
                    p.waktu_kembali,
                    p.waktu_dikembalikan_aktual,
                    p.keperluan,
                    p.status_peminjaman,
                    p.kondisi_pengembalian,
                    p.catatan_kondisi,
                    i.kode_barang,
                    i.nama_item,
                    i.kategori,
                    pm.nomor_identitas,
                    pm.nama_lengkap,
                    pm.no_hp,
                    pm.instansi_kelas
                FROM peminjaman p
                INNER JOIN inventaris i ON p.id_inventaris = i.id_inventaris
                INNER JOIN peminjam pm ON p.id_peminjam = pm.id_peminjam
                WHERE 1=1";

        $types = "";
        $params = [];

        if ($status !== "" && $status !== "Semua") {
            $sql .= " AND p.status_peminjaman = ?";
            $types .= "s";
            $params[] = $status;
        }

        if ($search !== "") {
            $sql .= " AND (pm.nama_lengkap LIKE ? OR pm.nomor_identitas LIKE ? OR i.nama_item LIKE ? OR i.kode_barang LIKE ?)";
            $like = "%" . $search . "%";
            $types .= "ssss";
            $params[] = $like;
            $params[] = $like;
            $params[] = $like;
            $params[] = $like;
        }

        $sql .= " ORDER BY p.id_peminjaman DESC";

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
            "message" => "Data peminjaman berhasil diambil.",
            "data" => $data
        ], 200);
        break;

    case "POST":
        $body = getRequestBody();
        $idInventaris = isset($body["id_inventaris"]) ? (int) $body["id_inventaris"] : 0;
        $nomorIdentitas = trim($body["nomor_identitas"] ?? "");
        $namaLengkap = trim($body["nama_lengkap"] ?? "");
        $noHp = trim($body["no_hp"] ?? "");
        $instansiKelas = trim($body["instansi_kelas"] ?? "");
        $keperluan = trim($body["keperluan"] ?? "");
        $waktuMulai = normalizeDateTime($body["waktu_mulai"] ?? "");
        $waktuKembali = normalizeDateTime($body["waktu_kembali"] ?? "");

        if ($idInventaris <= 0 || $nomorIdentitas === "" || $namaLengkap === "" || $noHp === "" || $keperluan === "" || !$waktuMulai || !$waktuKembali) {
            jsonResponse(["status" => "error", "message" => "Seluruh field wajib harus diisi dengan format yang benar."], 422);
        }

        if (strtotime($waktuKembali) <= strtotime($waktuMulai)) {
            jsonResponse(["status" => "error", "message" => "Waktu kembali harus lebih besar daripada waktu mulai."], 422);
        }

        if (strtotime($waktuMulai) < time()) {
            jsonResponse(["status" => "error", "message" => "Waktu mulai tidak boleh berada di masa lalu."], 422);
        }

        $invStmt = $conn->prepare("SELECT id_inventaris, nama_item, status_ketersediaan FROM inventaris WHERE id_inventaris = ? LIMIT 1");
        $invStmt->bind_param("i", $idInventaris);
        $invStmt->execute();
        $item = $invStmt->get_result()->fetch_assoc();
        $invStmt->close();

        if (!$item) {
            jsonResponse(["status" => "error", "message" => "Item inventaris tidak ditemukan."], 404);
        }

        if ($item["status_ketersediaan"] === "Maintenance") {
            jsonResponse(["status" => "error", "message" => "Item sedang dalam status Maintenance dan tidak dapat dipinjam."], 400);
        }

        // Cek irisan jadwal anti-bentrok
        $cekStmt = $conn->prepare(
            "SELECT COUNT(*) AS total_bentrok
             FROM peminjaman
             WHERE id_inventaris = ?
               AND status_peminjaman IN ('Menunggu', 'Disetujui')
               AND waktu_mulai < ?
               AND waktu_kembali > ?"
        );
        $cekStmt->bind_param("iss", $idInventaris, $waktuKembali, $waktuMulai);
        $cekStmt->execute();
        $cekRow = $cekStmt->get_result()->fetch_assoc();
        $cekStmt->close();

        if ((int) ($cekRow["total_bentrok"] ?? 0) > 0) {
            jsonResponse([
                "status" => "error",
                "message" => "Jadwal bentrok (409 Conflict): {$item['nama_item']} sudah dipinjam atau sedang menunggu persetujuan pada rentang waktu tersebut."
            ], 409);
        }

        $conn->begin_transaction();

        try {
            // Upsert peminjam berdasarkan nomor_identitas
            $pmStmt = $conn->prepare("SELECT id_peminjam FROM peminjam WHERE nomor_identitas = ? LIMIT 1");
            $pmStmt->bind_param("s", $nomorIdentitas);
            $pmStmt->execute();
            $existingPeminjam = $pmStmt->get_result()->fetch_assoc();
            $pmStmt->close();

            if ($existingPeminjam) {
                $idPeminjam = (int) $existingPeminjam["id_peminjam"];
                $updPmStmt = $conn->prepare(
                    "UPDATE peminjam SET nama_lengkap = ?, no_hp = ?, instansi_kelas = ? WHERE id_peminjam = ?"
                );
                $updPmStmt->bind_param("sssi", $namaLengkap, $noHp, $instansiKelas, $idPeminjam);
                $updPmStmt->execute();
                $updPmStmt->close();
            } else {
                $insPmStmt = $conn->prepare(
                    "INSERT INTO peminjam (nomor_identitas, nama_lengkap, no_hp, instansi_kelas) VALUES (?, ?, ?, ?)"
                );
                $insPmStmt->bind_param("ssss", $nomorIdentitas, $namaLengkap, $noHp, $instansiKelas);
                $insPmStmt->execute();
                $idPeminjam = (int) $conn->insert_id;
                $insPmStmt->close();
            }

            $insPinjamStmt = $conn->prepare(
                "INSERT INTO peminjaman (id_inventaris, id_peminjam, waktu_mulai, waktu_kembali, keperluan, status_peminjaman)
                 VALUES (?, ?, ?, ?, ?, 'Menunggu')"
            );
            $insPinjamStmt->bind_param("iisss", $idInventaris, $idPeminjam, $waktuMulai, $waktuKembali, $keperluan);
            $insPinjamStmt->execute();
            $newId = (int) $conn->insert_id;
            $insPinjamStmt->close();

            $conn->commit();

            jsonResponse([
                "status" => "success",
                "message" => "Pengajuan peminjaman berhasil dikirim dan menunggu persetujuan admin.",
                "data" => ["id_peminjaman" => $newId]
            ], 201);
        } catch (Throwable $e) {
            $conn->rollback();
            jsonResponse([
                "status" => "error",
                "message" => "Gagal menyimpan pengajuan peminjaman: " . $e->getMessage()
            ], 500);
        }
        break;

    case "PUT":
        $id = isset($_GET["id"]) ? (int) $_GET["id"] : 0;
        if ($id <= 0) {
            jsonResponse(["status" => "error", "message" => "Parameter id tidak valid."], 400);
        }

        $body = getRequestBody();
        $statusBaru = trim($body["status_peminjaman"] ?? "");
        if (!in_array($statusBaru, ["Disetujui", "Ditolak"], true)) {
            jsonResponse(["status" => "error", "message" => "Status peminjaman harus 'Disetujui' atau 'Ditolak'."], 422);
        }

        $cekStmt = $conn->prepare("SELECT id_peminjaman, id_inventaris FROM peminjaman WHERE id_peminjaman = ? LIMIT 1");
        $cekStmt->bind_param("i", $id);
        $cekStmt->execute();
        $row = $cekStmt->get_result()->fetch_assoc();
        $cekStmt->close();

        if (!$row) {
            jsonResponse(["status" => "error", "message" => "Data peminjaman tidak ditemukan."], 404);
        }

        $conn->begin_transaction();

        try {
            $updStmt = $conn->prepare("UPDATE peminjaman SET status_peminjaman = ? WHERE id_peminjaman = ?");
            $updStmt->bind_param("si", $statusBaru, $id);
            $updStmt->execute();
            $updStmt->close();

            if ($statusBaru === "Disetujui") {
                $invUpd = $conn->prepare("UPDATE inventaris SET status_ketersediaan = 'Dipinjam' WHERE id_inventaris = ?");
                $invUpd->bind_param("i", $row["id_inventaris"]);
                $invUpd->execute();
                $invUpd->close();
            }

            $conn->commit();

            jsonResponse([
                "status" => "success",
                "message" => "Pengajuan peminjaman berhasil diubah menjadi $statusBaru.",
                "data" => ["id_peminjaman" => $id, "status_peminjaman" => $statusBaru]
            ], 200);
        } catch (Throwable $e) {
            $conn->rollback();
            jsonResponse([
                "status" => "error",
                "message" => "Gagal memperbarui status peminjaman: " . $e->getMessage()
            ], 500);
        }
        break;

    default:
        jsonResponse(["status" => "error", "message" => "Method tidak diizinkan."], 405);
        break;
}
