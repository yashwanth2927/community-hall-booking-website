import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import Razorpay from 'razorpay';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// The Gemini model used by the AI Planner. Change it here, in one place,
// or set GEMINI_MODEL in your .env file (for example GEMINI_MODEL="gemini-3.6-flash").
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

type HallId = 'banyan' | 'lotus' | 'neem' | 'teak';
type SessionId = 'morning' | 'evening' | 'fullday';
type DecorationId = 'marigold' | 'cream' | 'minimal';
type AddonId = 'stage' | 'sound' | 'lighting' | 'photographer';
type SeatingStyle = 'Round Tables' | 'Rows' | 'U-Shaped';

interface HallCatalogItem {
  id: HallId;
  name: string;
  capacity: number;
  climate: 'AC' | 'Non-AC';
  roomsCount: number;
  parkingCars: number;
  photoshootArea: string;
  ratesInr: Record<SessionId, number>;
  reservedDaysFull: number[];
}

const HALL_CATALOG: Record<HallId, HallCatalogItem> = {
  banyan: {
    id: 'banyan',
    name: 'Banyan Grand Hall',
    capacity: 600,
    climate: 'AC',
    roomsCount: 8,
    parkingCars: 80,
    photoshootArea: 'Garden Courtyard with Water Fountain & Flower Arch',
    ratesInr: { morning: 24000, evening: 34000, fullday: 45000 },
    reservedDaysFull: [5, 6, 10, 12, 19, 20, 25, 26, 31],
  },
  lotus: {
    id: 'lotus',
    name: 'Lotus Hall',
    capacity: 300,
    climate: 'AC',
    roomsCount: 4,
    parkingCars: 40,
    photoshootArea: 'Floral Backdrop Wall & Lotus Pond Terrace',
    ratesInr: { morning: 15000, evening: 21000, fullday: 28000 },
    reservedDaysFull: [5, 11, 12, 25, 30],
  },
  neem: {
    id: 'neem',
    name: 'Neem Courtyard Hall',
    capacity: 180,
    climate: 'Non-AC',
    roomsCount: 2,
    parkingCars: 20,
    photoshootArea: 'Decorated Wooden Swing with Marigold Garlands',
    ratesInr: { morning: 6500, evening: 9000, fullday: 12000 },
    reservedDaysFull: [6, 13, 20, 25, 31],
  },
  teak: {
    id: 'teak',
    name: 'Teak Studio Hall',
    capacity: 80,
    climate: 'AC',
    roomsCount: 1,
    parkingCars: 10,
    photoshootArea: 'Studio Portrait Corner with Backdrop & Softbox Lights',
    ratesInr: { morning: 4000, evening: 5500, fullday: 7500 },
    reservedDaysFull: [5, 12, 25],
  },
};

interface MenuCatalogEntry {
  id: string;
  name: string;
  diet: 'veg' | 'nonveg';
  category: string;
  pricePerPlate: number;
  noOnionGarlicFriendly?: boolean;
  jainFriendly?: boolean;
  halalFriendly?: boolean;
}

