import React from 'react';
import {
  DECORATION_OPTIONS,
  ADDON_OPTIONS,
  SESSION_WINDOWS,
  formatInr,
} from '../data/halls';
import { useBooking } from '../context/BookingContext';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { Footer } from '../components/Footer';
import type { SeatingStyle } from '../three/hallTypes';

export const PlanYourArrangementsPage: React.FC = () => {
  const {
    state,
    updateState,
    updateAddons,
    updateDietaryPrefs,
    selectedHall,
    pricing,
    navigate,
    aiPlanAppliedNote,
    clearAiPlanAppliedNote,
  } = useBooking();

  const effectiveFoodGuests = state.vegGuests + state.nonVegGuests;
  const guests = Math.max(10, effectiveFoodGuests > 0 ? effectiveFoodGuests : state.guestCount);
  const hasVeg = state.vegGuests > 0 || pricing.selectedVegItems.length > 0;
  const hasNonVeg = state.nonVegGuests > 0 || pricing.selectedNonVegItems.length > 0;
  const startersKg = ((state.vegGuests || guests) * 0.14 + state.nonVegGuests * 0.12).toFixed(1);
  const riceBreadsKg = (guests * 0.13).toFixed(1);
  const vegMainKg = ((state.vegGuests > 0 ? state.vegGuests : hasVeg ? guests : 0) * 0.24).toFixed(1);
  const nonVegMainKg = (state.nonVegGuests * 0.22).toFixed(1);
  const totalFoodKg = (
    Number(startersKg) +
    Number(riceBreadsKg) +
    Number(vegMainKg) +
    Number(nonVegMainKg)
  ).toFixed(1);
  const beveragesLiters = Math.round(guests * 0.35);
  const wasteSavedKg = Math.max(2, Math.round(guests * 0.11));
  const suggestedDonationKg = Math.max(2, Math.round(guests * 0.06));

  const sessionLabel =
    SESSION_WINDOWS.find((s) => s.id === state.selectedSession)?.label ?? 'Full Day';

  const handleContinue = () => {
    if (!state.eventName.trim()) {
      updateState({
        eventName: `${state.organizerName.trim() || 'Community'} Gathering`,
      });
    }
    navigate('/book/payment');
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageBanner kicker="Step 6 of 9" title="Plan Your Arrangements" />

      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-8">
          <ProgressCard
            label="6. Event Setup & Custom Arrangements"
            percentLabel="67% Complete"
            percentValue={67}
            backTo={{ path: '/book/menu', label: 'Back' }}
          />

          {aiPlanAppliedNote && (
            <div className="rounded-xl border border-primary/40 bg-primary-container/50 px-5 py-3.5 flex items-center justify-between gap-3 text-on-primary-container">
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Arrangements Form */}
            <section className="lg:col-span-8 rounded-xl border border-outline-variant bg-surface-container p-6 sm:p-8 shadow-sm flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Event Name</span>
                  <input
                    type="text"
                    value={state.eventName}
                    onChange={(e) => updateState({ eventName: e.target.value })}
                    placeholder="e.g. Wedding Reception or Cultural Gala"
                    className="w-full rounded-lg border border-outline-variant bg-surface-container px-4 py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    Guests (max {selectedHall.capacity})
                  </span>
                  <input
                    type="number"
                    value={state.guestCount}
                    min={selectedHall.minGuests}
                    max={selectedHall.capacity}
                    onChange={(e) => {
                      const val = Number(e.target.value) || selectedHall.minGuests;
                      const clamped = Math.max(
                        selectedHall.minGuests,
                        Math.min(selectedHall.capacity, val)
                      );
                      const patch: Partial<typeof state> = { guestCount: clamped };
                      if (state.vegGuests + state.nonVegGuests > clamped) {
                        const nextVeg = Math.min(state.vegGuests, clamped);
                        patch.vegGuests = nextVeg;
                        patch.nonVegGuests = Math.min(
                          state.nonVegGuests,
                          Math.max(0, clamped - nextVeg)
                        );
                      }
                      updateState(patch);
                    }}
                    className="w-full rounded-lg border border-outline-variant bg-surface-container px-4 py-3 text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Decoration</span>
                  <select
                    value={state.decorationId}
                    onChange={(e) =>
                      updateState({
                        decorationId: e.target.value as (typeof DECORATION_OPTIONS)[number]['id'],
                      })
                    }
                    className="w-full rounded-lg border border-outline-variant bg-surface-container px-4 py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    {DECORATION_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label} ({formatInr(opt.price)})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Seating Style</span>
                  <select
                    value={state.seatingStyle}
                    onChange={(e) =>
                      updateState({
                        seatingStyle: e.target.value as SeatingStyle,
                      })
                    }
                    className="w-full rounded-lg border border-outline-variant bg-surface-container px-4 py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value="Round Tables">Round Tables</option>
                    <option value="Rows">Auditorium Rows</option>
                    <option value="U-Shaped">U-Shaped Workshop Tables</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5 md:col-span-2">
                  <span className="font-label text-label-md text-on-surface">Suite Rooms</span>
                  <select
                    value={state.suiteSelection}
                    onChange={(e) => updateState({ suiteSelection: e.target.value })}
                    className="w-full rounded-lg border border-outline-variant bg-surface-container px-4 py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value={`${selectedHall.roomsLabel} (Included)`}>
                      {selectedHall.roomsLabel} (Included)
                    </option>
                    <option value="2 Green Rooms">2 Green Rooms</option>
                    <option value="1 Green Room">1 Green Room</option>
                  </select>
                </label>
              </div>

              {/* Selected Menu Selection Readout (Single Food Charge Source) */}
              <div className="rounded-xl border border-outline-variant bg-surface-container-low p-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-label text-label-md uppercase tracking-wider text-secondary">
                      Selected Catering Menu
                    </span>
                    <h3 className="font-headline text-headline-sm text-on-surface">
                      {pricing.foodSummaryLabel}
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-headline text-headline-sm text-primary tabular-nums">
                      {formatInr(pricing.foodCost)}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/book/menu')}
                      className="rounded-full border border-outline-variant bg-surface-container px-4 py-1.5 font-label text-label-md text-primary hover:bg-surface-container-high whitespace-nowrap"
                    >
                      Edit Menu
                    </button>
                  </div>
                </div>

                {(pricing.selectedVegItems.length > 0 || pricing.selectedNonVegItems.length > 0) && (
                  <div className="flex flex-wrap gap-1.5">
                    {pricing.selectedVegItems.map((i) => (
                      <span
                        key={i.id}
                        className="rounded-full bg-success-container text-on-success-container px-3 py-0.5 font-label text-label-sm"
                      >
                        {i.name} (Veg)
                      </span>
                    ))}
                    {pricing.selectedNonVegItems.map((i) => (
                      <span
                        key={i.id}
                        className="rounded-full bg-error-container text-on-error-container px-3 py-0.5 font-label text-label-sm"
                      >
                        {i.name} (Non-Veg)
                      </span>
                    ))}
                  </div>
                )}

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Allergy &amp; Kitchen Preparation Notes
                  </span>
                  <input
                    type="text"
                    value={state.dietaryPrefs.allergyNotes}
                    onChange={(e) => updateDietaryPrefs({ allergyNotes: e.target.value })}
                    placeholder="e.g. No peanuts, Jain counter separate, Halal preparation..."
                    className="w-full rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              {/* Technical & Media Add-ons */}
              <div className="flex flex-col gap-3">
                <span className="font-label text-label-md text-on-surface">
                  Stage, Sound, Lighting &amp; Photographer
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ADDON_OPTIONS.map((addon) => {
                    const checked = state.addons[addon.id];
                    return (
                      <label
                        key={addon.id}
                        className={`flex items-center justify-between rounded-lg border p-3.5 cursor-pointer transition-colors duration-150 ${
                          checked
                            ? 'border-primary bg-primary-container/25'
                            : 'border-outline-variant bg-surface-container-low'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => updateAddons(addon.id, e.target.checked)}
                            className="rounded border-outline text-primary focus:ring-primary h-4 w-4"
                          />
                          <span className="font-body text-body-md text-on-surface">
                            {addon.label}
                          </span>
                        </span>
                        <span className="font-label text-label-md text-primary tabular-nums">
                          +{formatInr(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Smart Food Planner */}
              <div
                data-testid="smart-food-planner"
                className="rounded-xl border border-outline-variant bg-surface-container-low p-5 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-primary text-headline-sm shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      restaurant_menu
                    </span>
                    <div>
                      <h3 className="font-headline text-headline-sm text-on-surface">
                        Smart Food Planner
                      </h3>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Portion guide for <strong className="tabular-nums">{guests}</strong> guests
                        {state.foodSkipped
                          ? ' (own catering — share quantities to prevent over-ordering)'
                          : ` (${state.vegGuests} Veg / ${state.nonVegGuests} Non-Veg) — sized to reduce food waste`}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-success-container text-on-success-container px-3 py-1 font-label text-label-md tabular-nums whitespace-nowrap">
                    Saves ~{wasteSavedKg} kg waste
                  </span>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-lg border border-outline-variant bg-surface-container p-3">
                    <dt className="font-label text-label-md text-on-surface-variant">
                      Total Food Prep
                    </dt>
                    <dd className="font-headline text-headline-sm text-primary tabular-nums mt-0.5">
                      {totalFoodKg} kg
                    </dd>
                  </div>
                  <div className="rounded-lg border border-outline-variant bg-surface-container p-3">
                    <dt className="font-label text-label-md text-on-surface-variant">
                      Veg Main &amp; Sides
                    </dt>
                    <dd className="font-title text-title-md text-on-surface tabular-nums mt-0.5">
                      {vegMainKg} kg
                    </dd>
                  </div>
                  <div className="rounded-lg border border-outline-variant bg-surface-container p-3">
                    <dt className="font-label text-label-md text-on-surface-variant">
                      {hasNonVeg ? 'Non-Veg Main' : 'Rice & Breads'}
                    </dt>
                    <dd className="font-title text-title-md text-on-surface tabular-nums mt-0.5">
                      {hasNonVeg ? `${nonVegMainKg} kg` : `${riceBreadsKg} kg`}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-outline-variant bg-surface-container p-3">
                    <dt className="font-label text-label-md text-on-surface-variant">
                      Starters &amp; Drinks
                    </dt>
                    <dd className="font-title text-title-md text-on-surface tabular-nums mt-0.5">
                      {startersKg} kg • {beveragesLiters} L
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Donate Leftover Food Switch + Quantity & Time */}
              <div className="rounded-xl border border-outline-variant bg-success-container/35 p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span
                      className="material-symbols-outlined text-success text-headline-sm mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      volunteer_activism
                    </span>
                    <div>
                      <p className="font-title text-title-md text-on-surface">
                        Donate Leftover Food
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Note your surplus meal plan below so you can coordinate directly with a local NGO or shelter.
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={state.donateLeftoverFood}
                      onChange={(e) =>
                        updateState({
                          donateLeftoverFood: e.target.checked,
                          ...(e.target.checked
                            ? {}
                            : { donationRequestStatus: 'Not Requested' }),
                        })
                      }
                      className="sr-only peer"
                      aria-label="Donate leftover food"
                    />
                    <div className="w-12 h-7 bg-outline-variant rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-surface-container after:rounded-full after:h-6 after:w-6 after:transition-transform peer-checked:after:translate-x-5" />
                  </label>
                </div>

                {state.donateLeftoverFood && (
                  <div className="border-t border-outline-variant/70 pt-4 flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-label text-label-md text-on-surface">
                          Estimated Surplus Quantity (kg)
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            max={500}
                            value={state.donationQuantityKg}
                            onChange={(e) =>
                              updateState({
                                donationQuantityKg: e.target.value,
                                donationRequestStatus: 'Not Requested',
                              })
                            }
                            className="w-full rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2.5 text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateState({
                                donationQuantityKg: String(suggestedDonationKg),
                              })
                            }
                            className="rounded-lg border border-outline-variant bg-surface-container px-3 py-2.5 font-label text-label-md text-primary hover:bg-surface-container-high whitespace-nowrap shrink-0 tabular-nums"
                          >
                            Suggest ({suggestedDonationKg} kg)
                          </button>
                        </div>
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="font-label text-label-md text-on-surface">
                          Planned Handover Time
                        </span>
                        <select
                          value={state.donationPickupTime}
                          onChange={(e) =>
                            updateState({
                              donationPickupTime: e.target.value,
                              donationRequestStatus: 'Not Requested',
                            })
                          }
                          className="w-full rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                        >
                          <option value="2:30 PM (After Morning)">2:30 PM (After Morning)</option>
                          <option value="11:00 PM (After Event)">11:00 PM (After Event)</option>
                          <option value="8:00 AM (Next Morning)">8:00 AM (Next Morning)</option>
                        </select>
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface-container border border-outline-variant px-4 py-3">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-label text-label-md text-on-surface-variant">
                          Status:
                        </span>
                        <span
                          data-testid="donation-status-badge"
                          className={`rounded-full px-3 py-1 font-label text-label-md ${
                            state.donationRequestStatus === 'Saved'
                              ? 'bg-success text-on-success'
                              : 'bg-surface-container-high text-on-surface'
                          }`}
                        >
                          {state.donationRequestStatus === 'Saved' ? 'Saved' : 'Not Saved'}
                        </span>
                        {state.donationRequestStatus === 'Saved' && (
                          <span className="font-body text-body-sm text-on-surface tabular-nums">
                            Donation details saved. Please contact an NGO directly to arrange pickup. ({state.donationQuantityKg || suggestedDonationKg} kg •{' '}
                            {state.donationPickupTime})
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          updateState({
                            donationQuantityKg:
                              state.donationQuantityKg.trim() || String(suggestedDonationKg),
                            donationRequestStatus: 'Saved',
                          })
                        }
                        className="rounded-full bg-primary px-4 py-2 text-on-primary hover:bg-primary-hover transition-colors duration-150 font-label text-label-md whitespace-nowrap"
                      >
                        {state.donationRequestStatus === 'Saved'
                          ? 'Update Donation Details'
                          : 'Save Donation Details'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Event Checklist if populated by AI Planner */}
              {state.eventChecklist.length > 0 && (
                <div className="rounded-xl border border-outline-variant bg-surface-container-low p-5 flex flex-col gap-2">
                  <h3 className="font-headline text-headline-sm text-on-surface">
                    Event &amp; Ceremony Checklist
                  </h3>
                  <ul className="list-disc pl-5 flex flex-col gap-1 font-body text-body-sm text-on-surface-variant">
                    {state.eventChecklist.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                  {state.traditionSummary && (
                    <p className="font-body text-body-sm text-primary pt-1">
                      {state.traditionSummary}
                    </p>
                  )}
                </div>
              )}

              {/* Special Requests */}
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Special Requests</span>
                <textarea
                  rows={3}
                  value={state.specialRequests}
                  onChange={(e) => updateState({ specialRequests: e.target.value })}
                  placeholder="Wheelchair ramp placement, extra chairs, or early setup access..."
                  className="w-full rounded-lg border border-outline-variant bg-surface-container px-4 py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </section>

            {/* Price Summary */}
            <aside className="lg:col-span-4 rounded-xl border border-outline-variant bg-surface-container p-6 shadow-sm flex flex-col gap-5 sticky top-24">
              <h2 className="font-headline text-headline-sm text-on-surface pb-3 border-b border-outline-variant">
                Price Summary
              </h2>

              <dl className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-body text-body-md text-on-surface-variant">
                    {selectedHall.name} ({sessionLabel})
                  </dt>
                  <dd className="font-body text-body-md text-on-surface tabular-nums shrink-0">
                    {formatInr(pricing.hallBaseRate)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-body text-body-md text-on-surface-variant">
                    Selected Menu &amp; Food ({pricing.foodSummaryLabel})
                  </dt>
                  <dd className="font-body text-body-md text-on-surface tabular-nums shrink-0">
                    {formatInr(pricing.foodCost)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-body text-body-md text-on-surface-variant">
                    {pricing.decorShortLabel}
                  </dt>
                  <dd className="font-body text-body-md text-on-surface tabular-nums shrink-0">
                    {formatInr(pricing.decorRate)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-body text-body-md text-on-surface-variant">
                    Selected AV &amp; Media Add-ons
                  </dt>
                  <dd className="font-body text-body-md text-on-surface tabular-nums shrink-0">
                    {formatInr(pricing.addonsTotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-body text-body-md text-on-surface-variant">
                    {selectedHall.roomsLabel} &amp; Parking
                  </dt>
                  <dd className="font-body text-body-md text-success font-semibold shrink-0">
                    Included
                  </dd>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-outline-variant">
                  <dt className="font-headline text-headline-sm text-on-surface">Total</dt>
                  <dd
                    data-testid="arrangements-total"
                    className="font-headline text-headline-md text-primary tabular-nums"
                  >
                    {formatInr(pricing.total)}
                  </dd>
                </div>
              </dl>

              <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                Pay 25% advance ({formatInr(pricing.advanceAmount)}) today or settle in full on the next step.
              </p>

              <button
                type="button"
                onClick={handleContinue}
                className="inline-flex w-full items-center justify-center rounded-full bg-primary px-6 py-3.5 text-on-primary shadow-sm hover:bg-primary-hover transition-colors duration-150 font-label text-label-lg whitespace-nowrap"
              >
                Proceed to Payment
              </button>
            </aside>
          </div>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
