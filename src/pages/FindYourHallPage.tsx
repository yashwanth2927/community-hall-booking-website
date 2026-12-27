import React, { useMemo } from 'react';
import { HALLS, HallInfo } from '../data/halls';
import { useBooking, HallPreferences } from '../context/BookingContext';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { ResilientImage } from '../components/ResilientImage';
import { Footer } from '../components/Footer';
import { getDefaultSeatingForHall } from '../three/hallTypes';

function scoreHall(hall: HallInfo, prefs: HallPreferences): number {
  let score = 0;
  if (hall.eventTypes.includes(prefs.eventType)) score += 1;
  if (hall.guestTier === prefs.guests) score += 1;
  if (hall.climate === prefs.climate) score += 1;
  if (hall.budgetTier === prefs.budget) score += 1;
  if (
    (prefs.dining === 'Full Dining Wing' && hall.hasFullDining) ||
    (prefs.dining === 'Light Refreshments' && !hall.hasFullDining)
  ) {
    score += 1;
  }
  if (
    (prefs.parking === '80 Car Parking' && hall.parkingCars >= 80) ||
    (prefs.parking === '40 Cars' && hall.parkingCars === 40) ||
    (prefs.parking === '10–20 Cars' && hall.parkingCars <= 20)
  ) {
    score += 1;
  }
  if (
    (prefs.photoshoot === 'Garden Veranda' && hall.hasGardenVeranda) ||
    (prefs.photoshoot === 'Not Needed' && !hall.hasGardenVeranda)
  ) {
    score += 1;
  }
  if (
    (prefs.rooms === '8 Suite Rooms' && hall.roomsCount >= 8) ||
    (prefs.rooms === '4 Rooms' && hall.roomsCount === 4) ||
    (prefs.rooms === '1–2 Rooms' && hall.roomsCount <= 2)
  ) {
    score += 1;
  }
  return score;
}