const MENU_CATALOG: Record<string, MenuCatalogEntry> = {
  'veg-rose-badam': { id: 'veg-rose-badam', name: 'Rose & Almond Milk', diet: 'veg', category: 'Welcome Drinks', pricePerPlate: 45, noOnionGarlicFriendly: true, jainFriendly: true },
  'veg-mint-lime': { id: 'veg-mint-lime', name: 'Spiced Mint Lime Cooler', diet: 'veg', category: 'Welcome Drinks', pricePerPlate: 35, noOnionGarlicFriendly: true, jainFriendly: true },
  'veg-paneer-tikka': { id: 'veg-paneer-tikka', name: 'Paneer Tikka', diet: 'veg', category: 'Starters', pricePerPlate: 95, noOnionGarlicFriendly: true, jainFriendly: true },
  'veg-gobi-manchurian': { id: 'veg-gobi-manchurian', name: 'Gobi Manchurian', diet: 'veg', category: 'Starters', pricePerPlate: 75 },
  'veg-paneer-butter-masala': { id: 'veg-paneer-butter-masala', name: 'Paneer Butter Masala', diet: 'veg', category: 'Main Course', pricePerPlate: 130, noOnionGarlicFriendly: true, jainFriendly: true },
  'veg-dal-makhani': { id: 'veg-dal-makhani', name: 'Slow-Simmered Dal Makhani', diet: 'veg', category: 'Main Course', pricePerPlate: 105, noOnionGarlicFriendly: true, jainFriendly: true },
  'veg-biryani': { id: 'veg-biryani', name: 'Veg Biryani', diet: 'veg', category: 'Rice and Breads', pricePerPlate: 140, noOnionGarlicFriendly: true },
  'veg-gulab-jamun': { id: 'veg-gulab-jamun', name: 'Gulab Jamun', diet: 'veg', category: 'Desserts', pricePerPlate: 55, noOnionGarlicFriendly: true, jainFriendly: true },
  'veg-payasam': { id: 'veg-payasam', name: 'Payasam', diet: 'veg', category: 'Desserts', pricePerPlate: 60, noOnionGarlicFriendly: true, jainFriendly: true },
  'veg-rasmalai': { id: 'veg-rasmalai', name: 'Rasmalai', diet: 'veg', category: 'Desserts', pricePerPlate: 65, noOnionGarlicFriendly: true, jainFriendly: true },
  'nonveg-chicken-65': { id: 'nonveg-chicken-65', name: 'Chicken 65', diet: 'nonveg', category: 'Starters', pricePerPlate: 135, halalFriendly: true },
  'nonveg-fish-fry': { id: 'nonveg-fish-fry', name: 'Fish Fry', diet: 'nonveg', category: 'Starters', pricePerPlate: 165, halalFriendly: true },
  'nonveg-tandoori-chicken': { id: 'nonveg-tandoori-chicken', name: 'Tandoori Chicken', diet: 'nonveg', category: 'Starters', pricePerPlate: 150, halalFriendly: true },
  'nonveg-butter-chicken': { id: 'nonveg-butter-chicken', name: 'Butter Chicken', diet: 'nonveg', category: 'Main Course', pricePerPlate: 185, halalFriendly: true },
  'nonveg-kerala-fish-curry': { id: 'nonveg-kerala-fish-curry', name: 'Kerala Fish Curry', diet: 'nonveg', category: 'Main Course', pricePerPlate: 190 },
  'nonveg-chicken-biryani': { id: 'nonveg-chicken-biryani', name: 'Chicken Biryani', diet: 'nonveg', category: 'Rice and Breads', pricePerPlate: 190, halalFriendly: true },
  'nonveg-egg-pudding': { id: 'nonveg-egg-pudding', name: 'Egg Pudding', diet: 'nonveg', category: 'Desserts', pricePerPlate: 70, halalFriendly: true },
  'nonveg-caramel-custard': { id: 'nonveg-caramel-custard', name: 'Caramel Custard', diet: 'nonveg', category: 'Desserts', pricePerPlate: 65, noOnionGarlicFriendly: true, halalFriendly: true },
};

const DECOR_PRICES: Record<DecorationId, { label: string; price: number }> = {
  marigold: { label: 'Warm Marigold & Chandelier Draping', price: 8500 },
  cream: { label: 'Classic Cream Floral', price: 6000 },
  minimal: { label: 'Minimalist Timber & Candles', price: 3500 },
};

const ADDON_PRICES: Record<AddonId, { label: string; price: number }> = {
  stage: { label: 'Raised Stage & Podium', price: 3500 },
  sound: { label: 'Concert Sound & Mics', price: 4500 },
  lighting: { label: 'Warm Ambient Lighting', price: 2500 },
  photographer: { label: 'House Photographer', price: 9500 },
};

const SESSION_LABELS: Record<SessionId, string> = {
  morning: 'Morning (7:00 AM – 2:00 PM)',
  evening: 'Evening (4:00 PM – 11:00 PM)',
  fullday: 'Full Day (7:00 AM – 11:30 PM)',
};

interface PaymentQuoteRequest {
  hallId: HallId;
  session: SessionId;
  selectedDayDec2026: number;
  guestCount: number;
  selectedMenuIds: string[];
  vegGuests: number;
  nonVegGuests: number;
  foodSkipped: boolean;
  decorationId: DecorationId;
  addons: Record<AddonId, boolean>;
  paymentPlan: 'advance' | 'full';
  paymentMethod: 'card' | 'upi';
}

function getMinimumBookableDayDec2026(): number {
  const now = new Date();
  if (now.getFullYear() < 2026) return 4;
  if (now.getFullYear() > 2026) return 32;
  if (now.getMonth() < 11) return 4;
  if (now.getMonth() > 11) return 32;
  return Math.max(4, now.getDate());
}

