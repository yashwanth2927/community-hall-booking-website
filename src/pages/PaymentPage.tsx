import React, { useRef, useState } from 'react';
import {
  SESSION_WINDOWS,
  formatInr,
  getMinimumBookableDayDec2026,
} from '../data/halls';
import { useBooking, type IssuedPassRecord } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../data/supabase';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { Footer } from '../components/Footer';

const VALID_HALL_IDS = new Set(['banyan', 'lotus', 'neem', 'teak']);

type OnlinePaymentMethod = 'card' | 'upi';
type PaymentMethod = 'cash' | OnlinePaymentMethod;

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill: { name: string; email: string };
  method: { card: boolean; upi: boolean };
  theme: { color: string };
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  modal: { ondismiss: () => void };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: 'payment.failed',
    handler: (response: {
      error: { code?: string; description?: string; reason?: string };
    }) => void
  ) => void;
}

interface PaymentOrderResponse {
  orderId: string;
  keyId: string;
  amount: number;
  currency: string;
  error?: string;
}

let razorpayScriptPromise: Promise<void> | null = null;

function loadRazorpayCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) {
        resolve();
      } else {
        script.remove();
        razorpayScriptPromise = null;
        reject(new Error('Razorpay Checkout loaded without its payment interface.'));
      }
    };
    script.onerror = () => {
      script.remove();
      razorpayScriptPromise = null;
      reject(new Error('Razorpay Checkout could not load. Check your connection and try again.'));
    };
    document.head.appendChild(script);
  });

  return razorpayScriptPromise;
}

