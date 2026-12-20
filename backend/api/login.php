<?php

require_once __DIR__ . "/../helper.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    jsonResponse(["status" => "error", "message" => "Method tidak diizinkan."], 405);
}

$body = getRequestBody();
$username = trim($body["username"] ?? "");
$password = (string) ($body["password"] ?? "");

if ($username === "admin" && $password === "admin123") {
    jsonResponse([
        "status" => "success",
        "message" => "Login admin berhasil.",
        "data" => [
            "username" => "admin",
            "role" => "Admin Laboratorium"
        ]
    ], 200);
}

jsonResponse([
    "status" => "error",
    "message" => "Username atau password salah."
], 401);
