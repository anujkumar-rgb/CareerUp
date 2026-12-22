// Pure TypeScript Certificate QR generation + high-res PNG & landscape vector PDF exporters.
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { Certificate, CertificateTheme } from '@/data/types';

export type QrMode = 'url' | 'details';

interface ThemePalette {
  name: string;
  bg: string;
  panel: string;
  borderOuter: string;
  borderInner: string;
  accent: string;
  accentSoft: string;
  titleText: string;
  bodyText: string;
  mutedText: string;
  badgeBg: string;
  badgeText: string;
}

export const CERT_THEMES: Record<CertificateTheme, ThemePalette> = {
  emerald: {
    name: 'Emerald Executive',
    bg: '#f7fbf9',
    panel: '#ffffff',
    borderOuter: '#064e3b',
    borderInner: '#10b981',
    accent: '#059669',
    accentSoft: '#d1fae5',
    titleText: '#064e3b',
    bodyText: '#0f172a',
    mutedText: '#475569',
    badgeBg: '#ecfdf5',
    badgeText: '#065f46',
  },
  obsidian: {
    name: 'Obsidian Gold',
    bg: '#0b1120',
    panel: '#111827',
    borderOuter: '#d97706',
    borderInner: '#f59e0b',
    accent: '#f59e0b',
    accentSoft: '#451a03',
    titleText: '#fef3c7',
    bodyText: '#f8fafc',
    mutedText: '#94a3b8',
    badgeBg: '#1e293b',
    badgeText: '#fcd34d',
  },
  violet: {
    name: 'Royal Violet',
    bg: '#f8f7ff',
    panel: '#ffffff',
    borderOuter: '#312e81',
    borderInner: '#7c3aed',
    accent: '#6d28d9',
    accentSoft: '#ede9fe',
    titleText: '#2e1065',
    bodyText: '#0f172a',
    mutedText: '#475569',
    badgeBg: '#f5f3ff',
    badgeText: '#5b21b6',
  },
};

