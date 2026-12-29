import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Info,
  Search,
} from 'lucide-react';
import {
  BookingDraft,
  Reservation,
  RoutePath,
  SystemSettings,
} from '../types';
import {
  calculatePriceBreakdown,
  formatCurrencyPHP,
  formatHourLabel,
  formatLongDate,
  formatReadableDate,
  formatTimeRange,
  generateBookingReference,
  getAvailableEndHours,
  getManilaToday,
  getMonthCalendarDays,
  getSlotConflict,
  isRangeAvailable,
  isValidEmail,
  isValidPhone,
} from '../lib/booking';
import {
  Button,
  EmptyState,
  FieldLabel,
  PaymentStatusBadge,
  ReservationStatusBadge,
  SampleDataNotice,
  inputBaseClass,
} from '../components/ui';

/* -------------------------------------------------------------------------- */
/*                              BOOK A COURT PAGE                             */
/* -------------------------------------------------------------------------- */
interface BookCourtProps {
  settings: SystemSettings;
  reservations: Reservation[];
  initialDraft?: BookingDraft;
  onSubmitReservation: (reservation: Reservation) => void;
  onNavigate: (path: RoutePath) => void;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', title: string, description?: string) => void;
}

export function BookCourtPage({
  settings,
  reservations,
  initialDraft,
  onSubmitReservation,
  onNavigate,
  onToast,
}: BookCourtProps) {
  const todayStr = getManilaToday();
  const [selectedDate, setSelectedDate] = useState<string>(initialDraft?.date || todayStr);
  const [selectedCourtId, setSelectedCourtId] = useState<'court-1' | 'court-2'>(
    initialDraft?.courtId || 'court-1'
  );

  // Calendar visible month state
  const initParts = (initialDraft?.date || todayStr).split('-').map(Number);
  const [calYear, setCalYear] = useState(initParts[0]);
  const [calMonth, setCalMonth] = useState(initParts[1] - 1);

  const [startHour, setStartHour] = useState<number | null>(
    typeof initialDraft?.startHour === 'number' ? initialDraft.startHour : null
  );
  const [endHour, setEndHour] = useState<number | null>(
    typeof initialDraft?.endHour === 'number' ? initialDraft.endHour : null
  );

  // Guest info fields
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const selectedCourt = settings.courts.find((c) => c.id === selectedCourtId) || settings.courts[0];

  const calendarCells = useMemo(
    () => getMonthCalendarDays(calYear, calMonth),
    [calYear, calMonth]
  );

  const monthHeading = useMemo(() => {
    const dt = new Date(Date.UTC(calYear, calMonth, 1));
    return new Intl.DateTimeFormat('en-PH', {
      timeZone: 'UTC',
      month: 'long',
      year: 'numeric',
    }).format(dt);
  }, [calYear, calMonth]);

  // Hours 7..25 for start selector
  const startHours = useMemo(() => {
    const arr: number[] = [];
    for (let h = settings.openHour; h < settings.closeHour; h++) {
      arr.push(h);
    }
    return arr;
  }, [settings.openHour, settings.closeHour]);

  const validEndHours = useMemo(() => {
    if (startHour === null) return [];
    return getAvailableEndHours(
      selectedDate,
      selectedCourtId,
      startHour,
      settings.closeHour,
      reservations
    );
  }, [selectedDate, selectedCourtId, startHour, settings.closeHour, reservations]);

  // Ensure endHour stays valid when date or court changes
  const rangeStillValid =
    startHour !== null &&
    endHour !== null &&
    isRangeAvailable(selectedDate, selectedCourtId, startHour, endHour, reservations);

  const breakdown = useMemo(() => {
    if (startHour === null || endHour === null || endHour <= startHour) return null;
    return calculatePriceBreakdown(startHour, endHour, settings);
  }, [startHour, endHour, settings]);

  const handleSelectDate = (dateStr: string) => {
    if (dateStr < todayStr) return;
    setSelectedDate(dateStr);
    // Reset invalid times when changing date
    if (
      startHour !== null &&
      endHour !== null &&
      !isRangeAvailable(dateStr, selectedCourtId, startHour, endHour, reservations)
    ) {
      setStartHour(null);
      setEndHour(null);
      onToast('info', 'Time selection cleared', 'Previously chosen hours are unavailable on the new date.');
    }
  };

  const handleSelectCourt = (courtId: 'court-1' | 'court-2') => {
    setSelectedCourtId(courtId);
    if (
      startHour !== null &&
      endHour !== null &&
      !isRangeAvailable(selectedDate, courtId, startHour, endHour, reservations)
    ) {
      setStartHour(null);
      setEndHour(null);
      onToast('info', 'Time selection cleared', 'Previously chosen hours are unavailable on this court.');
    }
  };

  const handleSelectStart = (hour: number) => {
    if (getSlotConflict(selectedDate, selectedCourtId, hour, reservations)) return;
    setStartHour(hour);
    const possibleEnds = getAvailableEndHours(
      selectedDate,
      selectedCourtId,
      hour,
      settings.closeHour,
      reservations
    );
    if (endHour !== null && possibleEnds.includes(endHour)) {
      return;
    }
    setEndHour(possibleEnds[0] ?? null);
    setErrors((prev) => ({ ...prev, time: '' }));
  };

  const handleSelectEnd = (hour: number) => {
    if (!validEndHours.includes(hour)) return;
    setEndHour(hour);
    setErrors((prev) => ({ ...prev, time: '' }));
  };

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalYear((y) => y - 1);
      setCalMonth(11);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalYear((y) => y + 1);
      setCalMonth(0);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!selectedDate || selectedDate < todayStr) {
      nextErrors.date = 'Please choose today or a future date.';
    }
    if (startHour === null || endHour === null || !rangeStillValid) {
      nextErrors.time = 'Please choose an available full-hour start and end time (minimum 1 hour).';
    }
    if (!customerName.trim() || customerName.trim().length < 2) {
      nextErrors.customerName = 'Please enter your full name.';
    }
    if (!isValidEmail(customerEmail)) {
      nextErrors.customerEmail = 'Please enter a valid email address for booking lookup.';
    }
    if (!isValidPhone(customerPhone)) {
      nextErrors.customerPhone = 'Please enter a valid contact mobile number.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      onToast('error', 'Please review the form', 'Some required reservation details need attention.');
      return;
    }

    if (startHour === null || endHour === null || !breakdown) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const nowIso = new Date().toISOString();
      const newReservation: Reservation = {
        id: `res-${Date.now()}`,
        reference: generateBookingReference(selectedDate),
        courtId: selectedCourtId,
        date: selectedDate,
        startHour,
        endHour,
        durationHours: breakdown.totalHours,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        customerPhone: customerPhone.trim(),
        notes: notes.trim() || undefined,
        status: 'Processing',
        paymentMethod: 'Pending Selection',
        paymentStatus: 'Unpaid',
        daytimeHours: breakdown.daytimeHours,
        daytimeSubtotal: breakdown.daytimeSubtotal,
        eveningHours: breakdown.eveningHours,
        eveningSubtotal: breakdown.eveningSubtotal,
        totalAmount: breakdown.totalAmount,
        createdAt: nowIso,
        updatedAt: nowIso,
        isSampleData: false,
      };
      setSubmitting(false);
      onSubmitReservation(newReservation);
    }, 350);
  };

  // Helper to show dot/count of occupied hours per day
  const getDayBookedHours = (dateStr: string) =>
    reservations
      .filter(
        (r) =>
          r.date === dateStr &&
          r.courtId === selectedCourtId &&
          (r.status === 'Approved' || r.status === 'Processing')
      )
      .reduce((acc, r) => acc + r.durationHours, 0);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#1F513D] mb-2">Guest Court Reservation</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1E2421]">Book a Court</h1>
        <p className="text-sm sm:text-[15px] text-[#555F59] mt-2 leading-relaxed">
          No account required. Select your preferred date, court, and full-hour schedule below. All
          requests start in Processing status for administrator review.
        </p>
      </div>

      <SampleDataNotice />

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Steps 1 to 4 */}
        <div className="lg:col-span-8 space-y-8">
          {/* STEP 1 – SELECT DATE */}
          <section className="bg-white border border-[#DCD9D0] rounded-[6px] p-5 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5 pb-3 border-b border-[#ECEAE4]">
              <h2 className="text-lg font-bold text-[#1E2421]">1. Select Date</h2>
              <span className="text-xs text-[#555F59]">
                Monday – Sunday · {settings.timezone}
              </span>
            </div>

            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="p-2 border border-[#DCD9D0] rounded-[4px] hover:bg-[#EFEDE7] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm font-semibold text-[#1E2421]">{monthHeading}</span>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="p-2 border border-[#DCD9D0] rounded-[4px] hover:bg-[#EFEDE7] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#555F59] mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1.5">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label="Reservation calendar">
              {calendarCells.map((cell) => {
                const isPast = cell.dateStr < todayStr;
                const isSelected = cell.dateStr === selectedDate;
                const isToday = cell.dateStr === todayStr;
                const bookedHrs = getDayBookedHours(cell.dateStr);
                const fullyBooked = bookedHrs >= settings.closeHour - settings.openHour;

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    disabled={isPast || fullyBooked}
                    onClick={() => handleSelectDate(cell.dateStr)}
                    aria-pressed={isSelected}
                    aria-label={`${formatReadableDate(cell.dateStr)}${
                      isPast ? ', past date' : fullyBooked ? ', full' : ''
                    }`}
                    className={`min-h-[48px] sm:min-h-[54px] flex flex-col items-center justify-center rounded-[4px] border text-sm tabular-nums transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#143628] text-white border-[#143628] font-semibold'
                        : isPast || fullyBooked
                        ? 'bg-[#F3F2EE] text-[#9BA29D] border-transparent cursor-not-allowed'
                        : !cell.inMonth
                        ? 'bg-white text-[#8C948F] border-[#ECEAE4] hover:border-[#1F513D]'
                        : 'bg-white text-[#1E2421] border-[#DCD9D0] hover:bg-[#E7F0CF]/50 hover:border-[#1F513D]'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {!isPast && bookedHrs > 0 && (
                      <span
                        className={`text-[10px] leading-none mt-0.5 ${
                          isSelected ? 'text-[#CBE38E]' : 'text-[#6F4B0C]'
                        }`}
                      >
                        {bookedHrs}h booked
                      </span>
                    )}
                    {isToday && bookedHrs === 0 && (
                      <span
                        className={`text-[10px] leading-none mt-0.5 ${
                          isSelected ? 'text-[#CBE38E]' : 'text-[#1F513D]'
                        }`}
                      >
                        Today
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {errors.date && <p className="text-xs text-[#84251E] mt-2">{errors.date}</p>}
          </section>

          {/* STEP 2 – SELECT COURT */}
          <section className="bg-white border border-[#DCD9D0] rounded-[6px] p-5 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5 pb-3 border-b border-[#ECEAE4]">
              <h2 className="text-lg font-bold text-[#1E2421]">2. Select Court</h2>
              <span className="text-xs text-[#555F59]">Choose one court per request</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {settings.courts.map((court) => {
                const selected = selectedCourtId === court.id;
                const unavailableCount = reservations.filter(
                  (r) =>
                    r.date === selectedDate &&
                    r.courtId === court.id &&
                    (r.status === 'Approved' || r.status === 'Processing')
                ).reduce((s, r) => s + r.durationHours, 0);
                const totalOperating = settings.closeHour - settings.openHour;
                const openHours = Math.max(0, totalOperating - unavailableCount);

                return (
                  <button
                    key={court.id}
                    type="button"
                    disabled={court.status !== 'Active'}
                    onClick={() => handleSelectCourt(court.id)}
                    aria-pressed={selected}
                    className={`text-left p-4 rounded-[4px] border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#E7F0CF]/45 border-[#143628] ring-1 ring-[#143628]'
                        : 'bg-white border-[#C6C2B6] hover:bg-[#FAF9F6] hover:border-[#1F513D]'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-semibold text-[#1E2421]">{court.name}</span>
                      <span
                        className={`text-xs font-medium ${
                          selected ? 'text-[#143628]' : 'text-[#555F59]'
                        }`}
                      >
                        {selected ? 'Selected' : 'Select'}
                      </span>
                    </div>
                    <p className="text-xs text-[#555F59] mt-2 leading-relaxed">
                      {court.shortDescription}
                    </p>
                    <p className="text-xs font-medium text-[#1F513D] mt-3 tabular-nums">
                      {openHours} of {totalOperating} hours open on {formatReadableDate(selectedDate)}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* STEP 3 – SELECT TIME (Dual vertical scrollable time wheels) */}
          <section className="bg-white border border-[#DCD9D0] rounded-[6px] p-5 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3 pb-3 border-b border-[#ECEAE4]">
              <h2 className="text-lg font-bold text-[#1E2421]">3. Select Time</h2>
              <span className="text-xs text-[#555F59]">
                Full-hour increments · 1 hr minimum · Supports past-midnight
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#555F59] mb-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-white border border-[#C6C2B6] rounded-[2px]" />
                Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#143628] rounded-[2px]" />
                Selected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#EFEDE7] border border-dashed border-[#C6C2B6] rounded-[2px]" />
                Unavailable / Reserved
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Start Time Wheel */}
              <div className="border border-[#DCD9D0] rounded-[4px] overflow-hidden">
                <div className="px-4 py-2.5 bg-[#F7F5F0] border-b border-[#DCD9D0] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1E2421]">Start Time</span>
                  <span className="text-xs text-[#555F59] tabular-nums">
                    {startHour !== null ? formatHourLabel(startHour) : 'Pick hour'}
                  </span>
                </div>
                <div
                  className="wheel-scroll max-h-[290px] overflow-y-auto divide-y divide-[#ECEAE4]"
                  role="listbox"
                  aria-label="Start time selector"
                >
                  {startHours.map((hour) => {
                    const conflict = getSlotConflict(
                      selectedDate,
                      selectedCourtId,
                      hour,
                      reservations
                    );
                    const isSelected = startHour === hour;
                    const isEvening = hour >= settings.eveningStartHour;
                    const rate = isEvening ? settings.eveningRate : settings.daytimeRate;

                    return (
                      <button
                        key={hour}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={Boolean(conflict)}
                        onClick={() => handleSelectStart(hour)}
                        className={`w-full px-4 py-3 flex items-center justify-between text-left text-sm transition-colors snap-start cursor-pointer ${
                          isSelected
                            ? 'bg-[#143628] text-white font-semibold'
                            : conflict
                            ? 'bg-[#F3F2EE] text-[#8A918C] cursor-not-allowed line-through decoration-[#B7BDB9]'
                            : 'bg-white text-[#1E2421] hover:bg-[#E7F0CF]/50'
                        }`}
                      >
                        <span className="tabular-nums">{formatHourLabel(hour)}</span>
                        <span
                          className={`text-xs tabular-nums ${
                            isSelected
                              ? 'text-[#CBE38E] no-underline'
                              : conflict
                              ? 'text-[#84251E] no-underline'
                              : 'text-[#555F59]'
                          }`}
                          style={conflict ? { textDecoration: 'none' } : undefined}
                        >
                          {conflict
                            ? conflict.status === 'Processing'
                              ? 'Pending review'
                              : 'Unavailable'
                            : `${formatCurrencyPHP(rate)}/hr`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* End Time Wheel */}
              <div className="border border-[#DCD9D0] rounded-[4px] overflow-hidden">
                <div className="px-4 py-2.5 bg-[#F7F5F0] border-b border-[#DCD9D0] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1E2421]">End Time</span>
                  <span className="text-xs text-[#555F59] tabular-nums">
                    {endHour !== null ? formatHourLabel(endHour) : 'Pick start first'}
                  </span>
                </div>
                <div
                  className="wheel-scroll max-h-[290px] overflow-y-auto divide-y divide-[#ECEAE4]"
                  role="listbox"
                  aria-label="End time selector"
                >
                  {startHour === null ? (
                    <div className="p-8 text-center text-sm text-[#555F59]">
                      Select an available Start Time to view valid End Times.
                    </div>
                  ) : (
                    Array.from(
                      { length: settings.closeHour - startHour },
                      (_, i) => startHour + 1 + i
                    ).map((hour) => {
                      const available = validEndHours.includes(hour);
                      const isSelected = endHour === hour;
                      const duration = hour - startHour;

                      return (
                        <button
                          key={hour}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          disabled={!available}
                          onClick={() => handleSelectEnd(hour)}
                          className={`w-full px-4 py-3 flex items-center justify-between text-left text-sm transition-colors snap-start cursor-pointer ${
                            isSelected
                              ? 'bg-[#143628] text-white font-semibold'
                              : !available
                              ? 'bg-[#F3F2EE] text-[#8A918C] cursor-not-allowed'
                              : 'bg-white text-[#1E2421] hover:bg-[#E7F0CF]/50'
                          }`}
                        >
                          <span className="tabular-nums">{formatHourLabel(hour)}</span>
                          <span
                            className={`text-xs tabular-nums ${
                              isSelected
                                ? 'text-[#CBE38E]'
                                : !available
                                ? 'text-[#84251E]'
                                : 'text-[#555F59]'
                            }`}
                          >
                            {available
                              ? `${duration} ${duration === 1 ? 'hr' : 'hrs'}`
                              : 'Blocked by booking'}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {startHour !== null && endHour !== null && endHour > 24 && (
              <p className="mt-3 text-xs text-[#1F513D] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0" />
                This reservation crosses midnight and ends on the following calendar morning (+1).
              </p>
            )}
            {errors.time && (
              <p className="text-xs text-[#84251E] mt-2 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errors.time}
              </p>
            )}
          </section>

          {/* STEP 4 – CUSTOMER INFORMATION */}
          <section className="bg-white border border-[#DCD9D0] rounded-[6px] p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#ECEAE4]">
              <h2 className="text-lg font-bold text-[#1E2421]">4. Customer Information</h2>
              <span className="text-xs text-[#555F59]">Guest checkout · No login needed</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="guest-name" required>
                  Full Name
                </FieldLabel>
                <input
                  id="guest-name"
                  type="text"
                  autoComplete="name"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setErrors((prev) => ({ ...prev, customerName: '' }));
                  }}
                  placeholder="Enter your full name"
                  className={inputBaseClass}
                />
                {errors.customerName && (
                  <p className="text-xs text-[#84251E] mt-1">{errors.customerName}</p>
                )}
              </div>

              <div>
                <FieldLabel htmlFor="guest-email" required>
                  Email Address
                </FieldLabel>
                <input
                  id="guest-email"
                  type="email"
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => {
                    setCustomerEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, customerEmail: '' }));
                  }}
                  placeholder="name@example.com"
                  className={inputBaseClass}
                />
                <p className="text-[11px] text-[#555F59] mt-1">
                  Required later to verify and check your booking status.
                </p>
                {errors.customerEmail && (
                  <p className="text-xs text-[#84251E] mt-1">{errors.customerEmail}</p>
                )}
              </div>

              <div>
                <FieldLabel htmlFor="guest-phone" required>
                  Contact Number
                </FieldLabel>
                <input
                  id="guest-phone"
                  type="tel"
                  autoComplete="tel"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    setErrors((prev) => ({ ...prev, customerPhone: '' }));
                  }}
                  placeholder="09XX XXX XXXX"
                  className={inputBaseClass}
                />
                {errors.customerPhone && (
                  <p className="text-xs text-[#84251E] mt-1">{errors.customerPhone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <FieldLabel htmlFor="guest-notes">Additional Notes (Optional)</FieldLabel>
                <textarea
                  id="guest-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional note for club management"
                  className={inputBaseClass}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right column: STEP 5 – STICKY RESERVATION SUMMARY */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="bg-white border border-[#DCD9D0] rounded-[6px] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#1E2421] pb-3 border-b border-[#ECEAE4]">
              5. Reservation Summary
            </h2>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#555F59]">Date</dt>
                <dd className="font-medium text-[#1E2421] text-right">
                  {formatReadableDate(selectedDate)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#555F59]">Court</dt>
                <dd className="font-medium text-[#1E2421] text-right">{selectedCourt.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#555F59]">Start Time</dt>
                <dd className="font-medium text-[#1E2421] tabular-nums text-right">
                  {startHour !== null ? formatHourLabel(startHour) : '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#555F59]">End Time</dt>
                <dd className="font-medium text-[#1E2421] tabular-nums text-right">
                  {endHour !== null ? formatHourLabel(endHour) : '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#555F59]">Total Duration</dt>
                <dd className="font-medium text-[#1E2421] tabular-nums text-right">
                  {breakdown
                    ? `${breakdown.totalHours} ${breakdown.totalHours === 1 ? 'hour' : 'hours'}`
                    : '—'}
                </dd>
              </div>
            </dl>

            <div className="pt-4 border-t border-[#ECEAE4] space-y-2 text-sm tabular-nums">
              <div className="flex justify-between gap-2 text-[#555F59]">
                <span>
                  Daytime ({breakdown?.daytimeHours ?? 0} hr ×{' '}
                  {formatCurrencyPHP(settings.daytimeRate)})
                </span>
                <span>{formatCurrencyPHP(breakdown?.daytimeSubtotal ?? 0)}</span>
              </div>
              <div className="flex justify-between gap-2 text-[#555F59]">
                <span>
                  Evening ({breakdown?.eveningHours ?? 0} hr ×{' '}
                  {formatCurrencyPHP(settings.eveningRate)})
                </span>
                <span>{formatCurrencyPHP(breakdown?.eveningSubtotal ?? 0)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-[#DCD9D0]">
                <span className="font-semibold text-[#1E2421]">Estimated Total</span>
                <span className="text-2xl font-bold text-[#143628]">
                  {formatCurrencyPHP(breakdown?.totalAmount ?? 0)}
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-[#F7F5F0] border border-[#DCD9D0] rounded-[4px] text-xs text-[#39423D] leading-relaxed space-y-1">
              <p className="font-semibold text-[#1E2421]">No upfront payment required</p>
              <p>
                Submitting this form places your booking in <strong>Processing</strong> status. It
                does not confirm approval. Final availability and pricing are verified on the
                server.
              </p>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Submitting Request...' : 'Submit Reservation'}
            </Button>

            <p className="text-[11px] text-[#555F59] text-center leading-relaxed">
              By submitting, you acknowledge our{' '}
              <button
                type="button"
                onClick={() => onNavigate('/legal/terms')}
                className="underline text-[#1F513D] cursor-pointer"
              >
                Terms
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={() => onNavigate('/privacy')}
                className="underline text-[#1F513D] cursor-pointer"
              >
                Privacy Information
              </button>
              .
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                         BOOKING CONFIRMATION PAGE                          */
/* -------------------------------------------------------------------------- */
export function BookingConfirmationPage({
  reservation,
  settings,
  onCheckStatus,
  onNavigate,
  onToast,
}: {
  reservation: Reservation | null;
  settings: SystemSettings;
  onCheckStatus: (reference: string, email: string) => void;
  onNavigate: (path: RoutePath) => void;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', title: string, description?: string) => void;
}) {
  if (!reservation) {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          icon={<CalendarDays className="w-8 h-8" />}
          title="No recent booking submission"
          description="Submit a court reservation request or use Check My Booking to look up an existing reference."
          action={
            <div className="flex flex-wrap gap-3 justify-center">
              <Button onClick={() => onNavigate('/book')}>Book a Court</Button>
              <Button variant="outline" onClick={() => onNavigate('/check-booking')}>
                Check My Booking
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const courtName =
    settings.courts.find((c) => c.id === reservation.courtId)?.name ?? 'Court';

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(reservation.reference);
      onToast('success', 'Booking reference copied', reservation.reference);
    } catch {
      onToast('info', 'Copy manually', reservation.reference);
    }
  };

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="bg-white border border-[#DCD9D0] rounded-[6px] p-6 sm:p-10 space-y-8">
        <div className="space-y-3 border-b border-[#ECEAE4] pb-6">
          <div className="flex items-center gap-2.5 text-[#174C35]">
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <span className="text-sm font-semibold">Reservation Request Submitted</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E2421]">
            Thank you, {reservation.customerName}.
          </h1>
          <p className="text-sm sm:text-[15px] text-[#555F59] leading-relaxed">
            Your request has been recorded with <strong>Processing</strong> status. Please note that
            submission does <strong>not</strong> mean your reservation is approved yet — an
            administrator must review availability before approving it.
          </p>
        </div>

        {/* Booking Reference Box */}
        <div className="p-5 bg-[#F7F5F0] border border-[#DCD9D0] rounded-[4px] flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#555F59]">Booking Reference (save for lookup)</p>
            <p
              className="text-xl sm:text-2xl font-semibold text-[#143628] mt-1 tracking-tight tabular-nums"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {reservation.reference}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ReservationStatusBadge status={reservation.status} />
            <Button variant="outline" size="sm" onClick={handleCopyRef}>
              <Copy className="w-3.5 h-3.5" />
              Copy
            </Button>
          </div>
        </div>

        {/* Reservation Details */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm pb-6 border-b border-[#ECEAE4]">
          <div>
            <dt className="text-xs text-[#555F59]">Court</dt>
            <dd className="font-medium text-[#1E2421] mt-0.5">{courtName}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#555F59]">Reservation Date</dt>
            <dd className="font-medium text-[#1E2421] mt-0.5">
              {formatLongDate(reservation.date)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#555F59]">Schedule ({settings.timezone})</dt>
            <dd className="font-medium text-[#1E2421] mt-0.5 tabular-nums">
              {formatTimeRange(reservation.startHour, reservation.endHour)} ({reservation.durationHours}{' '}
              {reservation.durationHours === 1 ? 'hr' : 'hrs'})
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#555F59]">Verification Email</dt>
            <dd className="font-medium text-[#1E2421] mt-0.5">{reservation.customerEmail}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#555F59]">Pricing Breakdown</dt>
            <dd className="text-[#39423D] mt-0.5 tabular-nums">
              {reservation.daytimeHours > 0
                ? `${reservation.daytimeHours}h day (${formatCurrencyPHP(reservation.daytimeSubtotal)})`
                : ''}
              {reservation.daytimeHours > 0 && reservation.eveningHours > 0 ? ' + ' : ''}
              {reservation.eveningHours > 0
                ? `${reservation.eveningHours}h eve (${formatCurrencyPHP(reservation.eveningSubtotal)})`
                : ''}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#555F59]">Estimated Total</dt>
            <dd className="text-lg font-bold text-[#143628] mt-0.5 tabular-nums">
              {formatCurrencyPHP(reservation.totalAmount)}
            </dd>
          </div>
        </dl>

        {/* Payment Instructions Placeholder */}
        <div className="space-y-2">
          <h2 className="text-base font-semibold text-[#1E2421]">Payment Instructions Placeholder</h2>
          <p className="text-sm text-[#555F59] leading-relaxed">{settings.gcashInstructions}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs text-[#39423D]">
            <div className="p-3.5 bg-[#FAF9F6] border border-[#DCD9D0] rounded-[4px]">
              <p className="font-semibold text-[#1E2421] mb-1">GCash (Manual Verification)</p>
              <p>{settings.gcashAccountName}</p>
              <p>{settings.gcashAccountNumber}</p>
            </div>
            <div className="p-3.5 bg-[#FAF9F6] border border-[#DCD9D0] rounded-[4px]">
              <p className="font-semibold text-[#1E2421] mb-1">Onsite Payment</p>
              <p>{settings.onsiteInstructions}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            onClick={() => onCheckStatus(reservation.reference, reservation.customerEmail)}
          >
            Check Reservation Status
            <ArrowRight className="w-4 h-4" />
          </Button>
          <Button variant="outline" onClick={() => onNavigate('/')}>
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           CHECK MY BOOKING PAGE                            */
/* -------------------------------------------------------------------------- */
export function CheckBookingPage({
  reservations,
  settings,
  prefill,
  onNavigate,
}: {
  reservations: Reservation[];
  settings: SystemSettings;
  prefill?: { reference: string; email: string } | null;
  onNavigate: (path: RoutePath) => void;
}) {
  const [reference, setReference] = useState(prefill?.reference ?? '');
  const [email, setEmail] = useState(prefill?.email ?? '');
  const [searched, setSearched] = useState(Boolean(prefill?.reference && prefill?.email));
  const [error, setError] = useState('');

  const match = useMemo(() => {
    if (!searched) return null;
    const refClean = reference.trim().toUpperCase();
    const emailClean = email.trim().toLowerCase();
    if (!refClean || !emailClean) return null;
    return (
      reservations.find(
        (r) =>
          r.reference.toUpperCase() === refClean &&
          r.customerEmail.toLowerCase() === emailClean
      ) || null
    );
  }, [searched, reference, email, reservations]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reference.trim()) {
      setError('Please enter your Booking Reference.');
      setSearched(false);
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter the valid Email Address used when booking.');
      setSearched(false);
      return;
    }
    setError('');
    setSearched(true);
  };

  const samplePreview = reservations.find((r) => r.isSampleData);

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#1F513D] mb-2">Guest Booking Lookup</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1E2421]">Check My Booking</h1>
        <p className="text-sm sm:text-[15px] text-[#555F59] mt-2 leading-relaxed">
          Verify your identity with both your Booking Reference and Email Address. Reservation
          details are never displayed without a matching pair.
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        noValidate
        className="bg-white border border-[#DCD9D0] rounded-[6px] p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="lookup-ref" required>
              Booking Reference
            </FieldLabel>
            <input
              id="lookup-ref"
              type="text"
              value={reference}
              onChange={(e) => {
                setReference(e.target.value);
                setSearched(false);
              }}
              placeholder="e.g. PR-20261228-AB12"
              className={`${inputBaseClass} font-mono uppercase`}
            />
          </div>
          <div>
            <FieldLabel htmlFor="lookup-email" required>
              Email Address
            </FieldLabel>
            <input
              id="lookup-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSearched(false);
              }}
              placeholder="email@example.com"
              className={inputBaseClass}
            />
          </div>
        </div>

        {error && (
          <p className="text-xs text-[#84251E] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <Button type="submit">
            <Search className="w-4 h-4" />
            Check Booking
          </Button>
          {samplePreview && (
            <button
              type="button"
              onClick={() => {
                setReference(samplePreview.reference);
                setEmail(samplePreview.customerEmail);
                setError('');
                setSearched(true);
              }}
              className="text-xs text-[#1F513D] underline underline-offset-2 hover:text-[#143628] cursor-pointer"
            >
              Try sample reference ({samplePreview.reference})
            </button>
          )}
        </div>
      </form>

      {searched && !match && (
        <EmptyState
          icon={<Clock className="w-8 h-8" />}
          title="No matching reservation found"
          description="We could not verify a reservation matching both that Booking Reference and Email Address. Please double-check your spelling and try again."
        />
      )}

      {searched && match && (
        <section
          aria-live="polite"
          className="bg-white border border-[#DCD9D0] rounded-[6px] overflow-hidden"
        >
          <div className="px-6 py-5 bg-[#F7F5F0] border-b border-[#DCD9D0] flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#555F59]">Booking Reference</p>
              <h2
                className="text-lg font-semibold text-[#143628] tabular-nums"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {match.reference}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ReservationStatusBadge status={match.status} />
              <PaymentStatusBadge status={match.paymentStatus} />
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
              <div>
                <dt className="text-xs text-[#555F59]">Customer</dt>
                <dd className="font-medium text-[#1E2421] mt-0.5">{match.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#555F59]">Court</dt>
                <dd className="font-medium text-[#1E2421] mt-0.5">
                  {settings.courts.find((c) => c.id === match.courtId)?.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#555F59]">Date</dt>
                <dd className="font-medium text-[#1E2421] mt-0.5">
                  {formatReadableDate(match.date)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#555F59]">Time ({settings.timezone})</dt>
                <dd className="font-medium text-[#1E2421] mt-0.5 tabular-nums">
                  {formatTimeRange(match.startHour, match.endHour)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#555F59]">Payment Method</dt>
                <dd className="font-medium text-[#1E2421] mt-0.5">{match.paymentMethod}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#555F59]">Total Amount</dt>
                <dd className="text-base font-bold text-[#143628] mt-0.5 tabular-nums">
                  {formatCurrencyPHP(match.totalAmount)}
                </dd>
              </div>
            </dl>

            <div className="p-4 bg-[#FAF9F6] border border-[#DCD9D0] rounded-[4px] text-sm text-[#39423D] space-y-1.5">
              <p className="font-semibold text-[#1E2421]">Next Steps</p>
              {match.status === 'Processing' && (
                <p>
                  Your reservation is currently awaiting administrator review. If paying via GCash,
                  management will manually verify your transfer before approving the slot.
                </p>
              )}
              {match.status === 'Approved' && match.paymentStatus !== 'Verified' && match.paymentStatus !== 'Paid Onsite' && (
                <p>
                  Your court slot is approved. Please complete payment according to the selected
                  method ({match.paymentMethod}) and keep your reference handy.
                </p>
              )}
              {match.status === 'Approved' && (match.paymentStatus === 'Verified' || match.paymentStatus === 'Paid Onsite') && (
                <p>
                  Your reservation is approved and payment has been confirmed. Please arrive shortly
                  before your scheduled hour.
                </p>
              )}
              {match.status === 'Rejected' && (
                <p>
                  This booking request could not be approved. Please contact management or submit a
                  new time slot request.
                </p>
              )}
              {match.status === 'Cancelled' && (
                <p>
                  This reservation has been cancelled. Submit a new booking request if you would
                  like to reserve another hour.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm" onClick={() => onNavigate('/book')}>
                Book Another Time
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('/contact')}>
                Contact Management
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
