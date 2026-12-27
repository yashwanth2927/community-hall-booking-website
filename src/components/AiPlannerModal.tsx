import React, { useState, useEffect } from 'react';
import { HallId, formatInr } from '../data/halls';
import { useBooking, SessionId } from '../context/BookingContext';
import type { SeatingStyle } from '../three/hallTypes';

interface RecommendedMenuDetail {
  id: string;
  name: string;
  diet: 'veg' | 'nonveg';
  category: string;
  pricePerPlate: number;
}

interface AiPlannerResponse {
  fitsBudget: boolean;
  budgetMessage: string;
  statedBudgetInr: number;
  hallId: HallId;
  hallName: string;
  hallCapacity: number;
  hallClimate: string;
  hallReason: string;
  sessionId: SessionId;
  sessionLabel: string;
  suggestedDayDec2026: number;
  dateNote: string;
  timingAdvice: string;
  eventName: string;
  guestCount: number;
  vegGuests: number;
  nonVegGuests: number;
  selectedMenuIds: string[];
  selectedMenuDetails: RecommendedMenuDetail[];
  foodSkipped: boolean;
  menuReason: string;
  dietaryNotesSummary: string;
  seatingStyle: SeatingStyle;
  decorationId: 'marigold' | 'cream' | 'minimal';
  decorationLabel: string;
  addons: {
    stage: boolean;
    sound: boolean;
    lighting: boolean;
    photographer: boolean;
  };
  selectedAddons: { id: string; label: string; price: number }[];
  roomsNote: string;
  parkingNote: string;
  photoshootNote: string;
  eventChecklist: string[];
  traditionAdvice: string;
  breakdown: {
    hallRate: number;
    foodCost: number;
    vegPerPlate: number;
    nonVegPerPlate: number;
    decorRate: number;
    addonsTotal: number;
    estimatedTotal: number;
  };
  summary: string;
}

const EXAMPLE_PROMPTS = [
  'Birthday for 100 people under Rs 20,000',
  'Wedding reception for 350 guests with Veg & Non-Veg feast',
  'Workshop for 50 people under Rs 12,000 with snacks',
  'Reception for 120 guests under Rs 5,000',
];

const RELIGIONS = ['Prefer not to say', 'Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Other'];
const REGIONS = ['Prefer not to say', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'North Indian', 'Other'];