export function formatCertDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function buildVerifyUrl(certId: string, origin?: string) {
  const base = (origin || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000')).replace(/\/+$/, '');
  return `${base}/verify/${encodeURIComponent(certId)}`;
}

/** Builds either a scannable live verification URL or a self-contained offline student detail payload. */
export function buildQrPayload(cert: Certificate, verifyUrl: string, mode: QrMode) {
  if (mode === 'url') return verifyUrl;
  return [
    'CAREERUP VERIFIED CERTIFICATE',
    `ID: ${cert.id}`,
    `Student: ${cert.recipientName}`,
    cert.college ? `College: ${cert.college}` : '',
    cert.degree ? `Degree: ${cert.degree} (Class of ${cert.gradYear})` : '',
    `Field: ${cert.field} (${cert.category})`,
    `Score: ${cert.score}% Verified Readiness`,
    cert.skillsVerified.length ? `Skills: ${cert.skillsVerified.join(', ')}` : '',
    `Projects: ${cert.projectsCount} Â· Badges: ${cert.badgesCount}`,
    `Issued: ${formatCertDate(cert.issuedAt)}`,
    `Verify: ${verifyUrl}`,
  ].filter(Boolean).join('\n');
}

export async function generateQrDataUrl(payload: string, width = 320): Promise<string> {
  return QRCode.toDataURL(payload, {
    width,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#0f172a', light: '#ffffff' },
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Generates and downloads a print-ready landscape A4 vector PDF with the real scannable QR code embedded. */
export function downloadCertificatePdf(cert: Certificate, qrDataUrl: string, verifyUrl: string) {
  const pal = CERT_THEMES[cert.theme] ?? CERT_THEMES.emerald;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth(); // 841.89
  const H = doc.internal.pageSize.getHeight(); // 595.28

  // Background
  doc.setFillColor(...hexToRgb(pal.bg));
  doc.rect(0, 0, W, H, 'F');

  // Outer & inner decorative borders
  doc.setDrawColor(...hexToRgb(pal.borderOuter));
  doc.setLineWidth(4);
  doc.rect(24, 24, W - 48, H - 48);

  doc.setDrawColor(...hexToRgb(pal.borderInner));
  doc.setLineWidth(1.2);
  doc.rect(34, 34, W - 68, H - 68);

  // Corner accent bars
  doc.setFillColor(...hexToRgb(pal.accent));
  doc.rect(24, 24, 60, 8, 'F');
  doc.rect(W - 84, 24, 60, 8, 'F');
  doc.rect(24, H - 32, 60, 8, 'F');
  doc.rect(W - 84, H - 32, 60, 8, 'F');

  // Top Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...hexToRgb(pal.accent));
  doc.text('CAREERUP LAUNCHPAD  â€¢  OFFICIAL VERIFIED CREDENTIAL', 58, 76);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...hexToRgb(pal.mutedText));
  doc.text(`Credential ID: ${cert.id}`, W - 58, 76, { align: 'right' });

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(...hexToRgb(pal.titleText));
  doc.text('CERTIFICATE OF ACHIEVEMENT', 58, 122);

  doc.setDrawColor(...hexToRgb(pal.accent));
  doc.setLineWidth(2);
  doc.line(58, 136, 260, 136);

  // Recipient block
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(...hexToRgb(pal.mutedText));
  doc.text('This proudly certifies that', 58, 174);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(...hexToRgb(pal.bodyText));
  doc.text(cert.recipientName, 58, 218);

  const subLine = [cert.college, cert.degree ? `${cert.degree} (Class of ${cert.gradYear})` : '', cert.headline]
    .filter(Boolean)
    .join('  â€¢  ');
  if (subLine) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(...hexToRgb(pal.mutedText));
    doc.text(doc.splitTextToSize(subLine, 540)[0] ?? subLine, 58, 242);
  }

  // Required Field highlight
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(...hexToRgb(pal.mutedText));
  doc.text(`has demonstrated verified technical proficiency in the required field of`, 58, 282);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(...hexToRgb(pal.accent));
  doc.text(cert.field, 58, 316);

  // Metrics & Category
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...hexToRgb(pal.bodyText));
  doc.text(
    `Track: ${cert.category}   |   Verified Readiness: ${cert.score}%   |   Shipped Projects: ${cert.projectsCount}   |   Badges: ${cert.badgesCount}`,
    58,
    346,
  );

  // Skills list
  if (cert.skillsVerified.length) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...hexToRgb(pal.mutedText));
    doc.text('VERIFIED SKILLS:', 58, 382);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(...hexToRgb(pal.bodyText));
    const skillsText = doc.splitTextToSize(cert.skillsVerified.join('  â€¢  '), 510);
    doc.text(skillsText.slice(0, 2), 58, 400);
  }

  // Bottom Signature & Issue Date
  doc.setDrawColor(...hexToRgb(pal.mutedText));
  doc.setLineWidth(0.75);
  doc.line(58, 496, 238, 496);
  doc.line(278, 496, 448, 496);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...hexToRgb(pal.bodyText));
  doc.text(cert.issuer || 'CareerUp Launchpad Authority', 58, 488);
  doc.text(formatCertDate(cert.issuedAt), 278, 488);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...hexToRgb(pal.mutedText));
  doc.text('Authorized Issuing Board', 58, 512);
  doc.text('Date of Issuance', 278, 512);

  // Right-side QR Verification Box
  const qrBoxX = W - 216;
  const qrBoxY = 326;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...hexToRgb(pal.borderInner));
  doc.setLineWidth(1.5);
  doc.roundedRect(qrBoxX, qrBoxY, 158, 198, 10, 10, 'FD');

  doc.addImage(qrDataUrl, 'PNG', qrBoxX + 14, qrBoxY + 14, 130, 130);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('SCAN FOR STUDENT DETAILS', qrBoxX + 79, qrBoxY + 162, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(cert.id, qrBoxX + 79, qrBoxY + 176, { align: 'center' });
  doc.text('MongoDB Verified Record', qrBoxX + 79, qrBoxY + 188, { align: 'center' });

  // Footer verify URL
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...hexToRgb(pal.mutedText));
  doc.text(`Verify authenticity online: ${verifyUrl}`, 58, H - 46);

  const safeName = `${cert.recipientName}_${cert.field}`.replace(/[^a-z0-9]+/gi, '_');
  doc.save(`${safeName}_Certificate.pdf`);
}

