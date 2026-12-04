require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });

async function sendEmailToDhatchin() {
  const apiKey = (process.env.BREVO_API_KEY || '').trim();
  const senderEmail = process.env.EMAIL_FROM || 'no-reply@agsacademys.online';
  const recipientEmail = 'dhatchinbalaji@gmail.com';
  const recipientName = 'Dhatchin Spark';

  const subject = 'Shortlisted for BDE at AGS Academys';

  const htmlContent = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 15px;
    line-height: 1.6;
    color: #222222;
    background-color: #ffffff;
    margin: 0;
    padding: 20px;
  }
  .container {
    max-width: 600px;
    margin: 0 auto;
  }
  p {
    margin: 0 0 16px 0;
  }
  ul {
    margin: 0 0 20px 0;
    padding-left: 20px;
  }
  li {
    margin-bottom: 6px;
  }
  .meet-link {
    color: #1a73e8;
    text-decoration: underline;
  }
  .signature {
    margin-top: 32px;
    color: #444444;
  }
</style>
</head>
<body>
<div class="container">
  <p>Dear Dhatchin Spark,</p>

  <p>Thank you for your interest in career opportunities with AGS Academys.</p>

  <p>Following a review of your application, we are pleased to inform you that your profile has been shortlisted for the Business Development Executive role.</p>

  <p>We would like to invite you for an interview to discuss your background, experience, and the responsibilities of the role in detail.</p>

  <p><strong>Interview Details:</strong></p>
  <ul>
    <li><strong>Role:</strong> Business Development Executive</li>
    <li><strong>Date & Time:</strong> Thursday, 19 November · 5:00 – 6:30pm</li>
    <li><strong>Time zone:</strong> Asia/Kolkata</li>
    <li><strong>Google Meet joining info:</strong><br>
      Video call link: <a href="https://meet.google.com/zpo-detd-pdt" class="meet-link" target="_blank">https://meet.google.com/zpo-detd-pdt</a>
    </li>
  </ul>

  <p>Please reply directly to this email to confirm your availability for the scheduled time. If you need any adjustments or have any questions in advance, please let us know.</p>

  <p>We look forward to speaking with you.</p>

  <div class="signature">
    <p>Best regards,<br>
    <strong>HR & Talent Acquisition Team</strong><br>
    AGS Academys</p>
  </div>
</div>
</body>
</html>`;

  const textContent = `Dear Dhatchin Spark,

Thank you for your interest in career opportunities with AGS Academys.

Following a review of your application, we are pleased to inform you that your profile has been shortlisted for the Business Development Executive role.

We would like to invite you for an interview to discuss your background, experience, and the responsibilities of the role in detail.

Interview Details:
Role: Business Development Executive
Date & Time: Thursday, 19 November · 5:00 – 6:30pm
Time zone: Asia/Kolkata
Google Meet joining info:
Video call link: https://meet.google.com/zpo-detd-pdt

Please reply directly to this email to confirm your availability for the scheduled time. If you need any adjustments or have any questions in advance, please let us know.

We look forward to speaking with you.

Best regards,
HR & Talent Acquisition Team
AGS Academys`;

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      'accept': 'application/json'
    },
    body: JSON.stringify({
      sender: {
        name: 'AGS Academys HR',
        email: senderEmail
      },
      replyTo: {
        name: 'AGS Academys HR',
        email: 'agsacademys@gmail.com'
      },
      to: [
        {
          email: recipientEmail,
          name: recipientName
        }
      ],
      subject: subject,
      htmlContent: htmlContent,
      textContent: textContent
    })
  });

  const data = await response.json();
  console.log('Status:', response.status);
  console.log('Response:', JSON.stringify(data));
}

sendEmailToDhatchin();
