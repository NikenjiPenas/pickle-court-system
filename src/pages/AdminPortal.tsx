import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Search,
  Settings,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  PaymentMethod,
  PaymentStatus,
  Reservation,
  ReservationStatus,
  RoutePath,
  SystemSettings,
} from '../types';
import {
  formatCurrencyPHP,
  formatHourLabel,
  formatLongDate,
  formatReadableDate,
  formatTimeRange,
  getManilaToday,
} from '../lib/booking';
import {
  BrandMark,
  Button,
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Modal,
  Pagination,
  PaymentStatusBadge,
  ReservationStatusBadge,
  SampleDataNotice,
  inputBaseClass,
} from '../components/ui';
import {
  AdminCustomersView,
  AdminPaymentsView,
  AdminScheduleView,
  AdminSettingsView,
} from './AdminManagementViews';

/* -------------------------------------------------------------------------- */
/*                               ADMIN LOGIN                                  */
/* -------------------------------------------------------------------------- */
export function AdminLoginPage({
  onLoginSuccess,
  onNavigate,
}: {
  onLoginSuccess: () => void;
  onNavigate: (path: RoutePath) => void;
}) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Please enter your administrator email or mobile number.');
      return;
    }
    if (!password || password.length < 4) {
      setError('Please enter a valid password (at least 4 characters).');
      return;
    }
    setError('');
    onLoginSuccess();
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <BrandMark className="w-9 h-9" />
          <h1 className="text-2xl font-bold text-[#143628]">PickleReserve Admin</h1>
          <p className="text-sm text-[#555F59]">
            Restricted access for club administrators only. Customers do not need accounts.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-[#DCD9D0] rounded-[6px] p-6 sm:p-8 space-y-5"
        >
          <div>
            <FieldLabel htmlFor="admin-id" required>
              Email or Mobile Number
            </FieldLabel>
            <input
              id="admin-id"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setError('');
              }}
              placeholder="admin@club.example"
              className={inputBaseClass}
            />
          </div>

          <div>
            <FieldLabel htmlFor="admin-password" required>
              Password
            </FieldLabel>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Enter password"
                className={`${inputBaseClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#555F59] hover:text-[#1E2421] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 bg-[#F7E4E2] border border-[#E3B8B3] rounded-[4px] text-xs text-[#84251E]"
            >
              {error}
            </div>
          )}

          <Button type="submit" size="lg" className="w-full">
            Sign In to Admin Portal
          </Button>

          <div className="pt-3 border-t border-[#ECEAE4] text-xs text-[#555F59] leading-relaxed">
            <p className="font-medium text-[#1E2421] mb-1">UI Preview Access</p>
            <p>
              Enter any email/mobile and a password of 4+ characters to open the dashboard. Server
              session authentication is enforced in the Flask/PostgreSQL backend.
            </p>
          </div>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-sm text-[#555F59] hover:text-[#143628] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Customer Website
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                         ADMIN RESERVATION DETAILS                          */
/* -------------------------------------------------------------------------- */
export function ReservationDetailsModal({
  reservation,
  settings,
  onClose,
  onUpdateStatus,
  onRecordPayment,
}: {
  reservation: Reservation | null;
  settings: SystemSettings;
  onClose: () => void;
  onUpdateStatus: (id: string, status: ReservationStatus, note?: string) => void;
  onRecordPayment: (
    id: string,
    method: PaymentMethod,
    paymentStatus: PaymentStatus,
    reference?: string,
    note?: string
  ) => void;
}) {
  const [adminNote, setAdminNote] = useState(reservation?.adminNote ?? '');
  const [confirmAction, setConfirmAction] = useState<ReservationStatus | null>(null);

  if (!reservation) return null;
  const courtName =
    settings.courts.find((c) => c.id === reservation.courtId)?.name ?? 'Court';

  return (
    <>
      <Modal
        open={Boolean(reservation)}
        onClose={onClose}
        title={`Reservation ${reservation.reference}`}
        description={
          reservation.isSampleData
            ? 'Sample design record · Previewing admin detail layout'
            : 'Guest booking submission record'
        }
        maxWidth="max-w-2xl"
        footer={
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              {reservation.status === 'Processing' && (
                <>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setConfirmAction('Rejected')}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setConfirmAction('Approved')}
                  >
                    Approve Reservation
                  </Button>
                </>
              )}
              {reservation.status === 'Approved' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmAction('Cancelled')}
                >
                  Cancel Reservation
                </Button>
              )}
            </div>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2.5 pb-4 border-b border-[#ECEAE4]">
            <ReservationStatusBadge status={reservation.status} />
            <PaymentStatusBadge status={reservation.paymentStatus} />
            <span className="text-xs text-[#555F59] ml-auto">
              Submitted {new Date(reservation.createdAt).toLocaleString('en-PH')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[#555F59]">Customer Information</h3>
              <dl className="space-y-1.5">
                <div>
                  <dt className="text-xs text-[#555F59]">Full Name</dt>
                  <dd className="font-medium text-[#1E2421]">{reservation.customerName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#555F59]">Email</dt>
                  <dd className="text-[#1E2421]">{reservation.customerEmail}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#555F59]">Contact Number</dt>
                  <dd className="text-[#1E2421] tabular-nums">{reservation.customerPhone}</dd>
                </div>
              </dl>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[#555F59]">Schedule</h3>
              <dl className="space-y-1.5">
                <div>
                  <dt className="text-xs text-[#555F59]">Court</dt>
                  <dd className="font-medium text-[#1E2421]">{courtName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#555F59]">Date</dt>
                  <dd className="text-[#1E2421]">{formatLongDate(reservation.date)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#555F59]">Time ({settings.timezone})</dt>
                  <dd className="text-[#1E2421] tabular-nums">
                    {formatTimeRange(reservation.startHour, reservation.endHour)} (
                    {reservation.durationHours} {reservation.durationHours === 1 ? 'hr' : 'hrs'})
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="p-4 bg-[#F7F5F0] border border-[#DCD9D0] rounded-[4px] space-y-2 text-sm tabular-nums">
            <h3 className="text-xs font-semibold text-[#555F59] mb-2">Pricing Breakdown</h3>
            <div className="flex justify-between">
              <span className="text-[#555F59]">
                Daytime ({reservation.daytimeHours} hr × {formatCurrencyPHP(settings.daytimeRate)})
              </span>
              <span>{formatCurrencyPHP(reservation.daytimeSubtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#555F59]">
                Evening ({reservation.eveningHours} hr × {formatCurrencyPHP(settings.eveningRate)})
              </span>
              <span>{formatCurrencyPHP(reservation.eveningSubtotal)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#DCD9D0] font-bold text-[#143628]">
              <span>Total Amount</span>
              <span>{formatCurrencyPHP(reservation.totalAmount)}</span>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="text-xs font-semibold text-[#555F59]">Payment Verification</h3>
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 border border-[#DCD9D0] rounded-[4px]">
              <div>
                <p className="font-medium text-[#1E2421]">
                  Method: {reservation.paymentMethod}
                </p>
                <p className="text-xs text-[#555F59] tabular-nums">
                  Reference: {reservation.paymentReference || 'Not provided'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {reservation.paymentStatus !== 'Verified' &&
                  reservation.status !== 'Rejected' &&
                  reservation.status !== 'Cancelled' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        onRecordPayment(
                          reservation.id,
                          'GCash',
                          'Verified',
                          reservation.paymentReference || 'ADMIN-GCASH-VERIFIED',
                          adminNote
                        )
                      }
                    >
                      Verify GCash
                    </Button>
                  )}
                {reservation.paymentStatus !== 'Paid Onsite' &&
                  reservation.status !== 'Rejected' &&
                  reservation.status !== 'Cancelled' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        onRecordPayment(
                          reservation.id,
                          'Onsite',
                          'Paid Onsite',
                          'ONSITE-DESK',
                          adminNote
                        )
                      }
                    >
                      Mark Paid Onsite
                    </Button>
                  )}
              </div>
            </div>
          </div>

          {reservation.notes && (
            <div className="text-sm">
              <p className="text-xs font-semibold text-[#555F59] mb-1">Guest Note</p>
              <p className="text-[#39423D] p-3 bg-[#FAF9F6] border border-[#ECEAE4] rounded-[4px]">
                {reservation.notes}
              </p>
            </div>
          )}

          <div>
            <FieldLabel htmlFor="detail-admin-note">Administrator Note</FieldLabel>
            <textarea
              id="detail-admin-note"
              rows={2}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Optional internal note for approval, rejection, or payment verification"
              className={inputBaseClass}
            />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction) {
            onUpdateStatus(reservation.id, confirmAction, adminNote);
          }
        }}
        title={
          confirmAction === 'Approved'
            ? 'Approve Reservation'
            : confirmAction === 'Rejected'
            ? 'Reject Reservation'
            : 'Cancel Reservation'
        }
        message={`Change status of ${reservation.reference} (${reservation.customerName}) to ${confirmAction}?`}
        confirmLabel={confirmAction === 'Approved' ? 'Approve' : confirmAction ?? 'Confirm'}
        confirmVariant={confirmAction === 'Approved' ? 'primary' : 'danger'}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                               ADMIN PORTAL                                 */
/* -------------------------------------------------------------------------- */
interface AdminPortalProps {
  currentPath: RoutePath;
  onNavigate: (path: RoutePath) => void;
  onLogout: () => void;
  reservations: Reservation[];
  settings: SystemSettings;
  onUpdateReservationStatus: (id: string, status: ReservationStatus, note?: string) => void;
  onRecordPayment: (
    id: string,
    method: PaymentMethod,
    paymentStatus: PaymentStatus,
    reference?: string,
    note?: string
  ) => void;
  onUpdateSettings: (next: SystemSettings) => void;
}

const SIDEBAR_ITEMS: Array<{
  label: string;
  path: RoutePath;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Reservations', path: '/admin/reservations', icon: ListChecks },
  { label: 'Payments', path: '/admin/payments', icon: CreditCard },
  { label: 'Court Schedule', path: '/admin/schedule', icon: CalendarClock },
  { label: 'Customers', path: '/admin/customers', icon: Users },
  { label: 'System Settings', path: '/admin/settings', icon: Settings },
];

export function AdminPortal({
  currentPath,
  onNavigate,
  onLogout,
  reservations,
  settings,
  onUpdateReservationStatus,
  onRecordPayment,
  onUpdateSettings,
}: AdminPortalProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedReservationId, setSelectedReservationId] = useState<string | null>(null);

  const selectedReservation = useMemo(
    () => reservations.find((r) => r.id === selectedReservationId) ?? null,
    [reservations, selectedReservationId]
  );

  const activeNav =
    SIDEBAR_ITEMS.find((i) => i.path === currentPath) ?? SIDEBAR_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E2421] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#143628] text-[#F7F5F0] sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-white/12">
          <BrandMark className="w-6 h-6 shrink-0" />
          <span
            className="text-base font-bold tracking-tight text-white whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {settings.clubName}
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Admin navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => onNavigate(item.path)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[4px] text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1F513D] text-white'
                    : 'text-[#D0DBD4] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/12 space-y-1">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-[4px] text-xs text-[#D0DBD4] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Customer Website</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-[4px] text-xs text-[#E7F0CF] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#143628]/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] bg-[#143628] text-[#F7F5F0] flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/12">
              <div className="flex items-center gap-2">
                <BrandMark className="w-6 h-6" />
                <span className="text-base font-bold text-white">{settings.clubName}</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="p-1.5 text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setSidebarOpen(false);
                      onNavigate(item.path);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[4px] text-sm font-medium ${
                      active
                        ? 'bg-[#1F513D] text-white'
                        : 'text-[#D0DBD4] hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/12 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  onNavigate('/');
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs text-[#D0DBD4]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Customer Website</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs text-[#E7F0CF]"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#DCD9D0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-[4px] border border-[#C6C2B6] text-[#1E2421] hover:bg-[#EFEDE7]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-[#555F59] hidden sm:inline">Admin</span>
              <span className="text-[#C6C2B6] hidden sm:inline">/</span>
              <span className="font-semibold text-[#1E2421] truncate">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-xs text-[#555F59]">{settings.timezone}</span>
            <Button variant="outline" size="sm" onClick={() => onNavigate('/book')}>
              Open Booking Page
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto space-y-6">
          <SampleDataNotice onBookClick={() => onNavigate('/book')} />

          {currentPath === '/admin' && (
            <AdminDashboardView
              reservations={reservations}
              settings={settings}
              onSelectReservation={setSelectedReservationId}
              onNavigate={onNavigate}
            />
          )}

          {currentPath === '/admin/reservations' && (
            <AdminReservationsView
              reservations={reservations}
              settings={settings}
              onSelectReservation={setSelectedReservationId}
              onUpdateStatus={onUpdateReservationStatus}
            />
          )}

          {currentPath === '/admin/payments' && (
            <AdminPaymentsView
              reservations={reservations}
              settings={settings}
              onRecordPayment={onRecordPayment}
              onSelectReservation={setSelectedReservationId}
            />
          )}

          {currentPath === '/admin/schedule' && (
            <AdminScheduleView
              reservations={reservations}
              settings={settings}
              onSelectReservation={setSelectedReservationId}
            />
          )}

          {currentPath === '/admin/customers' && (
            <AdminCustomersView
              reservations={reservations}
              settings={settings}
              onSelectReservation={setSelectedReservationId}
            />
          )}

          {currentPath === '/admin/settings' && (
            <AdminSettingsView settings={settings} onUpdateSettings={onUpdateSettings} />
          )}
        </main>
      </div>

      <ReservationDetailsModal
        reservation={selectedReservation}
        settings={settings}
        onClose={() => setSelectedReservationId(null)}
        onUpdateStatus={onUpdateReservationStatus}
        onRecordPayment={onRecordPayment}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              ADMIN DASHBOARD                               */
/* -------------------------------------------------------------------------- */
function AdminDashboardView({
  reservations,
  settings,
  onSelectReservation,
  onNavigate,
}: {
  reservations: Reservation[];
  settings: SystemSettings;
  onSelectReservation: (id: string) => void;
  onNavigate: (path: RoutePath) => void;
}) {
  const today = getManilaToday();
  const processingCount = reservations.filter((r) => r.status === 'Processing').length;
  const approvedCount = reservations.filter((r) => r.status === 'Approved').length;
  const todayReservations = reservations.filter(
    (r) => r.date === today && (r.status === 'Approved' || r.status === 'Processing')
  );
  const pendingPayments = reservations.filter(
    (r) =>
      r.paymentStatus === 'Pending Verification' &&
      r.status !== 'Rejected' &&
      r.status !== 'Cancelled'
  ).length;

  const upcoming = reservations
    .filter((r) => r.date >= today && (r.status === 'Approved' || r.status === 'Processing'))
    .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour)
    .slice(0, 6);

  const recentActivity = [...reservations]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  const operatingSpan = settings.closeHour - settings.openHour;
  const timelineHours = Array.from({ length: operatingSpan }, (_, i) => settings.openHour + i);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E2421]">Dashboard Overview</h1>
          <p className="text-sm text-[#555F59] mt-1">
            Today is {formatLongDate(today)} ({settings.timezone})
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => onNavigate('/admin/reservations')}>
          Review Reservations
        </Button>
      </div>

      {/* Overview KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Awaiting Processing', value: processingCount, note: 'Need admin review', action: () => onNavigate('/admin/reservations') },
          { label: 'Approved Reservations', value: approvedCount, note: 'Active scheduled bookings', action: () => onNavigate('/admin/reservations') },
          { label: 'Reservations Today', value: todayReservations.length, note: 'Court 1 & Court 2', action: () => onNavigate('/admin/schedule') },
          { label: 'Payment Verification Tasks', value: pendingPayments, note: 'Manual GCash checks', action: () => onNavigate('/admin/payments') },
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={card.action}
            className="text-left bg-white border border-[#DCD9D0] rounded-[6px] p-5 hover:border-[#1F513D] transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-[#555F59]">{card.label}</p>
            <p className="text-3xl font-bold text-[#143628] mt-2 tabular-nums">{card.value}</p>
            <p className="text-xs text-[#555F59] mt-1">{card.note}</p>
          </button>
        ))}
      </div>

      {/* Today's Court Utilization Timeline */}
      <section className="bg-white border border-[#DCD9D0] rounded-[6px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#1E2421]">
              Today's Court Schedule ({formatReadableDate(today)})
            </h2>
            <p className="text-xs text-[#555F59] mt-0.5">
              Operating window: 7:00 AM – 2:00 AM (+1). Click any booked block to view details.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#555F59]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#1F513D] rounded-[2px]" />
              Approved
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#F6EEDC] border border-[#C6A254] rounded-[2px]" />
              Processing
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="min-w-[780px] space-y-3">
            {/* Hour axis */}
            <div className="grid grid-cols-[88px_1fr] gap-2 items-center text-[10px] text-[#555F59] tabular-nums">
              <div />
              <div className="grid" style={{ gridTemplateColumns: `repeat(${operatingSpan}, minmax(0, 1fr))` }}>
                {timelineHours.map((h) => (
                  <div key={h} className="text-left pl-0.5 truncate">
                    {h % 2 === 1 ? formatHourLabel(h, true).replace(' (+1)', '') : ''}
                  </div>
                ))}
              </div>
            </div>

            {settings.courts.map((court) => {
              const items = todayReservations.filter((r) => r.courtId === court.id);
              return (
                <div key={court.id} className="grid grid-cols-[88px_1fr] gap-2 items-center">
                  <div className="text-sm font-medium text-[#1E2421]">{court.name}</div>
                  <div className="relative h-10 bg-[#FAF9F6] border border-[#DCD9D0] rounded-[4px] overflow-hidden">
                    {/* vertical hour lines */}
                    <div
                      className="absolute inset-0 grid pointer-events-none"
                      style={{ gridTemplateColumns: `repeat(${operatingSpan}, minmax(0, 1fr))` }}
                    >
                      {timelineHours.map((h) => (
                        <div key={h} className="border-r border-[#ECEAE4] last:border-r-0" />
                      ))}
                    </div>

                    {items.map((r) => {
                      const leftPct = ((r.startHour - settings.openHour) / operatingSpan) * 100;
                      const widthPct = (r.durationHours / operatingSpan) * 100;
                      const isApproved = r.status === 'Approved';
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => onSelectReservation(r.id)}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                          title={`${r.customerName} (${formatTimeRange(r.startHour, r.endHour, true)}) — ${r.status}`}
                          className={`absolute top-1 bottom-1 px-2 text-left text-[11px] font-medium rounded-[3px] truncate transition-opacity hover:opacity-90 cursor-pointer ${
                            isApproved
                              ? 'bg-[#1F513D] text-white'
                              : 'bg-[#F6EEDC] text-[#6F4B0C] border border-[#C6A254]'
                          }`}
                        >
                          {r.customerName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Upcoming Schedule & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#DCD9D0] rounded-[6px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DCD9D0] flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1E2421]">Upcoming Reservations</h2>
            <button
              type="button"
              onClick={() => onNavigate('/admin/schedule')}
              className="text-xs font-medium text-[#1F513D] hover:underline cursor-pointer"
            >
              View full calendar
            </button>
          </div>
          {upcoming.length === 0 ? (
            <div className="p-6 text-sm text-[#555F59]">No upcoming active reservations.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAF9F6] border-b border-[#ECEAE4] text-xs text-[#555F59]">
                    <th className="py-2.5 px-4 font-medium">Customer</th>
                    <th className="py-2.5 px-4 font-medium">Court</th>
                    <th className="py-2.5 px-4 font-medium">Schedule</th>
                    <th className="py-2.5 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEAE4]">
                  {upcoming.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => onSelectReservation(r.id)}
                      className="hover:bg-[#F7F5F0] cursor-pointer"
                    >
                      <td className="py-3 px-4 font-medium text-[#1E2421] whitespace-nowrap">
                        {r.customerName}
                      </td>
                      <td className="py-3 px-4 text-[#555F59] whitespace-nowrap">
                        {settings.courts.find((c) => c.id === r.courtId)?.name}
                      </td>
                      <td className="py-3 px-4 text-[#39423D] whitespace-nowrap tabular-nums">
                        {formatReadableDate(r.date)} · {formatTimeRange(r.startHour, r.endHour, true)}
                      </td>
                      <td className="py-3 px-4">
                        <ReservationStatusBadge status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-[#DCD9D0] rounded-[6px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DCD9D0]">
            <h2 className="text-base font-semibold text-[#1E2421]">Recent Activity</h2>
          </div>
          <ul className="divide-y divide-[#ECEAE4]">
            {recentActivity.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => onSelectReservation(r.id)}
                  className="w-full text-left px-5 py-3.5 hover:bg-[#F7F5F0] flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1E2421] truncate">
                      {r.customerName} ·{' '}
                      <span className="font-mono text-xs text-[#555F59]">{r.reference}</span>
                    </p>
                    <p className="text-xs text-[#555F59] mt-0.5 tabular-nums">
                      {formatCurrencyPHP(r.totalAmount)} · {r.paymentStatus}
                    </p>
                  </div>
                  <ReservationStatusBadge status={r.status} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                         RESERVATION MANAGEMENT                             */
/* -------------------------------------------------------------------------- */
function AdminReservationsView({
  reservations,
  settings,
  onSelectReservation,
  onUpdateStatus,
}: {
  reservations: Reservation[];
  settings: SystemSettings;
  onSelectReservation: (id: string) => void;
  onUpdateStatus: (id: string, status: ReservationStatus, note?: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [courtFilter, setCourtFilter] = useState<'all' | 'court-1' | 'court-2'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>('all');
  const [page, setPage] = useState(1);
  const [quickConfirm, setQuickConfirm] = useState<{
    id: string;
    reference: string;
    status: ReservationStatus;
  } | null>(null);

  const pageSize = 7;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations
      .filter((r) => {
        if (courtFilter !== 'all' && r.courtId !== courtFilter) return false;
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (dateFilter && r.date !== dateFilter) return false;
        if (q) {
          const hay = `${r.reference} ${r.customerName} ${r.customerEmail} ${r.customerPhone}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [reservations, search, dateFilter, courtFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1E2421]">Reservation Management</h1>
        <p className="text-sm text-[#555F59] mt-1">
          Review, approve, reject, or cancel reservation requests across Court 1 and Court 2.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#DCD9D0] rounded-[6px] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#555F59] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search reference or name"
            aria-label="Search reservations"
            className={`${inputBaseClass} pl-9`}
          />
        </div>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by date"
          className={inputBaseClass}
        />
        <select
          value={courtFilter}
          onChange={(e) => {
            setCourtFilter(e.target.value as 'all' | 'court-1' | 'court-2');
            setPage(1);
          }}
          aria-label="Filter by court"
          className={inputBaseClass}
        >
          <option value="all">All Courts</option>
          <option value="court-1">Court 1</option>
          <option value="court-2">Court 2</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'all' | ReservationStatus);
            setPage(1);
          }}
          aria-label="Filter by status"
          className={inputBaseClass}
        >
          <option value="all">All Statuses</option>
          <option value="Processing">Processing</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#DCD9D0] rounded-[6px] overflow-hidden">
        {paged.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ListChecks className="w-8 h-8" />}
              title="No matching reservations"
              description="Try clearing your search or adjusting the date, court, or status filter."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setDateFilter('');
                    setCourtFilter('all');
                    setStatusFilter('all');
                  }}
                >
                  Reset Filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F5F0] border-b border-[#DCD9D0] text-xs font-semibold text-[#1E2421]">
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Court</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE4]">
                {paged.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-4 font-mono text-xs text-[#143628] whitespace-nowrap">
                      {r.reference}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#1E2421] whitespace-nowrap">
                      {r.customerName}
                    </td>
                    <td className="py-3 px-4 text-[#555F59] whitespace-nowrap">
                      {settings.courts.find((c) => c.id === r.courtId)?.name}
                    </td>
                    <td className="py-3 px-4 text-[#39423D] whitespace-nowrap tabular-nums">
                      {formatReadableDate(r.date)} · {formatTimeRange(r.startHour, r.endHour, true)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#1E2421] whitespace-nowrap tabular-nums">
                      {formatCurrencyPHP(r.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <PaymentStatusBadge status={r.paymentStatus} />
                    </td>
                    <td className="py-3 px-4">
                      <ReservationStatusBadge status={r.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onSelectReservation(r.id)}
                        >
                          View
                        </Button>
                        {r.status === 'Processing' && (
                          <>
                            <button
                              type="button"
                              aria-label={`Approve ${r.reference}`}
                              title="Approve"
                              onClick={() =>
                                setQuickConfirm({
                                  id: r.id,
                                  reference: r.reference,
                                  status: 'Approved',
                                })
                              }
                              className="p-1.5 text-[#174C35] hover:bg-[#E2EEE7] rounded-[4px] cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Reject ${r.reference}`}
                              title="Reject"
                              onClick={() =>
                                setQuickConfirm({
                                  id: r.id,
                                  reference: r.reference,
                                  status: 'Rejected',
                                })
                              }
                              className="p-1.5 text-[#84251E] hover:bg-[#F7E4E2] rounded-[4px] cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={filtered.length}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={quickConfirm !== null}
        onClose={() => setQuickConfirm(null)}
        onConfirm={() => {
          if (quickConfirm) {
            onUpdateStatus(quickConfirm.id, quickConfirm.status);
          }
        }}
        title={`${quickConfirm?.status ?? ''} Reservation`}
        message={`Confirm changing status of ${quickConfirm?.reference ?? ''} to ${quickConfirm?.status ?? ''}?`}
        confirmLabel={quickConfirm?.status ?? 'Confirm'}
        confirmVariant={quickConfirm?.status === 'Approved' ? 'primary' : 'danger'}
      />
    </div>
  );
}
