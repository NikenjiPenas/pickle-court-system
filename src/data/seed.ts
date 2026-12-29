import { addDays, calculatePriceBreakdown, getManilaToday } from '../lib/booking';
import { Reservation, SystemSettings } from '../types';

export const ASSET_IMAGES = {
  heroCourt: '/src/assets/images/hero_pickleball_court_1798523077036.jpg',
  courtOne: '/src/assets/images/court_one_showcase_1798523076189.jpg',
  courtTwo: '/src/assets/images/court_two_showcase_1798523075827.jpg',
  aboutDetail: '/src/assets/images/about_club_detail_1798523076717.jpg',
} as const;

export const DEFAULT_SETTINGS: SystemSettings = {
  clubName: 'PickleReserve',
  timezone: 'Asia/Manila',
  openHour: 7,
  closeHour: 26, // 2:00 AM next day
  eveningStartHour: 18, // 6:00 PM
  daytimeRate: 250,
  eveningRate: 300,
  minBookingHours: 1,
  contactEmail: '[Contact Email Placeholder]',
  contactMobile: '[Mobile Number Placeholder]',
  clubAddress: '[Venue Address & Directions Placeholder]',
  gcashAccountName: '[GCash Account Name Placeholder]',
  gcashAccountNumber: '[GCash Mobile Number Placeholder]',
  gcashInstructions:
    'After submitting your reservation, wait for administrator review. Verified payment instructions and the exact account details configured by management will appear on your booking confirmation and lookup record.',
  onsiteInstructions:
    'Onsite payments are accepted directly at the venue desk upon arrival and manually recorded by an administrator.',
  autoCloseNotice:
    'All reservations start in Processing status. Submission does not guarantee approval until verified by an administrator.',
  courts: [
    {
      id: 'court-1',
      name: 'Court 1',
      shortDescription:
        'Primary dedicated pickleball court available for full-hour reservations throughout daily operating hours.',
      imageUrl: ASSET_IMAGES.courtOne,
      status: 'Active',
    },
    {
      id: 'court-2',
      name: 'Court 2',
      shortDescription:
        'Secondary dedicated pickleball court available for full-hour daytime, evening, and late-night sessions.',
      imageUrl: ASSET_IMAGES.courtTwo,
      status: 'Active',
    },
  ],
};

function makeSeedReservation(
  id: string,
  reference: string,
  courtId: 'court-1' | 'court-2',
  date: string,
  startHour: number,
  endHour: number,
  customerName: string,
  customerEmail: string,
  customerPhone: string,
  status: Reservation['status'],
  paymentMethod: Reservation['paymentMethod'],
  paymentStatus: Reservation['paymentStatus'],
  extra?: Partial<Reservation>
): Reservation {
  const breakdown = calculatePriceBreakdown(startHour, endHour, DEFAULT_SETTINGS);
  const nowIso = new Date().toISOString();
  return {
    id,
    reference,
    courtId,
    date,
    startHour,
    endHour,
    durationHours: breakdown.totalHours,
    customerName,
    customerEmail,
    customerPhone,
    status,
    paymentMethod,
    paymentStatus,
    daytimeHours: breakdown.daytimeHours,
    daytimeSubtotal: breakdown.daytimeSubtotal,
    eveningHours: breakdown.eveningHours,
    eveningSubtotal: breakdown.eveningSubtotal,
    totalAmount: breakdown.totalAmount,
    createdAt: extra?.createdAt ?? nowIso,
    updatedAt: extra?.updatedAt ?? nowIso,
    isSampleData: true,
    ...extra,
  };
}

/**
 * Generates clearly marked sample design data so reviewers can inspect
 * disabled time slots, booking lookup, schedule calendars, and admin workflows.
 * In production, these records come from Flask + PostgreSQL 18.
 */
