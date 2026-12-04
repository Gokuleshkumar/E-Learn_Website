/**
 * AGS Academys - Custom Email Sender CLI
 * Send emails directly from no-reply@agsacademys.online
 *
 * Usage:
 *   node send-mail.js "user@example.com" "Subject here" "Email body message here"
 *
 * Or interactive mode:
 *   node send-mail.js
 */

const readline = require('readline');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const BREVO_API_KEY = (process.env.BREVO_API_KEY || '').trim();
const SENDER_EMAIL = process.env.EMAIL_FROM || 'no-reply@agsacademys.online';
const SENDER_NAME = 'AGS Academys';

if (!BREVO_API_KEY) {
  console.error('\n❌ Error: BREVO_API_KEY is missing from your .env file.');
  process.exit(1);
}

async function sendEmail({ to, subject, message, recipientName = '' }) {
  console.log(`\n⏳ Sending email...`);
  console.log(`• From:    ${SENDER_NAME} <${SENDER_EMAIL}>`);
  console.log(`• To:      ${to}`);
  console.log(`• Subject: ${subject}\n`);

  // Simple clean HTML wrapper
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
    padding: 20px;
    margin: 0;
  }
  .container {
    max-width: 600px;
    margin: 0 auto;
  }
  p {
    margin: 0 0 16px 0;
  }
  .signature {
    margin-top: 32px;
    color: #444444;
  }
</style>
</head>
<body>
<div class="container">
  ${message.split('\n\n').map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('')}
  <div class="signature">
    <p>Best regards,<br>
    <strong>AGS Academys</strong><br>
    <a href="https://agsacademys.online" style="color: #7C3AED; text-decoration: none;">https://agsacademys.online</a></p>
  </div>
</div>
</body>
</html>`;

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': BREVO_API_KEY,
        'Content-Type': 'application/json',
        'accept': 'application/json'
      },
      body: JSON.stringify({
        sender: {
          name: SENDER_NAME,
          email: SENDER_EMAIL
        },
        replyTo: {
          name: SENDER_NAME,
          email: 'agsacademys@gmail.com'
        },
        to: [
          {
            email: to.trim(),
            name: recipientName.trim() || to.split('@')[0]
          }
        ],
        subject: subject.trim(),
        htmlContent: htmlContent,
        textContent: message.trim()
      })
    });

    const data = await response.json();

    if (response.ok) {
      console.log('✅ Email sent successfully!');
      console.log('• Message ID:', data.messageId);
    } else {
      console.error('❌ Failed to send:', data);
    }
  } catch (err) {
    console.error('❌ Network error:', err.message);
  }
}

// Check command line arguments
const args = process.argv.slice(2);

if (args.length >= 3) {
  // Direct CLI mode: node send-mail.js "to@email.com" "Subject" "Message"
  const [to, subject, ...messageParts] = args;
  sendEmail({ to, subject, message: messageParts.join(' ') });
} else {
  // Interactive prompt mode
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log('==============================================');
  console.log('✉️  AGS Academys Custom Email Sender');
  console.log(`• Sender: ${SENDER_EMAIL}`);
  console.log('==============================================\n');

  rl.question('Recipient Email: ', (to) => {
    if (!to || !to.includes('@')) {
      console.log('❌ Invalid email address.');
      rl.close();
      return;
    }

    rl.question('Subject: ', (subject) => {
      if (!subject) {
        console.log('❌ Subject cannot be empty.');
        rl.close();
        return;
      }

      console.log('Enter Message Body (type END on a new line when done):');
      let lines = [];

      rl.on('line', (line) => {
        if (line.trim().toUpperCase() === 'END') {
          rl.close();
          const message = lines.join('\n');
          sendEmail({ to, subject, message });
        } else {
          lines.push(line);
        }
      });
    });
  });
}

