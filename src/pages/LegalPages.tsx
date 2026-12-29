import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CookiePreferences, RoutePath, SystemSettings } from '../types';
import { Button } from '../components/ui';

interface LegalPageProps {
  onNavigate: (path: RoutePath) => void;
  settings: SystemSettings;
}

function LegalShell({
  activePath,
  onNavigate,
  title,
  subtitle,
  children,
}: {
  activePath: RoutePath;
  onNavigate: (path: RoutePath) => void;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const links: Array<{ label: string; path: RoutePath }> = [
    { label: 'Privacy Information', path: '/privacy' },
    { label: 'Privacy Policy', path: '/legal/privacy-policy' },
    { label: 'Terms and Conditions', path: '/legal/terms' },
    { label: 'Cookie Policy', path: '/legal/cookie-policy' },
    { label: 'Cookie Preferences', path: '/legal/cookie-preferences' },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24">
          <p className="text-xs font-medium text-[#555F59] mb-3">Legal & Policies</p>
          <nav className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-1 pb-2 lg:pb-0 border-b lg:border-b-0 border-[#DCD9D0]">
            {links.map((l) => {
              const active = l.path === activePath;
              return (
                <button
                  key={l.path}
                  type="button"
                  onClick={() => onNavigate(l.path)}
                  className={`text-left px-3 py-2 text-sm rounded-[4px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#E7F0CF] text-[#143628] font-medium'
                      : 'text-[#555F59] hover:text-[#143628] hover:bg-[#EFEDE7]'
                  }`}
                >
                  {l.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <article className="lg:col-span-9 bg-white border border-[#DCD9D0] rounded-[6px] p-6 sm:p-10">
          <header className="pb-6 mb-8 border-b border-[#ECEAE4]">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1E2421]">{title}</h1>
            <p className="text-sm text-[#555F59] mt-2">{subtitle}</p>
          </header>
          <div className="space-y-7 text-sm sm:text-[15px] text-[#39423D] leading-relaxed max-w-[70ch]">
            {children}
          </div>
        </article>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage({ onNavigate, settings }: LegalPageProps) {
  return (
    <LegalShell
      activePath="/legal/privacy-policy"
      onNavigate={onNavigate}
      title="Privacy Policy"
      subtitle="Effective Date: [Insert Effective Date] · Applies to guest reservations on PickleReserve."
    >
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-[#1E2421]">1. Information We Collect</h2>
        <p>
          When you submit a reservation request or contact inquiry without creating an account,
          PickleReserve collects only the details required to process your booking:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Full name</li>
          <li>Email address (used for booking lookup verification and updates)</li>
          <li>Contact mobile number</li>
          <li>Reservation court, date, time, and optional booking notes</li>
          <li>Payment method and manual payment reference submitted for verification</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-[#1E2421]">2. How Information Is Used</h2>
        <p>
          Information is used solely to review and manage court availability, calculate applicable
          hourly rates, verify GCash or onsite payments, respond to inquiries, and authenticate
          lookup requests on the Check My Booking page.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-[#1E2421]">3. Access Verification & Protection</h2>
        <p>
          Reservation records are never publicly listed. Customers must provide both their exact
          Booking Reference and matching Email Address before any reservation details are displayed.
          Administrative tools are restricted to authorized administrators only.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-[#1E2421]">4. Data Retention & Inquiries</h2>
        <p>
          Reservation records are retained in accordance with club operational and accounting
          requirements ([Insert Retention Period]). To request updates or deletion of personal
          information, reach out via {settings.contactEmail} or {settings.contactMobile}.
        </p>
      </section>
    </LegalShell>
  );
}

export function TermsPage({ onNavigate, settings }: LegalPageProps) {
  return (
    <LegalShell
      activePath="/legal/terms"
      onNavigate={onNavigate}
      title="Terms and Conditions"
      subtitle="Effective Date: [Insert Effective Date] · Booking rules for Court 1 and Court 2."
    >
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-[#1E2421]">1. Reservation Requests & Approval</h2>
        <p>
          All guest reservations submitted through {settings.clubName} initially enter a{' '}
          <strong>Processing</strong> status. Submitting the booking form does not constitute
          automatic confirmation or approval. Club administrators review each request before
          changing the status to Approved or Rejected.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-[#1E2421]">2. Operating Hours & Duration Rules</h2>
        <p>
          Reservations are accepted Monday through Sunday from 7:00 AM to 2:00 AM the following day
          ({settings.timezone} timezone). Bookings are strictly in full-hour increments with a
          minimum duration of 1 hour. Half-hour bookings are not supported.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-[#1E2421]">3. Pricing Structure</h2>
        <p>
          Standard daytime rate (7:00 AM – before 6:00 PM) is ₱{settings.daytimeRate}/hour. Evening
          and late-night rate (6:00 PM – 2:00 AM) is ₱{settings.eveningRate}/hour. Reservations that
          cross the 6:00 PM boundary use split pricing based on the applicable rate for each hour.
          Final pricing and availability are validated server-side upon submission.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-[#1E2421]">4. Payment Verification</h2>
        <p>
          No payment is collected prior to submitting a booking request. Accepted methods are GCash
          and Onsite payment. GCash payment claims require manual verification by an administrator.
          Onsite payments are recorded manually at the desk.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-[#1E2421]">5. Cancellations & Rescheduling</h2>
        <p>
          Cancellation and rescheduling rules are managed by club administration ([Insert Notice
          Window Policy]). Contact management directly via {settings.contactEmail} for assistance.
        </p>
      </section>
    </LegalShell>
  );
}

export function CookiePolicyPage({ onNavigate }: LegalPageProps) {
  return (
    <LegalShell
      activePath="/legal/cookie-policy"
      onNavigate={onNavigate}
      title="Cookie Policy"
      subtitle="Effective Date: [Insert Effective Date] · Transparent overview of cookies and local storage."
    >
      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-[#1E2421]">1. What Cookies We Use</h2>
        <p>
          PickleReserve uses strictly necessary cookies and browser storage to operate reliably.
          No third-party advertising or tracking providers are configured or active.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[#1E2421]">2. Cookie Categories</h2>
        <div className="border border-[#DCD9D0] rounded-[4px] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F7F5F0] border-b border-[#DCD9D0] text-xs font-semibold text-[#1E2421]">
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Purpose</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE4]">
              <tr>
                <td className="py-3 px-4 font-medium text-[#1E2421] whitespace-nowrap">Necessary</td>
                <td className="py-3 px-4 text-[#555F59]">
                  Session handling, CSRF protection, admin login state, and cookie preference storage.
                </td>
                <td className="py-3 px-4 text-[#174C35] whitespace-nowrap">Always active</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-[#1E2421] whitespace-nowrap">Preferences</td>
                <td className="py-3 px-4 text-[#555F59]">
                  Remembers optional interface view choices such as default schedule layout.
                </td>
                <td className="py-3 px-4 text-[#555F59] whitespace-nowrap">Opt-in only</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-[#1E2421] whitespace-nowrap">Optional Analytics</td>
                <td className="py-3 px-4 text-[#555F59]">
                  Placeholder category for future first-party operational metrics if enabled.
                </td>
                <td className="py-3 px-4 text-[#555F59] whitespace-nowrap">Opt-in only</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[#1E2421]">3. Managing Your Choices</h2>
        <p>
          You can update or withdraw consent for optional categories at any time using the Cookie
          Preferences page or the Cookie Preferences link in the footer.
        </p>
        <Button variant="outline" size="sm" onClick={() => onNavigate('/legal/cookie-preferences')}>
          Open Cookie Preferences
        </Button>
      </section>
    </LegalShell>
  );
}

export function CookiePreferencesPage({
  onNavigate,
  preferences,
  onSavePreferences,
}: {
  onNavigate: (path: RoutePath) => void;
  preferences: CookiePreferences;
  onSavePreferences: (prefs: CookiePreferences) => void;
}) {
  const [analytics, setAnalytics] = useState(preferences.analytics);
  const [prefCookies, setPrefCookies] = useState(preferences.preferences);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setAnalytics(preferences.analytics);
    setPrefCookies(preferences.preferences);
  }, [preferences]);

  const handleSave = () => {
    onSavePreferences({
      decided: true,
      necessary: true,
      analytics,
      preferences: prefCookies,
      updatedAt: new Date().toISOString(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <LegalShell
      activePath="/legal/cookie-preferences"
      onNavigate={onNavigate}
      title="Cookie Preferences"
      subtitle="Manage how PickleReserve stores cookies and local preferences on this browser."
    >
      <div className="space-y-5">
        <div className="p-5 bg-[#FAF9F6] border border-[#DCD9D0] rounded-[4px] flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#1E2421]">Necessary Cookies</h2>
            <p className="text-sm text-[#555F59] mt-1">
              Essential for page security, form protection, administrator login, and retaining
              your consent choices. Cannot be turned off.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#174C35] whitespace-nowrap shrink-0 pt-1">
            Always enabled
          </span>
        </div>

        <div className="p-5 bg-white border border-[#DCD9D0] rounded-[4px] flex items-start justify-between gap-4">
          <div>
            <label htmlFor="page-pref-cookies" className="text-base font-semibold text-[#1E2421] cursor-pointer">
              Preference Cookies
            </label>
            <p className="text-sm text-[#555F59] mt-1">
              Stores optional display choices such as your preferred court schedule tab.
            </p>
          </div>
          <input
            id="page-pref-cookies"
            type="checkbox"
            checked={prefCookies}
            onChange={(e) => setPrefCookies(e.target.checked)}
            className="w-5 h-5 mt-1 accent-[#1F513D] cursor-pointer shrink-0"
          />
        </div>

        <div className="p-5 bg-white border border-[#DCD9D0] rounded-[4px] flex items-start justify-between gap-4">
          <div>
            <label htmlFor="page-analytics-cookies" className="text-base font-semibold text-[#1E2421] cursor-pointer">
              Optional Analytics Cookies
            </label>
            <p className="text-sm text-[#555F59] mt-1">
              Disabled by default. No third-party analytics or marketing scripts are active.
            </p>
          </div>
          <input
            id="page-analytics-cookies"
            type="checkbox"
            checked={analytics}
            onChange={(e) => setAnalytics(e.target.checked)}
            className="w-5 h-5 mt-1 accent-[#1F513D] cursor-pointer shrink-0"
          />
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={handleSave}>
            Save Preferences
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setAnalytics(false);
              setPrefCookies(false);
              onSavePreferences({
                decided: true,
                necessary: true,
                analytics: false,
                preferences: false,
                updatedAt: new Date().toISOString(),
              });
              setSavedNotice(true);
              window.setTimeout(() => setSavedNotice(false), 3000);
            }}
          >
            Reject Optional
          </Button>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#174C35]">
              <CheckCircle2 className="w-4 h-4" />
              Preferences saved
            </span>
          )}
        </div>
      </div>
    </LegalShell>
  );
}
