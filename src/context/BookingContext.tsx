import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  HALLS,
  HallId,
  HallInfo,
  DECORATION_OPTIONS,
  ADDON_OPTIONS,
  INITIAL_REVIEWS,
  getMinimumBookableDayDec2026,
} from '../data/halls';
import { calculateFoodBreakdown, MenuItem } from '../data/menu';
import type { FamilyCalendarId } from '../data/auspiciousDates';
import { getDefaultSeatingForHall, SeatingStyle } from '../three/hallTypes';
import { useAuth } from './AuthContext';
import { supabase } from '../data/supabase';

const VALID_HALL_IDS: HallId[] = ['banyan', 'lotus', 'neem', 'teak'];

export type RoutePath =
  | '/'
  | '/book/details'
  | '/book/halls'
  | '/book/tour'
  | '/book/date'
  | '/book/menu'
  | '/book/arrangements'
  | '/book/payment'
  | '/book/confirmed'
  | '/reviews/new'
  | '/book/thank-you'
  | '/verify-pass';

export type SessionId = 'morning' | 'evening' | 'fullday';

export interface HallPreferences {
  eventType: 'Reception' | 'Workshop' | 'Concert';
  guests: 'Up to 80' | '80–300' | '300–600';
  climate: 'AC' | 'Non-AC';
  budget: 'Under ₹15,000' | '₹15,000–₹30,000' | '₹30,000+';
  dining: 'Full Dining Wing' | 'Light Refreshments';
  parking: '10–20 Cars' | '40 Cars' | '80 Car Parking';
  photoshoot: 'Garden Veranda' | 'Not Needed';
  rooms: '1–2 Rooms' | '4 Rooms' | '8 Suite Rooms';
}

export interface ReviewItem {
  id: string;
  stars: number;
  quote: string;
  author: string;
  meta: string;
}

export interface DietaryPreferences {
  pureVeg: boolean;
  noOnionGarlic: boolean;
  jain: boolean;
  halal: boolean;
  allergyNotes: string;
}

export interface BookingState {
  // Step 1: Details (always start empty; user enters their own name)
  organizerName: string;
  organizerEmail: string;
  organizerAddress: string;
  organizerDetailsComplete: boolean;
  // Step 2: Preferences & Hall
  preferences: HallPreferences;
  selectedHallId: HallId;
  // Step 3: 3D Tour
  guestCount: number;
  seatingStyle: SeatingStyle;
  // Step 4: Date & Session + Calendar Guide
  selectedDayDec2026: number;
  selectedSession: SessionId;
  selectedCalendar: FamilyCalendarId;
  // Step 5: Menu Selection
  vegGuests: number;
  nonVegGuests: number;
  selectedMenuIds: string[];
  foodSkipped: boolean;
  dietaryPrefs: DietaryPreferences;
  // Step 6: Arrangements
  eventName: string;
  decorationId: (typeof DECORATION_OPTIONS)[number]['id'];
  suiteSelection: string;
  addons: {
    stage: boolean;
    sound: boolean;
    lighting: boolean;
    photographer: boolean;
  };
  donateLeftoverFood: boolean;
  donationQuantityKg: string;
  donationPickupTime: string;
  donationRequestStatus: 'Not Requested' | 'Saved';
  specialRequests: string;
  eventChecklist: string[];
  traditionSummary: string;
  // Step 7: Payment & Confirmation
  paymentPlan: 'advance' | 'full';
  paymentMethod: 'cash' | 'card' | 'upi';
  paymentStatus: 'pending' | 'paid';
  bookingId: string;
  bookingConfirmed: boolean;
}

export interface IssuedPassRecord {
  bookingId: string;
  userName: string;
  hallId: HallId;
  hallName: string;
  dateLabel: string;
  sessionLabel: string;
  guestCount: number;
  foodSummary?: string;
  foodCostInr?: number;
  totalInr: number;
  paymentPlan: 'advance' | 'full';
  createdAt: string;
}

export function isIssuedPassRecord(value: unknown): value is IssuedPassRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.bookingId === 'string' &&
    typeof record.userName === 'string' &&
    typeof record.hallId === 'string' &&
    VALID_HALL_IDS.includes(record.hallId as HallId) &&
    typeof record.hallName === 'string' &&
    typeof record.dateLabel === 'string' &&
    typeof record.sessionLabel === 'string' &&
    typeof record.guestCount === 'number' &&
    (record.foodSummary === undefined || typeof record.foodSummary === 'string') &&
    (record.foodCostInr === undefined || typeof record.foodCostInr === 'number') &&
    typeof record.totalInr === 'number' &&
    (record.paymentPlan === 'advance' || record.paymentPlan === 'full') &&
    typeof record.createdAt === 'string'
  );
}

