import React, { useMemo, useEffect, useState } from 'react';
import {
  SESSION_WINDOWS,
  getMinimumBookableDayDec2026,
  formatInr,
} from '../data/halls';
import {
  AUSPICIOUS_DATES_DEC_2026,
  FAMILY_CALENDARS,
  FamilyCalendarId,
} from '../data/auspiciousDates';
import { useBooking, SessionId } from '../context/BookingContext';
import { PageBanner, ProgressCard } from '../components/PageBanner';
import { Footer } from '../components/Footer';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_NAMES_DEC_2026 = ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'];

export const ChooseYourDatePage: React.FC = () => {
  const {
    state,
    updateState,
    selectedHall,
    navigate,
    isSlotReserved,
    isDayFullyReserved,
  } = useBooking();

  const [showAuspiciousOnly, setShowAuspiciousOnly] = useState(false);
  const [priestDateInput, setPriestDateInput] = useState<string>('2026-12-16');
  const [priestSession, setPriestSession] = useState<SessionId>('morning');
  const [priestCheckResult, setPriestCheckResult] = useState<{
    day: number;
    session: SessionId;
    available: boolean;
    message: string;
  } | null>(null);
  const minimumBookableDay = getMinimumBookableDayDec2026();

  // Ensure selected day is valid and not fully reserved/past
  const activeDay = useMemo(() => {
    if (
      state.selectedDayDec2026 >= minimumBookableDay &&
      !isDayFullyReserved(selectedHall.id, state.selectedDayDec2026)
    ) {
      return state.selectedDayDec2026;
    }
    for (let d = minimumBookableDay; d <= 31; d++) {
      if (!isDayFullyReserved(selectedHall.id, d)) return d;
    }
    return 31;
  }, [state.selectedDayDec2026, selectedHall.id, isDayFullyReserved, minimumBookableDay]);

  useEffect(() => {
    if (state.selectedDayDec2026 !== activeDay) {
      updateState({ selectedDayDec2026: activeDay });
    }
  }, [activeDay, state.selectedDayDec2026, updateState]);

  // Ensure selected session on activeDay is not reserved
  useEffect(() => {
    if (isSlotReserved(selectedHall.id, activeDay, state.selectedSession)) {
      const openSlot = (['morning', 'evening', 'fullday'] as SessionId[]).find(
        (s) => !isSlotReserved(selectedHall.id, activeDay, s)
      );
      if (openSlot && openSlot !== state.selectedSession) {
        updateState({ selectedSession: openSlot });
      }
    }
  }, [activeDay, selectedHall.id, state.selectedSession, isSlotReserved, updateState]);

  const suggestedFreeDates = useMemo(() => {
    const free: { day: number; label: string }[] = [];
    for (let d = minimumBookableDay; d <= 31; d++) {
      if (!isDayFullyReserved(selectedHall.id, d)) {
        const dow = DAY_NAMES_DEC_2026[(d - 1) % 7];
        free.push({ day: d, label: `${dow}, Dec ${d}` });
        if (free.length === 4) break;
      }
    }
    return free;
  }, [selectedHall.id, isDayFullyReserved, minimumBookableDay]);

  // Recommend ONLY dates from auspiciousDates.ts that are free for the selected hall
  const freeAuspiciousDates = useMemo(() => {
    return AUSPICIOUS_DATES_DEC_2026.filter((entry) => {
      if (entry.dayDec2026 < minimumBookableDay) return false;
      if (isSlotReserved(selectedHall.id, entry.dayDec2026, entry.suggestedSession)) return false;
      if (
        state.selectedCalendar !== 'Not sure (Ask elders or priest)' &&
        entry.calendarRegion !== state.selectedCalendar
      ) {
        return false;
      }
      return true;
    });
  }, [selectedHall.id, state.selectedCalendar, isSlotReserved, minimumBookableDay]);

  const verifiedFreeCount = useMemo(
    () => freeAuspiciousDates.filter((d) => d.verified).length,
    [freeAuspiciousDates]
  );

  const auspiciousDaySet = useMemo(
    () => new Set(freeAuspiciousDates.map((d) => d.dayDec2026)),
    [freeAuspiciousDates]
  );

  const handleCheckPriestDate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = new Date(`${priestDateInput}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
      setPriestCheckResult({
        day: 0,
        session: priestSession,
        available: false,
        message: 'Please choose a valid date in December 2026.',
      });
      return;
    }

    const year = parsed.getFullYear();
    const month = parsed.getMonth(); // 11 = Dec
    const day = parsed.getDate();

    if (year !== 2026 || month !== 11) {
      setPriestCheckResult({
        day,
        session: priestSession,
        available: false,
        message:
          'This calendar currently displays December 2026 slots. Please pick a date between Dec 4 and Dec 31, 2026.',
      });
      return;
    }

    if (day < minimumBookableDay) {
      setPriestCheckResult({
        day,
        session: priestSession,
        available: false,
        message: `Dec ${day}, 2026 is a past date and cannot be booked.`,
      });
      return;
    }

    const reserved = isSlotReserved(selectedHall.id, day, priestSession);
    const sessionName = SESSION_WINDOWS.find((s) => s.id === priestSession)?.label ?? priestSession;

    if (reserved) {
      setPriestCheckResult({
        day,
        session: priestSession,
        available: false,
        message: `Dec ${day}, 2026 (${sessionName}) is already reserved at ${selectedHall.name}. Try another session or pick a suggested free date.`,
      });
    } else {
      setPriestCheckResult({
        day,
        session: priestSession,
        available: true,
        message: `Good news: Dec ${day}, 2026 (${sessionName}) is available at ${selectedHall.name}!`,
      });
    }
  };

  const currentSlotBlocked = isSlotReserved(selectedHall.id, activeDay, state.selectedSession);

  return (
    <div className="flex-1 flex flex-col">
      <PageBanner kicker="Step 4 of 9" title="Choose Your Date" />

      <main className="flex-1 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin flex flex-col gap-8">
          <ProgressCard
            label="4. Date, Session & Auspicious Date Guide"
            percentLabel="44% Complete"
            percentValue={44}
            backTo={{ path: '/book/tour', label: 'Back' }}
          />

          {/* Auspicious Date Guide Panel */}
          <section className="rounded-xl border border-outline-variant bg-surface-container p-6 shadow-sm flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-outline-variant pb-4">
              <div className="flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-accent-gold bg-dark-brown rounded-full p-2 text-title-md shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  star
                </span>
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Auspicious Date Guide
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                    Select your family calendar to view matching open slots for{' '}
                    <strong>{selectedHall.name}</strong>.{' '}
                    <strong className="text-on-surface">
                      Please confirm with your family priest or elders.
                    </strong>
                  </p>
                </div>
              </div>

              <label className="flex flex-col gap-1 min-w-[240px]">
                <span className="font-label text-label-md text-on-surface">
                  Which calendar does your family follow?
                </span>
                <select
                  value={state.selectedCalendar}
                  onChange={(e) =>
                    updateState({ selectedCalendar: e.target.value as FamilyCalendarId })
                  }
                  className="rounded-lg border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  {FAMILY_CALENDARS.map((cal) => (
                    <option key={cal} value={cal}>
                      {cal}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {state.selectedCalendar === 'Not sure (Ask elders or priest)' && (
              <div className="rounded-xl border border-primary/30 bg-primary-container/40 px-4 py-3 text-body-sm text-on-primary-container">
                If you are unsure which calendar your family follows, we suggest asking family elders
                or your priest before locking a ceremonial date. Showing sample open dates across all
                calendars below.
              </div>
            )}

            {verifiedFreeCount === 0 && (
              <div className="rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <p className="font-body text-body-sm text-on-surface-variant">
                  <strong>No verified priest dates are loaded yet</strong> for{' '}
                  {state.selectedCalendar}. Any entries shown below are labeled{' '}
                  <span className="font-semibold text-on-surface">Sample - not verified</span> —
                  or enter your priest&apos;s exact date below to check availability.
                </p>
              </div>
            )}

            {/* Recommended Free Dates from auspiciousDates.ts */}
            {freeAuspiciousDates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {freeAuspiciousDates.map((entry) => {
                  const isPicked =
                    activeDay === entry.dayDec2026 &&
                    state.selectedSession === entry.suggestedSession;
                  return (
                    <div
                      key={entry.id}
                      className={`rounded-xl border p-4 flex flex-col gap-2.5 transition-colors ${
                        isPicked
                          ? 'border-2 border-primary bg-primary-container/25'
                          : 'border-outline-variant bg-surface-container-low'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="material-symbols-outlined text-accent-gold bg-dark-brown rounded-full p-0.5 text-body-sm"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                            aria-hidden="true"
                          >
                            star
                          </span>
                          <span className="font-title text-title-md text-on-surface tabular-nums">
                            {entry.dateLabel}
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-label text-label-sm whitespace-nowrap ${
                            entry.verified
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-accent-gold/60 text-on-accent-gold'
                          }`}
                        >
                          {entry.verificationLabel}
                        </span>
                      </div>

                      <p className="font-label text-label-md text-primary tabular-nums">
                        {entry.timeWindow} • {entry.calendarRegion}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Suitable: {entry.suitableFunctions.join(', ')}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">{entry.notes}</p>

                      <button
                        type="button"
                        onClick={() =>
                          updateState({
                            selectedDayDec2026: entry.dayDec2026,
                            selectedSession: entry.suggestedSession,
                          })
                        }
                        className={`mt-auto rounded-full px-4 py-2 font-label text-label-md transition-colors ${
                          isPicked
                            ? 'bg-primary text-on-primary'
                            : 'border border-outline-variant bg-surface-container text-primary hover:border-primary'
                        }`}
                      >
                        {isPicked ? 'Selected ✓' : 'Choose This Slot'}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="font-body text-body-sm text-on-surface-variant">
                No matching free sample dates remain open at {selectedHall.name} for{' '}
                {state.selectedCalendar}. Use the priest date checker below or choose any open
                green date on the calendar.
              </p>
            )}

            {/* Priest Date Checker */}
            <form
              onSubmit={handleCheckPriestDate}
              className="rounded-xl border border-outline-variant bg-surface-container-low p-4 flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1 flex-1 min-w-[180px]">
                  <span className="font-label text-label-md text-on-surface">
                    Enter Date Given by Family Priest / Elders
                  </span>
                  <input
                    type="date"
                    min={`2026-12-${String(minimumBookableDay).padStart(2, '0')}`}
                    max="2026-12-31"
                    value={priestDateInput}
                    onChange={(e) => {
                      setPriestDateInput(e.target.value);
                      setPriestCheckResult(null);
                    }}
                    className="rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 min-w-[180px]">
                  <span className="font-label text-label-md text-on-surface">Session Window</span>
                  <select
                    value={priestSession}
                    onChange={(e) => {
                      setPriestSession(e.target.value as SessionId);
                      setPriestCheckResult(null);
                    }}
                    className="rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    {SESSION_WINDOWS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="submit"
                  className="rounded-full bg-primary px-5 py-2.5 text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors whitespace-nowrap"
                >
                  Check Availability
                </button>
              </div>

              {priestCheckResult && (
                <div
                  className={`rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
                    priestCheckResult.available
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-error-container text-on-error-container'
                  }`}
                >
                  <span className="font-body text-body-sm">{priestCheckResult.message}</span>
                  {priestCheckResult.available && (
                    <button
                      type="button"
                      onClick={() =>
                        updateState({
                          selectedDayDec2026: priestCheckResult.day,
                          selectedSession: priestCheckResult.session,
                        })
                      }
                      className="rounded-full bg-surface-container px-4 py-1.5 font-label text-label-md text-primary border border-outline-variant hover:bg-surface-container-high"
                    >
                      Apply Dec {priestCheckResult.day}
                    </button>
                  )}
                </div>
              )}
            </form>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Monthly Calendar */}
            <section className="lg:col-span-7 rounded-xl border border-outline-variant bg-surface-container p-6 shadow-sm flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    December 2026
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {selectedHall.name} • Gold ★ marks auspicious guide dates (Sample - not verified)
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-low px-3.5 py-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showAuspiciousOnly}
                    onChange={(e) => setShowAuspiciousOnly(e.target.checked)}
                    className="rounded border-outline text-primary focus:ring-primary h-4 w-4"
                  />
                  <span className="font-label text-label-md text-on-surface">
                    Show auspicious dates only
                  </span>
                </label>
              </div>

              <div className="flex items-center gap-4 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-label-md font-label text-on-success-container">
                  <span className="w-3 h-3 rounded-full bg-success" aria-hidden="true" />
                  Available
                </span>
                <span className="inline-flex items-center gap-1.5 text-label-md font-label text-on-error-container">
                  <span className="w-3 h-3 rounded-full bg-error" aria-hidden="true" />
                  Reserved
                </span>
                <span className="inline-flex items-center gap-1.5 text-label-md font-label text-on-surface-variant">
                  <span className="w-3 h-3 rounded-full bg-outline" aria-hidden="true" />
                  Past
                </span>
                <span className="inline-flex items-center gap-1 text-label-md font-label text-on-surface">
                  <span className="text-amber-500 font-bold" aria-hidden="true">★</span>
                  Auspicious (Sample)
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2 text-center">
                {WEEKDAYS.map((dayName) => (
                  <span
                    key={dayName}
                    className="font-label text-label-md text-on-surface-variant py-1"
                  >
                    {dayName}
                  </span>
                ))}

                {/* Empty offset for Dec 2026 starting Tuesday (Sun, Mon empty) */}
                <span />
                <span />

                {Array.from({ length: 31 }, (_, idx) => {
                  const dayNum = idx + 1;
                  const isPast = dayNum < minimumBookableDay;
                  const isReserved = !isPast && isDayFullyReserved(selectedHall.id, dayNum);
                  const isAuspicious = !isPast && !isReserved && auspiciousDaySet.has(dayNum);
                  const dimmedByFilter = showAuspiciousOnly && !isAuspicious;
                  const isSelected = activeDay === dayNum;

                  if (isPast) {
                    return (
                      <button
                        key={dayNum}
                        type="button"
                        disabled
                        title="Past date"
                        aria-label={`December ${dayNum}, Past date unavailable`}
                        className="rounded-lg bg-surface-container-high text-on-surface-variant py-3 font-label text-label-lg tabular-nums opacity-60 cursor-not-allowed line-through"
                      >
                        {dayNum}
                      </button>
                    );
                  }

                  if (isReserved) {
                    return (
                      <button
                        key={dayNum}
                        type="button"
                        disabled
                        title="Reserved"
                        aria-label={`December ${dayNum}, Reserved`}
                        className="rounded-lg bg-error-container text-on-error-container py-3 font-label text-label-lg tabular-nums opacity-85 cursor-not-allowed"
                      >
                        {dayNum}
                      </button>
                    );
                  }

                  return (
                    <button
                      key={dayNum}
                      type="button"
                      disabled={dimmedByFilter}
                      onClick={() => updateState({ selectedDayDec2026: dayNum })}
                      aria-pressed={isSelected}
                      aria-label={`December ${dayNum}, Available${isAuspicious ? ', Auspicious sample date' : ''}`}
                      className={`relative rounded-lg py-3 font-label text-label-lg tabular-nums transition-colors duration-150 ${
                        dimmedByFilter
                          ? 'bg-surface-container-high text-on-surface-variant opacity-30 cursor-not-allowed'
                          : isSelected
                            ? 'bg-primary text-on-primary ring-2 ring-primary'
                            : 'bg-success-container text-on-success-container hover:ring-2 hover:ring-primary'
                      }`}
                    >
                      {dayNum}
                      {isAuspicious && (
                        <span
                          aria-hidden="true"
                          title="Sample auspicious date — confirm with priest/elders"
                          className="absolute top-0.5 right-1 text-xs text-amber-500 leading-none"
                        >
                          ★
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Session Options & Nearest Free Dates */}
            <aside className="lg:col-span-5 rounded-xl border border-outline-variant bg-surface-container p-6 shadow-sm flex flex-col gap-6">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Selected Date:{' '}
                  <span className="text-primary tabular-nums">Dec {activeDay}, 2026</span>
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">
                  Choose an open session window for {selectedHall.name}.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {SESSION_WINDOWS.map((slot) => {
                  const slotReserved = isSlotReserved(selectedHall.id, activeDay, slot.id);
                  const isSelected = !slotReserved && state.selectedSession === slot.id;
                  const rate = selectedHall.ratesInr[slot.id];

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={slotReserved}
                      onClick={() => updateState({ selectedSession: slot.id })}
                      className={`rounded-xl p-4 text-left flex items-center justify-between transition-colors duration-150 ${
                        slotReserved
                          ? 'border border-error/40 bg-error-container/40 text-on-error-container opacity-75 cursor-not-allowed'
                          : isSelected
                            ? 'border-2 border-primary bg-primary-container/40'
                            : 'border border-outline-variant bg-surface hover:border-primary'
                      }`}
                    >
                      <div>
                        <p
                          className={`font-title text-title-md ${
                            slotReserved
                              ? 'text-on-error-container'
                              : isSelected
                                ? 'text-on-primary-container'
                                : 'text-on-surface'
                          }`}
                        >
                          {slot.label} {slotReserved ? '— Reserved' : ''}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {slot.time}
                        </p>
                      </div>
                      <span className="font-title text-title-md text-primary tabular-nums">
                        {formatInr(rate)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface">
                  Suggested Nearest Free Dates
                </span>
                <div className="flex flex-wrap gap-2">
                  {suggestedFreeDates.map((item) => (
                    <button
                      key={item.day}
                      type="button"
                      onClick={() => updateState({ selectedDayDec2026: item.day })}
                      className={`rounded-full border px-3.5 py-1.5 text-label-md font-label tabular-nums transition-colors duration-150 whitespace-nowrap ${
                        activeDay === item.day
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-outline-variant bg-surface-container text-primary hover:bg-primary-container/40'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <p className="font-body text-body-sm text-on-surface-variant">
                Reminder: Please confirm with your family priest or elders before finalizing ceremonial timings.
              </p>

              <button
                type="button"
                disabled={currentSlotBlocked}
                onClick={() => {
                  updateState({ selectedDayDec2026: activeDay });
                  navigate('/book/menu');
                }}
                className={`inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 shadow-sm transition-colors duration-150 font-label text-label-lg whitespace-nowrap ${
                  currentSlotBlocked
                    ? 'bg-outline text-on-primary cursor-not-allowed'
                    : 'bg-primary text-on-primary hover:bg-primary-hover'
                }`}
              >
                Continue to Menu Selection →
              </button>
            </aside>
          </div>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
};
