export type RoutePath =
  | '/'
  | '/about'
  | '/courts'
  | '/pricing'
  | '/contact'
  | '/book'
  | '/booking-confirmation'
  | '/check-booking'
  | '/privacy'
  | '/legal/privacy-policy'
  | '/legal/terms'
  | '/legal/cookie-policy'
  | '/legal/cookie-preferences'
  | '/admin/login'
  | '/admin'
  | '/admin/reservations'
  | '/admin/payments'
  | '/admin/schedule'
  | '/admin/customers'
  | '/admin/settings';

export type ReservationStatus = 'Processing' | 'Approved' | 'Rejected' | 'Cancelled';

export type PaymentMethod = 'GCash' | 'Onsite' | 'Pending Selection';

export type PaymentStatus =
  | 'Unpaid'
  | 'Pending Verification'
  | 'Verified'
  | 'Paid Onsite'
  | 'Voided';

export interface Court {
  id: 'court-1' | 'court-2';
  name: string;
  shortDescription: string;
  imageUrl: string;
  status: 'Active' | 'Maintenance';
}

export interface PriceBreakdown {
  daytimeHours: number;
  daytimeRate: number;
  daytimeSubtotal: number;
  eveningHours: number;
  eveningRate: number;
  eveningSubtotal: number;
  totalHours: number;
  totalAmount: number;
  hourlySegments: Array<{
    hour: number;
    label: string;
    period: 'Daytime' | 'Evening';
    rate: number;
  }>;
}

export interface Reservation {
  id: string;
  reference: string;
  courtId: 'court-1' | 'court-2';
  date: string; // YYYY-MM-DD (Asia/Manila)
  startHour: number; // 7..25 (24 = 12:00 AM next day, 25 = 1:00 AM next day)
  endHour: number; // 8..26 (26 = 2:00 AM next day)
  durationHours: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes?: string;
  status: ReservationStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  paidAt?: string;
  verifiedBy?: string;
  daytimeHours: number;
  daytimeSubtotal: number;
  eveningHours: number;
  eveningSubtotal: number;
  totalAmount: number;
  createdAt: string; // ISO string
  updatedAt: string;
  adminNote?: string;
  isSampleData?: boolean;
}

export interface CustomerSummary {
  email: string;
  name: string;
  phone: string;
  totalReservations: number;
  approvedCount: number;
  processingCount: number;
  totalApprovedAmount: number;
  lastReservationDate: string;
  reservations: Reservation[];
}

export interface SystemSettings {
  clubName: string;
  timezone: string;
  openHour: number; // 7
  closeHour: number; // 26 (2:00 AM next day)
  eveningStartHour: number; // 18 (6:00 PM)
  daytimeRate: number; // 250
  eveningRate: number; // 300
  minBookingHours: number; // 1
  contactEmail: string;
  contactMobile: string;
  clubAddress: string;
  gcashAccountName: string;
  gcashAccountNumber: string;
  gcashInstructions: string;
  onsiteInstructions: string;
  autoCloseNotice: string;
  courts: Court[];
}

export interface CookiePreferences {
  decided: boolean;
  necessary: true; // Always enabled
  analytics: boolean;
  preferences: boolean;
  updatedAt?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}

export interface BookingDraft {
  date?: string;
  courtId?: 'court-1' | 'court-2';
  startHour?: number;
  endHour?: number;
}