export const FindYourHallPage: React.FC = () => {
  const { state, updatePreferences, updateState, navigate, openAiPlanner } = useBooking();
  const prefs = state.preferences;

  const scoredHalls = useMemo(() => {
    const withScores = HALLS.map((hall) => ({
      hall,
      score: scoreHall(hall, prefs),
    }));
    const maxScore = Math.max(...withScores.map((item) => item.score));
    return { items: withScores, maxScore };
  }, [prefs]);

  const handleSelectHall = (hall: HallInfo) => {
    const defaultGuest =
      hall.id === 'banyan' ? 350 : hall.id === 'lotus' ? 220 : hall.id === 'neem' ? 140 : 60;
    updateState({
      selectedHallId: hall.id,
      guestCount: defaultGuest,
      seatingStyle: getDefaultSeatingForHall(hall.id),
      suiteSelection: `${hall.roomsLabel} (Included)`,
    });
    navigate('/book/tour', undefined, hall.id);
  };

  const ChipGroup = <K extends keyof HallPreferences>({
    label,
    prefKey,
    options,
    tabular = false,
  }: {
    label: string;
    prefKey: K;
    options: HallPreferences[K][];
    tabular?: boolean;
  }) => (
    <div className="flex flex-col gap-2">
      <span className="font-label text-label-md text-on-surface">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = prefs[prefKey] === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => updatePreferences({ [prefKey]: option } as Partial<HallPreferences>)}
              className={`rounded-full px-3.5 py-1.5 text-label-md font-label transition-colors duration-150 whitespace-nowrap ${
                tabular ? 'tabular-nums' : ''
              } ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col">
      <PageBanner kicker="Step 2 of 9" title="Find Your Hall" />

      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-10">
          <ProgressCard
            label="2. Preferences & Hall Brochures"
            percentLabel="22% Complete"
            percentValue={22}
            backTo={{ path: '/book/details', label: 'Back' }}
          />

          {/* Questions Grid */}
          <section className="rounded-xl border border-outline-variant bg-surface-container p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Tell Us About Your Gathering
                </h2>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  Select your preferences below to highlight the best-fitting hall brochure.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAiPlanner('event')}
                className="inline-flex items-center gap-2 rounded-full bg-accent-gold px-5 py-2.5 text-on-accent-gold shadow-sm hover:opacity-95 transition-opacity font-label text-label-lg whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  auto_awesome
                </span>
                Ask AI Planner
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <ChipGroup
                label="Event Type"
                prefKey="eventType"
                options={['Reception', 'Workshop', 'Concert']}
              />
              <ChipGroup
                label="Guests"
                prefKey="guests"
                options={['Up to 80', '80–300', '300–600']}
                tabular
              />
              <ChipGroup
                label="AC or Non-AC"
                prefKey="climate"
                options={['AC', 'Non-AC']}
              />
              <ChipGroup
                label="Budget"
                prefKey="budget"
                options={['Under ₹15,000', '₹15,000–₹30,000', '₹30,000+']}
                tabular
              />
              <ChipGroup
                label="Dining"
                prefKey="dining"
                options={['Full Dining Wing', 'Light Refreshments']}
              />
              <ChipGroup
                label="Parking"
                prefKey="parking"
                options={['10–20 Cars', '40 Cars', '80 Car Parking']}
                tabular
              />
              <ChipGroup
                label="Photoshoot Area"
                prefKey="photoshoot"
                options={['Garden Veranda', 'Not Needed']}
              />
              <ChipGroup
                label="Rooms"
                prefKey="rooms"
                options={['1–2 Rooms', '4 Rooms', '8 Suite Rooms']}
                tabular
              />
            </div>
          </section>

          {/* Hall Brochures */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Hall Brochures</h2>
              <span className="font-body text-body-sm text-on-surface-variant">
                Showing all 4 halls
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {scoredHalls.items.map(({ hall, score }) => {
                const isBestMatch = score === scoredHalls.maxScore;
                return (
                  <article
                    key={hall.id}
                    className={`rounded-xl bg-surface-container shadow-sm overflow-hidden flex flex-col h-full transition-colors duration-150 ${
                      isBestMatch
                        ? 'border-2 border-primary'
                        : 'border border-outline-variant'
                    }`}
                  >
                    <div className="relative">
                      <ResilientImage
                        src={hall.image}
                        alt={hall.name}
                        className="w-full h-56 object-cover"
                        fallbackTitle={hall.name}
                      />
                      {isBestMatch && (
                        <span
                          role="status"
                          className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-accent-gold px-3.5 py-1 text-on-accent-gold shadow-sm"
                        >
                          <span
                            className="material-symbols-outlined text-body-sm"
                            aria-hidden="true"
                          >
                            star
                          </span>
                          <span className="font-label text-label-md">Best Match</span>
                        </span>
                      )}
                    </div>
                    <div className="p-6 flex flex-col gap-3 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-headline text-headline-sm text-on-surface">
                            {hall.name}
                          </h3>
                          <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                            {hall.brochureSpecs}
                          </p>
                        </div>
                        <span className="font-headline text-headline-sm text-primary tabular-nums shrink-0">
                          {hall.perDayPriceLabel}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {hall.brochureDescription}
                      </p>
                      <div className="pt-4 mt-auto border-t border-outline-variant flex items-center justify-between gap-3">
                        <span
                          className={`font-body text-body-sm ${
                            isBestMatch
                              ? 'text-primary font-semibold'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          {score === 8
                            ? 'Matches all 8 criteria'
                            : `Matches ${score} of 8 criteria`}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSelectHall(hall)}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-on-primary shadow-sm hover:bg-primary-hover transition-colors duration-150 whitespace-nowrap shrink-0"
                        >
                          <span
                            className="material-symbols-outlined text-title-md"
                            aria-hidden="true"
                          >
                            view_in_ar
                          </span>
                          <span className="font-label text-label-lg">View in 3D</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
