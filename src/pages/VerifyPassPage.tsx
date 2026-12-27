import React, { useState, useEffect } from 'react';
import { formatInr } from '../data/halls';
import { isIssuedPassRecord, IssuedPassRecord, useBooking } from '../context/BookingContext';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { Footer } from '../components/Footer';
import { supabase, supabaseConfigError } from '../data/supabase';

type VerifyStatus =
  | { kind: 'idle' }
  | { kind: 'valid'; pass: IssuedPassRecord; source: 'database' | 'local' }
  | { kind: 'invalid'; message: string };

export const VerifyPassPage: React.FC = () => {
  const { issuedPasses, findPassLocal, state, navigate } = useBooking();

  const [inputId, setInputId] = useState<string>(() => {
    const paramId = new URLSearchParams(window.location.search).get('id');
    return paramId ? paramId.trim().toUpperCase() : state.bookingId || '';
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<VerifyStatus>({ kind: 'idle' });

  const verifyBookingId = async (rawId: string) => {
    const cleanId = rawId.trim().toUpperCase();
    if (!/^CH-2026-[A-F0-9]{12}$/.test(cleanId)) {
      setStatus({
        kind: 'invalid',
        message: 'Enter a valid Booking ID (for example CH-2026-ABCDEF012345).',
      });
      return;
    }

    setLoading(true);
    try {
      if (supabase) {
        const { data, error } = await supabase.rpc('verify_booking_pass', {
          p_booking_id: cleanId,
        });
        if (error) throw new Error(`Online pass verification failed: ${error.message}`);
        if (data) {
          if (!isIssuedPassRecord(data)) {
            throw new Error('Online pass verification returned an invalid record.');
          }
          const pass = data;
          setStatus({ kind: 'valid', pass, source: 'database' });
          return;
        }
      }

      const localPass = findPassLocal(cleanId);
      if (localPass) {
        setStatus({ kind: 'valid', pass: localPass, source: 'local' });
      } else {
        setStatus({
          kind: 'invalid',
          message: supabase
            ? `No confirmed booking found for "${cleanId}". Please check your Booking ID and try again.`
            : `${supabaseConfigError ?? 'Supabase is not configured.'} Configure Supabase to verify passes online.`,
        });
      }
    } catch (error: unknown) {
      const localPass = findPassLocal(cleanId);
      if (localPass) {
        setStatus({ kind: 'valid', pass: localPass, source: 'local' });
      } else {
        setStatus({
          kind: 'invalid',
          message:
            error instanceof Error
              ? error.message
              : 'Unable to verify pass right now. Please check the Booking ID and try again.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const paramId = new URLSearchParams(window.location.search).get('id');
    if (paramId && paramId.trim()) {
      verifyBookingId(paramId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyBookingId(inputId);
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageBanner kicker="Booking Verification" title="Verify Pass" />

      <main className="flex-1 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-page-margin flex flex-col gap-8">
          <ProgressCard
            label="QR &amp; Booking ID Check"
            percentLabel="Instant Verification"
            percentValue={100}
            backTo={{ path: '/', label: 'Back to Home' }}
          />

          <section className="rounded-xl border border-outline-variant bg-surface-container p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Check Booking Pass Validity
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Enter the Booking ID printed on a Community Hall QR pass to confirm whether the
                reservation is valid.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label htmlFor="verify-booking-id" className="sr-only">
                  Booking ID
                </label>
                <input
                  id="verify-booking-id"
                  type="text"
                  value={inputId}
                  onChange={(e) => setInputId(e.target.value.toUpperCase())}
                  placeholder="Enter Booking ID (e.g. CH-2026-ABCDEF012345)"
                  className="w-full rounded-xl border border-outline bg-surface-container-low px-4 py-3 text-on-surface font-title text-title-md tracking-wide uppercase focus:border-primary focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 text-on-primary shadow-sm hover:bg-primary-hover disabled:opacity-60 transition-colors duration-150 font-label text-label-lg whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  verified_user
                </span>
                {loading ? 'Checking...' : 'Verify Pass'}
              </button>
            </form>

            {issuedPasses.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-md text-on-surface-variant">
                  Recent passes issued on this browser:
                </span>
                {issuedPasses.slice(0, 4).map((p) => (
                  <button
                    key={p.bookingId}
                    type="button"
                    onClick={() => {
                      setInputId(p.bookingId);
                      verifyBookingId(p.bookingId);
                    }}
                    className="rounded-full border border-outline-variant bg-surface-container-low px-3.5 py-1 font-label text-label-md text-primary hover:bg-primary-container transition-colors tabular-nums"
                  >
                    {p.bookingId}
                  </button>
                ))}
              </div>
            )}

            {status.kind === 'valid' && (
              <div
                data-testid="verify-pass-valid"
                className="rounded-xl border-2 border-success bg-success-container/50 p-6 flex flex-col gap-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="material-symbols-outlined text-success text-headline-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      verified
                    </span>
                    <div>
                      <h3 className="font-headline text-headline-sm text-on-success-container">
                        Valid Booking Pass
                      </h3>
                      <p className="font-body text-body-sm text-on-success-container/90">
                        {status.source === 'database'
                          ? 'Confirmed reservation verified online for Community Hall entry.'
                          : 'This pass is saved only in this browser and has not been verified online.'}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-success text-on-success px-4 py-1.5 font-label text-label-md tabular-nums">
                    {status.pass.bookingId}
                  </span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="rounded-lg bg-surface-container border border-outline-variant p-4">
                    <dt className="font-label text-label-md text-on-surface-variant">
                      Organizer Name
                    </dt>
                    <dd className="font-title text-title-md text-on-surface mt-1">
                      {status.pass.userName}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-surface-container border border-outline-variant p-4">
                    <dt className="font-label text-label-md text-on-surface-variant">Hall</dt>
                    <dd className="font-title text-title-md text-on-surface mt-1">
                      {status.pass.hallName}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-surface-container border border-outline-variant p-4">
                    <dt className="font-label text-label-md text-on-surface-variant">
                      Event Date &amp; Session
                    </dt>
                    <dd className="font-title text-title-md text-on-surface tabular-nums mt-1">
                      {status.pass.dateLabel} • {status.pass.sessionLabel}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-surface-container border border-outline-variant p-4">
                    <dt className="font-label text-label-md text-on-surface-variant">
                      Guest Count
                    </dt>
                    <dd className="font-title text-title-md text-on-surface tabular-nums mt-1">
                      {status.pass.guestCount} Guests
                    </dd>
                  </div>
                  {status.pass.foodSummary && (
                    <div className="rounded-lg bg-surface-container border border-outline-variant p-4">
                      <dt className="font-label text-label-md text-on-surface-variant">
                        Menu &amp; Food Cost
                      </dt>
                      <dd className="font-title text-title-md text-on-surface tabular-nums mt-1">
                        {status.pass.foodSummary}
                        {typeof status.pass.foodCostInr === 'number'
                          ? ` • ${formatInr(status.pass.foodCostInr)}`
                          : ''}
                      </dd>
                    </div>
                  )}
                  <div className="rounded-lg bg-surface-container border border-outline-variant p-4">
                    <dt className="font-label text-label-md text-on-surface-variant">
                      Booking Total
                    </dt>
                    <dd className="font-title text-title-md text-primary tabular-nums mt-1">
                      {formatInr(status.pass.totalInr)} (
                      {status.pass.paymentPlan === 'full'
                        ? 'Payment Pending — Full at Hall Office'
                        : 'Payment Pending — 25% Advance at Hall Office'}
                      )
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {status.kind === 'invalid' && (
              <div
                data-testid="verify-pass-invalid"
                role="alert"
                className="rounded-xl border border-error bg-error-container p-5 flex items-start gap-3 text-on-error-container"
              >
                <span className="material-symbols-outlined text-headline-sm shrink-0" aria-hidden="true">
                  gpp_bad
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md">Pass Not Valid</h3>
                  <p className="font-body text-body-md">{status.message}</p>
                </div>
              </div>
            )}

            {issuedPasses.length === 0 && status.kind === 'idle' && (
              <div className="rounded-xl border border-outline-variant bg-surface-container-low p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="font-body text-body-sm text-on-surface-variant">
                  Haven&apos;t generated a pass yet? Complete a hall booking to receive a
                  downloadable QR pass and Booking ID.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/book/details')}
                  className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container px-5 py-2 text-primary hover:bg-surface-container-high font-label text-label-md whitespace-nowrap shrink-0"
                >
                  Book a Hall
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