function getPaymentQuote(
  value: unknown
): { amountInr: number; totalInr: number; bookingHash: string; paymentMethod: 'card' | 'upi' } | null {
  if (!value || typeof value !== 'object') return null;
  const request = value as Partial<PaymentQuoteRequest>;
  if (
    typeof request.hallId !== 'string' ||
    !Object.hasOwn(HALL_CATALOG, request.hallId) ||
    typeof request.session !== 'string' ||
    !Object.hasOwn(SESSION_LABELS, request.session) ||
    !Number.isInteger(request.selectedDayDec2026) ||
    (request.selectedDayDec2026 as number) < getMinimumBookableDayDec2026() ||
    (request.selectedDayDec2026 as number) > 31 ||
    !Number.isInteger(request.guestCount) ||
    (request.guestCount as number) < 1 ||
    (request.guestCount as number) > HALL_CATALOG[request.hallId as HallId].capacity ||
    !Array.isArray(request.selectedMenuIds) ||
    !request.selectedMenuIds.every(
      (id) => typeof id === 'string' && Object.hasOwn(MENU_CATALOG, id)
    ) ||
    !Number.isInteger(request.vegGuests) ||
    (request.vegGuests as number) < 0 ||
    (request.vegGuests as number) > 600 ||
    !Number.isInteger(request.nonVegGuests) ||
    (request.nonVegGuests as number) < 0 ||
    (request.nonVegGuests as number) > 600 ||
    typeof request.foodSkipped !== 'boolean' ||
    typeof request.decorationId !== 'string' ||
    !Object.hasOwn(DECOR_PRICES, request.decorationId) ||
    !request.addons ||
    typeof request.addons !== 'object' ||
    !['stage', 'sound', 'lighting', 'photographer'].every(
      (id) => typeof request.addons?.[id as AddonId] === 'boolean'
    ) ||
    (request.paymentPlan !== 'advance' && request.paymentPlan !== 'full') ||
    (request.paymentMethod !== 'card' && request.paymentMethod !== 'upi')
  ) {
    return null;
  }

  const hall = HALL_CATALOG[request.hallId as HallId];
  const decor = DECOR_PRICES[request.decorationId as DecorationId];
  const selectedIds = new Set(request.selectedMenuIds);
  let vegPerPlate = 0;
  let nonVegPerPlate = 0;
  for (const item of Object.values(MENU_CATALOG)) {
    if (!selectedIds.has(item.id)) continue;
    if (item.diet === 'veg') vegPerPlate += item.pricePerPlate;
    if (item.diet === 'nonveg' || item.category === 'Welcome Drinks') {
      nonVegPerPlate += item.pricePerPlate;
    }
  }

  const foodCost = request.foodSkipped
    ? 0
    : vegPerPlate * (request.vegGuests as number) +
      nonVegPerPlate * (request.nonVegGuests as number);
  const addonsTotal = Object.entries(ADDON_PRICES).reduce(
    (sum, [id, addon]) =>
      sum + (request.addons?.[id as AddonId] ? addon.price : 0),
    0
  );
  const totalInr = hall.ratesInr[request.session as SessionId] + decor.price + addonsTotal + foodCost;
  const bookingHash = createHash('sha256')
    .update(
      JSON.stringify({
        hallId: request.hallId,
        session: request.session,
        selectedDayDec2026: request.selectedDayDec2026,
        guestCount: request.guestCount,
        selectedMenuIds: [...selectedIds].sort(),
        vegGuests: request.vegGuests,
        nonVegGuests: request.nonVegGuests,
        foodSkipped: request.foodSkipped,
        decorationId: request.decorationId,
        addons: {
          stage: request.addons.stage,
          sound: request.addons.sound,
          lighting: request.addons.lighting,
          photographer: request.addons.photographer,
        },
        paymentPlan: request.paymentPlan,
        paymentMethod: request.paymentMethod,
      })
    )
    .digest('hex');
  return {
    totalInr,
    amountInr: request.paymentPlan === 'advance' ? Math.round(totalInr * 0.25) : totalInr,
    bookingHash,
    paymentMethod: request.paymentMethod,
  };
}

const SAMPLE_DATES_SUMMARY =
  'Dec 7 (Morning, Tamil Panchangam - Sample not verified), Dec 9 (Evening, Vikram Samvat - Sample not verified), Dec 11 (Evening, Hijri - Sample not verified), Dec 14 (Morning, Telugu/Kannada - Sample not verified), Dec 16 (Full Day, Malayalam - Sample not verified), Dec 18 (Morning, Sikh/Nanakshahi - Sample not verified), Dec 22 (Evening, Christian/Gregorian - Sample not verified), Dec 24 (Full Day, Tamil Panchangam - Sample not verified), Dec 27 (Full Day, Vikram Samvat - Sample not verified), Dec 29 (Morning, Telugu/Kannada - Sample not verified).';

const MENU_LIST_PROMPT = Object.values(MENU_CATALOG)
  .map(
    (m) =>
      `- ${m.id} ("${m.name}", ${m.diet.toUpperCase()}, ${m.category}): ₹${m.pricePerPlate}/plate` +
      `${m.noOnionGarlicFriendly ? ' [No-Onion/Garlic ok]' : ''}` +
      `${m.jainFriendly ? ' [Jain ok]' : ''}` +
      `${m.halalFriendly ? ' [Halal ok]' : ''}`
  )
  .join('\n');

