import React, { useState, useMemo } from 'react';
import {
  MENU_ITEMS,
  MENU_BACKGROUND_IMAGE,
  VEG_CATEGORIES,
  NON_VEG_CATEGORIES,
  MenuArtworkKind,
  MenuItem,
} from '../data/menu';
import { getDishPhoto } from '../data/dishPhotos';
import { formatInr } from '../data/halls';
import { useBooking } from '../context/BookingContext';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { Footer } from '../components/Footer';

const DishArtworkSvg: React.FC<{ kind: MenuArtworkKind; title: string }> = ({ kind, title }) => {
  const palette: Record<MenuArtworkKind, { bg1: string; bg2: string; accent: string; bowl: string }> = {
    'drink-rose': { bg1: '#FFF1F2', bg2: '#FFE4E6', accent: '#E11D48', bowl: '#FDA4AF' },
    'drink-mint': { bg1: '#ECFDF5', bg2: '#D1FAE5', accent: '#059669', bowl: '#6EE7B7' },
    'soup-tomato': { bg1: '#FEF2F2', bg2: '#FEE2E2', accent: '#DC2626', bowl: '#9A3412' },
    'soup-corn': { bg1: '#FEFCE8', bg2: '#FEF08A', accent: '#CA8A04', bowl: '#854D0E' },
    'soup-chicken': { bg1: '#FFFBEB', bg2: '#FDE68A', accent: '#B45309', bowl: '#78350F' },
    'soup-mutton': { bg1: '#FFF7ED', bg2: '#FED7AA', accent: '#9A3412', bowl: '#431407' },
    'sweet-pudding': { bg1: '#FEF3C7', bg2: '#FDE68A', accent: '#D97706', bowl: '#92400E' },
    'sweet-shahi': { bg1: '#FFFBEB', bg2: '#FCD34D', accent: '#B45309', bowl: '#78350F' },
  };
  const p = palette[kind];
  const isDrink = kind.startsWith('drink');

  return (
    <div
      className="w-full h-36 flex items-center justify-center overflow-hidden border-b border-outline-variant"
      style={{ background: `linear-gradient(135deg, ${p.bg1}, ${p.bg2})` }}
      role="img"
      aria-label={title}
    >
      <svg viewBox="0 0 160 110" className="w-36 h-24 drop-shadow-sm" aria-hidden="true">
        {isDrink ? (
          <>
            <ellipse cx="80" cy="96" rx="34" ry="7" fill="#00000014" />
            <path d="M56 26 L104 26 L96 92 C95 95 65 95 64 92 Z" fill="#FFFFFF" stroke={p.bowl} strokeWidth="2.5" />
            <path d="M59 38 L101 38 L95 88 C94 90 66 90 65 88 Z" fill={p.bowl} opacity="0.85" />
            <line x1="92" y1="12" x2="82" y2="56" stroke={p.accent} strokeWidth="3" strokeLinecap="round" />
            <circle cx="72" cy="48" r="4" fill="#FFFFFF" opacity="0.8" />
            <circle cx="88" cy="54" r="3" fill="#FFFFFF" opacity="0.8" />
          </>
        ) : kind.startsWith('sweet') ? (
          <>
            <ellipse cx="80" cy="88" rx="46" ry="10" fill="#00000014" />
            <ellipse cx="80" cy="80" rx="44" ry="12" fill="#FFFFFF" stroke={p.bowl} strokeWidth="2.5" />
            <path d="M46 78 C48 50 112 50 114 78 Z" fill={p.accent} />
            <path d="M52 64 C62 54 98 54 108 64" stroke="#78350F" strokeWidth="4" fill="none" strokeLinecap="round" />
            <circle cx="72" cy="56" r="3" fill="#DCFCE7" />
            <circle cx="88" cy="57" r="2.5" fill="#FEF08A" />
          </>
        ) : (
          <>
            <ellipse cx="80" cy="88" rx="46" ry="10" fill="#00000014" />
            <path d="M38 56 C38 86 122 86 122 56 Z" fill={p.bowl} />
            <ellipse cx="80" cy="56" rx="42" ry="11" fill="#FFFFFF" stroke={p.bowl} strokeWidth="2" />
            <ellipse cx="80" cy="56" rx="36" ry="8" fill={p.accent} />
            <path d="M68 38 Q64 28 70 20" stroke="#6A5C53" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.55" />
            <path d="M84 36 Q80 26 86 18" stroke="#6A5C53" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.55" />
            <circle cx="74" cy="56" r="3.5" fill="#FEF08A" />
            <circle cx="86" cy="55" r="3" fill="#DCFCE7" />
          </>
        )}
      </svg>
    </div>
  );
};