export interface AiPlannerApplyPayload {
  hallId: HallId;
  sessionId: SessionId;
  suggestedDayDec2026?: number;
  eventName: string;
  guestCount: number;
  vegGuests: number;
  nonVegGuests: number;
  selectedMenuIds: string[];
  foodSkipped?: boolean;
  dietaryPrefs?: Partial<DietaryPreferences>;
  seatingStyle: SeatingStyle;
  decorationId: (typeof DECORATION_OPTIONS)[number]['id'];
  addons: {
    stage: boolean;
    sound: boolean;
    lighting: boolean;
    photographer: boolean;
  };
  eventChecklist?: string[];
  traditionSummary?: string;
}

const DEFAULT_STATE: BookingState = {
  organizerName: '',
  organizerEmail: '',
  organizerAddress: '',
  organizerDetailsComplete: false,
  preferences: {
    eventType: 'Reception',
    guests: '300–600',
    climate: 'AC',
    budget: '₹30,000+',
    dining: 'Full Dining Wing',
    parking: '80 Car Parking',
    photoshoot: 'Garden Veranda',
    rooms: '8 Suite Rooms',
  },
  selectedHallId: 'banyan',
  guestCount: 250,
  seatingStyle: 'Round Tables',
  selectedDayDec2026: 18,
  selectedSession: 'fullday',
  selectedCalendar: 'Not sure (Ask elders or priest)',
  vegGuests: 0,
  nonVegGuests: 0,
  selectedMenuIds: [],
  foodSkipped: false,
  dietaryPrefs: {
    pureVeg: false,
    noOnionGarlic: false,
    jain: false,
    halal: false,
    allergyNotes: '',
  },
  eventName: '',
  decorationId: 'marigold',
  suiteSelection: '8 Air-Conditioned Suites (Included)',
  addons: {
    stage: true,
    sound: true,
    lighting: true,
    photographer: false,
  },
  donateLeftoverFood: true,
  donationQuantityKg: '15',
  donationPickupTime: '11:00 PM (After Event)',
  donationRequestStatus: 'Not Requested',
  specialRequests: '',
  eventChecklist: [],
  traditionSummary: '',
  paymentPlan: 'advance',
  paymentMethod: 'upi',
  paymentStatus: 'pending',
  bookingId: '',
  bookingConfirmed: false,
};

type CustomReservationsMap = Record<string, SessionId[]>;

interface BookingContextValue {
  route: RoutePath;
  navigate: (to: RoutePath, hash?: string, hallQueryId?: HallId) => void;
  state: BookingState;
  updateState: (patch: Partial<BookingState>) => void;
  updatePreferences: (patch: Partial<HallPreferences>) => void;
  updateAddons: (key: keyof BookingState['addons'], value: boolean) => void;
  updateDietaryPrefs: (patch: Partial<DietaryPreferences>) => void;
  selectedHall: HallInfo;
  pricing: {
    hallBaseRate: number;
    decorRate: number;
    decorShortLabel: string;
    addonsTotal: number;
    foodCost: number;
    vegFoodCost: number;
    nonVegFoodCost: number;
    vegPerPlate: number;
    nonVegPerPlate: number;
    selectedVegItems: MenuItem[];
    selectedNonVegItems: MenuItem[];
    foodSummaryLabel: string;
    total: number;
    advanceAmount: number;
    remainingOnDay: number;
    amountToPayNow: number;
  };
  reviews: ReviewItem[];
  addReview: (stars: number, comment: string, authorName: string) => Promise<void>;
  isSlotReserved: (hallId: HallId, day: number, session: SessionId) => boolean;
  isDayFullyReserved: (hallId: HallId, day: number) => boolean;
  reserveSlot: (hallId: HallId, day: number, session: SessionId) => void;
  aiPlannerOpen: boolean;
  aiPlannerMode: 'event' | 'menu';
  openAiPlanner: (mode?: 'event' | 'menu') => void;
  setAiPlannerOpen: (open: boolean) => void;
  aiPlanAppliedNote: string;
  clearAiPlanAppliedNote: () => void;
  applyAiPlan: (plan: AiPlannerApplyPayload) => void;
  issuedPasses: IssuedPassRecord[];
  registerPass: (record: IssuedPassRecord) => void;
  findPassLocal: (bookingId: string) => IssuedPassRecord | undefined;
  dataSyncError: string;
}