async function readJsonResponse<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export const PaymentPage: React.FC = () => {
  const { state, updateState, selectedHall, pricing, reserveSlot, registerPass, navigate } =
    useBooking();
  const { user, loading: authLoading } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const submittingRef = useRef(false);
  const [confirmError, setConfirmError] = useState('');

  const sessionLabel =
    SESSION_WINDOWS.find((s) => s.id === state.selectedSession)?.label ?? 'Full Day';

  const finalizeBooking = async (
    generatedId: string,
    bookingName: string,
    bookingEmail: string,
    passRecord: IssuedPassRecord,
    paymentMethod: PaymentMethod,
    paymentStatus: 'pending' | 'paid',
    paymentId?: string
  ) => {
    try {
      if (supabase && user) {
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
            paymentMethod,
            paymentStatus,
            ...(paymentId ? { razorpayPaymentId: paymentId } : {}),
          },
          p_pass_data: passRecord,
        });
        if (error) throw new Error(error.message);
      }
      reserveSlot(selectedHall.id, state.selectedDayDec2026, state.selectedSession);
      registerPass(passRecord);
      updateState({
        organizerName: bookingName,
        organizerEmail: bookingEmail,
        bookingId: generatedId,
        bookingConfirmed: true,
        paymentStatus,
        paymentMethod,
      });
      navigate('/book/confirmed');
    } catch (err: unknown) {
      setConfirmError(
        err instanceof Error
          ? err.message
          : paymentId
            ? `Payment was received but the booking could not be saved. Contact the hall office with payment ID ${paymentId}.`
            : 'Could not confirm the booking. Please try again or contact the hall office.'
      );
    } finally {
      submittingRef.current = false;
      setConfirming(false);
    }
  };

  const handleConfirmPayment = async (paymentMethod: PaymentMethod = state.paymentMethod) => {
    if (submittingRef.current) return;

    if (
      !VALID_HALL_IDS.has(selectedHall.id) ||
      !Number.isInteger(state.guestCount) ||
      state.guestCount < 1 ||
      state.guestCount > selectedHall.capacity ||
      state.selectedDayDec2026 < getMinimumBookableDayDec2026() ||
      state.selectedDayDec2026 > 31 ||
      !['morning', 'evening', 'fullday'].includes(state.selectedSession)
    ) {
      setConfirmError('The booking details are invalid. Review the hall, date, session, and guest count.');
      return;
    }

    setConfirmError('');
    updateState({ paymentMethod, paymentStatus: 'pending' });

    const bookingName = state.organizerName.trim() || (user ? (user.user_metadata?.full_name as string || user.email || 'Guest') : 'Guest Organizer');
    const bookingEmail = (user?.email ?? state.organizerEmail.trim()) || 'guest@example.com';
    const generatedId = `CH-2026-${crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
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

    if (paymentMethod === 'cash') {
      submittingRef.current = true;
      setConfirming(true);
      await finalizeBooking(generatedId, bookingName, bookingEmail, passRecord, 'cash', 'pending');
      return;
    }

    submittingRef.current = true;
    setConfirming(true);

    const booking = {
      hallId: selectedHall.id,
      session: state.selectedSession,
      selectedDayDec2026: state.selectedDayDec2026,
      guestCount: state.guestCount,
      selectedMenuIds: state.selectedMenuIds,
      vegGuests: state.vegGuests,
      nonVegGuests: state.nonVegGuests,
      foodSkipped: state.foodSkipped,
      decorationId: state.decorationId,
      addons: state.addons,
      paymentPlan: state.paymentPlan,
      paymentMethod,
    };

    try {
      await loadRazorpayCheckout();
      const orderResponse = await fetch('/api/payments/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking }),
      });
      const orderData = await readJsonResponse<PaymentOrderResponse>(orderResponse);
      if (!orderResponse.ok) {
        throw new Error(
          orderData?.error || `Payment order request failed (HTTP ${orderResponse.status}).`
        );
      }
      if (!orderData) {
        const contentType = orderResponse.headers.get('content-type')?.split(';')[0] || 'unknown content type';
        throw new Error(
          `Payment API returned an unexpected response (HTTP ${orderResponse.status}, ${contentType}). Start the Express app with "npm run dev" and try again.`
        );
      }
      if (!orderData.orderId || !orderData.keyId || !Number.isInteger(orderData.amount)) {
        throw new Error('The payment server returned invalid order details.');
      }

      let paymentFailureMessage = '';
      const razorpay = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.orderId,
        name: 'Community Hall',
        description: `${selectedHall.name} — Dec ${state.selectedDayDec2026}, 2026 (${sessionLabel})`,
        prefill: { name: bookingName, email: bookingEmail },
        method: { card: paymentMethod === 'card', upi: paymentMethod === 'upi' },
        theme: { color: '#6B3A2A' },
        handler: async (response) => {
          try {
            const verificationResponse = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                booking,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verificationData = await readJsonResponse<{
              verified?: boolean;
              error?: string;
            }>(verificationResponse);
            if (!verificationResponse.ok || verificationData?.verified !== true) {
              throw new Error(
                `Payment could not be verified. Contact the hall office with payment ID ${response.razorpay_payment_id}. ${verificationData?.error || ''}`.trim()
              );
            }
            await finalizeBooking(
              generatedId,
              bookingName,
              bookingEmail,
              passRecord,
              paymentMethod,
              'paid',
              response.razorpay_payment_id
            );
          } catch (err: unknown) {
            setConfirmError(
              err instanceof Error
                ? err.message
                : `Payment was received but could not be confirmed. Payment ID: ${response.razorpay_payment_id}`
            );
          } finally {
            submittingRef.current = false;
            setConfirming(false);
          }
        },
        modal: {
          ondismiss: () => {
            submittingRef.current = false;
            setConfirming(false);
            setConfirmError(
              paymentFailureMessage || 'Payment was cancelled. Try again when ready.'
            );
          },
        },
      });
      razorpay.on('payment.failed', (response) => {
        const description = response.error.description?.trim();
        paymentFailureMessage = description
          ? `Payment failed: ${description} Please check your payment details and try again.`
          : 'Payment failed. Please check your payment details and try again.';
        setConfirmError(paymentFailureMessage);
      });
      razorpay.open();
    } catch (err: unknown) {
      submittingRef.current = false;
      setConfirming(false);
      setConfirmError(
        err instanceof Error ? err.message : 'Could not start the Razorpay payment.'
      );
    }
  };

  const methodGuidance =
    state.paymentMethod === 'cash'
      ? 'Continue to your booking confirmation. Pay at the Community Hall venue.'
      : `Razorpay Checkout will open for ${state.paymentMethod === 'card' ? 'Card' : 'UPI'} payment.`;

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
                    Secure Card and UPI checkout powered by Razorpay.
                  </p>
                </div>
              </div>

              {/* Show signed in status if user is logged in */}
              {user && (
                <div className="rounded-xl border border-success bg-success-container/40 p-4 flex items-center gap-3">
                  <span className="material-symbols-outlined text-success text-title-md shrink-0" aria-hidden="true">verified_user</span>
                  <p className="font-body text-body-sm text-on-surface">
                    Signed in as <strong>{user.email}</strong>
                  </p>
                </div>
              )}

              {/* Advance vs Full */}
              <div className="flex flex-col gap-3">
                <span className="font-label text-label-md text-on-surface">Payment Amount</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    disabled={confirming}
                    onClick={() => updateState({ paymentPlan: 'advance', paymentStatus: 'pending' })}
                    className={`rounded-xl p-4 text-left flex flex-col gap-1 transition-colors duration-150 ${state.paymentPlan === 'advance'
                      ? 'border-2 border-primary bg-primary-container/40'
                      : 'border border-outline-variant bg-surface hover:border-primary'
                      }`}
                  >
                    <span className={`font-title text-title-md ${state.paymentPlan === 'advance' ? 'text-on-primary-container' : 'text-on-surface'}`}>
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
                    disabled={confirming}
                    onClick={() => updateState({ paymentPlan: 'full', paymentStatus: 'pending' })}
                    className={`rounded-xl p-4 text-left flex flex-col gap-1 transition-colors duration-150 ${state.paymentPlan === 'full'
                      ? 'border-2 border-primary bg-primary-container/40'
                      : 'border border-outline-variant bg-surface hover:border-primary'
                      }`}
                  >
                    <span className={`font-title text-title-md ${state.paymentPlan === 'full' ? 'text-on-primary-container' : 'text-on-surface'}`}>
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
                  Preferred Payment Method
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      { id: 'cash', icon: 'payments', title: 'Cash', sub: 'At Hall Office' },
                      { id: 'card', icon: 'credit_card', title: 'Card', sub: 'Razorpay Checkout' },
                      { id: 'upi', icon: 'qr_code_2', title: 'UPI', sub: 'Razorpay Checkout' },
                    ] as const
                  ).map((method) => {
                    const active = state.paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        disabled={confirming || authLoading}
                        onClick={() => {
                          updateState({ paymentMethod: method.id, paymentStatus: 'pending' });
                          setConfirmError('');
                          if (method.id !== 'cash') void handleConfirmPayment(method.id);
                        }}
                        className={`rounded-xl p-4 flex flex-col items-center gap-2 transition-colors duration-150 ${active
                          ? 'border-2 border-primary bg-primary-container/40'
                          : 'border border-outline-variant bg-surface hover:border-primary'
                          }`}
                      >
                        <span className="material-symbols-outlined text-primary text-headline-sm" aria-hidden="true">
                          {method.icon}
                        </span>
                        <span className={`font-label text-label-lg ${active ? 'text-on-primary-container' : 'text-on-surface'}`}>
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
                onClick={() => void handleConfirmPayment()}
                disabled={authLoading || confirming}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-on-primary shadow-sm hover:bg-primary-hover transition-colors duration-150 font-label text-label-lg whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">lock</span>
                {confirming
                  ? state.paymentMethod === 'cash'
                    ? 'Confirming Booking…'
                    : 'Opening Razorpay…'
                  : state.paymentMethod === 'cash'
                    ? 'Continue with Cash'
                    : `Open Razorpay & Pay ${formatInr(state.paymentPlan === 'advance' ? pricing.advanceAmount : pricing.total)}`}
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
                  <dt className="font-body text-body-sm text-on-surface-variant">Date &amp; Session</dt>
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
                  <dt className="font-body text-body-sm text-on-surface-variant">Guests &amp; Seating</dt>
                  <dd className="font-label text-label-lg text-on-surface tabular-nums text-right">
                    {state.guestCount} • {state.seatingStyle}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-body text-body-sm text-on-surface-variant">Menu Selection</dt>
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
                <div className="flex justify-between gap-4 pt-2">
                  <dt className="font-body text-body-sm text-on-surface-variant">
                    {state.paymentMethod === 'cash' ? 'Amount Due at Venue' : 'Amount to Pay Now'}
                  </dt>
                  <dd className="font-title text-title-md text-primary tabular-nums">
                    {formatInr(state.paymentPlan === 'advance' ? pricing.advanceAmount : pricing.total)}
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
