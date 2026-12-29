import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RoutePath, SystemSettings } from '../types';
import { BrandMark, Button } from './ui';
import { formatHourLabel } from '../lib/booking';

interface CustomerLayoutProps {
  currentPath: RoutePath;
  onNavigate: (path: RoutePath) => void;
  settings: SystemSettings;
  onOpenCookieSettings: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ label: string; path: RoutePath }> = [
  { label: 'Courts', path: '/courts' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Check Booking', path: '/check-booking' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export function CustomerLayout({
  currentPath,
  onNavigate,
  settings,
  onOpenCookieSettings,
  children,
}: CustomerLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (path: RoutePath) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#1E2421]">
      {/* Top Navigation Bar — 3-zone contract */}
      <header className="sticky top-0 z-40 bg-[#F7F5F0]/95 backdrop-blur-sm border-b border-[#DCD9D0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => handleLink('/')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#143628] whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <BrandMark className="w-6 h-6 shrink-0" />
            <span>{settings.clubName}</span>
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            className="hidden md:flex items-center gap-7"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleLink(item.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#143628] border-[#1F513D]'
                      : 'text-[#555F59] border-transparent hover:text-[#143628] hover:border-[#C6C2B6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA on desktop + menu toggle on mobile */}
          <div className="flex items-center gap-3 shrink-0">
            <Button
              size="sm"
              className="hidden sm:inline-flex px-4 py-2 text-sm min-h-[40px]"
              onClick={() => handleLink('/book')}
            >
              Book a Court
            </Button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[4px] border border-[#C6C2B6] text-[#1E2421] hover:bg-[#EFEDE7] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#DCD9D0] bg-[#FFFFFF] px-4 py-4 space-y-1"
          >
            <button
              type="button"
              onClick={() => handleLink('/')}
              className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-[4px] ${
                currentPath === '/' ? 'bg-[#EFEDE7] text-[#143628]' : 'text-[#1E2421] hover:bg-[#F7F5F0]'
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleLink(item.path)}
                className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-[4px] ${
                  currentPath === item.path
                    ? 'bg-[#EFEDE7] text-[#143628]'
                    : 'text-[#1E2421] hover:bg-[#F7F5F0]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-3 mt-2 border-t border-[#ECEAE4] flex flex-col gap-2">
              <Button className="w-full" onClick={() => handleLink('/book')}>
                Book a Court
              </Button>
              <button
                type="button"
                onClick={() => handleLink('/privacy')}
                className="w-full text-left px-3 py-2 text-xs text-[#555F59] hover:text-[#143628]"
              >
                Privacy Information
              </button>
              <button
                type="button"
                onClick={() => handleLink('/admin/login')}
                className="w-full text-left px-3 py-2 text-xs text-[#555F59] hover:text-[#143628]"
              >
                Administrator Login
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#143628] text-[#F7F5F0] mt-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <BrandMark className="w-6 h-6 shrink-0" />
                <span
                  className="text-lg font-bold tracking-tight text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {settings.clubName}
                </span>
              </div>
              <p className="text-sm text-[#D7DFDA] leading-relaxed max-w-xs">
                Online pickleball court reservation system for Court 1 and Court 2.
                Submit guest booking requests and check reservation status anytime.
              </p>
              <div className="text-xs text-[#B8C5BD] space-y-1 pt-1">
                <p>
                  Operating hours: {formatHourLabel(settings.openHour)} –{' '}
                  {formatHourLabel(settings.closeHour)}
                </p>
                <p>Monday through Sunday · {settings.timezone}</p>
              </div>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-sm font-semibold text-white mb-4">Navigation</h3>
              <ul className="space-y-2.5 text-sm text-[#D7DFDA]">
                <li>
                  <button type="button" onClick={() => handleLink('/')} className="hover:text-white cursor-pointer">
                    Home
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/courts')} className="hover:text-white cursor-pointer">
                    Courts
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/pricing')} className="hover:text-white cursor-pointer">
                    Pricing
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/book')} className="hover:text-white cursor-pointer">
                    Book a Court
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/check-booking')} className="hover:text-white cursor-pointer">
                    Check My Booking
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-sm font-semibold text-white mb-4">Club & Legal</h3>
              <ul className="space-y-2.5 text-sm text-[#D7DFDA]">
                <li>
                  <button type="button" onClick={() => handleLink('/about')} className="hover:text-white cursor-pointer">
                    About PickleReserve
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/contact')} className="hover:text-white cursor-pointer">
                    Contact
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/privacy')} className="hover:text-white cursor-pointer">
                    Privacy Information
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/legal/privacy-policy')} className="hover:text-white cursor-pointer">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/legal/terms')} className="hover:text-white cursor-pointer">
                    Terms and Conditions
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('/legal/cookie-policy')} className="hover:text-white cursor-pointer">
                    Cookie Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenCookieSettings}
                    className="hover:text-white cursor-pointer"
                  >
                    Cookie Preferences
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-white mb-4">Contact</h3>
              <div className="space-y-2 text-sm text-[#D7DFDA]">
                <p>{settings.contactEmail}</p>
                <p>{settings.contactMobile}</p>
                <p>{settings.clubAddress}</p>
              </div>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => handleLink('/admin/login')}
                  className="text-xs text-[#CBE38E] hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Administrator Login
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#B8C5BD]">
            <p>© {new Date().getFullYear()} {settings.clubName}. All rights reserved.</p>
            <p>All times shown in {settings.timezone} timezone · Full-hour bookings only</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
