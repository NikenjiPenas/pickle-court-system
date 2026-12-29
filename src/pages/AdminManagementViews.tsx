import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Search,
  Users,
} from 'lucide-react';
import {
  CustomerSummary,
  PaymentMethod,
  PaymentStatus,
  Reservation,
  SystemSettings,
} from '../types';
import {
  addDays,
  formatCurrencyPHP,
  formatHourLabel,
  formatReadableDate,
  formatTimeRange,
  getManilaToday,
  getWeekDates,
} from '../lib/booking';
import {
  Button,
  EmptyState,
  FieldLabel,
  Modal,
  PaymentStatusBadge,
  ReservationStatusBadge,
  inputBaseClass,
} from '../components/ui';

/* -------------------------------------------------------------------------- */
/*                             PAYMENT MANAGEMENT                             */
/* -------------------------------------------------------------------------- */
export function AdminPaymentsView({
  reservations,
  settings,
  onRecordPayment,
  onSelectReservation,
}: {
  reservations: Reservation[];
  settings: SystemSettings;
  onRecordPayment: (
    id: string,
    method: PaymentMethod,
    paymentStatus: PaymentStatus,
    reference?: string,
    note?: string
  ) => void;
  onSelectReservation: (id: string) => void;
}) {
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [search, setSearch] = useState('');
  const [verifyTarget, setVerifyTarget] = useState<Reservation | null>(null);
  const [verifyMethod, setVerifyMethod] = useState<PaymentMethod>('GCash');
  const [verifyRef, setVerifyRef] = useState('');
  const [verifyNote, setVerifyNote] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations.filter((r) => {
      if (methodFilter !== 'all' && r.paymentMethod !== methodFilter) return false;
      if (statusFilter !== 'all' && r.paymentStatus !== statusFilter) return false;
      if (q) {
        const hay = `${r.reference} ${r.customerName} ${r.paymentReference ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reservations, methodFilter, statusFilter, search]);

  const openVerify = (r: Reservation, defaultMethod: PaymentMethod) => {
    setVerifyTarget(r);
    setVerifyMethod(defaultMethod);
    setVerifyRef(r.paymentReference ?? '');
    setVerifyNote(r.adminNote ?? '');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1E2421]">Payment Management</h1>
        <p className="text-sm text-[#555F59] mt-1">
          Manually verify GCash payments and record Onsite desk payments. Customer claims are never
          automatically marked verified.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#DCD9D0] rounded-[6px] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#555F59] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking or payment ref"
            aria-label="Search payments"
            className={`${inputBaseClass} pl-9`}
          />
        </div>
        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value as 'all' | PaymentMethod)}
          aria-label="Filter by payment method"
          className={inputBaseClass}
        >
          <option value="all">All Payment Methods</option>
          <option value="GCash">GCash</option>
          <option value="Onsite">Onsite</option>
          <option value="Pending Selection">Pending Selection</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | PaymentStatus)}
          aria-label="Filter by payment status"
          className={inputBaseClass}
        >
          <option value="all">All Payment Statuses</option>
          <option value="Pending Verification">Pending Verification</option>
          <option value="Unpaid">Unpaid</option>
          <option value="Verified">Verified</option>
          <option value="Paid Onsite">Paid Onsite</option>
          <option value="Voided">Voided</option>
        </select>
      </div>

      <div className="bg-white border border-[#DCD9D0] rounded-[6px] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<CreditCard className="w-8 h-8" />}
              title="No matching payment records"
              description="Adjust your search or payment filters to view records."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F5F0] border-b border-[#DCD9D0] text-xs font-semibold text-[#1E2421]">
                  <th className="py-3 px-4">Booking Ref</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Payment Ref</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE4]">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectReservation(r.id)}
                        className="text-[#143628] underline underline-offset-2 cursor-pointer"
                      >
                        {r.reference}
                      </button>
                    </td>
                    <td className="py-3 px-4 font-medium text-[#1E2421] whitespace-nowrap">
                      {r.customerName}
                    </td>
                    <td className="py-3 px-4 text-[#555F59] whitespace-nowrap">
                      {r.paymentMethod}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#555F59] whitespace-nowrap">
                      {r.paymentReference || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#1E2421] tabular-nums whitespace-nowrap">
                      {formatCurrencyPHP(r.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <PaymentStatusBadge status={r.paymentStatus} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {r.status !== 'Rejected' &&
                      r.status !== 'Cancelled' &&
                      r.paymentStatus !== 'Verified' &&
                      r.paymentStatus !== 'Paid Onsite' ? (
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openVerify(r, 'GCash')}
                          >
                            Verify GCash
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openVerify(r, 'Onsite')}
                          >
                            Record Onsite
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-[#555F59]">
                          {r.verifiedBy ? `By ${r.verifiedBy}` : 'No action needed'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Verification Dialog */}
      <Modal
        open={verifyTarget !== null}
        onClose={() => setVerifyTarget(null)}
        title={verifyMethod === 'GCash' ? 'Verify GCash Payment' : 'Record Onsite Payment'}
        description={
          verifyTarget
            ? `${verifyTarget.reference} · ${verifyTarget.customerName} · ${formatCurrencyPHP(
                verifyTarget.totalAmount
              )}`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setVerifyTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (!verifyTarget) return;
                onRecordPayment(
                  verifyTarget.id,
                  verifyMethod,
                  verifyMethod === 'GCash' ? 'Verified' : 'Paid Onsite',
                  verifyRef.trim() || (verifyMethod === 'Onsite' ? 'ONSITE-DESK' : undefined),
                  verifyNote.trim() || undefined
                );
                setVerifyTarget(null);
              }}
            >
              {verifyMethod === 'GCash' ? 'Confirm GCash Verification' : 'Save Onsite Payment'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-3.5 bg-[#F7F5F0] border border-[#DCD9D0] rounded-[4px] text-xs text-[#39423D]">
            Configured GCash account: {settings.gcashAccountName} · {settings.gcashAccountNumber}
          </div>
          <div>
            <FieldLabel htmlFor="verify-method">Payment Method</FieldLabel>
            <select
              id="verify-method"
              value={verifyMethod}
              onChange={(e) => setVerifyMethod(e.target.value as PaymentMethod)}
              className={inputBaseClass}
            >
              <option value="GCash">GCash</option>
              <option value="Onsite">Onsite</option>
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="verify-ref">
              {verifyMethod === 'GCash' ? 'GCash Reference Number' : 'Receipt / Desk Reference'}
            </FieldLabel>
            <input
              id="verify-ref"
              type="text"
              value={verifyRef}
              onChange={(e) => setVerifyRef(e.target.value)}
              placeholder={verifyMethod === 'GCash' ? 'Enter reference code' : 'Optional receipt #'}
              className={`${inputBaseClass} font-mono`}
            />
          </div>
          <div>
            <FieldLabel htmlFor="verify-note">Verification Note</FieldLabel>
            <textarea
              id="verify-note"
              rows={2}
              value={verifyNote}
              onChange={(e) => setVerifyNote(e.target.value)}
              placeholder="Optional note confirming receipt"
              className={inputBaseClass}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              COURT SCHEDULE                                */
/* -------------------------------------------------------------------------- */
export function AdminScheduleView({
  reservations,
  settings,
  onSelectReservation,
}: {
  reservations: Reservation[];
  settings: SystemSettings;
  onSelectReservation: (id: string) => void;
}) {
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [anchorDate, setAnchorDate] = useState<string>(getManilaToday());

  const hours = Array.from(
    { length: settings.closeHour - settings.openHour },
    (_, i) => settings.openHour + i
  );
  const weekDates = useMemo(() => getWeekDates(anchorDate), [anchorDate]);

  const activeBookings = reservations.filter(
    (r) => r.status === 'Approved' || r.status === 'Processing'
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E2421]">Court Schedule</h1>
          <p className="text-sm text-[#555F59] mt-1">
            Daily and weekly calendar views for Court 1 and Court 2 ({settings.timezone}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented control */}
          <div className="inline-flex p-1 bg-[#EFEDE7] border border-[#DCD9D0] rounded-[4px]">
            <button
              type="button"
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[3px] cursor-pointer ${
                viewMode === 'daily'
                  ? 'bg-white text-[#143628] shadow-sm'
                  : 'text-[#555F59] hover:text-[#1E2421]'
              }`}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => setViewMode('weekly')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[3px] cursor-pointer ${
                viewMode === 'weekly'
                  ? 'bg-white text-[#143628] shadow-sm'
                  : 'text-[#555F59] hover:text-[#1E2421]'
              }`}
            >
              Weekly
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAnchorDate(addDays(anchorDate, viewMode === 'daily' ? -1 : -7))}
              aria-label="Previous period"
              className="p-2 bg-white border border-[#DCD9D0] rounded-[4px] hover:bg-[#EFEDE7] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <Button variant="outline" size="sm" onClick={() => setAnchorDate(getManilaToday())}>
              Today
            </Button>
            <button
              type="button"
              onClick={() => setAnchorDate(addDays(anchorDate, viewMode === 'daily' ? 1 : 7))}
              aria-label="Next period"
              className="p-2 bg-white border border-[#DCD9D0] rounded-[4px] hover:bg-[#EFEDE7] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-5 text-xs text-[#555F59]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 bg-[#1F513D] rounded-[2px]" />
          Approved reservation
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 bg-[#F6EEDC] border border-[#C6A254] rounded-[2px]" />
          Processing (awaiting approval)
        </span>
        <span className="font-medium text-[#1E2421]">
          {viewMode === 'daily'
            ? formatReadableDate(anchorDate)
            : `${formatReadableDate(weekDates[0])} – ${formatReadableDate(weekDates[6])}`}
        </span>
      </div>

      {viewMode === 'daily' ? (
        <div className="bg-white border border-[#DCD9D0] rounded-[6px] overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-sm">
            <thead>
              <tr className="bg-[#F7F5F0] border-b border-[#DCD9D0] text-xs font-semibold text-[#1E2421]">
                <th className="py-3 px-4 w-32 text-left border-r border-[#ECEAE4]">Hour</th>
                {settings.courts.map((c) => (
                  <th key={c.id} className="py-3 px-4 text-left border-r border-[#ECEAE4] last:border-r-0">
                    {c.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE4]">
              {hours.map((h) => (
                <tr key={h}>
                  <td className="py-2.5 px-4 text-xs text-[#555F59] tabular-nums whitespace-nowrap border-r border-[#ECEAE4] bg-[#FAF9F6]">
                    {formatHourLabel(h)}
                  </td>
                  {settings.courts.map((court) => {
                    const slot = activeBookings.find(
                      (r) =>
                        r.date === anchorDate &&
                        r.courtId === court.id &&
                        h >= r.startHour &&
                        h < r.endHour
                    );
                    if (!slot) {
                      return (
                        <td
                          key={court.id}
                          className="py-2.5 px-4 text-xs text-[#9BA29D] border-r border-[#ECEAE4] last:border-r-0"
                        >
                          Open
                        </td>
                      );
                    }
                    const isStart = h === slot.startHour;
                    const isApproved = slot.status === 'Approved';
                    return (
                      <td
                        key={court.id}
                        className="p-1.5 border-r border-[#ECEAE4] last:border-r-0"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectReservation(slot.id)}
                          className={`w-full text-left px-3 py-1.5 rounded-[3px] text-xs cursor-pointer transition-opacity hover:opacity-90 ${
                            isApproved
                              ? 'bg-[#1F513D] text-white'
                              : 'bg-[#F6EEDC] text-[#6F4B0C] border border-[#C6A254]'
                          }`}
                        >
                          <span className="font-medium">{slot.customerName}</span>
                          {isStart && (
                            <span className="opacity-85 ml-2 tabular-nums">
                              {formatTimeRange(slot.startHour, slot.endHour, true)} · {slot.status}
                            </span>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDates.map((dateStr) => {
            const dayItems = activeBookings
              .filter((r) => r.date === dateStr)
              .sort((a, b) => a.startHour - b.startHour);
            const isToday = dateStr === getManilaToday();
            return (
              <div
                key={dateStr}
                className={`bg-white border rounded-[6px] p-3 flex flex-col gap-2 min-h-[180px] ${
                  isToday ? 'border-[#1F513D]' : 'border-[#DCD9D0]'
                }`}
              >
                <div className="pb-2 border-b border-[#ECEAE4]">
                  <p className="text-xs font-semibold text-[#1E2421]">
                    {formatReadableDate(dateStr).split(',')[0]}
                  </p>
                  <p className="text-[11px] text-[#555F59] tabular-nums">{dateStr}</p>
                </div>
                {dayItems.length === 0 ? (
                  <p className="text-xs text-[#9BA29D] py-4">No bookings</p>
                ) : (
                  dayItems.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectReservation(r.id)}
                      className={`text-left p-2 rounded-[3px] text-[11px] leading-snug cursor-pointer ${
                        r.status === 'Approved'
                          ? 'bg-[#1F513D] text-white'
                          : 'bg-[#F6EEDC] text-[#6F4B0C] border border-[#C6A254]'
                      }`}
                    >
                      <p className="font-semibold truncate">{r.customerName}</p>
                      <p className="opacity-90 tabular-nums">
                        {r.courtId === 'court-1' ? 'C1' : 'C2'} ·{' '}
                        {formatTimeRange(r.startHour, r.endHour, true)}
                      </p>
                      <p className="opacity-80">{r.status}</p>
                    </button>
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            CUSTOMER MANAGEMENT                             */
/* -------------------------------------------------------------------------- */
export function AdminCustomersView({
  reservations,
  settings,
  onSelectReservation,
}: {
  reservations: Reservation[];
  settings: SystemSettings;
  onSelectReservation: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  const customers = useMemo<CustomerSummary[]>(() => {
    const map = new Map<string, CustomerSummary>();
    reservations.forEach((r) => {
      const key = r.customerEmail.toLowerCase();
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          email: r.customerEmail,
          name: r.customerName,
          phone: r.customerPhone,
          totalReservations: 1,
          approvedCount: r.status === 'Approved' ? 1 : 0,
          processingCount: r.status === 'Processing' ? 1 : 0,
          totalApprovedAmount: r.status === 'Approved' ? r.totalAmount : 0,
          lastReservationDate: r.date,
          reservations: [r],
        });
      } else {
        existing.totalReservations += 1;
        if (r.status === 'Approved') {
          existing.approvedCount += 1;
          existing.totalApprovedAmount += r.totalAmount;
        }
        if (r.status === 'Processing') existing.processingCount += 1;
        if (r.date > existing.lastReservationDate) existing.lastReservationDate = r.date;
        existing.reservations.push(r);
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      b.lastReservationDate.localeCompare(a.lastReservationDate)
    );
  }, [reservations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const activeCustomer = customers.find((c) => c.email === selectedEmail) ?? null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1E2421]">Customer Management</h1>
        <p className="text-sm text-[#555F59] mt-1">
          Guest directory derived automatically from submitted reservations (no customer login
          accounts exist).
        </p>
      </div>

      <div className="bg-white border border-[#DCD9D0] rounded-[6px] p-4 max-w-md">
        <div className="relative">
          <Search className="w-4 h-4 text-[#555F59] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or mobile"
            aria-label="Search customers"
            className={`${inputBaseClass} pl-9`}
          />
        </div>
      </div>

      <div className="bg-white border border-[#DCD9D0] rounded-[6px] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users className="w-8 h-8" />}
              title="No matching customers"
              description="Try another name, email address, or contact number."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F5F0] border-b border-[#DCD9D0] text-xs font-semibold text-[#1E2421]">
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Contact Number</th>
                  <th className="py-3 px-4 text-right">Bookings</th>
                  <th className="py-3 px-4">Latest Date</th>
                  <th className="py-3 px-4 text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE4]">
                {filtered.map((c) => (
                  <tr key={c.email} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-4 font-medium text-[#1E2421] whitespace-nowrap">
                      {c.name}
                    </td>
                    <td className="py-3 px-4 text-[#555F59] whitespace-nowrap">{c.email}</td>
                    <td className="py-3 px-4 text-[#555F59] tabular-nums whitespace-nowrap">
                      {c.phone}
                    </td>
                    <td className="py-3 px-4 text-right font-medium tabular-nums whitespace-nowrap">
                      {c.totalReservations}
                    </td>
                    <td className="py-3 px-4 text-[#39423D] tabular-nums whitespace-nowrap">
                      {formatReadableDate(c.lastReservationDate)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedEmail(c.email)}
                      >
                        View History
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={activeCustomer !== null}
        onClose={() => setSelectedEmail(null)}
        title={activeCustomer?.name ?? 'Customer History'}
        description={
          activeCustomer
            ? `${activeCustomer.email} · ${activeCustomer.phone}`
            : undefined
        }
        maxWidth="max-w-2xl"
      >
        {activeCustomer && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 p-4 bg-[#F7F5F0] border border-[#DCD9D0] rounded-[4px] text-center tabular-nums">
              <div>
                <p className="text-xs text-[#555F59]">Total Bookings</p>
                <p className="text-lg font-bold text-[#1E2421]">
                  {activeCustomer.totalReservations}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#555F59]">Approved</p>
                <p className="text-lg font-bold text-[#174C35]">
                  {activeCustomer.approvedCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#555F59]">Approved Value</p>
                <p className="text-lg font-bold text-[#143628]">
                  {formatCurrencyPHP(activeCustomer.totalApprovedAmount)}
                </p>
              </div>
            </div>

            <ul className="divide-y divide-[#ECEAE4] border border-[#DCD9D0] rounded-[4px]">
              {activeCustomer.reservations.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEmail(null);
                      onSelectReservation(r.id);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#1E2421] tabular-nums">
                        {formatReadableDate(r.date)} · {formatTimeRange(r.startHour, r.endHour, true)}
                      </p>
                      <p className="text-xs text-[#555F59]">
                        <span className="font-mono">{r.reference}</span> ·{' '}
                        {settings.courts.find((ct) => ct.id === r.courtId)?.name} ·{' '}
                        {formatCurrencyPHP(r.totalAmount)}
                      </p>
                    </div>
                    <ReservationStatusBadge status={r.status} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              SYSTEM SETTINGS                               */
/* -------------------------------------------------------------------------- */
export function AdminSettingsView({
  settings,
  onUpdateSettings,
}: {
  settings: SystemSettings;
  onUpdateSettings: (next: SystemSettings) => void;
}) {
  const [draft, setDraft] = useState<SystemSettings>(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(draft);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E2421]">System Settings</h1>
          <p className="text-sm text-[#555F59] mt-1">
            Configure court descriptions, pricing, operating hours, contact placeholders, and GCash
            instructions. Changes immediately update the customer booking calculator.
          </p>
        </div>
        <Button type="submit">Save Settings</Button>
      </div>

      {/* Pricing & Hours */}
      <section className="bg-white border border-[#DCD9D0] rounded-[6px] p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#1E2421] pb-3 border-b border-[#ECEAE4]">
          Operating Hours & Pricing
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <FieldLabel htmlFor="set-day-rate">Daytime Rate (₱/hour)</FieldLabel>
            <input
              id="set-day-rate"
              type="number"
              min={0}
              value={draft.daytimeRate}
              onChange={(e) => setDraft({ ...draft, daytimeRate: Number(e.target.value) || 0 })}
              className={`${inputBaseClass} tabular-nums`}
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-eve-rate">Evening Rate (₱/hour)</FieldLabel>
            <input
              id="set-eve-rate"
              type="number"
              min={0}
              value={draft.eveningRate}
              onChange={(e) => setDraft({ ...draft, eveningRate: Number(e.target.value) || 0 })}
              className={`${inputBaseClass} tabular-nums`}
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-tz">Timezone</FieldLabel>
            <input
              id="set-tz"
              type="text"
              value={draft.timezone}
              onChange={(e) => setDraft({ ...draft, timezone: e.target.value })}
              className={inputBaseClass}
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-open">Open Hour (24h format)</FieldLabel>
            <input
              id="set-open"
              type="number"
              min={0}
              max={23}
              value={draft.openHour}
              onChange={(e) => setDraft({ ...draft, openHour: Number(e.target.value) })}
              className={`${inputBaseClass} tabular-nums`}
            />
            <p className="text-[11px] text-[#555F59] mt-1">Current: {formatHourLabel(draft.openHour)}</p>
          </div>
          <div>
            <FieldLabel htmlFor="set-close">Close Hour (24+ = next day)</FieldLabel>
            <input
              id="set-close"
              type="number"
              min={draft.openHour + 1}
              max={30}
              value={draft.closeHour}
              onChange={(e) => setDraft({ ...draft, closeHour: Number(e.target.value) })}
              className={`${inputBaseClass} tabular-nums`}
            />
            <p className="text-[11px] text-[#555F59] mt-1">Current: {formatHourLabel(draft.closeHour)}</p>
          </div>
          <div>
            <FieldLabel htmlFor="set-eve-start">Evening Rate Starts (24h)</FieldLabel>
            <input
              id="set-eve-start"
              type="number"
              min={draft.openHour}
              max={23}
              value={draft.eveningStartHour}
              onChange={(e) => setDraft({ ...draft, eveningStartHour: Number(e.target.value) })}
              className={`${inputBaseClass} tabular-nums`}
            />
            <p className="text-[11px] text-[#555F59] mt-1">
              Current: {formatHourLabel(draft.eveningStartHour)}
            </p>
          </div>
        </div>
      </section>

      {/* Courts */}
      <section className="bg-white border border-[#DCD9D0] rounded-[6px] p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#1E2421] pb-3 border-b border-[#ECEAE4]">
          Court Information
        </h2>
        <div className="space-y-5">
          {draft.courts.map((court, idx) => (
            <div
              key={court.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-4 pb-4 border-b border-[#ECEAE4] last:border-b-0 last:pb-0"
            >
              <div className="sm:col-span-4">
                <FieldLabel htmlFor={`court-name-${court.id}`}>Court Name</FieldLabel>
                <input
                  id={`court-name-${court.id}`}
                  type="text"
                  value={court.name}
                  onChange={(e) => {
                    const updated = [...draft.courts];
                    updated[idx] = { ...court, name: e.target.value };
                    setDraft({ ...draft, courts: updated });
                  }}
                  className={inputBaseClass}
                />
              </div>
              <div className="sm:col-span-3">
                <FieldLabel htmlFor={`court-status-${court.id}`}>Status</FieldLabel>
                <select
                  id={`court-status-${court.id}`}
                  value={court.status}
                  onChange={(e) => {
                    const updated = [...draft.courts];
                    updated[idx] = {
                      ...court,
                      status: e.target.value as 'Active' | 'Maintenance',
                    };
                    setDraft({ ...draft, courts: updated });
                  }}
                  className={inputBaseClass}
                >
                  <option value="Active">Active</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div className="sm:col-span-5">
                <FieldLabel htmlFor={`court-desc-${court.id}`}>Description</FieldLabel>
                <input
                  id={`court-desc-${court.id}`}
                  type="text"
                  value={court.shortDescription}
                  onChange={(e) => {
                    const updated = [...draft.courts];
                    updated[idx] = { ...court, shortDescription: e.target.value };
                    setDraft({ ...draft, courts: updated });
                  }}
                  className={inputBaseClass}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* GCash Payment Instructions */}
      <section className="bg-white border border-[#DCD9D0] rounded-[6px] p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#1E2421] pb-3 border-b border-[#ECEAE4]">
          GCash & Onsite Payment Instructions
        </h2>
        <p className="text-xs text-[#555F59]">
          Account details are intentionally configurable placeholders. Do not hardcode live payment
          numbers in template code.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="set-gcash-name">GCash Account Name</FieldLabel>
            <input
              id="set-gcash-name"
              type="text"
              value={draft.gcashAccountName}
              onChange={(e) => setDraft({ ...draft, gcashAccountName: e.target.value })}
              className={inputBaseClass}
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-gcash-num">GCash Mobile Number</FieldLabel>
            <input
              id="set-gcash-num"
              type="text"
              value={draft.gcashAccountNumber}
              onChange={(e) => setDraft({ ...draft, gcashAccountNumber: e.target.value })}
              className={inputBaseClass}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="set-gcash-instr">GCash Instructions</FieldLabel>
            <textarea
              id="set-gcash-instr"
              rows={3}
              value={draft.gcashInstructions}
              onChange={(e) => setDraft({ ...draft, gcashInstructions: e.target.value })}
              className={inputBaseClass}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="set-onsite-instr">Onsite Payment Instructions</FieldLabel>
            <textarea
              id="set-onsite-instr"
              rows={2}
              value={draft.onsiteInstructions}
              onChange={(e) => setDraft({ ...draft, onsiteInstructions: e.target.value })}
              className={inputBaseClass}
            />
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="bg-white border border-[#DCD9D0] rounded-[6px] p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#1E2421] pb-3 border-b border-[#ECEAE4]">
          Contact Information & General
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="set-club-name">System / Club Name</FieldLabel>
            <input
              id="set-club-name"
              type="text"
              value={draft.clubName}
              onChange={(e) => setDraft({ ...draft, clubName: e.target.value })}
              className={inputBaseClass}
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-email">Public Contact Email</FieldLabel>
            <input
              id="set-email"
              type="text"
              value={draft.contactEmail}
              onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
              className={inputBaseClass}
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-mobile">Public Mobile Number</FieldLabel>
            <input
              id="set-mobile"
              type="text"
              value={draft.contactMobile}
              onChange={(e) => setDraft({ ...draft, contactMobile: e.target.value })}
              className={inputBaseClass}
            />
          </div>
          <div>
            <FieldLabel htmlFor="set-address">Venue Address</FieldLabel>
            <input
              id="set-address"
              type="text"
              value={draft.clubAddress}
              onChange={(e) => setDraft({ ...draft, clubAddress: e.target.value })}
              className={inputBaseClass}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" size="lg">
          Save System Settings
        </Button>
      </div>
    </form>
  );
}
