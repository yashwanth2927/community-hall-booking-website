import React, { useState } from 'react';
import { SESSION_WINDOWS, formatInr } from '../data/halls';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../data/supabase';
import { SupabaseAccountPanel } from '../components/SupabaseAccountPanel';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { Footer } from '../components/Footer';

const VALID_HALL_IDS = new Set(['banyan', 'lotus', 'neem', 'teak']);

export const PaymentPage: React.FC = () => {
  const { state, updateState, selectedHall, pricing, reserveSlot, registerPass, navigate } =
    useBooking();
  const { user, loading: authLoading } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState('');

  const sessionLabel =
    SESSION_WINDOWS.find((s) => s.id === state.selectedSession)?.label ?? 'Full Day';

  const handleConfirmPayment = async () => {
    if (!user) {
      setConfirmError('Sign in or create an account before confirming your booking.');
      return;
    }
    if (
      !VALID_HALL_IDS.has(selectedHall.id) ||
      !Number.isInteger(state.guestCount) ||
      state.guestCount < 1 ||
      state.guestCount > selectedHall.capacity ||
      state.selectedDayDec2026 < 4 ||
      state.selectedDayDec2026 > 31 ||
      !['morning', 'evening', 'fullday'].includes(state.selectedSession)
    ) {
      setConfirmError('The booking details are invalid. Review the hall, date, session, and guest count.');
      return;
    }
    if (!supabase) {
      setConfirmError('Supabase is not configured. Add the project URL and anon key to .env.');
      return;
    }

    setConfirming(true);
    setConfirmError('');
    const generatedId = `CH-2026-${crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
    const accountName =
      typeof user.user_metadata.full_name === 'string'
        ? user.user_metadata.full_name
        : user.email ?? 'Account holder';
    const bookingName = state.organizerName.trim() || accountName;
    const bookingEmail = user.email ?? state.organizerEmail;
    const passRecord = {
      bookingId: generatedId,
      userName: bookingName,
      hallId: selectedHall.id,
      hallName: selectedHall.name,
      dateLabel: `Dec ${state.selectedDayDec2026}, 2026`,
      sessionLabel,
      guestCount: state.guestCount,
      foodSummary: pricing.foodSummaryLabel,
      foodCostInr: pricing.foodCost,
      totalInr: pricing.total,
      paymentPlan: state.paymentPlan,
      createdAt: new Date().toISOString(),
    };

    try {
      const { error } = await supabase.rpc('confirm_booking', {
        p_booking_id: generatedId,
        p_hall_id: selectedHall.id,
        p_event_date: `2026-12-${String(state.selectedDayDec2026).padStart(2, '0')}`,
        p_session: state.selectedSession,
        p_guest_count: state.guestCount,
        p_total_inr: pricing.total,
        p_booking_data: {
          ...state,
          organizerName: bookingName,
          organizerEmail: bookingEmail,
        },
        p_pass_data: passRecord,
      });
      if (error) throw new Error(error.message);

      reserveSlot(selectedHall.id, state.selectedDayDec2026, state.selectedSession);
      registerPass(passRecord);
      updateState({
        organizerName: bookingName,
        organizerEmail: bookingEmail,
        bookingId: generatedId,
        bookingConfirmed: true,
      });
      navigate('/book/confirmed');
    } catch (error: unknown) {
      setConfirmError(
        error instanceof Error ? error.message : 'Could not save your booking to Supabase.'
      );
    } finally {
      setConfirming(false);
    }
  };

  const methodGuidance =
    state.paymentMethod === 'cash'
      ? 'Present your generated Booking ID and pay in cash at the Community Hall office desk.'
      : state.paymentMethod === 'card'
        ? 'Present your generated Booking ID and pay by card at the Community Hall office desk.'
        : 'Present your generated Booking ID and pay via UPI at the Community Hall office desk.';

  return (
    <div className="flex-1 flex flex-col">
      <PageBanner kicker="Step 7 of 9" title="Payment" />

      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-8">
          <ProgressCard
            label="7. Payment & Confirmation"
            percentLabel="78% Complete"
            percentValue={78}
            backTo={{ path: '/book/arrangements', label: 'Back' }}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Payment Options */}
            <section className="lg:col-span-7 rounded-xl border border-outline-variant bg-surface-container p-6 sm:p-8 shadow-sm flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Choose Payment Plan &amp; Method
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    No money is collected online. Please pay at the hall office.
                  </p>
                </div>
              </div>

              <SupabaseAccountPanel fullName={state.organizerName} />

              {/* Advance vs Full */}
              <div className="flex flex-col gap-3">
                <span className="font-label text-label-md text-on-surface">Payment Amount</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => updateState({ paymentPlan: 'advance' })}
                    className={`rounded-xl p-4 text-left flex flex-col gap-1 transition-colors duration-150 ${
                      state.paymentPlan === 'advance'
                        ? 'border-2 border-primary bg-primary-container/40'
                        : 'border border-outline-variant bg-surface hover:border-primary'
                    }`}
                  >
                    <span
                      className={`font-title text-title-md ${
                        state.paymentPlan === 'advance'
                          ? 'text-on-primary-container'
                          : 'text-on-surface'
                      }`}
                    >
                      Advance (25%)
                    </span>
                    <span className="font-headline text-headline-sm text-primary tabular-nums">
                      {formatInr(pricing.advanceAmount)}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      Pay remaining {formatInr(pricing.remainingOnDay)} on event day
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => updateState({ paymentPlan: 'full' })}
                    className={`rounded-xl p-4 text-left flex flex-col gap-1 transition-colors duration-150 ${
                      state.paymentPlan === 'full'
                        ? 'border-2 border-primary bg-primary-container/40'
                        : 'border border-outline-variant bg-surface hover:border-primary'
                    }`}
                  >
                    <span
                      className={`font-title text-title-md ${
                        state.paymentPlan === 'full'
                          ? 'text-on-primary-container'
                          : 'text-on-surface'
                      }`}
                    >
                      Full Payment (100%)
                    </span>
                    <span className="font-headline text-headline-sm text-primary tabular-nums">
                      {formatInr(pricing.total)}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Settle complete hall &amp; arrangement total
                    </span>
                  </button>
                </div>
              </div>

              {/* Method: Cash, Card, UPI */}
              <div className="flex flex-col gap-3">
                <span className="font-label text-label-md text-on-surface">
                  Preferred Payment Method (At Hall Office)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      { id: 'cash', icon: 'payments', title: 'Cash', sub: 'At Hall Office' },
                      {
                        id: 'card',
                        icon: 'credit_card',
                        title: 'Card',
                        sub: 'At Hall Office',
                      },
                      { id: 'upi', icon: 'qr_code_2', title: 'UPI', sub: 'At Hall Office' },
                    ] as const
                  ).map((method) => {
                    const active = state.paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => updateState({ paymentMethod: method.id })}
                        className={`rounded-xl p-4 flex flex-col items-center gap-2 transition-colors duration-150 ${
                          active
                            ? 'border-2 border-primary bg-primary-container/40'
                            : 'border border-outline-variant bg-surface hover:border-primary'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-primary text-headline-sm"
                          aria-hidden="true"
                        >
                          {method.icon}
                        </span>
                        <span
                          className={`font-label text-label-lg ${
                            active ? 'text-on-primary-container' : 'text-on-surface'
                          }`}
                        >
                          {method.title}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {method.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-outline-variant bg-surface-container-low p-5 flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-title-md mt-0.5 shrink-0" aria-hidden="true">
                  verified_user
                </span>
                <p className="font-body text-body-sm text-on-surface-variant">{methodGuidance}</p>
              </div>

              <button
                type="button"
                onClick={handleConfirmPayment}
                disabled={!user || authLoading || confirming}
                className="inline-flex w-full items-center justify-center rounded-full bg-primary px-6 py-3.5 text-on-primary shadow-sm hover:bg-primary-hover transition-colors duration-150 font-label text-label-lg whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
              >
                {confirming ? 'Saving booking…' : 'Confirm Booking'}
              </button>
              {confirmError && (
                <p role="alert" className="rounded-lg bg-error-container px-4 py-3 font-body text-body-sm text-on-error-container">
                  {confirmError}
                </p>
              )}
            </section>

            {/* Booking Summary */}
            <aside className="lg:col-span-5 rounded-xl border border-outline-variant bg-surface-container p-6 shadow-sm flex flex-col gap-5">
              <h2 className="font-headline text-headline-sm text-on-surface pb-3 border-b border-outline-variant">
                Booking Summary
              </h2>
              <dl className="flex flex-col gap-3">
                <div className="flex justify-between gap-4">
                  <dt className="font-body text-body-sm text-on-surface-variant">Hall</dt>
                  <dd className="font-label text-label-lg text-on-surface text-right">
                    {selectedHall.name} ({selectedHall.climate})
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-body text-body-sm text-on-surface-variant">
                    Date &amp; Session
                  </dt>
                  <dd className="font-label text-label-lg text-on-surface tabular-nums text-right">
                    Dec {state.selectedDayDec2026}, 2026 • {sessionLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-body text-body-sm text-on-surface-variant">Organizer</dt>
                  <dd className="font-label text-label-lg text-on-surface text-right">
                    {state.organizerName.trim() || 'Guest Organizer'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-body text-body-sm text-on-surface-variant">
                    Guests &amp; Seating
                  </dt>
                  <dd className="font-label text-label-lg text-on-surface tabular-nums text-right">
                    {state.guestCount} • {state.seatingStyle}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-body text-body-sm text-on-surface-variant">
                    Menu Selection
                  </dt>
                  <dd className="font-label text-label-lg text-on-surface text-right">
                    {pricing.foodSummaryLabel} ({formatInr(pricing.foodCost)})
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-3 border-t border-outline-variant">
                  <dt className="font-title text-title-md text-on-surface">Total Booking Value</dt>
                  <dd className="font-headline text-headline-sm text-primary tabular-nums">
                    {formatInr(pricing.total)}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
