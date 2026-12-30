import React from 'react';
import { SESSION_WINDOWS, formatInr } from '../data/halls';
import { useBooking } from '../context/BookingContext';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { QrPassCard } from '../components/QrPassCard';
import { Footer } from '../components/Footer';

export const BookingConfirmedPage: React.FC = () => {
  const { state, selectedHall, pricing, navigate } = useBooking();

  const sessionObj =
    SESSION_WINDOWS.find((s) => s.id === state.selectedSession) ?? SESSION_WINDOWS[2];

  const methodTitle =
    state.paymentMethod === 'cash'
      ? 'Cash'
      : state.paymentMethod === 'card'
        ? 'Card'
        : 'UPI';

  const arrangementsSummaryParts = [
    `${state.guestCount} Guests`,
    state.seatingStyle,
    state.addons.stage || state.addons.sound ? 'Stage & AV' : null,
  ].filter(Boolean);

  const displayName = state.organizerName.trim() || 'Guest';
  const paymentStatusText =
    state.paymentStatus === 'paid'
      ? `Payment Successful — ${methodTitle} via Razorpay.`
      : state.paymentMethod === 'cash'
        ? state.paymentPlan === 'advance'
          ? `Pay at Venue — ${formatInr(pricing.advanceAmount)} pending; ${formatInr(
              pricing.remainingOnDay
            )} remaining on event day.`
          : `Pay at Venue — ${formatInr(pricing.total)} pending.`
        : `Payment Pending — Pay ${formatInr(
            state.paymentPlan === 'advance' ? pricing.advanceAmount : pricing.total
          )} at the hall office.`;

  return (
    <div className="flex-1 flex flex-col">
      <PageBanner kicker="Reservation Confirmed" title="Booking Confirmed" />

      <main className="flex-1 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-page-margin flex flex-col gap-8">
          <ProgressCard
            label="Reservation Confirmed"
            percentLabel="89% Complete"
            percentValue={89}
            isSuccess
            backTo={{ path: '/book/payment', label: 'Back' }}
          />

          {/* Confirmation Card */}
          <section className="rounded-xl border border-outline-variant bg-surface-container p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                  <span
                    className="material-symbols-outlined text-headline-lg"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                </div>
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Booking Confirmed for {displayName}!
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Your reservation at {selectedHall.name} is locked and the date is now reserved.
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-primary-container px-5 py-3 text-on-primary-container shrink-0">
                <p className="font-label text-label-md uppercase tracking-wider">Booking ID</p>
                <p
                  data-testid="confirmed-booking-id"
                  className="font-headline text-headline-sm tabular-nums"
                >
                  {state.bookingId || 'CH-2026-PENDING'}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4">
                <dt className="font-label text-label-md text-on-surface-variant">
                  Event &amp; Hall
                </dt>
                <dd className="font-title text-title-md text-on-surface mt-1">
                  {state.eventName || `${displayName}'s Event`} • {selectedHall.name}
                </dd>
              </div>
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4">
                <dt className="font-label text-label-md text-on-surface-variant">
                  Date &amp; Session
                </dt>
                <dd className="font-title text-title-md text-on-surface tabular-nums mt-1">
                  Dec {state.selectedDayDec2026}, 2026 • {sessionObj.label} ({sessionObj.time})
                </dd>
              </div>
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4">
                <dt className="font-label text-label-md text-on-surface-variant">
                  Guests &amp; Arrangements
                </dt>
                <dd className="font-title text-title-md text-on-surface tabular-nums mt-1">
                  {arrangementsSummaryParts.join(' • ')}
                </dd>
              </div>
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4">
                <dt className="font-label text-label-md text-on-surface-variant">
                  Menu &amp; Food Cost
                </dt>
                <dd className="font-title text-title-md text-on-surface tabular-nums mt-1">
                  {pricing.foodSummaryLabel} • {formatInr(pricing.foodCost)}
                </dd>
              </div>
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 sm:col-span-2">
                <dt className="font-label text-label-md text-on-surface-variant">
                  Payment Status
                </dt>
                <dd className="font-title text-title-md text-primary tabular-nums mt-1">
                  {paymentStatusText}
                </dd>
              </div>
            </dl>

            <QrPassCard />

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-outline-variant">
              <button
                type="button"
                onClick={() => navigate('/', 'top')}
                className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container px-6 py-3 text-on-surface hover:bg-surface-container-high transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
              >
                Return to Home
              </button>
              <button
                type="button"
                onClick={() => navigate('/reviews/new')}
                className="inline-flex items-center justify-center rounded-full bg-primary px-7 py-3 text-on-primary shadow-sm hover:bg-primary-hover transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
              >
                Rate Your Experience →
              </button>
            </div>
          </section>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
