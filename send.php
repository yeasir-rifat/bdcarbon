<?php
/*
 * Form handler for bdcarbon.net (runs on Hostinger PHP).
 * Every form on index.html posts here; the message is emailed to $TO.
 *
 * SET THESE TWO VALUES BEFORE UPLOADING:
 *   $TO   - the inbox that should receive enquiries
 *   $FROM - an address on your own domain (create it in Hostinger > Emails),
 *           otherwise many mail servers will mark the message as spam.
 */
$TO   = 'hello@bdcarbon.net';
$FROM = 'no-reply@bdcarbon.net';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function reply($ok, $msg, $code = 200) {
  http_response_code($code);
  echo json_encode(array('ok' => $ok, 'message' => $msg));
  exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') reply(false, 'Method not allowed.', 405);

// Only accept posts from our own site.
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
if ($origin !== '' && !preg_match('#^https?://(www\.)?bdcarbon\.net$#i', $origin)
    && !preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#i', $origin)) {
  reply(false, 'Forbidden.', 403);
}

// Honeypot: real visitors never fill this hidden field.
if (!empty($_POST['website'])) reply(true, 'Thank you.');

// Simple rate limit: one message per 20 seconds per visitor session.
session_start();
if (isset($_SESSION['bcn_last']) && time() - $_SESSION['bcn_last'] < 20) {
  reply(false, 'Please wait a few seconds before sending again.', 429);
}

$formName = isset($_POST['_form']) ? trim(strip_tags($_POST['_form'])) : 'Website form';
$formName = substr(preg_replace('/[\r\n]+/', ' ', $formName), 0, 120);

$lines = array();
$replyTo = '';
$total = 0;
foreach ($_POST as $key => $value) {
  if ($key === 'website' || $key === '_form' || is_array($value)) continue;
  $value = trim($value);
  if ($value === '') continue;
  $value = substr($value, 0, 5000);
  $total += strlen($value);
  // The page sends each field under its visible label; PHP turns spaces into "_".
  $label = substr(trim(str_replace('_', ' ', strip_tags($key))), 0, 200);
  $lines[] = $label . ":\n" . $value . "\n";
  if ($replyTo === '' && stripos($key, 'email') !== false && filter_var($value, FILTER_VALIDATE_EMAIL)) {
    $replyTo = $value;
  }
}
if (!$lines) reply(false, 'The form was empty.', 400);
if ($total > 20000) reply(false, 'The message is too long.', 400);

$body  = "New submission from bdcarbon.net\n";
$body .= "Form: " . $formName . "\n";
$body .= "Sent: " . gmdate('Y-m-d H:i') . " UTC\n";
$body .= str_repeat('-', 40) . "\n\n";
$body .= implode("\n", $lines);

$subject = '=?UTF-8?B?' . base64_encode('[BCN website] ' . $formName) . '?=';
$headers  = "From: Bangladesh Carbon Network <" . $FROM . ">\r\n";
if ($replyTo !== '') $headers .= "Reply-To: " . $replyTo . "\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

if (!mail($TO, $subject, $body, $headers, '-f' . $FROM)) {
  reply(false, 'Sorry, your message could not be sent. Please email us directly.', 500);
}
$_SESSION['bcn_last'] = time();
reply(true, 'Thank you.');