const SYSTEM_PROMPT = `You are the Community Hall AI Event & Menu Planner.
Recommend ONLY from the 4 official Community Hall venues and ONLY use the exact prices listed below. Never invent halls, dishes, discounts, or external pricing.

OFFICIAL HALLS & RATES (INR):
1. banyan ("Banyan Grand Hall"): Max 600 seats, AC, 8 Suite Rooms, 80 car parking, Photoshoot: Garden Courtyard with Fountain & Flower Arch.
   - morning: ₹24,000 | evening: ₹34,000 | fullday: ₹45,000
   - reserved full days Dec 2026: 5, 6, 10, 12, 19, 20, 25, 26, 31
2. lotus ("Lotus Hall"): Max 300 seats, AC, 4 Rooms, 40 car parking, Photoshoot: Floral Backdrop Wall & Lotus Pond Terrace.
   - morning: ₹15,000 | evening: ₹21,000 | fullday: ₹28,000
   - reserved full days Dec 2026: 5, 11, 12, 25, 30
3. neem ("Neem Courtyard Hall"): Max 180 seats, Non-AC (open-air), 2 Rooms, 20 car parking, Photoshoot: Decorated Wooden Swing with Marigold Garlands.
   - morning: ₹6,500 | evening: ₹9,000 | fullday: ₹12,000
   - reserved full days Dec 2026: 6, 13, 20, 25, 31
4. teak ("Teak Studio Hall"): Max 80 seats, AC, 1 Room, 10 car parking, Photoshoot: Studio Portrait Corner with Backdrop & Softbox Lights.
   - morning: ₹4,000 | evening: ₹5,500 | fullday: ₹7,500
   - reserved full days Dec 2026: 5, 12, 25

OFFICIAL DECORATION PACKAGES (1 required):
- minimal ("Minimalist Timber & Candles"): ₹3,500
- cream ("Classic Cream Floral"): ₹6,000
- marigold ("Warm Marigold & Chandelier Draping"): ₹8,500

OFFICIAL ADD-ONS (optional booleans):
- stage ("Raised Stage & Podium"): ₹3,500
- sound ("Concert Sound & Mics"): ₹4,500
- lighting ("Warm Ambient Lighting"): ₹2,500
- photographer ("House Photographer"): ₹9,500

OFFICIAL MENU CATALOG (per plate in INR):
${MENU_LIST_PROMPT}

SEATING STYLES: "Round Tables", "Rows", "U-Shaped"
BOOKING CALENDAR: December 2026 (open days are 4 through 31 except reserved full days above).
SAMPLE TEST DATES (ALL UNVERIFIED): ${SAMPLE_DATES_SUMMARY}

CRITICAL RULES:
- Respect privacy & equality: NEVER guess or infer caste, religion, or community. Use tradition details ONLY if the user explicitly provided them in the optional Tradition Guide. Always note "Customs differ between families — please confirm specific rituals with family elders or a priest." when offering cultural/ceremony suggestions.
- Never invent a tithi, nakshatra, or muhurtham time! When suggesting a date in Dec 2026 (between 4 and 31, avoiding the hall's reserved days), note clearly whether it is a regular open date or "Sample - not verified; confirm with your family priest or elders."
- Hall capacity MUST be >= guestCount, and vegGuests + nonVegGuests MUST equal <= guestCount.
- If Pure Veg, No Onion/Garlic, or Jain dietary options are active, select ONLY compatible VEG dishes and set nonVegGuests = 0.
- Calculate total = hallRate + sum(veg dish prices * vegGuests) + sum(nonveg dish prices * nonVegGuests) + decorRate + addonsTotal.
- If the user states a tight budget where even the lowest-cost valid setup (or hall + minimum decor + requested food) exceeds their budget, set fitsBudget to false and clearly state that the budget is too low using exact official prices, while presenting the lowest-cost closest alternative.
- If the user wants a very tight budget without food or minimal snacks, pick minimal items or set foodSkipped=true only if needed to explain hall-only vs with-food cost.
- Provide practical reasons for the hall & menu, timing, rooms, parking, photoshoot notes, dietary notes, and an actionable 5-7 item event/ceremony checklist.`;

