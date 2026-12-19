<?php

$DB_HOST = "127.0.0.1";
$DB_PORT = 3306;
$DB_USER = "root";
$DB_PASS = "";
$DB_NAME = "db_lab_inventaris";

mysqli_report(MYSQLI_REPORT_OFF);

$conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME, $DB_PORT);

if ($conn->connect_error) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode([
        "status" => "error",
        "message" => "Koneksi database gagal: " . $conn->connect_error
    ]);
    exit;
}

if (!$conn->set_charset("utf8mb4")) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode([
        "status" => "error",
        "message" => "Gagal mengatur charset utf8mb4: " . $conn->error
    ]);
    exit;
}
