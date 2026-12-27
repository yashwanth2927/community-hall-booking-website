import React from 'react';
import { SESSION_WINDOWS } from '../data/halls';
import { useBooking } from '../context/BookingContext';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { QrPassCard } from '../components/QrPassCard';
import { Footer } from '../components/Footer';

export const ThankYouPage: React.FC = () => {
  const { state, selectedHall, navigate } = useBooking();

  const userName = state.organizerName.trim() || 'Neighbor';
  const sessionObj =
    SESSION_WINDOWS.find((s) => s.id === state.selectedSession) ?? SESSION_WINDOWS[2];

  return (
    <div className="flex-1 flex flex-col">
      <PageBanner kicker="All Complete" title="Thank You" />

      <main className="flex-1 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-page-margin flex flex-col gap-8">
          <ProgressCard
            label="Complete"
            percentLabel="100% Complete"
            percentValue={100}
            isSuccess
            backTo={{ path: '/reviews/new', label: 'Back' }}
          />

          <section className="rounded-xl border border-outline-variant bg-surface-container p-8 sm:p-12 shadow-sm flex flex-col items-center text-center gap-6">
            <div className="w-16 h-16 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <span
                className="material-symbols-outlined text-display-md"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                celebration
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <h2
                data-testid="thank-you-heading"
                className="font-display text-display-md-mobile md:text-display-lg text-on-surface text-balance"
              >
                Thank you, {userName}!
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant max-w-xl">
                We look forward to welcoming you and your guests to {selectedHall.name}.
              </p>
            </div>

            <dl className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 text-left pt-2">
              <div className="rounded-xl bg-primary-container/60 border border-outline-variant p-4">
                <dt className="font-label text-label-md text-on-primary-container uppercase tracking-wider">
                  Booking ID
                </dt>
                <dd className="font-headline text-headline-sm text-primary tabular-nums mt-1">
                  {state.bookingId || 'CH-2026-CONFIRMED'}
                </dd>
              </div>
              <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4">
                <dt className="font-label text-label-md text-on-surface-variant uppercase tracking-wider">
                  Hall Reserved
                </dt>
                <dd className="font-title text-title-md text-on-surface mt-1">
                  {selectedHall.name}
                </dd>
              </div>
              <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4">
                <dt className="font-label text-label-md text-on-surface-variant uppercase tracking-wider">
                  Event Date
                </dt>
                <dd className="font-title text-title-md text-on-surface tabular-nums mt-1">
                  Dec {state.selectedDayDec2026}, 2026 • {sessionObj.label}
                </dd>
              </div>
            </dl>

            <div className="w-full">
              <QrPassCard compact />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate('/', 'top')}
                className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3.5 text-on-primary shadow-sm hover:bg-primary-hover transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
              >
                Back to Home
              </button>
              <button
                type="button"
                onClick={() => navigate('/', 'reviews')}
                className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container px-6 py-3.5 text-primary hover:bg-surface-container-high transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
              >
                View Reviews on Home
              </button>
            </div>
          </section>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
