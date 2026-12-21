<?php
// Receives the contact form and emails it to Saroj. Responds with JSON.
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false]);
    exit;
}

// Bots fill the hidden field; pretend it worked.
if (!empty($_POST['company'])) {
    echo json_encode(['ok' => true]);
    exit;
}

function field($key, $max = 2000) {
    $value = isset($_POST[$key]) ? $_POST[$key] : '';
    if (is_array($value)) $value = implode(', ', $value);
    $value = trim(str_replace(["\r", "\0"], '', (string) $value));
    return mb_substr($value, 0, $max);
}

$name = field('name', 120);
$email = field('email', 200);
$services = isset($_POST['services']) && is_array($_POST['services'])
    ? implode(', ', array_map(function ($s) { return mb_substr(trim((string) $s), 0, 60); }, $_POST['services']))
    : field('services', 300);

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['ok' => false]);
    exit;
}

$lines = [
    'Name: ' . $name,
    'Email: ' . $email,
    'Services: ' . ($services !== '' ? $services : '-'),
    'Budget: ' . (field('budget', 60) ?: '-'),
    'Website: ' . (field('website', 300) ?: '-'),
    'Heard about me: ' . (field('source', 80) ?: '-'),
    '',
    field('notes', 5000),
];

$to = 'info@sarojbc.com';
$subject = 'New project enquiry from ' . preg_replace('/[\n\r]+/', ' ', $name);
$headers = [
    'From: sarojbc.com <no-reply@sarojbc.com>',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=utf-8',
];

$sent = mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', implode("\n", $lines), implode("\r\n", $headers));

// Also add the enquiry to the Google Sheet. The web app URL and shared secret
// live in sheets-config.php one folder above the site, outside the repo, so a
// deploy never overwrites them and they are never served.
$saved = false;
$config_file = dirname(__DIR__) . '/sheets-config.php';
if (is_file($config_file) && function_exists('curl_init')) {
    $config = include $config_file;
    if (!empty($config['url']) && !empty($config['secret'])) {
        $payload = json_encode([
            'secret' => $config['secret'],
            'name' => $name,
            'email' => $email,
            'services' => $services,
            'budget' => field('budget', 60),
            'website' => field('website', 300),
            'source' => field('source', 80),
            'notes' => field('notes', 5000),
        ]);
        $ch = curl_init($config['url']);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true, // Apps Script answers through a redirect.
            CURLOPT_TIMEOUT => 10,
        ]);
        $body = curl_exec($ch);
        curl_close($ch);
        $result = json_decode((string) $body, true);
        $saved = !empty($result['ok']);
    }
}

$ok = $sent || $saved;
if (!$ok) http_response_code(502);
echo json_encode(['ok' => $ok]);
