const nodemailer = require('nodemailer');

async function sendEmail({ to, subject, html, text }) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    console.log(`[Email Service - Dev Preview] To: ${to} | Subject: ${subject}`);
    return { delivered: false, previewLogged: true };
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: { user, pass },
  });

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'VIVAAH VISTA <concierge@vivaahvista.in>',
    to,
    subject,
    text,
    html,
  });

  return { delivered: true, messageId: info.messageId };
}

module.exports = { sendEmail };
