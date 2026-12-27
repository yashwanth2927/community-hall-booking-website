import React, { useState } from 'react';
import { useBooking, RoutePath } from '../context/BookingContext';

export const Header: React.FC = () => {
  const { route, navigate, state } = useBooking();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = route === '/';
  const isReviews = route === '/reviews/new';
  const isVerify = route === '/verify-pass';
  const isHallsFlow =
    route === '/book/halls' ||
    route === '/book/tour' ||
    route === '/book/date' ||
    route === '/book/menu' ||
    route === '/book/arrangements' ||
    route === '/book/payment' ||
    route === '/book/confirmed' ||
    route === '/book/thank-you';

  const organizerNameForHeader =
    state.organizerDetailsComplete && state.organizerName.trim() ? state.organizerName.trim() : '';

  const handleNav = (to: RoutePath, hash?: string) => {
    setMobileOpen(false);
    navigate(to, hash);
  };

  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleNav('/', 'top')}
          className="flex items-center gap-3 shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-lg"
        >
          <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center text-on-primary shadow-sm shrink-0">
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M5 21V11a7 7 0 0 1 14 0v10" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 21h18" strokeLinecap="round" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-headline-sm text-on-surface leading-tight whitespace-nowrap">
              Community Hall
            </span>
            <span className="font-label text-label-md text-primary uppercase tracking-widest whitespace-nowrap">
              CIVIC &amp; CULTURAL COMMONS
            </span>
          </div>
        </button>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-4 xl:gap-5">
          <button
            type="button"
            onClick={() => handleNav('/', 'top')}
            className={`font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
              isHome
                ? 'text-primary border-b-2 border-primary pb-0.5'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'about')}
            className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'halls')}
            className={`font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
              isHallsFlow
                ? 'text-primary border-b-2 border-primary pb-0.5'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Halls
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'facilities')}
            className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Facilities
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'events')}
            className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Upcoming Events
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'reviews')}
            className={`font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
              isReviews
                ? 'text-primary border-b-2 border-primary pb-0.5'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Reviews
          </button>
          <button
            type="button"
            onClick={() => handleNav('/verify-pass')}
            className={`font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
              isVerify
                ? 'text-primary border-b-2 border-primary pb-0.5'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Verify Pass
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'contact')}
            className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Contact
          </button>

          {organizerNameForHeader && (
            <span
              data-testid="welcome-user-badge"
              className="font-label text-label-md text-primary whitespace-nowrap max-w-[160px] truncate"
              title={`Welcome, ${organizerNameForHeader}`}
            >
              Welcome, {organizerNameForHeader}
            </span>
          )}

          <button
            type="button"
            onClick={() => handleNav('/book/details')}
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-on-primary shadow-sm transition-colors duration-150 hover:bg-primary-hover whitespace-nowrap shrink-0 font-label text-label-lg"
          >
            Book a Hall
          </button>
        </nav>

        <div className="flex lg:hidden items-center gap-2.5">
          {organizerNameForHeader && (
            <span className="hidden sm:inline font-label text-label-md text-primary whitespace-nowrap max-w-[140px] truncate">
              Welcome, {organizerNameForHeader}
            </span>
          )}
          <button
            type="button"
            onClick={() => handleNav('/book/details')}
            className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-on-primary shadow-sm hover:bg-primary-hover font-label text-label-md whitespace-nowrap shrink-0"
          >
            Book a Hall
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline-variant bg-surface-container text-on-surface"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-outline-variant bg-surface-container px-4 py-4 flex flex-col gap-2">
          {organizerNameForHeader && (
            <div className="px-3 py-2 font-label text-label-md text-primary border-b border-outline-variant mb-1">
              Welcome, {organizerNameForHeader}
            </div>
          )}
          <button
            type="button"
            onClick={() => handleNav('/', 'top')}
            className="text-left px-3 py-2 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container-high"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'about')}
            className="text-left px-3 py-2 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container-high"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'halls')}
            className="text-left px-3 py-2 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container-high"
          >
            Halls
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'facilities')}
            className="text-left px-3 py-2 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container-high"
          >
            Facilities
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'events')}
            className="text-left px-3 py-2 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container-high"
          >
            Upcoming Events
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'reviews')}
            className="text-left px-3 py-2 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container-high"
          >
            Reviews
          </button>
          <button
            type="button"
            onClick={() => handleNav('/verify-pass')}
            className="text-left px-3 py-2 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container-high"
          >
            Verify Pass
          </button>
          <button
            type="button"
            onClick={() => handleNav('/', 'contact')}
            className="text-left px-3 py-2 rounded-lg font-label text-label-lg text-on-surface hover:bg-surface-container-high"
          >
            Contact
          </button>
        </div>
      )}
    </header>
  );
};
