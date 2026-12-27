import React from 'react';
import { HALLS, IMAGES, UPCOMING_EVENTS, HallId } from '../data/halls';
import { useBooking } from '../context/BookingContext';
import { ResilientImage } from '../components/ResilientImage';
import { Footer } from '../components/Footer';
import { getDefaultSeatingForHall } from '../three/hallTypes';

const FACILITIES = [
  {
    icon: 'restaurant',
    title: 'Dedicated Dining Hall',
    description: 'Separate buffet wing with commercial prep kitchen and veg/non-veg service bays.',
  },
  {
    icon: 'local_parking',
    title: '80-Car Valet Parking',
    description: 'Shaded ground-level lot with EV charging bays and accessible drop-off porch.',
  },
  {
    icon: 'photo_camera',
    title: 'Garden Photoshoot Veranda',
    description: 'Sunlit stone arches and landscaped courtyard reserved for portraits.',
  },
  {
    icon: 'bed',
    title: 'Private Suite Rooms',
    description: 'Air-conditioned dressing suites and green rooms with private washrooms.',
  },
  {
    icon: 'surround_sound',
    title: 'Concert-Grade AV & Lighting',
    description: 'Warm dimmable chandeliers, wireless microphones, and acoustic stage rigging.',
  },
  {
    icon: 'volunteer_activism',
    title: 'Surplus Food Donation Guide',
    description: 'Save surplus meal details on your booking and contact an NGO directly to share untouched food.',
  },
];

