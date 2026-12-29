import { PriceBreakdown, Reservation, SystemSettings } from '../types';

export const MANILA_TZ = 'Asia/Manila';

export function getManilaToday(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: MANILA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return 'Not selected';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(dt);
}

export function formatLongDate(dateStr: string): string {
  if (!dateStr) return 'Not selected';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(dt);
}

export function formatHourLabel(hour: number, compact = false): string {
  const isNextDay = hour >= 24;
  const normalized = hour % 24;
  const suffix = normalized >= 12 ? 'PM' : 'AM';
  const displayHour = normalized % 12 === 0 ? 12 : normalized % 12;
  const base = compact ? `${displayHour} ${suffix}` : `${displayHour}:00 ${suffix}`;
  return isNextDay ? `${base} (+1)` : base;
}

export function formatTimeRange(startHour: number, endHour: number, compact = false): string {
  return `${formatHourLabel(startHour, compact)} – ${formatHourLabel(endHour, compact)}`;
}

export function formatCurrencyPHP(amount: number): string {
  return `₱${amount.toLocaleString('en-PH')}`;
}

export function calculatePriceBreakdown(
  startHour: number,
  endHour: number,
  settings: Pick<SystemSettings, 'daytimeRate' | 'eveningRate' | 'eveningStartHour'>
): PriceBreakdown {
  const hourlySegments: PriceBreakdown['hourlySegments'] = [];
  let daytimeHours = 0;
  let eveningHours = 0;

  for (let h = startHour; h < endHour; h++) {
    const isEvening = h >= settings.eveningStartHour;
    const rate = isEvening ? settings.eveningRate : settings.daytimeRate;
    if (isEvening) {
      eveningHours += 1;
    } else {
      daytimeHours += 1;
    }
    hourlySegments.push({
      hour: h,
      label: `${formatHourLabel(h, true)} – ${formatHourLabel(h + 1, true)}`,
      period: isEvening ? 'Evening' : 'Daytime',
      rate,
    });
  }

  const daytimeSubtotal = daytimeHours * settings.daytimeRate;
  const eveningSubtotal = eveningHours * settings.eveningRate;

  return {
    daytimeHours,
    daytimeRate: settings.daytimeRate,
    daytimeSubtotal,
    eveningHours,
    eveningRate: settings.eveningRate,
    eveningSubtotal,
    totalHours: daytimeHours + eveningHours,
    totalAmount: daytimeSubtotal + eveningSubtotal,
    hourlySegments,
  };
}

/**
 * Checks whether a single hour slot [hour, hour + 1) is occupied by an active reservation.
 * Processing and Approved reservations block availability to avoid double-booking.
 */
export function getSlotConflict(
  date: string,
  courtId: 'court-1' | 'court-2',
  hour: number,
  reservations: Reservation[],
  excludeReservationId?: string
): Reservation | undefined {
  return reservations.find(
    (r) =>
      r.id !== excludeReservationId &&
      r.date === date &&
      r.courtId === courtId &&
      (r.status === 'Approved' || r.status === 'Processing') &&
      hour >= r.startHour &&
      hour < r.endHour
  );
}

export function isRangeAvailable(
  date: string,
  courtId: 'court-1' | 'court-2',
  startHour: number,
  endHour: number,
  reservations: Reservation[],
  excludeReservationId?: string
): boolean {
  if (endHour <= startHour) return false;
  for (let h = startHour; h < endHour; h++) {
    if (getSlotConflict(date, courtId, h, reservations, excludeReservationId)) {
      return false;
    }
  }
  return true;
}

export function getAvailableEndHours(
  date: string,
  courtId: 'court-1' | 'court-2',
  startHour: number,
  closeHour: number,
  reservations: Reservation[]
): number[] {
  const result: number[] = [];
  for (let end = startHour + 1; end <= closeHour; end++) {
    if (getSlotConflict(date, courtId, end - 1, reservations)) {
      break;
    }
    result.push(end);
  }
  return result;
}

export function generateBookingReference(dateStr: string): string {
  const datePart = dateStr.replace(/-/g, '');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `PR-${datePart}-${suffix}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function getMonthCalendarDays(year: number, monthIndex: number) {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const startWeekday = firstDay.getUTCDay(); // 0 = Sun
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  const cells: Array<{ dateStr: string; day: number; inMonth: boolean }> = [];

  // Previous month filler
  for (let i = startWeekday - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(year, monthIndex, -i));
    cells.push({
      dateStr: dt.toISOString().slice(0, 10),
      day: dt.getUTCDate(),
      inMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dt = new Date(Date.UTC(year, monthIndex, day));
    cells.push({
      dateStr: dt.toISOString().slice(0, 10),
      day,
      inMonth: true,
    });
  }

  // Next month filler to complete rows of 7
  const remaining = (7 - (cells.length % 7)) % 7;
  for (let i = 1; i <= remaining; i++) {
    const dt = new Date(Date.UTC(year, monthIndex + 1, i));
    cells.push({
      dateStr: dt.toISOString().slice(0, 10),
      day: dt.getUTCDate(),
      inMonth: false,
    });
  }

  return cells;
}

export function getWeekDates(anchorDateStr: string): string[] {
  const [y, m, d] = anchorDateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = dt.getUTCDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const dayDt = new Date(Date.UTC(y, m - 1, d + mondayOffset + i));
    dates.push(dayDt.toISOString().slice(0, 10));
  }
  return dates;
}
