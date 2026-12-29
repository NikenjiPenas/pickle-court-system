/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  BookingDraft,
  CookiePreferences,
  PaymentMethod,
  PaymentStatus,
  Reservation,
  ReservationStatus,
  RoutePath,
  SystemSettings,
  ToastMessage,
} from './types';
import { buildSampleReservations, DEFAULT_SETTINGS } from './data/seed';
import { CustomerLayout } from './components/CustomerLayout';
import { CookieConsent } from './components/CookieConsent';
import { ToastContainer } from './components/ui';
import {
  AboutPage,
  ContactPage,
  CourtsPage,
  HomePage,
  PricingPage,
  PrivacyInfoPage,
} from './pages/CustomerPages';
import {
  BookCourtPage,
  BookingConfirmationPage,
  CheckBookingPage,
} from './pages/BookingFlowPages';
import {
  CookiePolicyPage,
  CookiePreferencesPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/LegalPages';
import { AdminLoginPage, AdminPortal } from './pages/AdminPortal';

const STORAGE_KEYS = {
  reservations: 'picklereserve_reservations_v1',
  settings: 'picklereserve_settings_v1',
  cookies: 'picklereserve_cookie_prefs_v1',
  adminAuth: 'picklereserve_admin_session_v1',
} as const;

const VALID_PATHS: RoutePath[] = [
  '/',
  '/about',
  '/courts',
  '/pricing',
  '/contact',
  '/book',
  '/booking-confirmation',
  '/check-booking',
  '/privacy',
  '/legal/privacy-policy',
  '/legal/terms',
  '/legal/cookie-policy',
  '/legal/cookie-preferences',
  '/admin/login',
  '/admin',
  '/admin/reservations',
  '/admin/payments',
  '/admin/schedule',
  '/admin/customers',
  '/admin/settings',
];

function readHashPath(): RoutePath {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  return VALID_PATHS.includes(raw as RoutePath) ? (raw as RoutePath) : '/';
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<RoutePath>(() => readHashPath());
  const [reservations, setReservations] = useState<Reservation[]>(() =>
    loadJson<Reservation[]>(STORAGE_KEYS.reservations, buildSampleReservations())
  );
  const [settings, setSettings] = useState<SystemSettings>(() => {
    const stored = loadJson<SystemSettings | null>(STORAGE_KEYS.settings, null);
    if (!stored) return DEFAULT_SETTINGS;
    // Preserve bundled asset URLs for courts
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      courts: DEFAULT_SETTINGS.courts.map((defCourt) => {
        const match = stored.courts?.find((c) => c.id === defCourt.id);
        return match ? { ...defCourt, ...match, imageUrl: defCourt.imageUrl } : defCourt;
      }),
    };
  });
  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences>(() =>
    loadJson<CookiePreferences>(STORAGE_KEYS.cookies, {
      decided: false,
      necessary: true,
      analytics: false,
      preferences: false,
    })
  );
  const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.adminAuth, false)
  );

  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | undefined>(undefined);
  const [lastSubmitted, setLastSubmitted] = useState<Reservation | null>(null);
  const [lookupPrefill, setLookupPrefill] = useState<{ reference: string; email: string } | null>(
    null
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reservations, JSON.stringify(reservations));
    } catch {
      // Ignore storage quota errors
    }
  }, [reservations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cookies, JSON.stringify(cookiePrefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [cookiePrefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.adminAuth, JSON.stringify(adminAuthenticated));
    } catch {
      // Ignore storage quota errors
    }
  }, [adminAuthenticated]);

  // Listen to browser hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setCurrentPath(readHashPath());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((path: RoutePath, draft?: BookingDraft) => {
    if (draft) {
      setBookingDraft(draft);
    } else if (path === '/book') {
      setBookingDraft(undefined);
    }
    if (window.location.hash !== `#${path}`) {
      window.location.hash = path;
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Handlers
  const handleSubmitReservation = (newReservation: Reservation) => {
    setReservations((prev) => [newReservation, ...prev]);
    setLastSubmitted(newReservation);
    addToast(
      'success',
      'Reservation submitted',
      `Reference ${newReservation.reference} is now in Processing status.`
    );
    navigate('/booking-confirmation');
  };

  const handleCheckStatus = (reference: string, email: string) => {
    setLookupPrefill({ reference, email });
    navigate('/check-booking');
  };

  const handleUpdateReservationStatus = (
    id: string,
    status: ReservationStatus,
    note?: string
  ) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              adminNote: note !== undefined ? note : r.adminNote,
              paymentStatus:
                status === 'Rejected' || status === 'Cancelled' ? 'Voided' : r.paymentStatus,
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );
    addToast('success', `Reservation ${status.toLowerCase()}`, 'Status updated in admin portal.');
  };

  const handleRecordPayment = (
    id: string,
    method: PaymentMethod,
    paymentStatus: PaymentStatus,
    reference?: string,
    note?: string
  ) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              paymentMethod: method,
              paymentStatus,
              paymentReference: reference ?? r.paymentReference,
              adminNote: note !== undefined ? note : r.adminNote,
              paidAt: new Date().toISOString(),
              verifiedBy: 'Admin',
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );
    addToast(
      'success',
      paymentStatus === 'Verified' ? 'GCash payment verified' : 'Onsite payment recorded',
      `Method: ${method}`
    );
  };

  const handleUpdateSettings = (next: SystemSettings) => {
    setSettings(next);
    addToast(
      'success',
      'System settings saved',
      'Updated rates, hours, and placeholders are now active.'
    );
  };

  const handleSaveCookiePrefs = (prefs: CookiePreferences) => {
    setCookiePrefs(prefs);
    addToast('info', 'Cookie preferences updated');
  };

  // Route rendering: Admin routes
  const isAdminRoute = currentPath.startsWith('/admin');
  if (currentPath === '/admin/login' || (isAdminRoute && !adminAuthenticated)) {
    return (
      <>
        <AdminLoginPage
          onLoginSuccess={() => {
            setAdminAuthenticated(true);
            addToast('success', 'Signed in', 'Welcome to PickleReserve Admin.');
            navigate('/admin');
          }}
          onNavigate={navigate}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (isAdminRoute && adminAuthenticated) {
    return (
      <>
        <AdminPortal
          currentPath={currentPath}
          onNavigate={navigate}
          onLogout={() => {
            setAdminAuthenticated(false);
            addToast('info', 'Signed out of Admin Portal');
            navigate('/');
          }}
          reservations={reservations}
          settings={settings}
          onUpdateReservationStatus={handleUpdateReservationStatus}
          onRecordPayment={handleRecordPayment}
          onUpdateSettings={handleUpdateSettings}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Customer website routes
  const renderCustomerPage = () => {
    switch (currentPath) {
      case '/':
        return <HomePage settings={settings} onNavigate={navigate} />;
      case '/about':
        return <AboutPage settings={settings} onNavigate={navigate} />;
      case '/courts':
        return <CourtsPage settings={settings} onNavigate={navigate} />;
      case '/pricing':
        return <PricingPage settings={settings} onNavigate={navigate} />;
      case '/contact':
        return <ContactPage settings={settings} onToast={addToast} />;
      case '/book':
        return (
          <BookCourtPage
            settings={settings}
            reservations={reservations}
            initialDraft={bookingDraft}
            onSubmitReservation={handleSubmitReservation}
            onNavigate={navigate}
            onToast={addToast}
          />
        );
      case '/booking-confirmation':
        return (
          <BookingConfirmationPage
            reservation={lastSubmitted}
            settings={settings}
            onCheckStatus={handleCheckStatus}
            onNavigate={navigate}
            onToast={addToast}
          />
        );
      case '/check-booking':
        return (
          <CheckBookingPage
            reservations={reservations}
            settings={settings}
            prefill={lookupPrefill}
            onNavigate={navigate}
          />
        );
      case '/privacy':
        return <PrivacyInfoPage settings={settings} onNavigate={navigate} />;
      case '/legal/privacy-policy':
        return <PrivacyPolicyPage onNavigate={navigate} settings={settings} />;
      case '/legal/terms':
        return <TermsPage onNavigate={navigate} settings={settings} />;
      case '/legal/cookie-policy':
        return <CookiePolicyPage onNavigate={navigate} settings={settings} />;
      case '/legal/cookie-preferences':
        return (
          <CookiePreferencesPage
            onNavigate={navigate}
            preferences={cookiePrefs}
            onSavePreferences={handleSaveCookiePrefs}
          />
        );
      default:
        return <HomePage settings={settings} onNavigate={navigate} />;
    }
  };

  return (
    <>
      <CustomerLayout
        currentPath={currentPath}
        onNavigate={navigate}
        settings={settings}
        onOpenCookieSettings={() => setCookieModalOpen(true)}
      >
        {renderCustomerPage()}
      </CustomerLayout>

      <CookieConsent
        preferences={cookiePrefs}
        modalOpen={cookieModalOpen}
        onOpenModal={() => setCookieModalOpen(true)}
        onCloseModal={() => setCookieModalOpen(false)}
        onSavePreferences={handleSaveCookiePrefs}
        onNavigate={navigate}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
