import React, { useEffect, useState } from 'react';
import { IMAGES } from '../data/halls';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { ResilientImage } from '../components/ResilientImage';
import { Footer } from '../components/Footer';
import { sendBookingDetailsEmail } from '../services/email';
import { SupabaseAccountPanel } from '../components/SupabaseAccountPanel';

export const YourDetailsPage: React.FC = () => {
  const { state, updateState, navigate, aiPlanAppliedNote } = useBooking();
  const { passwordRecovery } = useAuth();
  const [name, setName] = useState(state.organizerName);
  const [email, setEmail] = useState(state.organizerEmail);
  const [address, setAddress] = useState(state.organizerAddress);
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    address?: string;
  }>({});

  useEffect(() => {
    if (passwordRecovery) setShowAccountForm(true);
  }, [passwordRecovery]);

  const validateFields = () => {
    const errors: typeof fieldErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      errors.name = 'Please enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailPattern.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!address.trim() || address.trim().length < 5) {
      errors.address = 'Please enter your complete street address.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContinue = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateFields()) return;
    if (isSending) return;

    setIsSending(true);
    setSubmitError('');
    try {
      await sendBookingDetailsEmail({
        name: name.trim(),
        email: email.trim(),
        address: address.trim(),
      });
      updateState({
        organizerName: name.trim(),
        organizerEmail: email.trim(),
        organizerAddress: address.trim(),
        organizerDetailsComplete: true,
        ...(state.bookingConfirmed
          ? { bookingConfirmed: false, bookingId: '', eventName: '' }
          : {}),
      });
      navigate('/book/halls');
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Could not email your details. Please try again.'
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageBanner kicker="Step 1 of 9" title="Your Details" />

      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-10">
          <ProgressCard
            label="1. Your Details"
            percentLabel="11% Complete"
            percentValue={11}
            backTo={{ path: '/', label: 'Back to Home' }}
          />

          {aiPlanAppliedNote && (
            <div className="rounded-xl border border-primary/40 bg-primary-container/50 px-5 py-3.5 flex items-center gap-3 text-on-primary-container">
              <span className="material-symbols-outlined text-primary text-title-md shrink-0" aria-hidden="true">
                auto_awesome
              </span>
              <span className="font-body text-body-md">
                {aiPlanAppliedNote} Complete your contact details to continue with this plan.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Hall Photo and Booking Benefits */}
            <aside className="lg:col-span-5 rounded-xl border border-outline-variant bg-surface-container overflow-hidden shadow-sm">
              <ResilientImage
                src={IMAGES.banyanGrand}
                alt="Banyan Grand Hall interior"
                className="w-full h-60 object-cover"
                fallbackTitle="Banyan Grand Hall"
              />
              <div className="p-6 flex flex-col gap-5">
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    Why Book With Us
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    Enter your contact details to continue to hall matching, 3D tours, and date holds.
                  </p>
                </div>
                <ul className="flex flex-col gap-3.5">
                  <li className="flex items-start gap-3">
                    <span
                      className="material-symbols-outlined text-primary text-title-md mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      verified_user
                    </span>
                    <div>
                      <p className="font-label text-label-lg text-on-surface">
                        Instant 24-Hour Date Hold
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Reserve your preferred session while finalizing arrangements.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span
                      className="material-symbols-outlined text-primary text-title-md mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      view_in_ar
                    </span>
                    <div>
                      <p className="font-label text-label-lg text-on-surface">
                        Interactive 3D Walkthrough
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Inspect seating layouts, dining wings, and garden photo spots.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span
                      className="material-symbols-outlined text-primary text-title-md mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      receipt_long
                    </span>
                    <div>
                      <p className="font-label text-label-lg text-on-surface">
                        Transparent Civic Pricing
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Zero hidden service surcharges; pay 25% advance or full amount.
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
            </aside>

            {/* Right: Contact details form */}
            <section className="lg:col-span-7 rounded-xl border border-outline-variant bg-surface-container p-6 sm:p-8 shadow-sm flex flex-col gap-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Organizer Contact Details
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">
                    All fields are required. We’ll email these details to the hall team when you continue.
                  </p>
                </div>
                <button
                  type="button"
                  aria-expanded={showAccountForm}
                  aria-controls="new-user-account-form"
                  onClick={() => setShowAccountForm((visible) => !visible)}
                  className="rounded-full border border-primary px-5 py-2.5 font-label text-label-md text-primary hover:bg-primary-container/40 transition-colors"
                >
                  {showAccountForm ? 'Close account form' : 'New user? Create account'}
                </button>
              </div>

              {showAccountForm && (
                <div id="new-user-account-form">
                  <SupabaseAccountPanel
                    fullName={name}
                    initialEmail={email}
                    title="Create your account"
                    description="Use an email and password to save your booking and access it later."
                  />
                </div>
              )}

              <form
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
                onSubmit={handleContinue}
              >
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    Name <span className="text-error">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSubmitError('');
                      setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Enter your full name"
                    className={`w-full rounded-lg border px-4 py-3 text-body-md text-on-surface bg-surface-container focus:ring-1 focus:outline-none ${
                      fieldErrors.name
                        ? 'border-error focus:border-error focus:ring-error'
                        : 'border-outline-variant focus:border-primary focus:ring-primary'
                    }`}
                  />
                  {fieldErrors.name && (
                    <span className="font-body text-body-sm text-error">{fieldErrors.name}</span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    Email <span className="text-error">*</span>
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSubmitError('');
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@example.com"
                    className={`w-full rounded-lg border px-4 py-3 text-body-md text-on-surface bg-surface-container focus:ring-1 focus:outline-none ${
                      fieldErrors.email
                        ? 'border-error focus:border-error focus:ring-error'
                        : 'border-outline-variant focus:border-primary focus:ring-primary'
                    }`}
                  />
                  {fieldErrors.email && (
                    <span className="font-body text-body-sm text-error">{fieldErrors.email}</span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5 md:col-span-2">
                  <span className="font-label text-label-md text-on-surface">
                    Address <span className="text-error">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setSubmitError('');
                      setFieldErrors((prev) => ({ ...prev, address: undefined }));
                    }}
                    placeholder="Street address, neighborhood, city"
                    className={`w-full rounded-lg border px-4 py-3 text-body-md text-on-surface bg-surface-container focus:ring-1 focus:outline-none ${
                      fieldErrors.address
                        ? 'border-error focus:border-error focus:ring-error'
                        : 'border-outline-variant focus:border-primary focus:ring-primary'
                    }`}
                  />
                  {fieldErrors.address && (
                    <span className="font-body text-body-sm text-error">
                      {fieldErrors.address}
                    </span>
                  )}
                </label>

                {submitError && (
                  <p
                    role="alert"
                    className="md:col-span-2 rounded-lg bg-error-container text-on-error-container px-4 py-2.5 font-body text-body-sm"
                  >
                    {submitError}
                  </p>
                )}
                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSending}
                    className="inline-flex items-center justify-center rounded-full bg-primary px-7 py-3 text-on-primary shadow-sm hover:bg-primary-hover transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
                  >
                    {isSending ? 'Sending details...' : 'Email Details & Continue'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
