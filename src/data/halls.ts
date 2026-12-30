export type HallId = 'banyan' | 'lotus' | 'neem' | 'teak';

export interface HallInfo {
  id: HallId;
  name: string;
  subtitle: string;
  homeSummarySpecs: string;
  brochureSpecs: string;
  homeDescription: string;
  brochureDescription: string;
  perDayPriceLabel: string;
  capacity: number;
  minGuests: number;
  climate: 'AC' | 'Non-AC';
  floorSize: string;
  facilitiesShort: string;
  roomsCount: number;
  roomsLabel: string;
  parkingCars: number;
  parkingLabel: string;
  hasGardenVeranda: boolean;
  hasFullDining: boolean;
  eventTypes: ('Reception' | 'Workshop' | 'Concert')[];
  budgetTier: 'Under ₹15,000' | '₹15,000–₹30,000' | '₹30,000+';
  guestTier: 'Up to 80' | '80–300' | '300–600';
  image: string;
  tourMainImage: string;
  ratesInr: {
    morning: number;
    evening: number;
    fullday: number;
  };
  reservedSlotsDec2026: Record<number, ('morning' | 'evening' | 'fullday')[]>;
}

export const IMAGES = {
  heroBanquet:
    'https://lh3.googleusercontent.com/aida/ALJJyrAwyb6AAx5MhLC6MBKdi1wcJL08c0CUP3rJUeheZB4cljvyynvdzoP7Ab_Fpy6uMfeBf2ezZSO9-4eKqqxlrvO3MFPFAP7lAyWCkd9EFJTWcH-S88AlENMbGJd6EzHdPipzfkt-tjC1t_GyZnjA6gKyyaLa4DtqgDDsF9KxQZR08FNzZG_KfkJDNOlNHpjko20xe2uv3iUNSLNFfr4s4C26s7JUNzeB6yFDiMzoF7gn7HaK6ED1T0MaS75C',
  banyanGrand:
    'https://lh3.googleusercontent.com/aida/ALJJyrCHBa2JakP2vHggH5SuQs1cy2jV5Qtj8qDKfmo9WffUcVbD-hJ06Hn6Iq32QKSulmxf23_QN7HdMtRbCU3vTjKq5f71yQBYHZyFnp-wpk4QBiz0NzhlAfA6LO0Liyya9nxFr_xeDesWvaQJxfYJFkpE1dv97fGlEO1SHUvufCc6-C0KpXRywi9nGT0gGo05Yrerbze-HvhkSWmEyg-RP58QjXhmL6zWudOAkFusb0xMtbxjAB06TA2CpysjQQ',
  lotusHall:
    'https://lh3.googleusercontent.com/aida/ALJJyrAJZutHaU7M7oX-swqbnb-TW5WlgvTM7OZelGwiFA1L77i0kf8KTrF_3reWLai57sUZ5CcNvXMQDo3wekg54mW3hUDRsAwQp29O8DV9aLsdxeWj6LuO-_z1ImnBR2JtojnlbTJEOohPHpvfj2PwbG3-FzKczyS0zsvmHKeZYEs8leHMm4QypINMjc_40G_MHzcKo2kvVr4rfFpaIVk9f2_1SmmwwYQXWFgvm8R6urTa_PgIlw',
  neemCourtyard:
    'https://lh3.googleusercontent.com/aida/ALJJyrD2s1PFwgTWlxH6Np6tp1hXNdCnWMxZgxU48whIUArOqb_AsXLOqENvVS7VVwoRjTfov4IiYRb1FP7KccDJxLw-UA9gPzHqeqtX7w-wocxEvXmoise0JVvBpqEcglHvoFkiORj5my4Py5fYlIpSysIoN0mDCESdkJqC69EHPabav2x2myFrYW5VMMqylUT7YwUAtRnjgoB5UN8VcbQmIWSv6tmVGutlgOR8nWapL9JqcTMlexSXBA0_S7vvhd82',
  teakStudio:
    'https://lh3.googleusercontent.com/aida/ALJJyrCBQ8uqhFpxmIRpzGiDf2pPuGLDTE2B2spl-q8-Y6E7Wb6c6jz83gSEwJ6bp34f1r-T2ns6zjLmGB2fLlH37-96ZNCJQFi8POR7o0uL1Zb0kNVaH_U3Z74jyKqT_yW3a4RMw--mv8PX-U3_dgjFMAKTMmTQtqqoo2LgFqXyt4bQd2XbibI_OIXN9mxxiGRvraq1maqa2RKLNAqh0H6AEVJgSEiBXxrIfrwepJvThzzZyfTy0skbAfuCRRe-',
  photoshootGarden:
    'https://lh3.googleusercontent.com/aida/ALJJyrB0IYxomGeQDs5XkYmEeFfW70iywRxNheIH9pFzVQ1nD5EqjH5nggz0F177ACRGLcA1WcG0DMDExDbiWuJO8_2Fm6wHqYfryQOT2BY3BuZo5ZvwzsOZesadOCATuw0CorFd26HmTxgx3MN7jXCfIuv0edm5esWM7jvPyG88MO8UWVwmJBRZLElHkzf5TZShFNDOAolJMeo4Y_WLcWUaRFzNUe2POIxbsCaeksSawpET7DW58wOOLEjJYzxP74TCuloW',
  tourMain3D:
    'https://lh3.googleusercontent.com/aida/ALJJyrDgsQLW2D0YWCP2-ifh-CFSzQ0yb1bcbR3qx8uc5e81IGpBmGnNlSd4AdaAcOZBx-OAZgd_Tk7n5HognFe8m6jj5t0X6YNT4iErTvxYUdvRKJpc0-qh2FY1tNZ5W3vx1zQK4-rZilbtGuBljitBOnuUYFSSwxXzR-Df0FtRtyhRsOm9epyc8IvdO6fEtr-hES4buxoyCYa2zaFu1r18L1iS5I6ISnrIg8cCUKsU_GgL40Ev8jjuC0ue-VMZMw',
  diningArea: '/src/assets/images/hall_dining_area_1796455839146.jpg',
} as const;

