import type { SessionId } from '../context/BookingContext';

export type FamilyCalendarId =
  | 'Tamil Panchangam'
  | 'Telugu / Kannada (Lunar)'
  | 'Malayalam (Kollavarsham)'
  | 'North Indian (Vikram Samvat)'
  | 'Islamic / Hijri'
  | 'Christian / Gregorian'
  | 'Sikh / Nanakshahi'
  | 'Not sure (Ask elders or priest)';

export const FAMILY_CALENDARS: FamilyCalendarId[] = [
  'Tamil Panchangam',
  'Telugu / Kannada (Lunar)',
  'Malayalam (Kollavarsham)',
  'North Indian (Vikram Samvat)',
  'Islamic / Hijri',
  'Christian / Gregorian',
  'Sikh / Nanakshahi',
  'Not sure (Ask elders or priest)',
];

export interface AuspiciousDateEntry {
  id: string;
  /** Day of month in December 2026 (4..31) */
  dayDec2026: number;
  dateLabel: string;
  /** Time guidance — kept general unless supplied by a verified priest entry */
  timeWindow: string;
  suggestedSession: SessionId;
  calendarRegion: Exclude<FamilyCalendarId, 'Not sure (Ask elders or priest)'>;
  suitableFunctions: string[];
  /** Set to true ONLY after a family priest or verified panchangam confirms this entry */
  verified: boolean;
  /** Clear user-facing label for unverified test records */
  verificationLabel: 'Verified' | 'Sample - not verified';
  notes: string;
}

/**
 * AUSPICIOUS DATE GUIDE DATA FILE
 * -------------------------------
 * Add verified auspicious dates here as { verified: true, verificationLabel: 'Verified', ... }.
 * Sample test entries below are explicitly marked verified: false ("Sample - not verified")
 * and contain no fabricated tithi, nakshatra, or muhurtham calculations.
 */
export const AUSPICIOUS_DATES_DEC_2026: AuspiciousDateEntry[] = [
  {
    id: 'sample-dec-07-tamil',
    dayDec2026: 7,
    dateLabel: 'Mon, Dec 7, 2026',
    timeWindow: '7:00 AM – 1:30 PM (Morning Slot)',
    suggestedSession: 'morning',
    calendarRegion: 'Tamil Panchangam',
    suitableFunctions: ['Wedding', 'Engagement', 'Housewarming'],
    verified: false,
    verificationLabel: 'Sample - not verified',
    notes: 'Sample daytime slot entry. Confirm exact muhurtham with your family priest.',
  },
  {
    id: 'sample-dec-09-north',
    dayDec2026: 9,
    dateLabel: 'Wed, Dec 9, 2026',
    timeWindow: '4:00 PM – 11:00 PM (Evening Slot)',
    suggestedSession: 'evening',
    calendarRegion: 'North Indian (Vikram Samvat)',
    suitableFunctions: ['Wedding Reception', 'Sangeet', 'Ring Ceremony'],
    verified: false,
    verificationLabel: 'Sample - not verified',
    notes: 'Sample evening celebration slot. Verify date with family elders or pandit.',
  },
  {
    id: 'sample-dec-11-hijri',
    dayDec2026: 11,
    dateLabel: 'Fri, Dec 11, 2026',
    timeWindow: '4:00 PM – 11:00 PM (Evening Slot)',
    suggestedSession: 'evening',
    calendarRegion: 'Islamic / Hijri',
    suitableFunctions: ['Nikah', 'Walima', 'Aqiqah Dinner'],
    verified: false,
    verificationLabel: 'Sample - not verified',
    notes: 'Sample Friday evening slot. Confirm lunar sighting with your local imam or elders.',
  },
  {
    id: 'sample-dec-14-telugu',
    dayDec2026: 14,
    dateLabel: 'Mon, Dec 14, 2026',
    timeWindow: '7:00 AM – 2:00 PM (Morning Slot)',
    suggestedSession: 'morning',
    calendarRegion: 'Telugu / Kannada (Lunar)',
    suitableFunctions: ['Wedding', 'Naming Ceremony', 'Seemantham'],
    verified: false,
    verificationLabel: 'Sample - not verified',
    notes: 'Sample morning slot. Please confirm exact auspicious time with your family priest.',
  },
  {
    id: 'sample-dec-16-malayalam',
    dayDec2026: 16,
    dateLabel: 'Wed, Dec 16, 2026',
    timeWindow: '7:00 AM – 11:30 PM (Full Day)',
    suggestedSession: 'fullday',
    calendarRegion: 'Malayalam (Kollavarsham)',
    suitableFunctions: ['Marriage', 'Annaprashan / Choroonu', 'Family Feast'],
    verified: false,
    verificationLabel: 'Sample - not verified',
    notes: 'Sample full-day booking slot. Confirm Kollavarsham date with elders.',
  },
  {
    id: 'sample-dec-18-sikh',
    dayDec2026: 18,
    dateLabel: 'Fri, Dec 18, 2026',
    timeWindow: '7:00 AM – 2:00 PM (Morning Slot)',
    suggestedSession: 'morning',
    calendarRegion: 'Sikh / Nanakshahi',
    suitableFunctions: ['Family Gathering', 'Langar / Community Meal', 'Milestone Celebration'],
    verified: false,
    verificationLabel: 'Sample - not verified',
    notes: 'Sample daytime slot. Confirm schedule with Granthi or elders.',
  },
  {
    id: 'sample-dec-22-christian',
    dayDec2026: 22,
    dateLabel: 'Tue, Dec 22, 2026',
    timeWindow: '4:00 PM – 11:00 PM (Evening Slot)',
    suggestedSession: 'evening',
    calendarRegion: 'Christian / Gregorian',
    suitableFunctions: ['Wedding Reception', 'Baptism Lunch', 'Anniversary'],
    verified: false,
    verificationLabel: 'Sample - not verified',
    notes: 'Sample evening celebration slot. Confirm parish timing before finalizing.',
  },
  {
    id: 'sample-dec-24-tamil',
    dayDec2026: 24,
    dateLabel: 'Thu, Dec 24, 2026',
    timeWindow: '7:00 AM – 11:30 PM (Full Day)',
    suggestedSession: 'fullday',
    calendarRegion: 'Tamil Panchangam',
    suitableFunctions: ['Reception', 'Cultural Celebration', 'Birthday'],
    verified: false,
    verificationLabel: 'Sample - not verified',
    notes: 'Sample full-day slot. Confirm with your family priest or elders.',
  },
  {
    id: 'sample-dec-27-north',
    dayDec2026: 27,
    dateLabel: 'Sun, Dec 27, 2026',
    timeWindow: '7:00 AM – 11:30 PM (Full Day)',
    suggestedSession: 'fullday',
    calendarRegion: 'North Indian (Vikram Samvat)',
    suitableFunctions: ['Wedding', 'Reception', 'Family Milestone'],
    verified: false,
    verificationLabel: 'Sample - not verified',
    notes: 'Sample Sunday full-day slot. Confirm with your family priest or elders.',
  },
  {
    id: 'sample-dec-29-telugu',
    dayDec2026: 29,
    dateLabel: 'Tue, Dec 29, 2026',
    timeWindow: '7:00 AM – 2:00 PM (Morning Slot)',
    suggestedSession: 'morning',
    calendarRegion: 'Telugu / Kannada (Lunar)',
    suitableFunctions: ['Housewarming', 'Engagement', 'Naming Ceremony'],
    verified: false,
    verificationLabel: 'Sample - not verified',
    notes: 'Sample morning slot. Confirm with your family priest or elders.',
  },
];
