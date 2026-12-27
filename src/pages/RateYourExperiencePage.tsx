import React, { useState } from 'react';
import { useBooking } from '../context/BookingContext';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { SupabaseAccountPanel } from '../components/SupabaseAccountPanel';

export const RateYourExperiencePage: React.FC = () => {
  const { state, updateState, addReview, navigate } = useBooking();
  const { user } = useAuth();
  const [stars, setStars] = useState<number>(5);
  const [reviewerName, setReviewerName] = useState<string>(state.organizerName);
  const [comment, setComment] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeName = reviewerName.trim();
    if (!activeName) {
      setErrorMsg('Please enter your name so your review appears properly.');
      return;
    }
    if (!comment.trim()) {
      setErrorMsg('Please write a short comment about your experience.');
      return;
    }
    if (!user) {
      setErrorMsg('Sign in to your account before submitting a review.');
      return;
    }
    setErrorMsg('');
    if (activeName !== state.organizerName) {
      updateState({ organizerName: activeName });
    }
    setSubmitting(true);
    try {
      await addReview(stars, comment, activeName);
      navigate('/book/thank-you');
    } catch (error: unknown) {
      setErrorMsg(error instanceof Error ? error.message : 'Could not save your review online.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageBanner kicker="Step 8 of 9" title="Rate Your Experience" />

      <main className="flex-1 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-page-margin flex flex-col gap-8">
          <ProgressCard
            label="8. Rate Your Experience"
            percentLabel="95% Complete"
            percentValue={95}
            backTo={{
              path: state.bookingConfirmed ? '/book/confirmed' : '/',
              label: 'Back',
            }}
          />

          {/* Review Card */}
          <section className="rounded-xl border border-outline-variant bg-surface-container p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                How Was Booking With Community Hall?
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Your review will be published on the Home page with your name.
              </p>
            </div>

            {!user && <SupabaseAccountPanel fullName={reviewerName} />}

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {!state.organizerName.trim() ? (
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Your Name</span>
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-lg border border-outline-variant bg-surface-container px-4 py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>
              ) : (
                <div className="rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 flex items-center justify-between gap-2">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Posting review as
                  </span>
                  <span className="font-title text-title-md text-primary">
                    {state.organizerName.trim()}
                  </span>
                </div>
              )}

              {/* 5 Star Rating */}
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface">Overall Rating</span>
                <div
                  className="flex items-center gap-2 flex-wrap"
                  role="radiogroup"
                  aria-label="Star rating"
                >
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const filled = starVal <= stars;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setStars(starVal)}
                        aria-label={`${starVal} star${starVal > 1 ? 's' : ''}`}
                        aria-checked={stars === starVal}
                        role="radio"
                        className={`p-1.5 rounded-lg hover:bg-surface-container-high transition-colors duration-150 ${
                          filled ? 'text-primary' : 'text-outline'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-display-md"
                          style={{ fontVariationSettings: `'FILL' ${filled ? 1 : 0}` }}
                        >
                          star
                        </span>
                      </button>
                    );
                  })}
                  <span className="font-label text-label-lg text-on-surface-variant ml-2 tabular-nums">
                    {stars} / 5 Stars
                  </span>
                </div>
              </div>

              {/* Comment Box */}
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Your Comments</span>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Share what you liked about the 3D tour, date availability, or hall facilities..."
                  className="w-full rounded-lg border border-outline-variant bg-surface-container px-4 py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-lg bg-error-container text-on-error-container px-4 py-2.5 font-body text-body-sm"
                >
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={!user || submitting}
                  className="inline-flex items-center justify-center rounded-full bg-primary px-7 py-3.5 text-on-primary shadow-sm hover:bg-primary-hover transition-colors duration-150 font-label text-label-lg whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? 'Saving review…' : 'Submit Review &amp; Finish'}
                </button>
                {state.bookingConfirmed && (
                  <button
                    type="button"
                    onClick={() => navigate('/book/thank-you')}
                    className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container px-5 py-3 text-on-surface-variant hover:border-primary hover:text-primary transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
                  >
                    Skip to Thank You →
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
