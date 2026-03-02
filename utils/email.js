const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false,
  auth: process.env.SMTP_USER ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  } : undefined,
});

async function sendEmail({ to, subject, text, html }) {
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@asset-system.com',
      to,
      subject,
      text: text || html?.replace(/<[^>]*>/g, ''),
      html,
    });
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error('Email send error:', err.message);
    return { success: false, error: err.message };
  }
}

async function notifyAssetDelivered(userEmail, userName, assetName) {
  return sendEmail({
    to: userEmail,
    subject: 'Asset Delivered - Asset Management System',
    html: `
      <p>Hello ${userName},</p>
      <p>Your asset <strong>${assetName}</strong> has been delivered.</p>
      <p>Please log in to confirm receipt.</p>
    `,
  });
}

async function notifyAssetReturned(userEmail, userName, assetName) {
  return sendEmail({
    to: userEmail,
    subject: 'Asset Return Confirmed - Asset Management System',
    html: `
      <p>Hello ${userName},</p>
      <p>Your return of <strong>${assetName}</strong> has been processed.</p>
    `,
  });
}

module.exports = { sendEmail, notifyAssetDelivered, notifyAssetReturned };
