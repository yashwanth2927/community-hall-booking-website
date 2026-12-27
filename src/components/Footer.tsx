import React from 'react';
import { useBooking } from '../context/BookingContext';

interface FooterProps {
  variant?: 'full' | 'compact';
}

export const Footer: React.FC<FooterProps> = ({ variant = 'compact' }) => {
  const { navigate } = useBooking();

  if (variant === 'full') {
    return (
      <footer className="bg-dark-brown text-on-dark-brown py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 flex flex-col gap-3">
            <span className="font-headline text-headline-sm">Community Hall</span>
            <p className="font-body text-body-sm text-on-dark-brown/80 max-w-sm">
              Civic &amp; Cultural Commons serving neighborhood celebrations, workshops, concerts, and shared meals since 1998.
            </p>
          </div>
          <div className="flex flex-col gap-2 items-start">
            <span className="font-label text-label-md uppercase tracking-wider text-accent-gold">
              Explore
            </span>
            <button
              type="button"
              onClick={() => navigate('/', 'about')}
              className="font-body text-body-sm text-on-dark-brown/80 hover:text-on-dark-brown"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => navigate('/', 'halls')}
              className="font-body text-body-sm text-on-dark-brown/80 hover:text-on-dark-brown"
            >
              Our 4 Halls
            </button>
            <button
              type="button"
              onClick={() => navigate('/', 'facilities')}
              className="font-body text-body-sm text-on-dark-brown/80 hover:text-on-dark-brown"
            >
              Facilities
            </button>
            <button
              type="button"
              onClick={() => navigate('/', 'events')}
              className="font-body text-body-sm text-on-dark-brown/80 hover:text-on-dark-brown"
            >
              Upcoming Events
            </button>
          </div>
          <div className="flex flex-col gap-2 items-start">
            <span className="font-label text-label-md uppercase tracking-wider text-accent-gold">
              Booking Flow
            </span>
            <button
              type="button"
              onClick={() => navigate('/book/details')}
              className="font-body text-body-sm text-on-dark-brown/80 hover:text-on-dark-brown"
            >
              Book a Hall
            </button>
            <button
              type="button"
              onClick={() => navigate('/book/halls')}
              className="font-body text-body-sm text-on-dark-brown/80 hover:text-on-dark-brown"
            >
              Find Your Hall
            </button>
            <button
              type="button"
              onClick={() => navigate('/book/tour')}
              className="font-body text-body-sm text-on-dark-brown/80 hover:text-on-dark-brown"
            >
              3D Hall Tour
            </button>
            <button
              type="button"
              onClick={() => navigate('/reviews/new')}
              className="font-body text-body-sm text-on-dark-brown/80 hover:text-on-dark-brown"
            >
              Rate Your Experience
            </button>
            <button
              type="button"
              onClick={() => navigate('/verify-pass')}
              className="font-body text-body-sm text-on-dark-brown/80 hover:text-on-dark-brown"
            >
              Verify Pass
            </button>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-dark-brown text-on-dark-brown py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="font-headline text-headline-sm">
          Community Hall • Civic &amp; Cultural Commons
        </span>
        <span className="font-body text-body-sm text-on-dark-brown/80">
          418 Commons Boulevard, Oakwood District • (555) 234-8910
        </span>
      </div>
    </footer>
  );
};
