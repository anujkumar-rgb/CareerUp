// Nodemailer email alert engine: uses SMTP when configured in .env, or local jsonTransport + MongoDB MailLog.
import nodemailer from 'nodemailer';
import { MailLog, User } from '../models/index.js';
import { newId } from './util.js';

const hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : nodemailer.createTransport({ jsonTransport: true });

export async function sendAlertEmail(userId, subject, text) {
  try {
    const user = await User.findById(userId).select('email name').lean();
    if (!user?.email) return;
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'CareerUp Launchpad <alerts@careerup.dev>',
      to: user.email,
      subject,
      text: `Hi ${user.name},\n\n${text}\n\nâ€” CareerUp Launchpad`,
    });
    await MailLog.create({
      _id: newId('mail'),
      userId,
      to: user.email,
      subject,
      text,
      transport: hasSmtp ? 'smtp' : 'local-preview',
    });
  } catch {
    // Email alerts are best-effort and must never fail primary API writes.
  }
}