export const TODAY_DEC_2026 = 4;

export function getMinimumBookableDayDec2026(): number {
  const now = new Date();
  if (now.getFullYear() < 2026) return TODAY_DEC_2026;
  if (now.getFullYear() > 2026) return 32;
  if (now.getMonth() < 11) return TODAY_DEC_2026;
  if (now.getMonth() > 11) return 32;
  return Math.max(TODAY_DEC_2026, now.getDate());
}

export const HALLS: HallInfo[] = [
  {
    id: 'banyan',
    name: 'Banyan Grand Hall',
    subtitle: 'Main Ballroom & Garden Wing',
    homeSummarySpecs: '600 seats • AC • 8 rooms • 80 car parking',
    brochureSpecs: '600 seats • AC • 8 rooms • 80 car parking',
    homeDescription: 'Chandelier-lit main ballroom suited for weddings, galas, and civic assemblies.',
    brochureDescription:
      'Our flagship chandelier ballroom with a full banquet dining wing, 8 guest suites, stage rigging, and direct access to the garden photoshoot veranda.',
    perDayPriceLabel: '₹45,000 / day',
    capacity: 600,
    minGuests: 50,
    climate: 'AC',
    floorSize: '8,400 sq ft',
    facilitiesShort: 'Stage & AV',
    roomsCount: 8,
    roomsLabel: '8 Suite Rooms',
    parkingCars: 80,
    parkingLabel: '80 Car Parking',
    hasGardenVeranda: true,
    hasFullDining: true,
    eventTypes: ['Reception', 'Concert'],
    budgetTier: '₹30,000+',
    guestTier: '300–600',
    image: IMAGES.banyanGrand,
    tourMainImage: IMAGES.tourMain3D,
    ratesInr: {
      morning: 24000,
      evening: 34000,
      fullday: 45000,
    },
    reservedSlotsDec2026: {
      5: ['fullday'],
      6: ['fullday'],
      10: ['fullday'],
      12: ['fullday'],
      14: ['evening'],
      19: ['fullday'],
      20: ['fullday'],
      25: ['fullday'],
      26: ['fullday'],
      31: ['fullday'],
    },
  },
  {
    id: 'lotus',
    name: 'Lotus Hall',
    subtitle: 'Arched Gallery & Buffet Wing',
    homeSummarySpecs: '300 seats • AC • 4 rooms • 40 car parking',
    brochureSpecs: '300 seats • AC • 4 rooms • 40 car parking',
    homeDescription: 'Sunlit mid-size hall ideal for receptions, chamber concerts, and community dinners.',
    brochureDescription:
      'Graceful arched hall with warm timber beams, 4 dressing rooms, dedicated buffet alcove, and natural daylight.',
    perDayPriceLabel: '₹28,000 / day',
    capacity: 300,
    minGuests: 40,
    climate: 'AC',
    floorSize: '4,800 sq ft',
    facilitiesShort: 'Arched Gallery',
    roomsCount: 4,
    roomsLabel: '4 Rooms',
    parkingCars: 40,
    parkingLabel: '40 Car Parking',
    hasGardenVeranda: true,
    hasFullDining: true,
    eventTypes: ['Reception', 'Concert', 'Workshop'],
    budgetTier: '₹15,000–₹30,000',
    guestTier: '80–300',
    image: IMAGES.lotusHall,
    tourMainImage: IMAGES.lotusHall,
    ratesInr: {
      morning: 15000,
      evening: 21000,
      fullday: 28000,
    },
    reservedSlotsDec2026: {
      5: ['fullday'],
      11: ['fullday'],
      12: ['fullday'],
      21: ['evening'],
      25: ['fullday'],
      30: ['fullday'],
    },
  },
  {
    id: 'neem',
    name: 'Neem Courtyard Hall',
    subtitle: 'Open-Air Veranda & Brick Colonnade',
    homeSummarySpecs: '180 seats • Non-AC • 2 rooms • 20 car parking',
    brochureSpecs: '180 seats • Non-AC • 2 rooms • 20 car parking',
    homeDescription: 'Breezy shaded colonnade wrapped around mature neem trees for daytime celebrations.',
    brochureDescription:
      'Shaded open-air brick and timber colonnade surrounded by mature neem trees with 2 green rooms for daytime gatherings.',
    perDayPriceLabel: '₹12,000 / day',
    capacity: 180,
    minGuests: 25,
    climate: 'Non-AC',
    floorSize: '3,200 sq ft',
    facilitiesShort: 'Courtyard Lawn',
    roomsCount: 2,
    roomsLabel: '2 Rooms',
    parkingCars: 20,
    parkingLabel: '20 Car Parking',
    hasGardenVeranda: true,
    hasFullDining: false,
    eventTypes: ['Reception', 'Workshop'],
    budgetTier: 'Under ₹15,000',
    guestTier: '80–300',
    image: IMAGES.neemCourtyard,
    tourMainImage: IMAGES.neemCourtyard,
    ratesInr: {
      morning: 6500,
      evening: 9000,
      fullday: 12000,
    },
    reservedSlotsDec2026: {
      6: ['fullday'],
      13: ['fullday'],
      20: ['fullday'],
      25: ['fullday'],
      31: ['fullday'],
    },
  },
  {
    id: 'teak',
    name: 'Teak Studio Hall',
    subtitle: 'Acoustic Timber Studio',
    homeSummarySpecs: '80 seats • AC • 1 room • 10 car parking',
    brochureSpecs: '80 seats • AC • 1 room • 10 car parking',
    homeDescription: 'Intimate timber studio crafted for workshops, recitals, and neighborhood meetings.',
    brochureDescription:
      'Intimate acoustic timber studio with 1 private green room tailored for workshops, recitals, and neighborhood assemblies.',
    perDayPriceLabel: '₹7,500 / day',
    capacity: 80,
    minGuests: 10,
    climate: 'AC',
    floorSize: '1,650 sq ft',
    facilitiesShort: 'Acoustic Wood',
    roomsCount: 1,
    roomsLabel: '1 Room',
    parkingCars: 10,
    parkingLabel: '10 Car Parking',
    hasGardenVeranda: false,
    hasFullDining: false,
    eventTypes: ['Workshop', 'Concert'],
    budgetTier: 'Under ₹15,000',
    guestTier: 'Up to 80',
    image: IMAGES.teakStudio,
    tourMainImage: IMAGES.teakStudio,
    ratesInr: {
      morning: 4000,
      evening: 5500,
      fullday: 7500,
    },
    reservedSlotsDec2026: {
      5: ['fullday'],
      12: ['fullday'],
      18: ['morning'],
      25: ['fullday'],
    },
  },
];