/** Generates and downloads a crisp 1600x1130 high-DPI PNG image with the embedded scannable QR code. */
export async function downloadCertificatePng(cert: Certificate, qrDataUrl: string, verifyUrl: string): Promise<void> {
  const pal = CERT_THEMES[cert.theme] ?? CERT_THEMES.emerald;
  const W = 1600;
  const H = 1130;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, W, H);

  // Outer & inner frames
  ctx.strokeStyle = pal.borderOuter;
  ctx.lineWidth = 8;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  ctx.strokeStyle = pal.borderInner;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(62, 62, W - 124, H - 124);

  // Corner ribbons
  ctx.fillStyle = pal.accent;
  ctx.fillRect(42, 42, 130, 14);
  ctx.fillRect(W - 172, 42, 130, 14);
  ctx.fillRect(42, H - 56, 130, 14);
  ctx.fillRect(W - 172, H - 56, 130, 14);

  // Header
  ctx.font = '700 21px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = pal.accent;
  ctx.fillText('CAREERUP LAUNCHPAD  â€¢  OFFICIAL VERIFIED CREDENTIAL', 110, 142);

  ctx.textAlign = 'right';
  ctx.font = '600 18px "Consolas", monospace';
  ctx.fillStyle = pal.mutedText;
  ctx.fillText(`CREDENTIAL ID: ${cert.id}`, W - 110, 142);
  ctx.textAlign = 'left';

  // Main Title
  ctx.font = '800 54px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = pal.titleText;
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 110, 228);

  ctx.fillStyle = pal.accent;
  ctx.fillRect(110, 250, 380, 5);

  // Recipient
  ctx.font = '400 23px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = pal.mutedText;
  ctx.fillText('This proudly certifies that', 110, 326);

  ctx.font = '800 66px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = pal.bodyText;
  ctx.fillText(cert.recipientName, 110, 410);

  const sub = [cert.college, cert.degree ? `${cert.degree} (Class of ${cert.gradYear})` : '', cert.headline].filter(Boolean).join('  â€¢  ');
  if (sub) {
    ctx.font = '500 21px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = pal.mutedText;
    ctx.fillText(sub.slice(0, 86), 110, 456);
  }

  // Required field
  ctx.font = '400 23px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = pal.mutedText;
  ctx.fillText('has demonstrated verified technical proficiency in the required field of', 110, 530);

  ctx.font = '800 48px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = pal.accent;
  ctx.fillText(cert.field, 110, 594);

  // Stats strip
  ctx.font = '700 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = pal.bodyText;
  ctx.fillText(
    `Track: ${cert.category}   |   Readiness: ${cert.score}%   |   Projects: ${cert.projectsCount}   |   Badges: ${cert.badgesCount}`,
    110,
    648,
  );

  // Skill pills
  let px = 110;
  let py = 690;
  ctx.font = '600 18px "Segoe UI", system-ui, sans-serif';
  for (const sk of cert.skillsVerified.slice(0, 8)) {
    const w = ctx.measureText(sk).width + 32;
    if (px + w > 1060) {
      px = 110;
      py += 46;
    }
    ctx.fillStyle = pal.badgeBg;
    ctx.strokeStyle = pal.borderInner;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(px, py, w, 34, 17);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.badgeText;
    ctx.fillText(sk, px + 16, py + 23);
    px += w + 12;
  }

  // Signature lines
  ctx.strokeStyle = pal.mutedText;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(110, 944);
  ctx.lineTo(440, 944);
  ctx.moveTo(500, 944);
  ctx.lineTo(790, 944);
  ctx.stroke();

  ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = pal.bodyText;
  ctx.fillText(cert.issuer || 'CareerUp Launchpad Authority', 110, 930);
  ctx.fillText(formatCertDate(cert.issuedAt), 500, 930);

  ctx.font = '500 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = pal.mutedText;
  ctx.fillText('Authorized Issuing Board', 110, 972);
  ctx.fillText('Date of Issuance', 500, 972);

  // QR Box on the right
  const qx = W - 404;
  const qy = 602;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = pal.borderInner;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(qx, qy, 294, 384, 20);
  ctx.fill();
  ctx.stroke();

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('QR image failed to load'));
    img.src = qrDataUrl;
  });
  ctx.drawImage(img, qx + 22, qy + 22, 250, 250);

  ctx.textAlign = 'center';
  ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText('SCAN FOR STUDENT DETAILS', qx + 147, qy + 306);

  ctx.font = '600 15px "Consolas", monospace';
  ctx.fillStyle = '#475569';
  ctx.fillText(cert.id, qx + 147, qy + 334);

  ctx.font = '500 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#059669';
  ctx.fillText('MongoDB Verified Credential', qx + 147, qy + 360);
  ctx.textAlign = 'left';

  // Footer verification URL
  ctx.font = '500 15px "Consolas", monospace';
  ctx.fillStyle = pal.mutedText;
  ctx.fillText(`Verify online: ${verifyUrl}`, 110, H - 84);

  const link = document.createElement('a');
  const safeName = `${cert.recipientName}_${cert.field}`.replace(/[^a-z0-9]+/gi, '_');
  link.download = `${safeName}_Certificate.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
