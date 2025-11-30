<?php
// api/api.php
header('Content-Type: application/json');
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

function _json($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

if ($action === 'create' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $player_x = $input['player_x'] ?? 'Player X';
    $player_o = $input['player_o'] ?? 'Player O';
    $winner = $input['winner'] ?? null;
    $moves = $input['moves'] ?? null;
    $notes = $input['notes'] ?? null;

    $stmt = $pdo->prepare("INSERT INTO matches (player_x, player_o, winner, moves, notes) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$player_x, $player_o, $winner, $moves, $notes]);

    _json(['success' => true, 'id' => $pdo->lastInsertId()]);
}

if ($action === 'read' && $method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM matches ORDER BY created_at DESC");
    $rows = $stmt->fetchAll();
    _json($rows);
}

if ($action === 'read_one' && $method === 'GET') {
    $id = intval($_GET['id'] ?? 0);
    $stmt = $pdo->prepare("SELECT * FROM matches WHERE id = ?");
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    _json($row ?: []);
}

if ($action === 'update' && $method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = intval($input['id'] ?? 0);
    $notes = $input['notes'] ?? null;
    $winner = $input['winner'] ?? null;

    $stmt = $pdo->prepare("UPDATE matches SET winner = ?, notes = ? WHERE id = ?");
    $stmt->execute([$winner, $notes, $id]);
    _json(['success' => true]);
}

if ($action === 'delete' && $method === 'DELETE') {
    $id = intval($_GET['id'] ?? 0);
    $stmt = $pdo->prepare("DELETE FROM matches WHERE id = ?");
    $stmt->execute([$id]);
    _json(['success' => true]);
}

_json(['error' => 'Invalid action or method'], 400);
