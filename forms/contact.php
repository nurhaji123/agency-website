<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require '../../website/assets/php/PHPMailer/PHPMailer.php';
require '../../website/assets/php/PHPMailer/SMTP.php';
require '../../website/assets/php/PHPMailer/Exception.php';
require __DIR__ . '/config.php';

header('Content-Type: application/json');

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['success' => false, 'message' => 'Method not allowed']);
  exit;
}

// Grab & sanitise fields
$name    = strip_tags(trim($_POST['name']    ?? ''));
$email   = filter_var(trim($_POST['email']   ?? ''), FILTER_SANITIZE_EMAIL);
$phone   = strip_tags(trim($_POST['phone']   ?? ''));
$company = strip_tags(trim($_POST['company'] ?? ''));
$message = strip_tags(trim($_POST['message'] ?? ''));

// Validate required fields
if (empty($name) || empty($message) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
  http_response_code(400);
  echo json_encode(['success' => false, 'message' => 'Please fill in all fields correctly.']);
  exit;
}

$mail = new PHPMailer(true);

try {
  // SMTP config
  $mail->isSMTP();
  $mail->Host       = SMTP_HOST;
  $mail->SMTPAuth   = true;
  $mail->Username   = SMTP_USERNAME;
  $mail->Password   = SMTP_PASSWORD;
  $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
  $mail->Port       = SMTP_PORT;

  // Headers
  $mail->setFrom('littleyodalondon@gmail.com', 'Little Yoda Website');
  $mail->addAddress('littleyodalondon@gmail.com');
  $mail->addReplyTo($email, $name);

  // Content
  $mail->Subject = "New enquiry from $name — Little Yoda";
  $mail->Body    =
    "Name:    $name\n" .
    "Email:   $email\n" .
    "Phone:   $phone\n" .
    "Company: $company\n\n" .
    "Message:\n$message";

  $mail->send();
  echo json_encode(['success' => true]);

} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(['success' => false, 'message' => 'Message could not be sent. Please try again later.']);
}