export const DECORATION_OPTIONS = [
  { id: 'marigold', label: 'Warm Marigold & Chandelier Draping', shortLabel: 'Marigold & Chandelier Decor', price: 8500 },
  { id: 'cream', label: 'Classic Cream Floral', shortLabel: 'Classic Cream Floral', price: 6000 },
  { id: 'minimal', label: 'Minimalist Timber & Candles', shortLabel: 'Minimalist Timber & Candles', price: 3500 },
] as const;

export const ADDON_OPTIONS = [
  { id: 'stage', label: 'Raised Stage & Podium', price: 3500 },
  { id: 'sound', label: 'Concert Sound & Mics', price: 4500 },
  { id: 'lighting', label: 'Warm Ambient Lighting', price: 2500 },
  { id: 'photographer', label: 'House Photographer', price: 9500 },
] as const;

export const SESSION_WINDOWS = [
  { id: 'morning', label: 'Morning', time: '7:00 AM – 2:00 PM' },
  { id: 'evening', label: 'Evening', time: '4:00 PM – 11:00 PM' },
  { id: 'fullday', label: 'Full Day', time: '7:00 AM – 11:30 PM' },
] as const;

export const UPCOMING_EVENTS = [
  {
    id: 'ev-1',
    dateStr: 'Dec 14 • 6:30 PM',
    hall: 'Banyan Grand Hall',
    title: 'Winter Harvest Long-Table Dinner',
    description: 'Neighbors gather under the chandeliers for a seasonal three-course supper cooked by local chefs.',
  },
  {
    id: 'ev-2',
    dateStr: 'Dec 21 • 5:00 PM',
    hall: 'Lotus Hall',
    title: 'Solstice Acoustic Strings Concert',
    description: 'An evening quartet performance showcasing neighborhood conservatory musicians.',
  },
  {
    id: 'ev-3',
    dateStr: 'Jan 04 • 10:00 AM',
    hall: 'Neem Courtyard',
    title: 'Sunday Makers & Pottery Market',
    description: 'Thirty ceramicists, bakers, and printmakers set up beneath the sunlit courtyard colonnade.',
  },
];

export const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    stars: 5,
    quote:
      "The chandeliers and warm gold chairs made our daughter's reception feel effortless. The 3D tour helped us plan every table before visiting.",
    author: 'Meera & Arvind Rao',
    meta: 'Banyan Grand Hall • 450 Guests',
  },
  {
    id: 'rev-2',
    stars: 5,
    quote:
      'Booking took ten minutes online, and the surplus food donation option ensured nothing went to waste after our neighborhood gala.',
    author: 'Daniela Morales',
    meta: 'Lotus Hall • 240 Guests',
  },
  {
    id: 'rev-3',
    stars: 5,
    quote:
      "Teak Studio's acoustics are remarkable. Our chamber ensemble sounded crisp, and parking for eighty guests was seamless.",
    author: 'Kenneth Okafor',
    meta: 'Teak Studio Hall • 75 Guests',
  },
];

export function formatInr(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN');
}
