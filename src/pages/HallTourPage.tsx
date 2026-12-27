import React, { useState, useEffect } from 'react';
import { HALLS, IMAGES, HallId } from '../data/halls';
import { useBooking } from '../context/BookingContext';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { ThreeDHallCanvas, TourAreaId } from '../components/ThreeDHallCanvas';
import { getDefaultSeatingForHall, SeatingStyle } from '../three/hallTypes';
import { Footer } from '../components/Footer';

const AREA_TABS: { id: TourAreaId; label: string }[] = [
  { id: 'main', label: 'Main Hall' },
  { id: 'stage', label: 'Stage' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'dining', label: 'Dining' },
  { id: 'parking', label: 'Parking' },
  { id: 'photoshoot', label: 'Photoshoot' },
];

const SEATING_OPTIONS: SeatingStyle[] = ['Round Tables', 'Rows', 'U-Shaped'];

export const HallTourPage: React.FC = () => {
  const { state, updateState, selectedHall, navigate } = useBooking();
  const [activeArea, setActiveArea] = useState<TourAreaId>('main');
  const [rotateTrigger, setRotateTrigger] = useState({ dir: 0, seq: 0 });
  const [zoomTrigger, setZoomTrigger] = useState({ dir: 0, seq: 0 });
  const [guestInput, setGuestInput] = useState<string>(String(state.guestCount));

  // Sync guestInput if state.guestCount is updated externally (e.g., selecting a hall brochure)
  useEffect(() => {
    setGuestInput((prev) => (Number(prev) === state.guestCount ? prev : String(state.guestCount)));
  }, [state.guestCount]);

  const parsedGuests = Math.max(1, Number(guestInput) || 0);
  const isOverCapacity = parsedGuests > selectedHall.capacity;

  const suggestedLargerHall = HALLS.slice()
    .reverse()
    .find((h) => h.capacity >= parsedGuests);

  const areaDetailsByHall: Record<
    HallId,
    Record<TourAreaId, { caption: string; description: string }>
  > = {
    banyan: {
      main: {
        caption: 'Banyan Grand Hall — Royal Ballroom',
        description: `Expansive rectangular hall with tall maroon & gold arched walls, golden pillars, chandeliers, red carpet, and ${parsedGuests} seats (${state.seatingStyle}, AC, up to 600 seats).`,
      },
      stage: {
        caption: 'Royal Wedding Stage & Red Curtains',
        description:
          'Elevated maroon-and-gold stage framed by lush red velvet curtains, golden arch backdrop, and two royal throne chairs.',
      },
      rooms: {
        caption: '8 Royal Guest Suites',
        description:
          'Dedicated 8-suite guest wing arranged off a red-carpeted corridor with beds, headboards, and dressing vanities.',
      },
      dining: {
        caption: 'Grand Buffet Dining Hall',
        description:
          'Large marble dining wing featuring a long carved buffet island with golden chafing dishes and 8 round service tables.',
      },
      parking: {
        caption: '80-Car Royal Forecourt Parking',
        description:
          'Wide paved parking forecourt with a maroon-and-gold entrance porte-cochère accommodating up to 80 vehicles.',
      },
      photoshoot: {
        caption: 'Garden Fountain & Flower Arch',
        description:
          'Manicured lawn courtyard featuring a multi-tier stone water fountain and a blooming red floral portrait arch.',
      },
    },
    lotus: {
      main: {
        caption: 'Lotus Hall — Eight-Sided Celebration Pavilion',
        description: `Modern eight-sided octagonal hall in crisp white and soft pink with luminous ring lighting and ${parsedGuests} seats in ${state.seatingStyle} (AC, up to 300 seats).`,
      },
      stage: {
        caption: 'Round Lotus-Petal Stage',
        description:
          'Circular celebration stage ringed by 12 sculpted pink lotus petals, a pastel floral arch, and soft globe uplights.',
      },
      rooms: {
        caption: '4 Modern Dressing Suites',
        description:
          'Four bright white-and-blush guest suites equipped with pink lounge sofas and rose-gold dressing vanities.',
      },
      dining: {
        caption: 'Modern Side Dining Wing',
        description:
          'Sleek white marble side dining area with a pink-trimmed buffet counter and 4 contemporary round tables.',
      },
      parking: {
        caption: '40-Car Front Plaza Parking',
        description:
          'Organized modern paved parking plaza directly in front of the octagonal pavilion for up to 40 cars.',
      },
      photoshoot: {
        caption: 'Flower Wall & Lotus Pond',
        description:
          'Dedicated rear terrace pairing a pink-rose photo flower wall with a tranquil circular lotus pond and lily pads.',
      },
    },
    neem: {
      main: {
        caption: 'Neem Courtyard Hall — Open-Air Commons',
        description: `Open-sky courtyard (no roof, no chandeliers) enclosed by brick-red walls, stone flagstone floor, green plants, a corner neem tree, pedestal fans, and ${parsedGuests} wooden seats (Non-AC, 180 seats).`,
      },
      stage: {
        caption: 'Wooden Stage with Tiled Roof',
        description:
          'Carved timber stage sheltered beneath a sloped four-sided terracotta tiled roof draped with marigold garlands.',
      },
      rooms: {
        caption: '2 Brick & Timber Guest Rooms',
        description:
          'Cozy traditional 2-room brick cottage block topped with a pitched terracotta tile roof.',
      },
      dining: {
        caption: 'Outdoor Dining Under Thatched Roof',
        description:
          'Breezy open-air dining pavilion shaded by a golden straw thatched roof with long wooden tables and buffet benches.',
      },
      parking: {
        caption: '20-Car Shaded Courtyard Parking',
        description:
          'Rustic gravel courtyard parking apron in front of the brick gateway with bays for 20 vehicles.',
      },
      photoshoot: {
        caption: 'Wooden Swing with Marigold Flowers',
        description:
          'Carved wooden jhoola swing hung on brass chains beneath a timber pergola wrapped in bright marigold garlands.',
      },
    },
    teak: {
      main: {
        caption: 'Teak Studio Hall — Workshop & Meeting Square',
        description: `Compact square wooden studio with acoustic teak walls, floor-to-ceiling glass windows, AC, and ${parsedGuests} seats arranged in ${state.seatingStyle} (up to 80 seats).`,
      },
      stage: {
        caption: 'Projector Screen, Whiteboard & Platform',
        description:
          'Low wooden presenter platform paired with a wall-mounted projector screen, ceiling projector, and dry-erase whiteboard.',
      },
      rooms: {
        caption: '1 Private Speaker & Organizer Room',
        description:
          'Quiet 1-room studio lounge with a work desk and armchair adjacent to the main workshop floor.',
      },
      dining: {
        caption: 'Small Snack & Coffee Counter',
        description:
          'Compact refreshment wing featuring a wood-and-white snack bar, espresso station, and 3 bar stools.',
      },
      parking: {
        caption: '10-Car Studio Front Bay',
        description:
          'Convenient 10-car studio parking bay right outside the front entrance.',
      },
      photoshoot: {
        caption: 'Plain Backdrop & Studio Softbox Lights',
        description:
          'Dedicated portrait corner with a seamless cream cyclorama backdrop, posing stool, and twin tripod softbox lights.',
      },
    },
  };

  const currentArea = areaDetailsByHall[selectedHall.id][activeArea];

  const handleSelectHallSwitch = (hallId: HallId) => {
    const hall = HALLS.find((h) => h.id === hallId) ?? HALLS[0];
    updateState({
      selectedHallId: hallId,
      seatingStyle: getDefaultSeatingForHall(hallId),
      suiteSelection: `${hall.roomsLabel} (Included)`,
    });
    navigate('/book/tour', undefined, hallId);
  };

  const handleGuestChange = (raw: string) => {
    setGuestInput(raw);
    const num = Number(raw);
    if (!Number.isNaN(num) && num > 0) {
      updateState({ guestCount: Math.round(num) });
    }
  };

  const handleConfirmHall = () => {
    if (isOverCapacity) return;
    updateState({ guestCount: Math.max(selectedHall.minGuests, parsedGuests) });
    navigate('/book/date');
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageBanner kicker="Step 3 of 9" title="3D Hall Tour" />

      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-8">
          <ProgressCard
            label={`3. ${selectedHall.name} — 3D Space Explorer`}
            percentLabel="33% Complete"
            percentValue={33}
            backTo={{ path: '/book/halls', label: 'Back' }}
          />

          {/* Area Navigation Buttons + Hall Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Hall areas"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container p-1.5"
            >
              {AREA_TABS.map((tab) => {
                const active = activeArea === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveArea(tab.id)}
                    className={`rounded-full px-4 py-2 text-label-md sm:text-label-lg font-label transition-colors duration-150 whitespace-nowrap ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container p-1.5 overflow-x-auto max-w-full">
              {HALLS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => handleSelectHallSwitch(h.id)}
                  className={`rounded-full px-3 py-1.5 text-label-md font-label transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    selectedHall.id === h.id
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {h.id === 'banyan'
                    ? 'Banyan'
                    : h.id === 'lotus'
                      ? 'Lotus'
                      : h.id === 'neem'
                        ? 'Neem'
                        : 'Teak'}
                </button>
              ))}
            </div>
          </div>

          {/* 3D Viewer + Side Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Dedicated Per-Hall 3D Hall Model */}
            <section className="lg:col-span-8 flex flex-col gap-4">
              <div className="rounded-xl border border-outline-variant bg-surface-container overflow-hidden shadow-sm">
                <div className="relative h-[480px] bg-surface-container-high overflow-hidden">
                  <ThreeDHallCanvas
                    hallId={selectedHall.id}
                    guestCount={parsedGuests}
                    seatingStyle={state.seatingStyle}
                    activeArea={activeArea}
                    rotateTrigger={rotateTrigger}
                    zoomTrigger={zoomTrigger}
                    fallbackImage={selectedHall.tourMainImage || IMAGES.tourMain3D}
                    hallName={selectedHall.name}
                  />

                  {/* Top-left label (solid surface, no backdrop-filter over WebGL) */}
                  <div className="absolute top-4 left-4 rounded-full bg-dark-brown/90 px-4 py-2 text-on-dark-brown flex items-center gap-2 z-10 pointer-events-none max-w-[85%]">
                    <span
                      className="material-symbols-outlined text-accent-gold text-title-md shrink-0"
                      aria-hidden="true"
                    >
                      view_in_ar
                    </span>
                    <span className="font-label text-label-md truncate">{currentArea.caption}</span>
                  </div>

                  {/* Rotate & Zoom Controls */}
                  <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2 rounded-full bg-surface-container border border-outline-variant p-1.5 shadow-sm">
                    <button
                      type="button"
                      aria-label="Rotate left"
                      onClick={() => setRotateTrigger((r) => ({ dir: -1, seq: r.seq + 1 }))}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-high text-on-surface transition-colors duration-150"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        rotate_left
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="Rotate right"
                      onClick={() => setRotateTrigger((r) => ({ dir: 1, seq: r.seq + 1 }))}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-high text-on-surface transition-colors duration-150"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        rotate_right
                      </span>
                    </button>
                    <div className="w-px h-6 bg-outline-variant" />
                    <button
                      type="button"
                      aria-label="Zoom out"
                      onClick={() => setZoomTrigger((z) => ({ dir: -1, seq: z.seq + 1 }))}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-high text-on-surface transition-colors duration-150"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        zoom_out
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="Zoom in"
                      onClick={() => setZoomTrigger((z) => ({ dir: 1, seq: z.seq + 1 }))}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container-high text-on-surface transition-colors duration-150"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        zoom_in
                      </span>
                    </button>
                  </div>

                  <div className="absolute bottom-4 left-4 z-10 hidden sm:block rounded-full bg-dark-brown/85 px-3.5 py-1.5 text-on-dark-brown font-body text-body-sm pointer-events-none">
                    Drag to rotate • Scroll to zoom
                  </div>
                </div>
              </div>

              {/* Active Area Details Card */}
              <div className="rounded-xl border border-outline-variant bg-surface-container p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    {currentArea.caption}
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">
                    {currentArea.description}
                  </p>
                </div>
                <span className="font-label text-label-md text-primary whitespace-nowrap shrink-0 tabular-nums">
                  {parsedGuests} Guests • {state.seatingStyle}
                </span>
              </div>
            </section>

            {/* Side Panel */}
            <aside className="lg:col-span-4 rounded-xl border border-outline-variant bg-surface-container p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-outline-variant">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    {selectedHall.name}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {selectedHall.subtitle}
                  </p>
                </div>
                <span className="font-headline text-headline-sm text-primary tabular-nums shrink-0">
                  {selectedHall.perDayPriceLabel}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-surface-container-low p-3 border border-outline-variant">
                  <dt className="font-label text-label-md text-on-surface-variant">
                    Seating Capacity
                  </dt>
                  <dd className="font-title text-title-md text-on-surface tabular-nums mt-0.5">
                    {selectedHall.capacity} Seats
                  </dd>
                </div>
                <div className="rounded-lg bg-surface-container-low p-3 border border-outline-variant">
                  <dt className="font-label text-label-md text-on-surface-variant">Climate</dt>
                  <dd className="font-title text-title-md text-on-surface mt-0.5">
                    {selectedHall.climate}
                  </dd>
                </div>
                <div className="rounded-lg bg-surface-container-low p-3 border border-outline-variant">
                  <dt className="font-label text-label-md text-on-surface-variant">Rooms</dt>
                  <dd className="font-title text-title-md text-on-surface tabular-nums mt-0.5">
                    {selectedHall.roomsLabel}
                  </dd>
                </div>
                <div className="rounded-lg bg-surface-container-low p-3 border border-outline-variant">
                  <dt className="font-label text-label-md text-on-surface-variant">Parking</dt>
                  <dd className="font-title text-title-md text-on-surface tabular-nums mt-0.5">
                    {selectedHall.parkingCars} Cars
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-2">
                <label htmlFor="guest-count" className="font-label text-label-md text-on-surface">
                  Guest Count (max {selectedHall.capacity})
                </label>
                <input
                  id="guest-count"
                  type="number"
                  value={guestInput}
                  min={1}
                  max={2000}
                  onChange={(e) => handleGuestChange(e.target.value)}
                  className={`w-full rounded-lg border bg-surface-container px-4 py-2.5 text-body-md text-on-surface tabular-nums focus:ring-1 focus:outline-none ${
                    isOverCapacity
                      ? 'border-error focus:border-error focus:ring-error'
                      : 'border-outline-variant focus:border-primary focus:ring-primary'
                  }`}
                />
              </div>

              {isOverCapacity && (
                <div
                  role="alert"
                  className="rounded-xl bg-error-container text-on-error-container p-4 flex flex-col gap-2"
                >
                  <div className="flex items-start gap-2">
                    <span
                      className="material-symbols-outlined text-title-md shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      warning
                    </span>
                    <p className="font-body text-body-sm">
                      <strong>Hall too small:</strong> {selectedHall.name} fits up to{' '}
                      <span className="tabular-nums font-semibold">{selectedHall.capacity}</span>{' '}
                      guests, but you entered{' '}
                      <span className="tabular-nums font-semibold">{parsedGuests}</span>.
                    </p>
                  </div>
                  {suggestedLargerHall && (
                    <button
                      type="button"
                      onClick={() => handleSelectHallSwitch(suggestedLargerHall.id)}
                      className="self-start rounded-full bg-surface-container px-3.5 py-1.5 text-label-md font-label text-primary border border-outline-variant hover:bg-surface-container-high"
                    >
                      Switch to {suggestedLargerHall.name} ({suggestedLargerHall.capacity} seats)
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface">Seating Style</span>
                <div className="grid grid-cols-3 gap-2">
                  {SEATING_OPTIONS.map((style) => {
                    const active = state.seatingStyle === style;
                    return (
                      <button
                        key={style}
                        type="button"
                        onClick={() => updateState({ seatingStyle: style })}
                        className={`rounded-lg px-2.5 py-2.5 text-label-md font-label transition-colors duration-150 whitespace-nowrap ${
                          active
                            ? 'border-2 border-primary bg-primary-container/40 text-on-primary-container'
                            : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary'
                        }`}
                      >
                        {style}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={isOverCapacity}
                onClick={handleConfirmHall}
                className={`mt-2 inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 shadow-sm transition-colors duration-150 font-label text-label-lg whitespace-nowrap ${
                  isOverCapacity
                    ? 'bg-outline text-on-primary cursor-not-allowed opacity-70'
                    : 'bg-primary text-on-primary hover:bg-primary-hover'
                }`}
              >
                Select This Hall
              </button>
            </aside>
          </div>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
