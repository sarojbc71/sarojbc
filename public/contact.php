<?php
// Receives the contact form, emails it to Saroj and adds it to the leads
// Google Sheet. Responds with JSON.
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');
header_remove('X-Powered-By');

function reply($ok, $status = 200) {
    http_response_code($status);
    echo json_encode(['ok' => $ok]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    reply(false, 405);
}

// Only accept posts made from this site's own pages.
$origin = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
$host = strtolower((string) parse_url($origin, PHP_URL_HOST));
if (!in_array($host, ['sarojbc.com', 'www.sarojbc.com'], true)) {
    reply(false, 403);
}

// Refuse oversized posts before reading them.
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) {
    reply(false, 413);
}

// Bots fill the hidden field or send the form far faster than a person can;
// pretend it worked so they learn nothing.
$elapsed = (int) ($_POST['elapsed'] ?? 0);
if (!empty($_POST['company']) || $elapsed < 3000) {
    reply(true);
}

// At most 5 enquiries per visitor every 10 minutes. Counts live outside the
// public folder, keyed by a hash of the IP address, never the address itself.
$dir = dirname(__DIR__) . '/.contact-rate';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
if (is_dir($dir)) {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $file = $dir . '/' . hash('sha256', 'sarojbc|' . $ip) . '.json';
    $now = time();
    $hits = is_file($file) ? json_decode((string) @file_get_contents($file), true) : [];
    $hits = array_values(array_filter(is_array($hits) ? $hits : [], function ($t) use ($now) {
        return is_int($t) && $t > $now - 600;
    }));
    if (count($hits) >= 5) {
        header('Retry-After: 600');
        reply(false, 429);
    }
    $hits[] = $now;
    @file_put_contents($file, json_encode($hits), LOCK_EX);
    // Now and then, forget visitors not seen for a day.
    if (mt_rand(1, 50) === 1) {
        foreach ((array) glob($dir . '/*.json') as $old) {
            if (@filemtime($old) < $now - 86400) @unlink($old);
        }
    }
}

function field($key, $max = 2000) {
    $value = $_POST[$key] ?? '';
    if (is_array($value)) return '';
    // Drop control characters except line breaks and tabs.
    $value = preg_replace('/[^\P{C}\n\t]/u', '', str_replace("\r", '', (string) $value)) ?? '';
    return mb_substr(trim($value), 0, $max);
}

// Fixed choices must be one of the options the form offers.
function choice($key, $allowed) {
    $value = field($key, 100);
    return in_array($value, $allowed, true) ? $value : '';
}

$service_options = ['Website design', 'Webflow development', 'Website audit', 'Branding', 'Social media design'];
$budget_options = ['Under $2,000', '$2,000 – $5,000', '$5,000 – $10,000', '$10,000+'];
$source_options = ['Google search', 'LinkedIn', 'Instagram', 'Upwork', 'Fiverr', 'A friend or client', 'Somewhere else'];

$name = preg_replace('/\s+/u', ' ', field('name', 120));
$email = field('email', 200);
$picked = isset($_POST['services']) && is_array($_POST['services']) ? $_POST['services'] : [];
$services = implode(', ', array_values(array_intersect($service_options, array_map('strval', $picked))));
$budget = choice('budget', $budget_options);
$source = choice('source', $source_options);
$website = field('website', 300);
if ($website !== '' && !preg_match('~^https?://~i', $website)) $website = 'https://' . $website;
if ($website !== '' && !filter_var($website, FILTER_VALIDATE_URL)) $website = '';
$notes = field('notes', 5000);

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $email)) {
    reply(false, 422);
}

$lines = [
    'Name: ' . $name,
    'Email: ' . $email,
    'Services: ' . ($services !== '' ? $services : '-'),
    'Budget: ' . ($budget ?: '-'),
    'Website: ' . ($website ?: '-'),
    'Heard about me: ' . ($source ?: '-'),
    '',
    $notes,
];

$to = 'info@sarojbc.com';
$subject = 'New project enquiry from ' . $name;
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
        $ch = curl_init($config['url']);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode([
                'secret' => $config['secret'],
                'name' => $name,
                'email' => $email,
                'services' => $services,
                'budget' => $budget,
                'website' => $website,
                'source' => $source,
                'notes' => $notes,
            ]),
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true, // Apps Script answers through a redirect.
            CURLOPT_MAXREDIRS => 3,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
            CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS,
            CURLOPT_TIMEOUT => 10,
        ]);
        $result = json_decode((string) curl_exec($ch), true);
        curl_close($ch);
        $saved = !empty($result['ok']);
    }
}

$ok = $sent || $saved;
reply($ok, $ok ? 200 : 502);