export const HomePage: React.FC = () => {
  const { navigate, updateState, reviews, openAiPlanner } = useBooking();

  const handleOpenHallTour = (hallId: HallId, defaultCap: number) => {
    const hall = HALLS.find((h) => h.id === hallId) ?? HALLS[0];
    updateState({
      selectedHallId: hallId,
      guestCount: Math.min(defaultCap, Math.max(40, Math.round(defaultCap * 0.6))),
      seatingStyle: getDefaultSeatingForHall(hallId),
      suiteSelection: `${hall.roomsLabel} (Included)`,
    });
    navigate('/book/tour', undefined, hallId);
  };

  return (
    <div className="flex-1 flex flex-col">
      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="relative min-h-[620px] flex items-center overflow-hidden">
          <ResilientImage
            src={IMAGES.heroBanquet}
            alt="Banquet hall with crystal chandeliers, round tables, and gold chairs"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-brown/95 via-dark-brown/75 to-dark-brown/30" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-page-margin py-16 w-full">
            <div className="max-w-2xl flex flex-col items-start gap-6">
              <div className="inline-flex items-center gap-2.5 rounded-full bg-dark-brown/70 border border-on-primary/20 px-4 py-2 text-on-primary">
                <span className="h-2.5 w-2.5 rounded-full bg-accent-gold shrink-0" aria-hidden="true" />
                <span className="font-label text-label-md">
                  Sunlit Timber Architecture • Open to Neighbors &amp; Creators
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-primary text-balance">
                Where Neighbors Gather,
                <br />
                Celebrate &amp; Grow
              </h1>

              <p className="font-body text-body-lg text-on-primary/90 max-w-xl text-pretty">
                Step beneath warm exposed timber trusses and tall arched windows overlooking lush gardens. Community Hall hosts neighborhood dinners, workshops, concerts, and milestone gatherings.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/book/details')}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-7 py-3.5 text-on-secondary shadow-sm transition-colors duration-150 hover:bg-primary font-label text-label-lg whitespace-nowrap shrink-0"
                >
                  Book a Hall →
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/', 'events')}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-container px-7 py-3.5 text-on-surface shadow-sm transition-colors duration-150 hover:bg-surface-container-high font-label text-label-lg whitespace-nowrap shrink-0"
                >
                  Upcoming Events
                </button>
                <button
                  type="button"
                  onClick={() => openAiPlanner('event')}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-accent-gold px-6 py-3.5 text-on-accent-gold shadow-sm transition-colors duration-150 hover:opacity-95 font-label text-label-lg whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    auto_awesome
                  </span>
                  Ask AI Planner
                </button>
              </div>

              <div className="w-full max-w-md border-b border-on-primary/25 pt-4" />
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-section">
          <div className="max-w-7xl mx-auto px-4 sm:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="font-label text-label-md uppercase tracking-widest text-secondary">
                Our Civic Commons
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                A Warm Gathering Place Built for Every Milestone
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Founded in 1998 as a neighborhood cultural trust, Community Hall pairs classic arched architecture with modern acoustics, flexible dining suites, and transparent civic pricing for families, artists, and local organizations.
              </p>
              <div className="grid grid-cols-3 gap-4 pt-2">
                <div className="rounded-xl border border-outline-variant bg-surface-container p-4">
                  <p className="font-headline text-headline-md text-primary tabular-nums">4</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Distinct Halls</p>
                </div>
                <div className="rounded-xl border border-outline-variant bg-surface-container p-4">
                  <p className="font-headline text-headline-md text-primary tabular-nums">600</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Max Capacity</p>
                </div>
                <div className="rounded-xl border border-outline-variant bg-surface-container p-4">
                  <p className="font-headline text-headline-md text-primary tabular-nums">1,240+</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Events Hosted</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-xl overflow-hidden border border-outline-variant shadow-sm bg-surface-container">
                <ResilientImage
                  src={IMAGES.lotusHall}
                  alt="Lotus Hall interior with arched windows and warm timber beams"
                  className="w-full h-80 object-cover"
                  fallbackTitle="Lotus Hall"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4 Hall Cards Section */}
        <section id="halls" className="py-section bg-surface-container-low border-y border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md uppercase tracking-widest text-secondary">
                  Our Spaces
                </span>
                <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                  Four Halls for Every Gathering
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/book/halls')}
                className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container px-5 py-2.5 text-primary hover:bg-surface-container-high transition-colors duration-150 font-label text-label-lg whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                Compare All Halls →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {HALLS.map((hall) => (
                <article
                  key={hall.id}
                  className="rounded-xl border border-outline-variant bg-surface-container shadow-sm overflow-hidden flex flex-col h-full"
                >
                  <ResilientImage
                    src={hall.image}
                    alt={hall.name}
                    className="w-full h-48 object-cover"
                    fallbackTitle={hall.name}
                  />
                  <div className="p-5 flex flex-col gap-3 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-headline text-headline-sm text-on-surface">
                        {hall.name}
                      </h3>
                      <span className="font-title text-title-md text-primary tabular-nums shrink-0">
                        {hall.perDayPriceLabel}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {hall.homeSummarySpecs}
                    </p>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {hall.homeDescription}
                    </p>
                    <div className="pt-3 mt-auto border-t border-outline-variant">
                      <button
                        type="button"
                        onClick={() => handleOpenHallTour(hall.id, hall.capacity)}
                        className="inline-flex w-full items-center justify-center rounded-full bg-primary px-4 py-2.5 text-on-primary hover:bg-primary-hover transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
                      >
                        View in 3D
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Facilities Section */}
        <section id="facilities" className="py-section">
          <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-10">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-label-md uppercase tracking-widest text-secondary">
                Included Amenities
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                Thoughtful Facilities for Smooth Hosting
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FACILITIES.map((fac) => (
                <div
                  key={fac.title}
                  className="rounded-xl border border-outline-variant bg-surface-container p-6 flex items-start gap-4"
                >
                  <span
                    className="material-symbols-outlined text-primary text-headline-md shrink-0"
                    aria-hidden="true"
                  >
                    {fac.icon}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-title-md text-on-surface">{fac.title}</h3>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {fac.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Upcoming Events Section */}
        <section id="events" className="py-section bg-surface-container-low border-y border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-10">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md uppercase tracking-widest text-secondary">
                Calendar Highlights
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                Upcoming Community Events
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {UPCOMING_EVENTS.map((ev) => (
                <article
                  key={ev.id}
                  className="rounded-xl border border-outline-variant bg-surface-container p-6 flex flex-col gap-4 h-full"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md rounded-full bg-primary-container text-on-primary-container px-3 py-1 tabular-nums whitespace-nowrap">
                      {ev.dateStr}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant truncate">
                      {ev.hall}
                    </span>
                  </div>
                  <h3 className="font-headline text-headline-sm text-on-surface">{ev.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">{ev.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Reviews Section */}
        <section id="reviews" className="py-section">
          <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md uppercase tracking-widest text-secondary">
                  Neighbor Stories
                </span>
                <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                  Loved by Hosts &amp; Guests
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/reviews/new')}
                className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container px-5 py-2.5 text-primary hover:bg-surface-container-high transition-colors duration-150 font-label text-label-lg whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                Leave a Review
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {reviews.slice(0, 6).map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-xl border border-outline-variant bg-surface-container p-6 flex flex-col gap-4 h-full"
                >
                  <div className="flex items-center gap-1 text-primary" aria-label={`${rev.stars} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`material-symbols-outlined text-title-md ${
                          star <= rev.stars ? 'text-primary' : 'text-outline'
                        }`}
                        style={{
                          fontVariationSettings: `'FILL' ${star <= rev.stars ? 1 : 0}`,
                        }}
                        aria-hidden="true"
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant flex-1">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                  <div>
                    <p className="font-title text-title-md text-on-surface">{rev.author}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">{rev.meta}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-section bg-surface-container-low border-t border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="font-label text-label-md uppercase tracking-widest text-secondary">
                Visit or Write
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
                Ready to Reserve Your Date?
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Walk-in tours are welcome Tuesday through Sunday, 9:00 AM to 6:00 PM at 418 Commons Boulevard, Oakwood District.
              </p>
              <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-center gap-3 text-on-surface">
                  <span className="material-symbols-outlined text-primary" aria-hidden="true">
                    call
                  </span>
                  <span className="font-body text-body-md tabular-nums">(555) 234-8910</span>
                </div>
                <div className="flex items-center gap-3 text-on-surface">
                  <span className="material-symbols-outlined text-primary" aria-hidden="true">
                    mail
                  </span>
                  <span className="font-body text-body-md">bookings@communityhall.org</span>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/book/details')}
                  className="inline-flex items-center justify-center rounded-full bg-primary px-7 py-3.5 text-on-primary shadow-sm hover:bg-primary-hover transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
                >
                  Start Hall Booking →
                </button>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-xl overflow-hidden border border-outline-variant bg-surface-container shadow-sm">
                <ResilientImage
                  src={IMAGES.photoshootGarden}
                  alt="Sunlit arched veranda and garden courtyard at Community Hall"
                  className="w-full h-72 object-cover"
                  fallbackTitle="Garden Courtyard"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer variant="full" />
    </div>
  );
};