const DishPhoto: React.FC<{ item: MenuItem }> = ({ item }) => {
  const photo = item.imageUrl ?? getDishPhoto(item.id);
  const [imageFailed, setImageFailed] = useState(false);

  if (photo && !imageFailed) {
    return (
      <img
        src={photo}
        alt={item.name}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImageFailed(true)}
        className="w-full h-36 object-cover border-b border-outline-variant"
      />
    );
  }

  if (item.artworkKind) {
    return <DishArtworkSvg kind={item.artworkKind} title={item.name} />;
  }

  return (
    <div
      className={`w-full h-36 flex flex-col items-center justify-center gap-2 border-b border-outline-variant ${
        item.diet === 'veg' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
      }`}
      role="img"
      aria-label={`${item.name}: Photo coming soon`}
    >
      <svg viewBox="0 0 40 40" className="h-7 w-7" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="13" stroke="currentColor" strokeWidth="2" />
        <circle cx="20" cy="20" r="8" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <span className="font-label text-label-sm">Photo coming soon</span>
    </div>
  );
};

export const MenuSelectionPage: React.FC = () => {
  const {
    state,
    updateState,
    updateDietaryPrefs,
    selectedHall,
    pricing,
    navigate,
    openAiPlanner,
    aiPlanAppliedNote,
    clearAiPlanAppliedNote,
  } = useBooking();

  const [activeTab, setActiveTab] = useState<'veg' | 'nonveg'>('veg');
  const [guestError, setGuestError] = useState('');

  const selectedSet = useMemo(() => new Set(state.selectedMenuIds), [state.selectedMenuIds]);
  const categories = activeTab === 'veg' ? VEG_CATEGORIES : NON_VEG_CATEGORIES;
  const welcomeDrinkCount = MENU_ITEMS.filter((item) => item.category === 'Welcome Drinks').length;
  const vegMenuCount = MENU_ITEMS.filter((item) => item.diet === 'veg').length;
  const nonVegMenuCount =
    MENU_ITEMS.filter((item) => item.diet === 'nonveg').length + welcomeDrinkCount;

  const totalPlateGuests = state.vegGuests + state.nonVegGuests;
  const maxAllowedGuests = Math.min(state.guestCount, selectedHall.capacity);
  const exceedsCapacityOrGuests = totalPlateGuests > state.guestCount || totalPlateGuests > selectedHall.capacity;

  const handleTotalGuestCountChange = (raw: string) => {
    const num = Math.max(selectedHall.minGuests, Math.min(selectedHall.capacity, Math.round(Number(raw) || selectedHall.minGuests)));
    const patch: Partial<typeof state> = { guestCount: num };
    if (state.vegGuests + state.nonVegGuests > num) {
      const nextVeg = Math.min(state.vegGuests, num);
      const nextNonVeg = Math.min(state.nonVegGuests, Math.max(0, num - nextVeg));
      patch.vegGuests = nextVeg;
      patch.nonVegGuests = nextNonVeg;
    }
    updateState(patch);
    setGuestError('');
  };

  const handleVegGuestsChange = (raw: string) => {
    const val = Math.max(0, Math.round(Number(raw) || 0));
    const maxForVeg = Math.max(0, maxAllowedGuests - state.nonVegGuests);
    if (val > maxForVeg) {
      setGuestError(
        `Veg + Non-Veg plates (${val + state.nonVegGuests}) cannot exceed your guest count (${state.guestCount}) or hall capacity (${selectedHall.capacity}).`
      );
      updateState({ vegGuests: maxForVeg, foodSkipped: false });
      return;
    }
    setGuestError('');
    updateState({ vegGuests: val, foodSkipped: false });
  };

  const handleNonVegGuestsChange = (raw: string) => {
    const val = Math.max(0, Math.round(Number(raw) || 0));
    const maxForNonVeg = Math.max(0, maxAllowedGuests - state.vegGuests);
    if (val > maxForNonVeg) {
      setGuestError(
        `Veg + Non-Veg plates (${state.vegGuests + val}) cannot exceed your guest count (${state.guestCount}) or hall capacity (${selectedHall.capacity}).`
      );
      updateState({ nonVegGuests: maxForNonVeg, foodSkipped: false });
      return;
    }
    setGuestError('');
    updateState({ nonVegGuests: val, foodSkipped: false });
  };

  const toggleMenuItem = (item: MenuItem) => {
    const exists = selectedSet.has(item.id);
    const nextIds = exists
      ? state.selectedMenuIds.filter((id) => id !== item.id)
      : [...state.selectedMenuIds, item.id];

    const patch: Partial<typeof state> = {
      selectedMenuIds: nextIds,
      foodSkipped: false,
    };

    // Helpful automatic plate starter if user adds first dish with 0 plates
    if (!exists) {
      if (item.diet === 'veg' && state.vegGuests === 0 && state.nonVegGuests < state.guestCount) {
        patch.vegGuests = Math.max(0, state.guestCount - state.nonVegGuests);
      } else if (
        item.diet === 'nonveg' &&
        state.nonVegGuests === 0 &&
        state.vegGuests < state.guestCount
      ) {
        patch.nonVegGuests = Math.max(0, state.guestCount - state.vegGuests);
      }
    }
    updateState(patch);
    setGuestError('');
  };

  const handleSkipFood = () => {
    updateState({
      foodSkipped: true,
      selectedMenuIds: [],
      vegGuests: 0,
      nonVegGuests: 0,
    });
    navigate('/book/arrangements');
  };

  const handleContinue = () => {
    if (exceedsCapacityOrGuests) {
      setGuestError(
        `Total Veg + Non-Veg plates cannot exceed guest count (${state.guestCount}) or hall capacity (${selectedHall.capacity}).`
      );
      return;
    }
    if (pricing.selectedVegItems.length > 0 && state.vegGuests === 0) {
      setGuestError('Please enter Veg Guest plates (or remove Veg menu items).');
      return;
    }
    if (pricing.selectedNonVegItems.length > 0 && state.nonVegGuests === 0) {
      setGuestError('Please enter Non-Veg Guest plates (or remove Non-Veg menu items).');
      return;
    }
    navigate('/book/arrangements');
  };

  return (
    <div className="flex-1 flex flex-col relative">
      <PageBanner kicker="Step 5 of 9" title="Menu Selection" />

      {/* Food-themed background (banana leaf feast & spices) with see-through cream layer */}
      <main className="flex-1 relative py-12 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center bg-fixed pointer-events-none"
          style={{ backgroundImage: `url('${MENU_BACKGROUND_IMAGE}')` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-surface/88 backdrop-blur-[2px] pointer-events-none"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-8">
          <ProgressCard
            label="5. Catering & Menu Selection"
            percentLabel="56% Complete"
            percentValue={56}
            backTo={{ path: '/book/date', label: 'Back' }}
          />

          {aiPlanAppliedNote && (
            <div className="rounded-xl border border-primary/40 bg-primary-container/90 px-5 py-3.5 flex items-center justify-between gap-3 text-on-primary-container shadow-sm">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-title-md shrink-0" aria-hidden="true">
                  auto_awesome
                </span>
                <span className="font-body text-body-md">{aiPlanAppliedNote}</span>
              </div>
              <button
                type="button"
                onClick={clearAiPlanAppliedNote}
                className="font-label text-label-md text-primary hover:underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Top Guest Split & Quick AI / Skip Controls */}
          <section className="rounded-xl border border-outline-variant bg-surface-container/95 p-6 shadow-sm flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Guest Counts &amp; Dietary Preferences
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  {selectedHall.name} seats up to <strong className="tabular-nums">{selectedHall.capacity}</strong> guests. Enter Veg and Non-Veg plate counts (combined total cannot exceed guest count).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openAiPlanner('menu')}
                  className="inline-flex items-center gap-2 rounded-full bg-accent-gold px-5 py-2.5 text-on-accent-gold shadow-sm hover:opacity-95 transition-opacity font-label text-label-lg whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    auto_awesome
                  </span>
                  Ask AI to Suggest Menu
                </button>
                <button
                  type="button"
                  onClick={handleSkipFood}
                  className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container px-5 py-2.5 text-on-surface hover:bg-surface-container-high transition-colors font-label text-label-lg whitespace-nowrap"
                >
                  Skip Food →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">
                  Total Event Guests (max {selectedHall.capacity})
                </span>
                <input
                  type="number"
                  min={selectedHall.minGuests}
                  max={selectedHall.capacity}
                  value={state.guestCount}
                  onChange={(e) => handleTotalGuestCountChange(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-container px-4 py-2.5 text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-success flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-success inline-block" aria-hidden="true" />
                  Veg Guest Plates
                </span>
                <input
                  type="number"
                  min={0}
                  max={maxAllowedGuests}
                  value={state.vegGuests}
                  onChange={(e) => handleVegGuestsChange(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-container px-4 py-2.5 text-body-md text-on-surface tabular-nums focus:border-success focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-error flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-error inline-block" aria-hidden="true" />
                  Non-Veg Guest Plates
                </span>
                <input
                  type="number"
                  min={0}
                  max={maxAllowedGuests}
                  value={state.nonVegGuests}
                  onChange={(e) => handleNonVegGuestsChange(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface-container px-4 py-2.5 text-body-md text-on-surface tabular-nums focus:border-error focus:outline-none"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface-container-low border border-outline-variant px-4 py-2.5">
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                Plates assigned: <strong>{totalPlateGuests}</strong> / {state.guestCount} guests
                {totalPlateGuests < state.guestCount && (
                  <span> ({state.guestCount - totalPlateGuests} unassigned)</span>
                )}
              </span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'pureVeg', label: 'Pure Veg' },
                    { key: 'noOnionGarlic', label: 'No Onion / Garlic' },
                    { key: 'jain', label: 'Jain' },
                    { key: 'halal', label: 'Halal' },
                  ] as const
                ).map((flag) => {
                  const active = state.dietaryPrefs[flag.key];
                  return (
                    <button
                      key={flag.key}
                      type="button"
                      onClick={() => updateDietaryPrefs({ [flag.key]: !active })}
                      className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary'
                      }`}
                    >
                      {flag.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {guestError && (
              <p
                role="alert"
                className="rounded-lg bg-error-container text-on-error-container px-4 py-2.5 font-body text-body-sm"
              >
                {guestError}
              </p>
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Dish Selection */}
            <section className="lg:col-span-8 flex flex-col gap-6">
              {/* VEG (Green) and NON-VEG (Red) Separate Tabs */}
              <div
                role="tablist"
                aria-label="Veg and Non-Veg menu tabs"
                className="grid grid-cols-2 gap-3 rounded-xl border border-outline-variant bg-surface-container/95 p-2 shadow-sm"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'veg'}
                  onClick={() => setActiveTab('veg')}
                  className={`rounded-lg py-3 px-4 font-label text-label-lg flex items-center justify-center gap-2 transition-colors ${
                    activeTab === 'veg'
                      ? 'bg-success text-on-success shadow-sm'
                      : 'bg-success-container/40 text-on-success-container hover:bg-success-container'
                  }`}
                >
                  <span className="w-3 h-3 rounded-sm border border-current flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  </span>
                  VEG MENU ({vegMenuCount})
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'nonveg'}
                  onClick={() => setActiveTab('nonveg')}
                  className={`rounded-lg py-3 px-4 font-label text-label-lg flex items-center justify-center gap-2 transition-colors ${
                    activeTab === 'nonveg'
                      ? 'bg-error text-on-error shadow-sm'
                      : 'bg-error-container/50 text-on-error-container hover:bg-error-container'
                  }`}
                >
                  <span className="w-3 h-3 rounded-sm border border-current flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  </span>
                  NON-VEG MENU ({nonVegMenuCount})
                </button>
              </div>

              {/* Categories & Dish Cards */}
              {categories.map((cat) => {
                const items = MENU_ITEMS.filter(
                  (item) =>
                    item.category === cat &&
                    (item.diet === activeTab ||
                      (activeTab === 'nonveg' && cat === 'Welcome Drinks' && item.diet === 'veg'))
                );
                if (items.length === 0) return null;

                return (
                  <div
                    key={cat}
                    className="rounded-xl border border-outline-variant bg-surface-container/95 p-5 sm:p-6 shadow-sm flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between border-b border-outline-variant pb-2.5">
                      <h3 className="font-headline text-headline-sm text-on-surface">{cat}</h3>
                      <span
                        className={`font-label text-label-md rounded-full px-3 py-0.5 ${
                          activeTab === 'veg'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {cat === 'Welcome Drinks'
                          ? 'Available to all guests'
                          : activeTab === 'veg'
                            ? 'Vegetarian'
                            : 'Non-Vegetarian'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {items.map((item) => {
                        const isAdded = selectedSet.has(item.id);
                        return (
                          <article
                            key={item.id}
                            className={`rounded-xl border overflow-hidden flex flex-col bg-surface-container transition-colors ${
                              isAdded
                                ? activeTab === 'veg'
                                  ? 'border-2 border-success'
                                  : 'border-2 border-error'
                                : 'border-outline-variant'
                            }`}
                          >
                            <DishPhoto item={item} />

                            <div className="p-4 flex flex-col gap-2.5 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-title text-title-md text-on-surface">
                                  {item.name}
                                </h4>
                                <span className="font-title text-title-md text-primary tabular-nums shrink-0">
                                  {formatInr(item.pricePerPlate)}
                                  <span className="text-body-sm font-normal text-on-surface-variant">
                                    /plate
                                  </span>
                                </span>
                              </div>

                              <p className="font-body text-body-sm text-on-surface-variant flex-1">
                                {item.description}
                              </p>

                              <div className="flex flex-wrap gap-1">
                                {item.tags.map((t) => (
                                  <span
                                    key={t}
                                    className="rounded-full bg-surface-container-high px-2.5 py-0.5 font-label text-label-sm text-on-surface-variant"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleMenuItem(item)}
                                className={`mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 font-label text-label-lg transition-colors ${
                                  isAdded
                                    ? activeTab === 'veg'
                                      ? 'bg-success text-on-success'
                                      : 'bg-error text-on-error'
                                    : 'bg-primary text-on-primary hover:bg-primary-hover'
                                }`}
                              >
                                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                                  {isAdded ? 'check_circle' : 'add_circle'}
                                </span>
                                {isAdded ? 'Added (Remove)' : 'Add'}
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>

            {/* Live Selected Items & Food Cost Panel */}
            <aside className="lg:col-span-4 rounded-xl border border-outline-variant bg-surface-container/95 p-6 shadow-sm flex flex-col gap-5 sticky top-24">
              <h2 className="font-headline text-headline-sm text-on-surface pb-3 border-b border-outline-variant">
                Selected Menu &amp; Live Cost
              </h2>

              {pricing.selectedVegItems.length === 0 && pricing.selectedNonVegItems.length === 0 ? (
                <p className="font-body text-body-sm text-on-surface-variant">
                  Click <strong>Add</strong> on Veg or Non-Veg dishes to build your feast, click{' '}
                  <strong>Ask AI to Suggest Menu</strong>, or choose <strong>Skip Food</strong>.
                </p>
              ) : (
                <div className="flex flex-col gap-4 max-h-[340px] overflow-y-auto pr-1">
                  {pricing.selectedVegItems.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-success">
                        Veg Menu ({state.vegGuests} plates × {formatInr(pricing.vegPerPlate)})
                      </span>
                      <ul className="flex flex-col gap-1">
                        {pricing.selectedVegItems.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between text-body-sm text-on-surface"
                          >
                            <span>{item.name}</span>
                            <span className="tabular-nums text-on-surface-variant">
                              {formatInr(item.pricePerPlate)}/pl
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {pricing.selectedNonVegItems.length > 0 && (
                    <div className="flex flex-col gap-1.5 pt-2 border-t border-outline-variant">
                      <span className="font-label text-label-md text-error">
                        Non-Veg Menu ({state.nonVegGuests} plates × {formatInr(pricing.nonVegPerPlate)})
                      </span>
                      <ul className="flex flex-col gap-1">
                        {pricing.selectedNonVegItems.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between text-body-sm text-on-surface"
                          >
                            <span>{item.name}</span>
                            <span className="tabular-nums text-on-surface-variant">
                              {formatInr(item.pricePerPlate)}/pl
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <dl className="flex flex-col gap-2 pt-3 border-t border-outline-variant">
                <div className="flex justify-between text-body-sm">
                  <dt className="text-on-surface-variant">Veg Subtotal</dt>
                  <dd className="tabular-nums font-medium text-on-surface">
                    {formatInr(pricing.vegFoodCost)}
                  </dd>
                </div>
                <div className="flex justify-between text-body-sm">
                  <dt className="text-on-surface-variant">Non-Veg Subtotal</dt>
                  <dd className="tabular-nums font-medium text-on-surface">
                    {formatInr(pricing.nonVegFoodCost)}
                  </dd>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-outline-variant">
                  <dt className="font-headline text-headline-sm text-on-surface">Live Food Cost</dt>
                  <dd
                    data-testid="live-food-cost"
                    className="font-headline text-headline-md text-primary tabular-nums"
                  >
                    {formatInr(pricing.foodCost)}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleContinue}
                  className="inline-flex w-full items-center justify-center rounded-full bg-primary px-6 py-3.5 text-on-primary shadow-sm hover:bg-primary-hover transition-colors font-label text-label-lg whitespace-nowrap"
                >
                  Continue to Arrangements →
                </button>
                <button
                  type="button"
                  onClick={handleSkipFood}
                  className="inline-flex w-full items-center justify-center rounded-full border border-outline-variant bg-surface-container px-5 py-2.5 text-on-surface-variant hover:border-primary hover:text-primary transition-colors font-label text-label-md whitespace-nowrap"
                >
                  Skip Food (Own Arrangement)
                </button>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