export function buildSampleReservations(): Reservation[] {
  const today = getManilaToday();
  const tomorrow = addDays(today, 1);
  const dayAfter = addDays(today, 2);
  const yesterday = addDays(today, -1);

  return [
    makeSeedReservation(
      'sample-1',
      `PR-${today.replace(/-/g, '')}-SM01`,
      'court-1',
      today,
      9,
      11,
      'Marco Santos',
      'marco.santos@example.com',
      '0917 000 0101',
      'Approved',
      'GCash',
      'Verified',
      {
        paymentReference: 'SAMPLE-GC-10482',
        verifiedBy: 'Admin',
        adminNote: 'Sample design record — GCash transfer verified.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      }
    ),
    makeSeedReservation(
      'sample-2',
      `PR-${today.replace(/-/g, '')}-SM02`,
      'court-1',
      today,
      17,
      19,
      'Clarisse Mendoza',
      'clarisse.m@example.com',
      '0917 000 0102',
      'Processing',
      'GCash',
      'Pending Verification',
      {
        paymentReference: 'SAMPLE-GC-10915',
        adminNote: 'Sample design record — awaiting manual GCash verification.',
        createdAt: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
      }
    ),
    makeSeedReservation(
      'sample-3',
      `PR-${today.replace(/-/g, '')}-SM03`,
      'court-2',
      today,
      16,
      20,
      'Rafael Aquino',
      'rafael.aquino@example.com',
      '0917 000 0103',
      'Approved',
      'Onsite',
      'Unpaid',
      {
        adminNote: 'Sample design record — scheduled for onsite desk payment.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      }
    ),
    makeSeedReservation(
      'sample-4',
      `PR-${today.replace(/-/g, '')}-SM04`,
      'court-2',
      today,
      22,
      25,
      'Hannah Reyes',
      'hannah.reyes@example.com',
      '0917 000 0104',
      'Processing',
      'Pending Selection',
      'Unpaid',
      {
        notes: 'Late-night session crossing midnight (10:00 PM to 1:00 AM).',
        createdAt: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
      }
    ),
    makeSeedReservation(
      'sample-5',
      `PR-${tomorrow.replace(/-/g, '')}-SM05`,
      'court-1',
      tomorrow,
      20,
      22,
      'Daniel Villanueva',
      'daniel.v@example.com',
      '0917 000 0105',
      'Approved',
      'GCash',
      'Verified',
      {
        paymentReference: 'SAMPLE-GC-11204',
        verifiedBy: 'Admin',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
      }
    ),
    makeSeedReservation(
      'sample-6',
      `PR-${tomorrow.replace(/-/g, '')}-SM06`,
      'court-2',
      tomorrow,
      10,
      12,
      'Bea Navarro',
      'bea.navarro@example.com',
      '0917 000 0106',
      'Processing',
      'Onsite',
      'Unpaid',
      {
        createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
      }
    ),
    makeSeedReservation(
      'sample-7',
      `PR-${dayAfter.replace(/-/g, '')}-SM07`,
      'court-1',
      dayAfter,
      18,
      21,
      'Marco Santos',
      'marco.santos@example.com',
      '0917 000 0101',
      'Processing',
      'GCash',
      'Pending Verification',
      {
        paymentReference: 'SAMPLE-GC-11390',
        createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
      }
    ),
    makeSeedReservation(
      'sample-8',
      `PR-${yesterday.replace(/-/g, '')}-SM08`,
      'court-1',
      yesterday,
      14,
      16,
      'Paolo Lim',
      'paolo.lim@example.com',
      '0917 000 0108',
      'Approved',
      'Onsite',
      'Paid Onsite',
      {
        verifiedBy: 'Admin',
        paidAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 40).toISOString(),
      }
    ),
    makeSeedReservation(
      'sample-9',
      `PR-${yesterday.replace(/-/g, '')}-SM09`,
      'court-2',
      yesterday,
      19,
      21,
      'Sofia Cruz',
      'sofia.cruz@example.com',
      '0917 000 0109',
      'Rejected',
      'GCash',
      'Voided',
      {
        adminNote: 'Sample design record — court maintenance conflict.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 32).toISOString(),
      }
    ),
  ];
}