function pickSafeOpenDay(hall: HallCatalogItem, candidate?: number): number {
  if (
    typeof candidate === 'number' &&
    candidate >= 4 &&
    candidate <= 31 &&
    !hall.reservedDaysFull.includes(candidate)
  ) {
    return candidate;
  }
  for (let d = 8; d <= 29; d++) {
    if (!hall.reservedDaysFull.includes(d)) return d;
  }
  return 18;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", 'https://checkout.razorpay.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          connectSrc: [
            "'self'",
            'ws:',
            'wss:',
            'https://*.supabase.co',
            'https://api.emailjs.com',
            'https://*.razorpay.com',
          ],
          frameSrc: ['https://*.razorpay.com'],
          formAction: ["'self'", 'https://*.razorpay.com'],
          frameAncestors: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
        },
      },
      crossOriginResourcePolicy: { policy: 'same-origin' },
    })
  );
  app.use(express.json({ limit: '64kb' }));

  const aiPlannerLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many AI Planner requests. Please wait before trying again.' },
  });
  const paymentLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many payment requests. Please wait before trying again.' },
  });

  app.post('/api/payments/order', paymentLimiter, async (req, res) => {
    const quote = getPaymentQuote(req.body?.booking);
    if (!quote) {
      res.status(400).json({ error: 'The booking details are invalid.' });
      return;
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      res.status(503).json({ error: 'Razorpay is not configured on the server.' });
      return;
    }

    try {
      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const order = await razorpay.orders.create({
        amount: quote.amountInr * 100,
        currency: 'INR',
        receipt: `ch_${randomUUID().replace(/-/g, '').slice(0, 32)}`,
        notes: { booking_hash: quote.bookingHash },
      });
      res.json({
        orderId: order.id,
        keyId,
        amount: order.amount,
        currency: order.currency,
      });
    } catch (error: unknown) {
      console.error('Razorpay order creation failed:', error);
      res.status(502).json({ error: 'Could not start the Razorpay payment. Please try again.' });
    }
  });

  app.post('/api/payments/verify', paymentLimiter, async (req, res) => {
    const quote = getPaymentQuote(req.body?.booking);
    const orderId = req.body?.razorpay_order_id;
    const paymentId = req.body?.razorpay_payment_id;
    const signature = req.body?.razorpay_signature;
    if (
      !quote ||
      typeof orderId !== 'string' ||
      !/^order_[A-Za-z0-9]+$/.test(orderId) ||
      typeof paymentId !== 'string' ||
      !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
      typeof signature !== 'string' ||
      !/^[a-f\d]{64}$/i.test(signature)
    ) {
      res.status(400).json({ error: 'The payment verification details are invalid.' });
      return;
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      res.status(503).json({ error: 'Razorpay is not configured on the server.' });
      return;
    }

    const expectedSignature = createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest();
    const suppliedSignature = Buffer.from(signature, 'hex');
    if (!timingSafeEqual(expectedSignature, suppliedSignature)) {
      res.status(400).json({ error: 'The payment signature could not be verified.' });
      return;
    }

    try {
      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const [order, payment] = await Promise.all([
        razorpay.orders.fetch(orderId),
        razorpay.payments.fetch(paymentId),
      ]);
      if (
        payment.order_id !== order.id ||
        order.notes?.booking_hash !== quote.bookingHash ||
        order.amount !== quote.amountInr * 100 ||
        payment.amount !== quote.amountInr * 100 ||
        order.currency !== 'INR' ||
        payment.currency !== 'INR' ||
        payment.status !== 'captured' ||
        payment.method !== quote.paymentMethod
      ) {
        res.status(409).json({ error: 'The payment is not captured for this booking.' });
        return;
      }
      res.json({ verified: true });
    } catch (error: unknown) {
      console.error('Razorpay payment verification failed:', error);
      res.status(502).json({ error: 'Could not verify the payment with Razorpay.' });
    }
  });

  app.post('/api/ai-planner', aiPlannerLimiter, (req, res, next) => {
    const origin = req.get('origin');
    if (origin) {
      try {
        const originUrl = new URL(origin);
        const host = req.get('host');
        if (!host || originUrl.host !== host) {
          res.status(403).json({ error: 'Cross-origin AI Planner requests are not allowed.' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Invalid request origin.' });
        return;
      }
    }
    next();
  }, async (req, res) => {
    const body = req.body ?? {};
    const rawQuery = typeof body.query === 'string' ? body.query.trim() : '';
    const mode = body.mode === 'menu' ? 'menu' : 'event';
    const currentHallId =
      typeof body.currentHallId === 'string' && body.currentHallId in HALL_CATALOG
        ? (body.currentHallId as HallId)
        : undefined;
    const currentGuestCount =
      typeof body.currentGuestCount === 'number' && body.currentGuestCount > 0
        ? Math.min(600, Math.round(body.currentGuestCount))
        : undefined;

    const guided = body.guidedAnswers && typeof body.guidedAnswers === 'object' ? body.guidedAnswers : null;
    const dietary = body.dietaryPrefs && typeof body.dietaryPrefs === 'object' ? body.dietaryPrefs : {};
    const tradition = body.traditionGuide && typeof body.traditionGuide === 'object' ? body.traditionGuide : null;

    if (rawQuery.length < 3 && !guided) {
      res.status(400).json({
        error: 'Please describe your event or answer the helper questions.',
      });
      return;
    }

    if (rawQuery.length > 800) {
      res.status(400).json({
        error: 'Please keep your request under 800 characters.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'Gemini API key is not configured. Add GEMINI_API_KEY to the project .env file and restart the server.',
      });
      return;
    }

    const dietFlagsList: string[] = [];
    if (dietary.pureVeg) dietFlagsList.push('Pure Veg only');
    if (dietary.noOnionGarlic) dietFlagsList.push('No Onion / No Garlic');
    if (dietary.jain) dietFlagsList.push('Jain-friendly');
    if (dietary.halal) dietFlagsList.push('Halal non-veg');
    const allergyNotes =
      typeof dietary.allergyNotes === 'string' ? dietary.allergyNotes.trim().slice(0, 160) : '';

    const contextSections: string[] = [];
    if (rawQuery) contextSections.push(`User Request: ${rawQuery}`);
    if (mode === 'menu' && currentHallId) {
      const h = HALL_CATALOG[currentHallId];
      contextSections.push(
        `Menu Suggestion Context: User currently selected ${h.name} (max ${h.capacity} seats) for ~${currentGuestCount || 100} guests.`
      );
    }
    if (guided) {
      const parts = [
        guided.eventType ? `Event Type: ${String(guided.eventType).slice(0, 80)}` : null,
        guided.guestCount ? `Guests: ${String(guided.guestCount).slice(0, 40)}` : null,
        guided.budgetText ? `Budget: ${String(guided.budgetText).slice(0, 60)}` : null,
        guided.foodStyle ? `Food Style / Region: ${String(guided.foodStyle).slice(0, 80)}` : null,
        guided.dietChoice ? `Veg / Non-Veg: ${String(guided.dietChoice).slice(0, 40)}` : null,
        guided.notes ? `Additional Notes: ${String(guided.notes).slice(0, 200)}` : null,
      ].filter(Boolean);
      if (parts.length > 0) {
        contextSections.push(`Step-by-Step Answers:\n${parts.join('\n')}`);
      }
    }
    if (dietFlagsList.length > 0 || allergyNotes) {
      contextSections.push(
        `Dietary & Allergy Requirements: ${dietFlagsList.join(', ') || 'None'}${
          allergyNotes ? ` | Allergies/Notes: ${allergyNotes}` : ''
        }`
      );
    }
    if (tradition && tradition.enabled) {
      const tParts = [
        tradition.religion ? `Religion (optional user-shared): ${String(tradition.religion).slice(0, 60)}` : null,
        tradition.regionLanguage
          ? `Region / Language: ${String(tradition.regionLanguage).slice(0, 60)}`
          : null,
        tradition.community ? `Community note: ${String(tradition.community).slice(0, 80)}` : null,
        tradition.unsureAboutCommunity
          ? `User is unsure about community details. Home language: ${String(
              tradition.homeLanguage || 'Not shared'
            ).slice(0, 60)}; Function type: ${String(tradition.functionType || 'Not shared').slice(
              0,
              60
            )}; Family food customs: ${String(tradition.foodCustoms || 'Not shared').slice(
              0,
              100
            )}; Rituals: ${String(tradition.rituals || 'Not shared').slice(0, 100)}. Remind user to check with family elders.`
          : null,
      ].filter(Boolean);
      if (tParts.length > 0) {
        contextSections.push(
          `Optional Tradition Guide Preferences (Remember: customs differ between families):\n${tParts.join('\n')}`
        );
      }
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: contextSections.join('\n\n'),
        config: {
          systemInstruction: SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fitsBudget: {
                type: Type.BOOLEAN,
                description:
                  'True if hall + food + decor + addons is <= statedBudgetInr (or no budget limit stated). False if budget is too low or guests exceed 600.',
              },
              budgetMessage: {
                type: Type.STRING,
                description: 'Clear explanation of budget fit or why the budget is too low.',
              },
              statedBudgetInr: {
                type: Type.INTEGER,
                description: 'User stated budget in INR, or 0 if not mentioned.',
              },
              hallId: { type: Type.STRING, description: 'banyan, lotus, neem, or teak' },
              hallReason: { type: Type.STRING, description: 'Why this hall fits the event and guests.' },
              sessionId: { type: Type.STRING, description: 'morning, evening, or fullday' },
              suggestedDayDec2026: {
                type: Type.INTEGER,
                description: 'Open day in Dec 2026 (4..31) not on the hall reserved list.',
              },
              dateNote: {
                type: Type.STRING,
                description:
                  'Open date guidance; note Sample - not verified and remind to confirm with priest/elders if ceremonial.',
              },
              timingAdvice: { type: Type.STRING, description: 'Recommended timing window and setup buffer.' },
              eventName: { type: Type.STRING, description: 'Short celebratory title.' },
              guestCount: { type: Type.INTEGER, description: 'Total guests <= hall capacity.' },
              vegGuests: { type: Type.INTEGER, description: 'Veg guest plate count.' },
              nonVegGuests: { type: Type.INTEGER, description: 'Non-veg guest plate count.' },
              selectedMenuIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Official menu IDs from MENU_CATALOG.',
              },
              foodSkipped: {
                type: Type.BOOLEAN,
                description: 'True only if user requested hall-only without catering or budget strictly cannot include food.',
              },
              menuReason: {
                type: Type.STRING,
                description: 'Why this Veg/Non-Veg menu fits the celebration and budget.',
              },
              dietaryNotesSummary: {
                type: Type.STRING,
                description: 'Pure Veg, No Onion/Garlic, Jain, Halal, and allergy preparation notes.',
              },
              seatingStyle: { type: Type.STRING, description: 'Round Tables, Rows, or U-Shaped' },
              decorationId: { type: Type.STRING, description: 'minimal, cream, or marigold' },
              addons: {
                type: Type.OBJECT,
                properties: {
                  stage: { type: Type.BOOLEAN },
                  sound: { type: Type.BOOLEAN },
                  lighting: { type: Type.BOOLEAN },
                  photographer: { type: Type.BOOLEAN },
                },
                required: ['stage', 'sound', 'lighting', 'photographer'],
              },
              roomsNote: { type: Type.STRING, description: 'How the included rooms fit the event.' },
              parkingNote: { type: Type.STRING, description: 'Parking allocation details.' },
              photoshootNote: { type: Type.STRING, description: 'Photoshoot area recommendation.' },
              eventChecklist: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '5 to 7 concise checklist items including ceremony steps if applicable.',
              },
              traditionAdvice: {
                type: Type.STRING,
                description:
                  'Optional tradition guidance noting customs differ between families and suggesting checking with elders.',
              },
              summary: { type: Type.STRING, description: '2-sentence executive summary of the plan.' },
            },
            required: [
              'fitsBudget',
              'budgetMessage',
              'statedBudgetInr',
              'hallId',
              'hallReason',
              'sessionId',
              'suggestedDayDec2026',
              'dateNote',
              'timingAdvice',
              'eventName',
              'guestCount',
              'vegGuests',
              'nonVegGuests',
              'selectedMenuIds',
              'foodSkipped',
              'menuReason',
              'dietaryNotesSummary',
              'seatingStyle',
              'decorationId',
              'addons',
              'roomsNote',
              'parkingNote',
              'photoshootNote',
              'eventChecklist',
              'traditionAdvice',
              'summary',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);

      const hallId: HallId =
        parsed.hallId in HALL_CATALOG
          ? (parsed.hallId as HallId)
          : mode === 'menu' && currentHallId
            ? currentHallId
            : 'neem';
      const hall = HALL_CATALOG[hallId];

      const sessionId: SessionId =
        parsed.sessionId === 'morning' ||
        parsed.sessionId === 'evening' ||
        parsed.sessionId === 'fullday'
          ? parsed.sessionId
          : 'fullday';

      const decorationId: DecorationId =
        parsed.decorationId in DECOR_PRICES ? (parsed.decorationId as DecorationId) : 'minimal';

      const seatingStyle: SeatingStyle =
        parsed.seatingStyle === 'Rows' ||
        parsed.seatingStyle === 'U-Shaped' ||
        parsed.seatingStyle === 'Round Tables'
          ? parsed.seatingStyle
          : 'Round Tables';

      const addons = {
        stage: Boolean(parsed.addons?.stage),
        sound: Boolean(parsed.addons?.sound),
        lighting: Boolean(parsed.addons?.lighting),
        photographer: Boolean(parsed.addons?.photographer),
      };

      const guestCount = Math.max(
        10,
        Math.min(hall.capacity, Math.round(Number(parsed.guestCount) || currentGuestCount || 80))
      );

      const strictVegOnly = Boolean(dietary.pureVeg || dietary.noOnionGarlic || dietary.jain);
      let vegGuests = Math.max(0, Math.min(guestCount, Math.round(Number(parsed.vegGuests) || 0)));
      let nonVegGuests = strictVegOnly
        ? 0
        : Math.max(0, Math.min(guestCount - vegGuests, Math.round(Number(parsed.nonVegGuests) || 0)));

      if (vegGuests + nonVegGuests === 0 && !parsed.foodSkipped) {
        vegGuests = guestCount;
      }

      const rawMenuIds: string[] = Array.isArray(parsed.selectedMenuIds)
        ? parsed.selectedMenuIds.filter((id: unknown): id is string => typeof id === 'string')
        : [];

      const validMenuIds = Array.from(new Set(rawMenuIds)).filter((id) => {
        const item = MENU_CATALOG[id];
        if (!item) return false;
        if (strictVegOnly && item.diet !== 'veg') return false;
        if (dietary.jain && !item.jainFriendly) return false;
        if (dietary.noOnionGarlic && !item.noOnionGarlicFriendly) return false;
        return true;
      });

      const foodSkipped = Boolean(parsed.foodSkipped) || validMenuIds.length === 0;
      const selectedMenuItems = foodSkipped ? [] : validMenuIds.map((id) => MENU_CATALOG[id]);
      const vegItems = selectedMenuItems.filter((m) => m.diet === 'veg');
      const nonVegItems = selectedMenuItems.filter((m) => m.diet === 'nonveg');

      const vegPerPlate = vegItems.reduce((s, m) => s + m.pricePerPlate, 0);
      const nonVegPerPlate = nonVegItems.reduce((s, m) => s + m.pricePerPlate, 0);
      const foodCost = foodSkipped ? 0 : vegPerPlate * vegGuests + nonVegPerPlate * nonVegGuests;

      // Deterministic total from official rates only
      const hallRate = hall.ratesInr[sessionId];
      const decorInfo = DECOR_PRICES[decorationId];
      const selectedAddonList: { id: AddonId; label: string; price: number }[] = [];
      let addonsTotal = 0;
      (Object.keys(ADDON_PRICES) as AddonId[]).forEach((k) => {
        if (addons[k]) {
          selectedAddonList.push({ id: k, ...ADDON_PRICES[k] });
          addonsTotal += ADDON_PRICES[k].price;
        }
      });

      const estimatedTotal = hallRate + foodCost + decorInfo.price + addonsTotal;
      const statedBudget = Math.max(0, Math.round(Number(parsed.statedBudgetInr) || 0));
      const fitsBudget =
        Boolean(parsed.fitsBudget) && (statedBudget === 0 || estimatedTotal <= statedBudget);

      const safeDay = pickSafeOpenDay(hall, Number(parsed.suggestedDayDec2026));

      const checklist: string[] = Array.isArray(parsed.eventChecklist)
        ? parsed.eventChecklist
            .filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0)
            .slice(0, 8)
        : [
            `Confirm Dec ${safeDay}, 2026 (${SESSION_LABELS[sessionId]}) availability with family elders.`,
            `Verify ${guestCount} guest seats in ${seatingStyle} on the 3D Hall Tour.`,
            'Review selected Veg & Non-Veg dishes and confirm allergy instructions.',
            `Coordinate ${hall.roomsCount} rooms and ${hall.parkingCars}-car parking arrival.`,
          ];

      res.json({
        fitsBudget,
        budgetMessage:
          typeof parsed.budgetMessage === 'string' && parsed.budgetMessage.trim()
            ? parsed.budgetMessage.trim()
            : fitsBudget
              ? `Fits within your budget at ₹${estimatedTotal.toLocaleString('en-IN')}.`
              : `Your stated budget of ₹${statedBudget.toLocaleString(
                  'en-IN'
                )} is below the minimum total for this setup (₹${estimatedTotal.toLocaleString('en-IN')}).`,
        statedBudgetInr: statedBudget,
        hallId,
        hallName: hall.name,
        hallCapacity: hall.capacity,
        hallClimate: hall.climate,
        hallReason:
          typeof parsed.hallReason === 'string' && parsed.hallReason.trim()
            ? parsed.hallReason.trim()
            : `${hall.name} accommodates ${guestCount} guests with ${hall.roomsCount} rooms and ${hall.parkingCars}-car parking.`,
        sessionId,
        sessionLabel: SESSION_LABELS[sessionId],
        suggestedDayDec2026: safeDay,
        dateNote:
          typeof parsed.dateNote === 'string' && parsed.dateNote.trim()
            ? parsed.dateNote.trim()
            : `Dec ${safeDay}, 2026 is currently open (Sample - not verified). Please confirm with your family priest or elders.`,
        timingAdvice:
          typeof parsed.timingAdvice === 'string' && parsed.timingAdvice.trim()
            ? parsed.timingAdvice.trim()
            : `${SESSION_LABELS[sessionId]} window recommended.`,
        eventName:
          typeof parsed.eventName === 'string' && parsed.eventName.trim()
            ? parsed.eventName.trim().slice(0, 80)
            : 'Community Celebration',
        guestCount,
        vegGuests,
        nonVegGuests,
        selectedMenuIds: validMenuIds,
        selectedMenuDetails: selectedMenuItems,
        foodSkipped,
        menuReason:
          typeof parsed.menuReason === 'string' && parsed.menuReason.trim()
            ? parsed.menuReason.trim()
            : 'Balanced selection matching your event style and guest count.',
        dietaryNotesSummary:
          typeof parsed.dietaryNotesSummary === 'string' && parsed.dietaryNotesSummary.trim()
            ? parsed.dietaryNotesSummary.trim()
            : dietFlagsList.length > 0 || allergyNotes
              ? `${dietFlagsList.join(', ')}${allergyNotes ? ` • Allergies: ${allergyNotes}` : ''}`
              : 'Standard preparation; add any allergy notes in Arrangements.',
        seatingStyle,
        decorationId,
        decorationLabel: decorInfo.label,
        addons,
        selectedAddons: selectedAddonList,
        roomsNote:
          typeof parsed.roomsNote === 'string' && parsed.roomsNote.trim()
            ? parsed.roomsNote.trim()
            : `${hall.roomsCount} suite/green rooms included for hosts & dressing.`,
        parkingNote:
          typeof parsed.parkingNote === 'string' && parsed.parkingNote.trim()
            ? parsed.parkingNote.trim()
            : `Parking for ${hall.parkingCars} cars included on-site.`,
        photoshootNote:
          typeof parsed.photoshootNote === 'string' && parsed.photoshootNote.trim()
            ? parsed.photoshootNote.trim()
            : hall.photoshootArea,
        eventChecklist: checklist,
        traditionAdvice:
          typeof parsed.traditionAdvice === 'string' && parsed.traditionAdvice.trim()
            ? parsed.traditionAdvice.trim()
            : tradition?.enabled
              ? 'Customs differ between families — please confirm specific ceremonial steps with your family elders or priest.'
              : '',
        breakdown: {
          hallRate,
          foodCost,
          vegPerPlate,
          nonVegPerPlate,
          decorRate: decorInfo.price,
          addonsTotal,
          estimatedTotal,
        },
        summary:
          typeof parsed.summary === 'string'
            ? parsed.summary.trim()
            : `${hall.name} matches your event preferences.`,
      });
    } catch (err: unknown) {
      console.error('Gemini AI Planner error:', err);
      res.status(502).json({
        error: 'AI Planner is temporarily unavailable. Please try again shortly.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Community Hall server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
