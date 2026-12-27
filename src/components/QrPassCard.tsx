import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { SESSION_WINDOWS } from '../data/halls';
import { useBooking } from '../context/BookingContext';

interface QrPassCardProps {
  compact?: boolean;
}

export const QrPassCard: React.FC<QrPassCardProps> = ({ compact = false }) => {
  const { state, selectedHall, navigate } = useBooking();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [downloading, setDownloading] = useState(false);

  const bookingId = state.bookingId || 'CH-2026-PENDING';
  const userName = state.organizerName.trim() || 'Guest Organizer';
  const hallName = selectedHall.name;
  const dateLabel = `Dec ${state.selectedDayDec2026}, 2026`;
  const sessionLabel =
    SESSION_WINDOWS.find((s) => s.id === state.selectedSession)?.label ?? 'Full Day';

  useEffect(() => {
    let active = true;
    const payload = JSON.stringify({
      bookingId,
      userName,
      hall: hallName,
      date: dateLabel,
      session: sessionLabel,
    });

    QRCode.toDataURL(payload, {
      width: 240,
      margin: 2,
      color: {
        dark: '#271A10',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [bookingId, userName, hallName, dateLabel, sessionLabel]);

  const handleDownloadPng = async () => {
    if (!qrDataUrl) return;
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 500;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Cream background
      ctx.fillStyle = '#FAF8F2';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer border
      ctx.strokeStyle = '#6F4423';
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

      // Top maroon header
      ctx.fillStyle = '#6F4423';
      ctx.fillRect(18, 18, canvas.width - 36, 98);

      // Gold accent bar
      ctx.fillStyle = '#FCD34D';
      ctx.fillRect(18, 116, canvas.width - 36, 8);

      // Header text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText('Community Hall', 52, 68);
      ctx.font = '600 16px sans-serif';
      ctx.fillStyle = '#FCD34D';
      ctx.fillText('CONFIRMED QR BOOKING PASS', 52, 96);

      // Booking ID pill box
      ctx.fillStyle = '#FFEDE4';
      ctx.fillRect(52, 152, 480, 74);
      ctx.strokeStyle = '#E4E2DD';
      ctx.lineWidth = 2;
      ctx.strokeRect(52, 152, 480, 74);

      ctx.fillStyle = '#6A5C53';
      ctx.font = '600 14px sans-serif';
      ctx.fillText('BOOKING ID', 72, 178);
      ctx.fillStyle = '#6F4423';
      ctx.font = 'bold 28px Georgia, serif';
      ctx.fillText(bookingId, 72, 212);

      // Metadata lines
      const drawField = (label: string, value: string, y: number) => {
        ctx.fillStyle = '#6A5C53';
        ctx.font = '600 14px sans-serif';
        ctx.fillText(label, 52, y);
        ctx.fillStyle = '#271A10';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText(value, 52, y + 28);
      };

      drawField('ORGANIZER', userName, 266);
      drawField('VENUE', hallName, 344);
      drawField('EVENT DATE & SESSION', `${dateLabel} • ${sessionLabel}`, 422);

      // QR frame on the right
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(610, 150, 290, 290);
      ctx.strokeStyle = '#E4E2DD';
      ctx.lineWidth = 3;
      ctx.strokeRect(610, 150, 290, 290);

      const qrImg = new Image();
      await new Promise<void>((resolve, reject) => {
        qrImg.onload = () => resolve();
        qrImg.onerror = () => reject(new Error('QR image load failed'));
        qrImg.src = qrDataUrl;
      });
      ctx.drawImage(qrImg, 625, 165, 260, 260);

      ctx.fillStyle = '#6A5C53';
      ctx.font = '600 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Scan or verify Booking ID online', 755, 464);

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `CommunityHall-Pass-${bookingId}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      data-testid="qr-booking-pass"
      className={`rounded-xl border border-outline-variant bg-surface-container-low ${
        compact ? 'p-5' : 'p-6'
      } flex flex-col sm:flex-row items-center justify-between gap-6`}
    >
      <div className="flex-1 flex flex-col gap-3 text-left w-full">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-gold px-3 py-1 text-on-accent-gold font-label text-label-md">
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              qr_code_2
            </span>
            QR Booking Pass
          </span>
          <span className="font-label text-label-md text-on-surface-variant">
            Present at venue gate or verify anytime
          </span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
          <div>
            <dt className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Booking ID
            </dt>
            <dd className="font-title text-title-md text-primary tabular-nums">{bookingId}</dd>
          </div>
          <div>
            <dt className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Organizer
            </dt>
            <dd className="font-title text-title-md text-on-surface">{userName}</dd>
          </div>
          <div>
            <dt className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Hall
            </dt>
            <dd className="font-title text-title-md text-on-surface">{hallName}</dd>
          </div>
          <div>
            <dt className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Date &amp; Session
            </dt>
            <dd className="font-title text-title-md text-on-surface tabular-nums">
              {dateLabel} • {sessionLabel}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!qrDataUrl || downloading}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-on-primary shadow-sm hover:bg-primary-hover disabled:opacity-60 transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              download
            </span>
            {downloading ? 'Preparing Pass...' : 'Download QR Pass'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/verify-pass')}
            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container px-4 py-2.5 text-primary hover:bg-surface-container-high transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              verified_user
            </span>
            Verify Pass
          </button>
        </div>
      </div>

      <div className="shrink-0 flex flex-col items-center gap-2 rounded-xl border border-outline-variant bg-surface-container p-3 shadow-sm">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`QR pass for booking ${bookingId}`}
            className="w-36 h-36 rounded-md"
          />
        ) : (
          <div className="w-36 h-36 rounded-md bg-surface-container-high flex items-center justify-center text-on-surface-variant font-body text-body-sm">
            Generating QR...
          </div>
        )}
        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
          {bookingId}
        </span>
      </div>
    </div>
  );
};
