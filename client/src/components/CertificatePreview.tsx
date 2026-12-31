// Official CareerUp Verified QR Certificate with interactive 3D pointer-tracking tilt & holographic foil shimmer.
import { useState } from 'react';
import { Award, CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';
import type { Certificate } from '@/data/types';
import { CERT_THEMES, formatCertDate } from '@/lib/certificate';

interface Props {
  cert: Certificate;
  qrDataUrl: string;
  verifyUrl: string;
  qrCaption?: string;
}

export default function CertificatePreview({ cert, qrDataUrl, verifyUrl, qrCaption = 'Scan for Student Details' }: Props) {
  const pal = CERT_THEMES[cert.theme] ?? CERT_THEMES.emerald;
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const onMouseLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  return (
    <div
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="relative overflow-hidden rounded-2xl p-4 shadow-lg transition-[transform,box-shadow] duration-200 ease-out will-change-transform sm:p-7"
      style={{
        backgroundColor: pal.bg,
        border: `3px solid ${pal.borderOuter}`,
        color: pal.bodyText,
        transform: tilt.active
          ? `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-2px)`
          : 'perspective(1200px) rotateX(0deg) rotateY(0deg)',
        boxShadow: tilt.active
          ? '0 24px 54px -22px rgba(16, 185, 129, 0.35), 0 10px 24px -10px rgba(0, 0, 0, 0.25)'
          : undefined,
      }}
    >
      {/* Interactive Holographic Foil Shimmer Overlay (tracks pointer coordinates) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 0.55 : 0,
          background: `
            radial-gradient(420px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.45), transparent 55%),
            linear-gradient(${115 + (tilt.gx - 50) * 0.6}deg, transparent 15%, rgba(52, 211, 153, 0.22) 38%, rgba(56, 189, 248, 0.24) 50%, rgba(251, 191, 36, 0.22) 62%, transparent 85%)
          `,
          mixBlendMode: 'soft-light',
        }}
      />

      {/* Inner ornate border */}
      <div
        className="relative z-10 flex flex-col gap-5 rounded-xl p-5 sm:p-7"
        style={{ border: `1.5px solid ${pal.borderInner}` }}
      >
        {/* Decorative top accent stripe */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: `${pal.borderInner}55` }}>
          <div className="flex items-center gap-2">
            <span
              className="flex size-8 items-center justify-center rounded-lg text-white"
              style={{ backgroundColor: pal.accent }}
            >
              <Award className="size-4" />
            </span>
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] uppercase" style={{ color: pal.accent }}>
                CareerUp Launchpad · Official Credential
              </p>
              <p className="text-[11px]" style={{ color: pal.mutedText }}>
                Cryptographically Indexed in MongoDB
              </p>
            </div>
          </div>
          <div className="text-right font-mono text-[11px]" style={{ color: pal.mutedText }}>
            <p className="font-semibold" style={{ color: pal.bodyText }}>{cert.id}</p>
            <p className="inline-flex items-center gap-1" style={{ color: pal.accent }}>
              <ShieldCheck className="size-3.5" /> Verified Authentic
            </p>
          </div>
        </div>

        {/* Main body + right QR verification block */}
        <div className="grid gap-6 md:grid-cols-[1fr_176px] md:items-end">
          <div className="flex flex-col gap-3">
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl" style={{ color: pal.titleText }}>
              CERTIFICATE OF ACHIEVEMENT
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: pal.mutedText }}>
              This proudly certifies that
            </p>
            <div>
              <p className="text-2xl font-extrabold tracking-tight sm:text-3xl" style={{ color: pal.bodyText }}>
                {cert.recipientName}
              </p>
              <p className="mt-0.5 text-xs sm:text-sm" style={{ color: pal.mutedText }}>
                {[cert.college, cert.degree ? `${cert.degree} (Class of ${cert.gradYear})` : '', cert.headline]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>

            <div className="pt-1">
              <p className="text-xs sm:text-sm" style={{ color: pal.mutedText }}>
                has demonstrated verified technical proficiency in the required field of
              </p>
              <p className="mt-1 text-xl font-extrabold sm:text-2xl" style={{ color: pal.accent }}>
                {cert.field}
              </p>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5"
                  style={{ backgroundColor: pal.badgeBg, color: pal.badgeText, border: `1px solid ${pal.borderInner}66` }}
                >
                  <CheckCircle2 className="size-3" /> {cert.category}
                </span>
                <span
                  className="rounded-full px-2.5 py-0.5"
                  style={{ backgroundColor: pal.badgeBg, color: pal.badgeText, border: `1px solid ${pal.borderInner}66` }}
                >
                  Verified Score: {cert.score}%
                </span>
                <span
                  className="rounded-full px-2.5 py-0.5"
                  style={{ backgroundColor: pal.badgeBg, color: pal.badgeText, border: `1px solid ${pal.borderInner}66` }}
                >
                  {cert.projectsCount} Projects · {cert.badgesCount} Badges
                </span>
              </div>
            </div>

            {cert.skillsVerified.length > 0 && (
              <div className="pt-1">
                <p className="mb-1.5 text-[10px] font-bold tracking-wider uppercase" style={{ color: pal.mutedText }}>
                  Verified Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {cert.skillsVerified.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-md px-2 py-0.5 text-xs font-medium"
                      style={{ backgroundColor: pal.badgeBg, color: pal.badgeText, border: `1px solid ${pal.borderInner}55` }}
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Signature + Issued Date */}
            <div className="mt-2 grid max-w-md grid-cols-2 gap-4 pt-3">
              <div className="border-t pt-1.5" style={{ borderColor: `${pal.mutedText}66` }}>
                <p className="text-xs font-bold" style={{ color: pal.bodyText }}>{cert.issuer}</p>
                <p className="text-[10px]" style={{ color: pal.mutedText }}>Authorized Issuing Board</p>
              </div>
              <div className="border-t pt-1.5" style={{ borderColor: `${pal.mutedText}66` }}>
                <p className="text-xs font-bold" style={{ color: pal.bodyText }}>{formatCertDate(cert.issuedAt)}</p>
                <p className="text-[10px]" style={{ color: pal.mutedText }}>Date of Issuance</p>
              </div>
            </div>
          </div>

          {/* Real Scannable QR Verification Card */}
          <div
            className="mx-auto flex w-44 flex-col items-center rounded-xl bg-white p-3 text-center shadow-sm"
            style={{ border: `1.5px solid ${pal.borderInner}` }}
          >
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR code verifying ${cert.recipientName} for ${cert.field}`}
                className="size-36 rounded-md object-contain"
              />
            ) : (
              <div className="flex size-36 items-center justify-center rounded-md bg-slate-100 text-slate-400">
                <QrCode className="size-10" />
              </div>
            )}
            <p className="mt-2 text-[10px] font-bold tracking-wide text-slate-900 uppercase">
              {qrCaption}
            </p>
            <p className="font-mono text-[10px] text-slate-500">{cert.id}</p>
          </div>
        </div>

        <p className="truncate font-mono text-[10px]" style={{ color: pal.mutedText }}>
          Verify online: {verifyUrl}
        </p>
      </div>
    </div>
  );
}