const BookingContext = createContext<BookingContextValue | null>(null);

const STORAGE_KEY = 'community_hall_booking_state_v2';
const REVIEWS_KEY = 'community_hall_reviews_v2';
const RESERVATIONS_KEY = 'community_hall_reservations_v2';
const PASSES_KEY = 'community_hall_passes_v1';

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/book/details',
  '/book/halls',
  '/book/tour',
  '/book/date',
  '/book/menu',
  '/book/arrangements',
  '/book/payment',
  '/book/confirmed',
  '/reviews/new',
  '/book/thank-you',
  '/verify-pass',
];

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [dataSyncError, setDataSyncError] = useState('');
  const reportDataSync = useCallback((source: string, message?: string) => {
    setDataSyncError((previous) => {
      const current = previous.split('\n').filter((entry) => entry && !entry.startsWith(`${source}:`));
      if (message) current.push(`${source}: ${message}`);
      return current.join('\n');
    });
  }, []);
  const [route, setRoute] = useState<RoutePath>(() => {
    const path = window.location.pathname as RoutePath;
    return VALID_ROUTES.includes(path) ? path : '/';
  });

  const [state, setState] = useState<BookingState>(() => {
    let base = DEFAULT_STATE;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          delete parsed.organizerPhone;
        }
        base = {
          ...DEFAULT_STATE,
          ...parsed,
          dietaryPrefs: {
            ...DEFAULT_STATE.dietaryPrefs,
            ...(parsed?.dietaryPrefs ?? {}),
          },
          addons: {
            ...DEFAULT_STATE.addons,
            ...(parsed?.addons ?? {}),
          },
          selectedMenuIds: Array.isArray(parsed?.selectedMenuIds) ? parsed.selectedMenuIds : [],
          eventChecklist: Array.isArray(parsed?.eventChecklist) ? parsed.eventChecklist : [],
          donationRequestStatus:
            parsed?.donationRequestStatus === 'Saved' ||
            parsed?.donationRequestStatus === 'Demo Pickup Requested'
              ? 'Saved'
              : 'Not Requested',
        };
      }
    } catch {
      // ignore storage errors
    }
    const urlHall = new URLSearchParams(window.location.search).get('hall') as HallId | null;
    if (urlHall && VALID_HALL_IDS.includes(urlHall)) {
      const targetHall = HALLS.find((h) => h.id === urlHall) ?? HALLS[0];
      base = {
        ...base,
        selectedHallId: urlHall,
        guestCount: Math.min(
          targetHall.capacity,
          Math.max(targetHall.minGuests, base.guestCount)
        ),
        seatingStyle:
          urlHall !== base.selectedHallId
            ? getDefaultSeatingForHall(urlHall)
            : base.seatingStyle,
      };
    }
    if (base.selectedDayDec2026 < getMinimumBookableDayDec2026()) {
      base = {
        ...base,
        selectedDayDec2026: getMinimumBookableDayDec2026(),
      };
    }
    return base;
  });

  const [reviews, setReviews] = useState<ReviewItem[]>(() => {
    try {
      const raw = localStorage.getItem(REVIEWS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_REVIEWS;
  });

  const [customReservations, setCustomReservations] = useState<CustomReservationsMap>(() => {
    try {
      const raw = localStorage.getItem(RESERVATIONS_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      // ignore
    }
    return {};
  });

  const [issuedPasses, setIssuedPasses] = useState<IssuedPassRecord[]>(() => {
    try {
      const raw = localStorage.getItem(PASSES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [aiPlannerOpen, setAiPlannerOpen] = useState(false);
  const [aiPlannerMode, setAiPlannerMode] = useState<'event' | 'menu'>('event');
  const [aiPlanAppliedNote, setAiPlanAppliedNote] = useState('');

  const openAiPlanner = useCallback((mode: 'event' | 'menu' = 'event') => {
    setAiPlannerMode(mode);
    setAiPlannerOpen(true);
  }, []);

  useEffect(() => {
    try {
      const persistentState = {
        ...state,
        organizerEmail: '',
        organizerAddress: '',
        dietaryPrefs: {
          ...state.dietaryPrefs,
          allergyNotes: '',
        },
        specialRequests: '',
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistentState));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
    } catch {
      // ignore
    }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(customReservations));
    } catch {
      // ignore
    }
  }, [customReservations]);

  useEffect(() => {
    try {
      localStorage.setItem(PASSES_KEY, JSON.stringify(issuedPasses));
    } catch {
      // ignore
    }
  }, [issuedPasses]);

  useEffect(() => {
    if (!supabase || route !== '/book/date') return;
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('hall_booking_slots')
          .select('hall_id,event_date,session');
        if (!active) return;
        if (error) {
          reportDataSync('Online hall availability', error.message);
          return;
        }
        setCustomReservations((previous) => {
          const next = { ...previous };
          for (const slot of data ?? []) {
            const day = Number(String(slot.event_date).slice(8, 10));
            const session = slot.session as SessionId;
            const key = `${slot.hall_id}-${day}`;
            const existing = next[key] ?? [];
            if (!existing.includes(session)) next[key] = [...existing, session];
          }
          return next;
        });
        reportDataSync('Online hall availability');
      } catch (error: unknown) {
        if (active) {
          reportDataSync(
            'Online hall availability',
            error instanceof Error ? error.message : 'Unexpected database error.'
          );
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [route, reportDataSync]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('reviews')
          .select('id,stars,quote,author,meta')
          .order('created_at', { ascending: false });
        if (!active) return;
        if (error) {
          reportDataSync('Online reviews', error.message);
          return;
        }
        const onlineReviews: ReviewItem[] = (data ?? []).map((review) => ({
          id: review.id,
          stars: review.stars,
          quote: review.quote,
          author: review.author,
          meta: review.meta,
        }));
        setReviews([...onlineReviews, ...INITIAL_REVIEWS]);
        reportDataSync('Online reviews');
      } catch (error: unknown) {
        if (active) {
          reportDataSync(
            'Online reviews',
            error instanceof Error ? error.message : 'Unexpected database error.'
          );
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [reportDataSync]);

  useEffect(() => {
    if (!supabase) return;
    if (!user) {
      setIssuedPasses([]);
      return;
    }
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('booking_passes')
          .select('pass_data')
          .order('created_at', { ascending: false })
          .limit(30);
        if (!active) return;
        if (error) {
          reportDataSync('Online booking passes', error.message);
          return;
        }
        const onlinePasses = (data ?? []).map((row) => row.pass_data);
        if (!onlinePasses.every(isIssuedPassRecord)) {
          reportDataSync('Online booking passes', 'The database returned an invalid pass record.');
          return;
        }
        setIssuedPasses(onlinePasses);
        reportDataSync('Online booking passes');
      } catch (error: unknown) {
        if (active) {
          reportDataSync(
            'Online booking passes',
            error instanceof Error ? error.message : 'Unexpected database error.'
          );
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [user, reportDataSync]);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname as RoutePath;
      setRoute(VALID_ROUTES.includes(path) ? path : '/');
      const urlHall = new URLSearchParams(window.location.search).get('hall') as HallId | null;
      if (urlHall && VALID_HALL_IDS.includes(urlHall)) {
        setState((prev) => ({ ...prev, selectedHallId: urlHall }));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: RoutePath, hash?: string, hallQueryId?: HallId) => {
    const query = hallQueryId ? `?hall=${encodeURIComponent(hallQueryId)}` : '';
    const nextUrl = `${to}${query}${hash ? `#${hash}` : ''}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== `${to}${query}`) {
      window.history.pushState({}, '', nextUrl);
      setRoute(to);
    }
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const updateState = useCallback((patch: Partial<BookingState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<HallPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const updateAddons = useCallback((key: keyof BookingState['addons'], value: boolean) => {
    setState((prev) => ({
      ...prev,
      addons: { ...prev.addons, [key]: value },
    }));
  }, []);

  const updateDietaryPrefs = useCallback((patch: Partial<DietaryPreferences>) => {
    setState((prev) => ({
      ...prev,
      dietaryPrefs: { ...prev.dietaryPrefs, ...patch },
    }));
  }, []);

  const selectedHall = useMemo(
    () => HALLS.find((h) => h.id === state.selectedHallId) ?? HALLS[0],
    [state.selectedHallId]
  );

  const isSlotReserved = useCallback(
    (hallId: HallId, day: number, session: SessionId): boolean => {
      if (day < getMinimumBookableDayDec2026()) return true;
      const hall = HALLS.find((h) => h.id === hallId) ?? HALLS[0];
      const baseSlots = hall.reservedSlotsDec2026[day] ?? [];
      const extraSlots = customReservations[`${hallId}-${day}`] ?? [];
      const combined = [...baseSlots, ...extraSlots];

      if (combined.includes('fullday')) return true;
      if (session === 'fullday') {
        return combined.includes('morning') || combined.includes('evening');
      }
      return combined.includes(session);
    },
    [customReservations]
  );

  const isDayFullyReserved = useCallback(
    (hallId: HallId, day: number): boolean => {
      if (day < getMinimumBookableDayDec2026()) return true;
      return (
        isSlotReserved(hallId, day, 'morning') &&
        isSlotReserved(hallId, day, 'evening') &&
        isSlotReserved(hallId, day, 'fullday')
      );
    },
    [isSlotReserved]
  );

  const reserveSlot = useCallback((hallId: HallId, day: number, session: SessionId) => {
    const key = `${hallId}-${day}`;
    setCustomReservations((prev) => {
      const existing = prev[key] ?? [];
      if (existing.includes(session)) return prev;
      return {
        ...prev,
        [key]: [...existing, session],
      };
    });
  }, []);

  const pricing = useMemo(() => {
    const hallBaseRate = selectedHall.ratesInr[state.selectedSession];
    const decor =
      DECORATION_OPTIONS.find((d) => d.id === state.decorationId) ?? DECORATION_OPTIONS[0];
    const addonsTotal = ADDON_OPTIONS.reduce(
      (sum, item) => (state.addons[item.id] ? sum + item.price : sum),
      0
    );

    const food = calculateFoodBreakdown({
      selectedMenuIds: state.selectedMenuIds,
      vegGuests: state.vegGuests,
      nonVegGuests: state.nonVegGuests,
      foodSkipped: state.foodSkipped,
    });

    let foodSummaryLabel = 'No catering selected (Skipped)';
    if (!state.foodSkipped && (food.vegItems.length > 0 || food.nonVegItems.length > 0)) {
      const parts: string[] = [];
      if (food.vegItems.length > 0 && state.vegGuests > 0) {
        parts.push(`${state.vegGuests} Veg (${food.vegItems.length} items)`);
      }
      if (food.nonVegItems.length > 0 && state.nonVegGuests > 0) {
        parts.push(`${state.nonVegGuests} Non-Veg (${food.nonVegItems.length} items)`);
      }
      foodSummaryLabel =
        parts.length > 0
          ? parts.join(' + ')
          : `${food.vegItems.length + food.nonVegItems.length} dishes selected (0 plates)`;
    } else if (!state.foodSkipped) {
      foodSummaryLabel = 'Menu not chosen yet';
    }

    const total = hallBaseRate + food.totalFoodCost + decor.price + addonsTotal;
    const advanceAmount = Math.round(total * 0.25);
    const remainingOnDay = total - advanceAmount;
    const amountToPayNow = state.paymentPlan === 'advance' ? advanceAmount : total;

    return {
      hallBaseRate,
      decorRate: decor.price,
      decorShortLabel: decor.shortLabel,
      addonsTotal,
      foodCost: food.totalFoodCost,
      vegFoodCost: food.vegTotal,
      nonVegFoodCost: food.nonVegTotal,
      vegPerPlate: food.vegPerPlate,
      nonVegPerPlate: food.nonVegPerPlate,
      selectedVegItems: food.vegItems,
      selectedNonVegItems: food.nonVegItems,
      foodSummaryLabel,
      total,
      advanceAmount,
      remainingOnDay,
      amountToPayNow,
    };
  }, [
    selectedHall,
    state.selectedSession,
    state.decorationId,
    state.addons,
    state.selectedMenuIds,
    state.vegGuests,
    state.nonVegGuests,
    state.foodSkipped,
    state.paymentPlan,
  ]);

  const addReview = useCallback(
    async (stars: number, comment: string, authorName: string) => {
      const safeStars = Number.isInteger(stars) ? Math.min(5, Math.max(1, stars)) : 5;
      const trimmed = comment.trim();
      if (!trimmed || trimmed.length > 2000) {
        throw new Error('Review comments must contain 1 to 2,000 characters.');
      }
      const userName = (authorName.trim() || state.organizerName.trim()).slice(0, 120);
      if (!userName) return;
      if (!supabase) throw new Error('Supabase is not configured; this review was not saved online.');
      const newItem: ReviewItem = {
        id: '',
        stars: safeStars,
        quote: trimmed,
        author: userName,
        meta: `${selectedHall.name} • ${state.guestCount} Guests`,
      };
      const { data, error } = await supabase
        .from('reviews')
        .insert({
          user_id: user?.id ?? null,
          stars: newItem.stars,
          quote: newItem.quote,
          author: newItem.author,
          meta: newItem.meta,
        })
        .select('id')
        .single();
      if (error?.code === '42501') {
        throw new Error(
          'Guest reviews are not enabled in Supabase yet. Run supabase/migrations/20261229000000_guest_reviews.sql in the Supabase SQL Editor, then try again.'
        );
      }
      if (error) throw new Error(`Could not save your review online: ${error.message}`);
      setReviews((prev) => [{ ...newItem, id: data.id }, ...prev]);
    },
    [user, state.organizerName, selectedHall.name, state.guestCount]
  );

  const applyAiPlan = useCallback(
    (plan: AiPlannerApplyPayload) => {
      const hall = HALLS.find((h) => h.id === plan.hallId) ?? HALLS[0];
      const clampedGuests = Math.max(hall.minGuests, Math.min(hall.capacity, plan.guestCount));
      let safeVeg = Math.max(0, Math.min(clampedGuests, Math.round(plan.vegGuests || 0)));
      let safeNonVeg = Math.max(0, Math.min(clampedGuests - safeVeg, Math.round(plan.nonVegGuests || 0)));
      if (safeVeg + safeNonVeg === 0 && !plan.foodSkipped && plan.selectedMenuIds.length > 0) {
        safeVeg = clampedGuests;
      }

      const estimatedLeftoverKg = Math.max(2, Math.round(clampedGuests * 0.06));
      const dayPatch =
        plan.suggestedDayDec2026 &&
        plan.suggestedDayDec2026 >= getMinimumBookableDayDec2026() &&
        plan.suggestedDayDec2026 <= 31 &&
        !isSlotReserved(hall.id, plan.suggestedDayDec2026, plan.sessionId)
          ? { selectedDayDec2026: plan.suggestedDayDec2026 }
          : {};

      setState((prev) => ({
        ...prev,
        selectedHallId: hall.id,
        selectedSession: plan.sessionId,
        ...dayPatch,
        eventName: plan.eventName,
        guestCount: clampedGuests,
        vegGuests: safeVeg,
        nonVegGuests: safeNonVeg,
        selectedMenuIds: plan.selectedMenuIds,
        foodSkipped: Boolean(plan.foodSkipped),
        dietaryPrefs: {
          ...prev.dietaryPrefs,
          ...(plan.dietaryPrefs ?? {}),
        },
        seatingStyle: plan.seatingStyle,
        decorationId: plan.decorationId,
        addons: plan.addons,
        suiteSelection: `${hall.roomsLabel} (Included)`,
        donationQuantityKg: String(estimatedLeftoverKg),
        eventChecklist: plan.eventChecklist ?? [],
        traditionSummary: plan.traditionSummary ?? '',
        bookingConfirmed: false,
        bookingId: '',
      }));

      setAiPlanAppliedNote(
        `AI Event Plan loaded for ${hall.name} (${clampedGuests} guests, ${plan.selectedMenuIds.length} menu items). You can customize any detail below.`
      );
      setAiPlannerOpen(false);

      if (route === '/book/menu') {
        return;
      }
      if (state.organizerDetailsComplete && state.organizerName.trim()) {
        navigate('/book/menu');
      } else {
        navigate('/book/details');
      }
    },
    [isSlotReserved, route, state.organizerDetailsComplete, state.organizerName, navigate]
  );

  const registerPass = useCallback((record: IssuedPassRecord) => {
    setIssuedPasses((prev) => {
      const filtered = prev.filter((p) => p.bookingId !== record.bookingId);
      return [record, ...filtered].slice(0, 30);
    });
  }, []);

  const findPassLocal = useCallback(
    (bookingId: string) => {
      const target = bookingId.trim().toUpperCase();
      return issuedPasses.find((p) => p.bookingId.toUpperCase() === target);
    },
    [issuedPasses]
  );

  return (
    <BookingContext.Provider
      value={{
        route,
        navigate,
        state,
        updateState,
        updatePreferences,
        updateAddons,
        updateDietaryPrefs,
        selectedHall,
        pricing,
        reviews,
        addReview,
        isSlotReserved,
        isDayFullyReserved,
        reserveSlot,
        aiPlannerOpen,
        aiPlannerMode,
        openAiPlanner,
        setAiPlannerOpen,
        aiPlanAppliedNote,
        clearAiPlanAppliedNote: () => setAiPlanAppliedNote(''),
        applyAiPlan,
        issuedPasses,
        registerPass,
        findPassLocal,
        dataSyncError,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
}