export const AiPlannerModal: React.FC = () => {
  const {
    state,
    selectedHall,
    aiPlannerOpen,
    aiPlannerMode,
    setAiPlannerOpen,
    applyAiPlan,
  } = useBooking();

  const [tab, setTab] = useState<'quick' | 'guided'>('quick');
  const [guidedStep, setGuidedStep] = useState<number>(1);

  const [query, setQuery] = useState('');

  // Guided step-by-step answers
  const [eventType, setEventType] = useState('Wedding / Reception');
  const [guidedGuests, setGuidedGuests] = useState('120');
  const [guidedBudget, setGuidedBudget] = useState('Under ₹35,000');
  const [foodStyle, setFoodStyle] = useState('South Indian Festive Feast');
  const [dietChoice, setDietChoice] = useState<'Pure Veg' | 'Non-Veg' | 'Veg & Non-Veg Both'>('Veg & Non-Veg Both');

  // Dietary & allergy notes
  const [pureVeg, setPureVeg] = useState(state.dietaryPrefs.pureVeg);
  const [noOnionGarlic, setNoOnionGarlic] = useState(state.dietaryPrefs.noOnionGarlic);
  const [jain, setJain] = useState(state.dietaryPrefs.jain);
  const [halal, setHalal] = useState(state.dietaryPrefs.halal);
  const [allergyNotes, setAllergyNotes] = useState(state.dietaryPrefs.allergyNotes);

  // Optional Tradition Guide (strictly opt-in: null = not answered yet, 'yes', 'skip')
  const [traditionChoice, setTraditionChoice] = useState<'unset' | 'yes' | 'skip'>('unset');
  const [religion, setReligion] = useState('Prefer not to say');
  const [regionLanguage, setRegionLanguage] = useState('Prefer not to say');
  const [community, setCommunity] = useState('');
  const [unsureAboutCommunity, setUnsureAboutCommunity] = useState(false);
  const [homeLanguage, setHomeLanguage] = useState('');
  const [functionType, setFunctionType] = useState('');
  const [foodCustoms, setFoodCustoms] = useState('');
  const [rituals, setRituals] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [plan, setPlan] = useState<AiPlannerResponse | null>(null);

  useEffect(() => {
    if (!aiPlannerOpen) return;
    if (aiPlannerMode === 'menu') {
      setTab('quick');
      setQuery(
        `Suggest a complete menu and arrangements for ${selectedHall.name} with ${state.guestCount} guests`
      );
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAiPlannerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aiPlannerOpen, aiPlannerMode, selectedHall.name, state.guestCount, setAiPlannerOpen]);

  if (!aiPlannerOpen) return null;

  const handleAsk = async (promptText?: string, forceGuided?: boolean) => {
    const useGuided = forceGuided ?? tab === 'guided';
    const q = (promptText ?? query).trim();

    if (!useGuided && q.length < 3) {
      setErrorMsg('Please describe your event or switch to Step-by-Step Helper.');
      return;
    }

    if (promptText) setQuery(promptText);
    setLoading(true);
    setErrorMsg('');
    setPlan(null);

    try {
      const res = await fetch('/api/ai-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: useGuided
            ? `${eventType} for ${guidedGuests} guests, budget ${guidedBudget}, food style ${foodStyle}, diet preference ${dietChoice}`
            : q,
          mode: aiPlannerMode,
          currentHallId: selectedHall.id,
          currentGuestCount: state.guestCount,
          guidedAnswers: useGuided
            ? {
                eventType,
                guestCount: guidedGuests,
                budgetText: guidedBudget,
                foodStyle,
                dietChoice,
              }
            : undefined,
          dietaryPrefs: {
            pureVeg: pureVeg || (useGuided && dietChoice === 'Pure Veg'),
            noOnionGarlic,
            jain,
            halal,
            allergyNotes,
          },
          traditionGuide:
            traditionChoice === 'yes'
              ? {
                  enabled: true,
                  religion: religion === 'Prefer not to say' ? '' : religion,
                  regionLanguage: regionLanguage === 'Prefer not to say' ? '' : regionLanguage,
                  community: unsureAboutCommunity ? '' : community,
                  unsureAboutCommunity,
                  homeLanguage,
                  functionType,
                  foodCustoms,
                  rituals,
                }
              : { enabled: false },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not generate a plan right now.');
      } else {
        setPlan(data as AiPlannerResponse);
      }
    } catch {
      setErrorMsg('Network error reaching the AI Planner service.');
    } finally {
      setLoading(false);
    }
  };

  const renderTraditionGuideBox = () => (
    <div className="rounded-xl border border-outline-variant bg-surface-container-low p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-title text-title-md text-on-surface">
            Do you want suggestions based on your family tradition?
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">
            Optional &amp; private — used only for suggestions. Never required or guessed; all users
            get the same halls, prices, and booking access.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTraditionChoice('yes')}
            className={`rounded-full px-4 py-1.5 font-label text-label-md transition-colors ${
              traditionChoice === 'yes'
                ? 'bg-primary text-on-primary'
                : 'border border-outline-variant bg-surface text-on-surface hover:border-primary'
            }`}
          >
            Yes
          </button>
          <button
            type="button"
            onClick={() => setTraditionChoice('skip')}
            className={`rounded-full px-4 py-1.5 font-label text-label-md transition-colors ${
              traditionChoice === 'skip'
                ? 'bg-secondary text-on-secondary'
                : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary'
            }`}
          >
            Skip
          </button>
        </div>
      </div>

      {traditionChoice === 'yes' && (
        <div className="border-t border-outline-variant pt-3 flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Religion (Optional)</span>
              <select
                value={religion}
                onChange={(e) => setReligion(e.target.value)}
                className="rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                {RELIGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">
                Region or Language (Optional)
              </span>
              <select
                value={regionLanguage}
                onChange={(e) => setRegionLanguage(e.target.value)}
                className="rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">
                Community Name (Optional — type your own)
              </span>
              <input
                type="text"
                disabled={unsureAboutCommunity}
                value={community}
                onChange={(e) => setCommunity(e.target.value)}
                placeholder="Optional: e.g. Iyer, Chettiar, Nair, Punjabi, Malayali Christian..."
                className="rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-body-sm text-on-surface disabled:opacity-50 focus:border-primary focus:outline-none"
              />
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={unsureAboutCommunity}
                onChange={(e) => setUnsureAboutCommunity(e.target.checked)}
                className="rounded border-outline text-primary focus:ring-primary h-4 w-4"
              />
              <span className="font-label text-label-md text-primary">
                Not sure about my community
              </span>
            </label>
          </div>

          {unsureAboutCommunity && (
            <div className="rounded-lg border border-primary/30 bg-primary-container/30 p-3 flex flex-col gap-3">
              <p className="font-body text-body-sm text-on-primary-container">
                No problem at all! Tell us what you know below—we also suggest checking with your
                family elders, as customs differ between families.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface">
                    Language at Home
                  </span>
                  <input
                    type="text"
                    value={homeLanguage}
                    onChange={(e) => setHomeLanguage(e.target.value)}
                    placeholder="e.g. Tamil, Hindi, Malayalam..."
                    className="rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-body-sm text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface">Function Type</span>
                  <input
                    type="text"
                    value={functionType}
                    onChange={(e) => setFunctionType(e.target.value)}
                    placeholder="e.g. Naming ceremony, Engagement..."
                    className="rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-body-sm text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface">
                    Family Food Customs
                  </span>
                  <input
                    type="text"
                    value={foodCustoms}
                    onChange={(e) => setFoodCustoms(e.target.value)}
                    placeholder="e.g. Banana leaf satvik lunch, Halal dinner..."
                    className="rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-body-sm text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface">
                    Rituals Planned
                  </span>
                  <input
                    type="text"
                    value={rituals}
                    onChange={(e) => setRituals(e.target.value)}
                    placeholder="e.g. Lamp lighting, Prayer, Ring exchange..."
                    className="rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-body-sm text-on-surface"
                  />
                </label>
              </div>
            </div>
          )}

          <p className="font-body text-body-sm text-on-surface-variant italic">
            Note: Customs differ between families. Suggestions include hall, menu, decor, seating,
            and a ceremony checklist for you to review with elders.
          </p>
        </div>
      )}
    </div>
  );

  const renderDietaryBox = () => (
    <div className="rounded-xl border border-outline-variant bg-surface-container-low p-4 flex flex-col gap-3">
      <span className="font-label text-label-md text-on-surface">
        Dietary &amp; Allergy Options
      </span>
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'pureVeg', label: 'Pure Veg', val: pureVeg, set: setPureVeg },
            {
              key: 'noOnionGarlic',
              label: 'No Onion / Garlic',
              val: noOnionGarlic,
              set: setNoOnionGarlic,
            },
            { key: 'jain', label: 'Jain', val: jain, set: setJain },
            { key: 'halal', label: 'Halal', val: halal, set: setHalal },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => item.set(!item.val)}
            className={`rounded-full px-3.5 py-1.5 font-label text-label-md transition-colors ${
              item.val
                ? 'bg-primary text-on-primary'
                : 'border border-outline-variant bg-surface-container text-on-surface-variant hover:border-primary'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={allergyNotes}
        onChange={(e) => setAllergyNotes(e.target.value)}
        placeholder="Allergy notes (optional: e.g. Nut-free, dairy-free, mild spice for elders)"
        className="w-full rounded-lg border border-outline-variant bg-surface-container px-3.5 py-2 text-body-sm text-on-surface focus:border-primary focus:outline-none"
      />
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/65 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-planner-title"
      onClick={() => setAiPlannerOpen(false)}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-outline-variant bg-surface p-6 sm:p-8 shadow-xl flex flex-col gap-5 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                auto_awesome
              </span>
            </div>
            <div>
              <h2 id="ai-planner-title" className="font-headline text-headline-md text-on-surface">
                {aiPlannerMode === 'menu' ? 'AI Event & Menu Planner' : 'AI Event Planner'}
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Full event &amp; menu guidance using only Community Hall&apos;s official venues and rates.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close AI Event Planner"
            onClick={() => setAiPlannerOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-high shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('quick')}
            className={`rounded-full px-4 py-2 font-label text-label-md transition-colors ${
              tab === 'quick'
                ? 'bg-primary text-on-primary'
                : 'border border-outline-variant bg-surface-container text-on-surface-variant hover:border-primary'
            }`}
          >
            Quick Description
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('guided');
              setGuidedStep(1);
            }}
            className={`rounded-full px-4 py-2 font-label text-label-md transition-colors ${
              tab === 'guided'
                ? 'bg-primary text-on-primary'
                : 'border border-outline-variant bg-surface-container text-on-surface-variant hover:border-primary'
            }`}
          >
            Not Sure? Ask Me Step-by-Step
          </button>
        </div>

        {tab === 'quick' ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => handleAsk(ex, false)}
                  className="rounded-full border border-outline-variant bg-surface-container px-3 py-1.5 text-label-md font-label text-primary hover:border-primary hover:bg-primary-container/30 transition-colors"
                >
                  {ex}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='e.g. "Birthday for 100 people under Rs 20,000" or "Not sure what hall fits my family celebration"'
              className="w-full rounded-xl border border-outline-variant bg-surface-container px-4 py-3 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />

            {renderDietaryBox()}
            {renderTraditionGuideBox()}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleAsk(undefined, false)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-on-primary shadow-sm hover:bg-primary-hover transition-colors font-label text-label-lg whitespace-nowrap disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  auto_awesome
                </span>
                {loading ? 'Planning Complete Event...' : 'Suggest Complete Plan'}
              </button>
            </div>
          </div>
        ) : (
          /* One-by-One Guided Questions */
          <div className="rounded-xl border border-outline-variant bg-surface-container p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between text-label-md font-label text-secondary">
              <span>Question {guidedStep} of 6</span>
              <span>One quick question at a time</span>
            </div>

            {guidedStep === 1 && (
              <div className="flex flex-col gap-3">
                <p className="font-headline text-headline-sm text-on-surface">
                  1. What kind of event are you planning?
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Wedding / Reception',
                    'Birthday Celebration',
                    'Engagement / Naming Ceremony',
                    'Cultural Concert',
                    'Workshop / Community Meet',
                    'Not sure yet',
                  ].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setEventType(opt)}
                      className={`rounded-full px-4 py-2 font-label text-label-md ${
                        eventType === opt
                          ? 'bg-primary text-on-primary'
                          : 'border border-outline-variant bg-surface text-on-surface-variant'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {guidedStep === 2 && (
              <div className="flex flex-col gap-3">
                <p className="font-headline text-headline-sm text-on-surface">
                  2. Roughly how many guests are you expecting?
                </p>
                <div className="flex flex-wrap gap-2">
                  {['40', '80', '150', '250', '450'].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setGuidedGuests(cnt)}
                      className={`rounded-full px-4 py-2 font-label text-label-md tabular-nums ${
                        guidedGuests === cnt
                          ? 'bg-primary text-on-primary'
                          : 'border border-outline-variant bg-surface text-on-surface-variant'
                      }`}
                    >
                      ~{cnt} guests
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={10}
                  max={600}
                  value={guidedGuests}
                  onChange={(e) => setGuidedGuests(e.target.value)}
                  className="w-40 rounded-lg border border-outline-variant bg-surface-container px-3 py-2 text-body-md tabular-nums"
                />
              </div>
            )}

            {guidedStep === 3 && (
              <div className="flex flex-col gap-3">
                <p className="font-headline text-headline-sm text-on-surface">
                  3. What is your comfortable total budget?
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Under ₹20,000',
                    'Under ₹35,000',
                    '₹35,000–₹75,000',
                    '₹75,000+',
                    'Not sure (show best value)',
                  ].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setGuidedBudget(b)}
                      className={`rounded-full px-4 py-2 font-label text-label-md ${
                        guidedBudget === b
                          ? 'bg-primary text-on-primary'
                          : 'border border-outline-variant bg-surface text-on-surface-variant'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {guidedStep === 4 && (
              <div className="flex flex-col gap-3">
                <p className="font-headline text-headline-sm text-on-surface">
                  4. What region or food style do your guests enjoy?
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'South Indian Festive Feast',
                    'North Indian Banquet',
                    'Mixed Coastal & North Indian',
                    'Light Snacks & Drinks Only',
                    'Not sure',
                  ].map((fs) => (
                    <button
                      key={fs}
                      type="button"
                      onClick={() => setFoodStyle(fs)}
                      className={`rounded-full px-4 py-2 font-label text-label-md ${
                        foodStyle === fs
                          ? 'bg-primary text-on-primary'
                          : 'border border-outline-variant bg-surface text-on-surface-variant'
                      }`}
                    >
                      {fs}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {guidedStep === 5 && (
              <div className="flex flex-col gap-3">
                <p className="font-headline text-headline-sm text-on-surface">
                  5. Veg, Non-Veg, or Both — plus any dietary notes?
                </p>
                <div className="flex flex-wrap gap-2">
                  {(['Pure Veg', 'Non-Veg', 'Veg & Non-Veg Both'] as const).map((dc) => (
                    <button
                      key={dc}
                      type="button"
                      onClick={() => {
                        setDietChoice(dc);
                        if (dc === 'Pure Veg') setPureVeg(true);
                        else setPureVeg(false);
                      }}
                      className={`rounded-full px-4 py-2 font-label text-label-md ${
                        dietChoice === dc
                          ? 'bg-primary text-on-primary'
                          : 'border border-outline-variant bg-surface text-on-surface-variant'
                      }`}
                    >
                      {dc}
                    </button>
                  ))}
                </div>
                {renderDietaryBox()}
              </div>
            )}

            {guidedStep === 6 && (
              <div className="flex flex-col gap-3">
                <p className="font-headline text-headline-sm text-on-surface">
                  6. Optional Family Customs
                </p>
                {renderTraditionGuideBox()}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-outline-variant">
              <button
                type="button"
                disabled={guidedStep === 1}
                onClick={() => setGuidedStep((s) => Math.max(1, s - 1))}
                className="rounded-full border border-outline-variant bg-surface px-4 py-2 font-label text-label-md text-on-surface disabled:opacity-40"
              >
                ← Back
              </button>
              {guidedStep < 6 ? (
                <button
                  type="button"
                  onClick={() => setGuidedStep((s) => Math.min(6, s + 1))}
                  className="rounded-full bg-primary px-6 py-2 font-label text-label-lg text-on-primary hover:bg-primary-hover"
                >
                  Next →
                </button>
              ) : (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleAsk(undefined, true)}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-hover disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    auto_awesome
                  </span>
                  {loading ? 'Creating Plan...' : 'Build My Full Event Plan'}
                </button>
              )}
            </div>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-error-container text-on-error-container px-4 py-3 font-body text-body-sm"
          >
            {errorMsg}
          </div>
        )}

        {/* Rich AI Plan Output */}
        {plan && (
          <div className="rounded-xl border border-outline-variant bg-surface-container p-5 flex flex-col gap-5">
            {!plan.fitsBudget ? (
              <div
                role="alert"
                className="rounded-xl bg-error-container text-on-error-container p-4 flex items-start gap-3"
              >
                <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
                  info
                </span>
                <div>
                  <p className="font-title text-title-md">Budget Too Low for This Setup</p>
                  <p className="font-body text-body-sm mt-0.5">{plan.budgetMessage}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-success-container text-on-success-container px-4 py-2.5 flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-label text-label-lg">{plan.budgetMessage}</span>
              </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex-1">
                <span className="font-label text-label-md uppercase tracking-wider text-secondary">
                  {plan.fitsBudget ? 'Recommended Complete Plan' : 'Lowest-Cost Closest Option'}
                </span>
                <h3 className="font-headline text-headline-sm text-on-surface">
                  {plan.hallName} • {plan.sessionLabel}
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">
                  {plan.hallReason}
                </p>
              </div>
              <div className="rounded-lg bg-primary-container px-4 py-2 text-right shrink-0">
                <span className="font-label text-label-md text-on-primary-container block">
                  Estimated Total
                </span>
                <span className="font-headline text-headline-sm text-primary tabular-nums">
                  {formatInr(plan.breakdown.estimatedTotal)}
                </span>
              </div>
            </div>

            {/* Suggested Date & Timing */}
            <div className="rounded-lg border border-outline-variant bg-surface-container-low p-3.5 flex flex-col gap-1">
              <span className="font-label text-label-md text-primary">
                Suggested Open Date &amp; Timing: Dec {plan.suggestedDayDec2026}, 2026 •{' '}
                {plan.timingAdvice}
              </span>
              <p className="font-body text-body-sm text-on-surface-variant">{plan.dateNote}</p>
            </div>

            {/* Menu Suggestion */}
            <div className="rounded-lg border border-outline-variant bg-surface-container-low p-4 flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-title text-title-md text-on-surface">
                  Suggested Food Menu ({plan.vegGuests} Veg / {plan.nonVegGuests} Non-Veg Plates)
                </span>
                <span className="font-title text-title-md text-primary tabular-nums">
                  {plan.foodSkipped ? 'Food Skipped (₹0)' : formatInr(plan.breakdown.foodCost)}
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">{plan.menuReason}</p>
              <p className="font-label text-label-md text-on-surface">
                Dietary &amp; Allergy Note: <span className="font-body font-normal">{plan.dietaryNotesSummary}</span>
              </p>
              {plan.selectedMenuDetails.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {plan.selectedMenuDetails.map((dish) => (
                    <span
                      key={dish.id}
                      className={`rounded-full px-3 py-1 font-label text-label-sm ${
                        dish.diet === 'veg'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {dish.name} (₹{dish.pricePerPlate})
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Arrangements Grid */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
              <div className="rounded-lg bg-surface-container-low p-3 border border-outline-variant">
                <dt className="font-label text-label-md text-on-surface-variant">
                  Decoration &amp; Seating
                </dt>
                <dd className="font-body text-body-sm text-on-surface mt-0.5">
                  {plan.decorationLabel} ({formatInr(plan.breakdown.decorRate)}) • {plan.seatingStyle}
                </dd>
              </div>
              <div className="rounded-lg bg-surface-container-low p-3 border border-outline-variant">
                <dt className="font-label text-label-md text-on-surface-variant">Add-ons</dt>
                <dd className="font-body text-body-sm text-on-surface mt-0.5 tabular-nums">
                  {plan.selectedAddons.length > 0
                    ? plan.selectedAddons.map((a) => `${a.label} (${formatInr(a.price)})`).join(', ')
                    : 'No extra add-ons'}
                </dd>
              </div>
              <div className="rounded-lg bg-surface-container-low p-3 border border-outline-variant">
                <dt className="font-label text-label-md text-on-surface-variant">
                  Rooms &amp; Parking
                </dt>
                <dd className="font-body text-body-sm text-on-surface mt-0.5">
                  {plan.roomsNote} • {plan.parkingNote}
                </dd>
              </div>
              <div className="rounded-lg bg-surface-container-low p-3 border border-outline-variant">
                <dt className="font-label text-label-md text-on-surface-variant">
                  Photoshoot Area
                </dt>
                <dd className="font-body text-body-sm text-on-surface mt-0.5">
                  {plan.photoshootNote}
                </dd>
              </div>
            </dl>

            {/* Event & Ceremony Checklist */}
            <div className="rounded-lg border border-outline-variant bg-surface-container-low p-4 flex flex-col gap-2">
              <span className="font-title text-title-md text-on-surface">
                Event &amp; Ceremony Checklist
              </span>
              <ul className="list-disc pl-5 flex flex-col gap-1 font-body text-body-sm text-on-surface-variant">
                {plan.eventChecklist.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
              {plan.traditionAdvice && (
                <p className="font-body text-body-sm text-primary pt-1 border-t border-outline-variant/60">
                  {plan.traditionAdvice}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant">
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                Hall {formatInr(plan.breakdown.hallRate)} + Food{' '}
                {formatInr(plan.breakdown.foodCost)} + Decor {formatInr(plan.breakdown.decorRate)}{' '}
                + Add-ons {formatInr(plan.breakdown.addonsTotal)}
              </span>
              <button
                type="button"
                onClick={() =>
                  applyAiPlan({
                    hallId: plan.hallId,
                    sessionId: plan.sessionId,
                    suggestedDayDec2026: plan.suggestedDayDec2026,
                    eventName: plan.eventName,
                    guestCount: plan.guestCount,
                    vegGuests: plan.vegGuests,
                    nonVegGuests: plan.nonVegGuests,
                    selectedMenuIds: plan.selectedMenuIds,
                    foodSkipped: plan.foodSkipped,
                    dietaryPrefs: {
                      pureVeg,
                      noOnionGarlic,
                      jain,
                      halal,
                      allergyNotes,
                    },
                    seatingStyle: plan.seatingStyle,
                    decorationId: plan.decorationId,
                    addons: plan.addons,
                    eventChecklist: plan.eventChecklist,
                    traditionSummary: plan.traditionAdvice,
                  })
                }
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-on-primary shadow-sm hover:bg-primary-hover transition-colors font-label text-label-lg whitespace-nowrap"
              >
                Use This Plan →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
