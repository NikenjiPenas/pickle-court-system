import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { BookingDraft, RoutePath, SystemSettings } from '../types';
import {
  calculatePriceBreakdown,
  formatCurrencyPHP,
  formatHourLabel,
  isValidEmail,
} from '../lib/booking';
import { ASSET_IMAGES } from '../data/seed';
import { Button, FieldLabel, ImageWithFallback, inputBaseClass } from '../components/ui';

interface PageCommonProps {
  settings: SystemSettings;
  onNavigate: (path: RoutePath, draft?: BookingDraft) => void;
}

/* -------------------------------------------------------------------------- */
/*                                 HOME PAGE                                  */
/* -------------------------------------------------------------------------- */
export function HomePage({ settings, onNavigate }: PageCommonProps) {
  const examples = [
    { start: 17, end: 19, label: '5:00 PM – 7:00 PM' },
    { start: 16, end: 20, label: '4:00 PM – 8:00 PM' },
    { start: 20, end: 22, label: '8:00 PM – 10:00 PM' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#143628] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={ASSET_IMAGES.heroCourt}
            alt="Outdoor deep forest green pickleball court at late afternoon"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#143628]/95 via-[#143628]/78 to-[#143628]/35" />
        </div>

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs sm:text-sm font-medium text-[#CBE38E] tracking-wide">
              Court 1 & Court 2 · Open Daily 7:00 AM – 2:00 AM ({settings.timezone})
            </p>
            <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white">
              Find Your Time on Court.
            </h1>
            <p className="text-base sm:text-lg text-[#E3EAE6] leading-relaxed max-w-xl">
              Check open full-hour schedules, preview exact daytime and evening rates, and submit
              a guest court reservation request without creating an account.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onNavigate('/book')}
                className="font-semibold"
              >
                Book a Court
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => onNavigate('/courts')}
                className="border-white/50 text-white hover:bg-white/10 hover:border-white"
              >
                Explore Our Courts
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Operating & Booking Rules Strip */}
      <section className="bg-white border-b border-[#DCD9D0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#555F59]">Courts Available</p>
            <p className="text-base font-semibold text-[#1E2421] mt-1">Court 1 & Court 2</p>
          </div>
          <div>
            <p className="text-xs text-[#555F59]">Daily Operating Hours</p>
            <p className="text-base font-semibold text-[#1E2421] mt-1 tabular-nums">
              {formatHourLabel(settings.openHour, true)} – {formatHourLabel(settings.closeHour, true)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#555F59]">Daytime Rate (Before 6 PM)</p>
            <p className="text-base font-semibold text-[#1E2421] mt-1 tabular-nums">
              {formatCurrencyPHP(settings.daytimeRate)} / hour
            </p>
          </div>
          <div>
            <p className="text-xs text-[#555F59]">Evening Rate (6 PM – 2 AM)</p>
            <p className="text-base font-semibold text-[#1E2421] mt-1 tabular-nums">
              {formatCurrencyPHP(settings.eveningRate)} / hour
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courts */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E2421]">Our Courts</h2>
            <p className="text-sm sm:text-base text-[#555F59] mt-2 max-w-xl">
              Reserve either dedicated pickleball court in full-hour increments, including sessions
              that extend past midnight.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/courts')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1F513D] hover:text-[#143628] whitespace-nowrap cursor-pointer"
          >
            View court details
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {settings.courts.map((court) => (
            <article
              key={court.id}
              className="bg-white border border-[#DCD9D0] rounded-[6px] overflow-hidden flex flex-col"
            >
              <ImageWithFallback
                src={court.imageUrl}
                alt={`${court.name} pickleball playing surface`}
                containerClassName="aspect-[4/3] w-full"
              />
              <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xl font-bold text-[#1E2421]">{court.name}</h3>
                    <span className="text-xs font-medium text-[#555F59]">
                      {court.status === 'Active' ? 'Open for requests' : 'Unavailable'}
                    </span>
                  </div>
                  <p className="text-sm text-[#555F59] mt-2 leading-relaxed">
                    {court.shortDescription}
                  </p>
                  <p className="text-xs text-[#555F59] mt-3 tabular-nums">
                    Full-hour minimum · {formatCurrencyPHP(settings.daytimeRate)}/hr day ·{' '}
                    {formatCurrencyPHP(settings.eveningRate)}/hr evening
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onNavigate('/book', { courtId: court.id })}
                  >
                    Reserve {court.name}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onNavigate('/courts')}>
                    Details
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-[#DCD9D0] py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E2421]">How It Works</h2>
            <p className="text-sm sm:text-base text-[#555F59] mt-2">
              Guest booking keeps reservations straightforward. No account creation is required.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                num: '01.',
                title: 'Choose date, court, and time',
                desc: 'Pick any open full-hour window between 7:00 AM and 2:00 AM on Court 1 or Court 2.',
              },
              {
                num: '02.',
                title: 'Enter guest details',
                desc: 'Provide your full name, email address, and mobile number. No registration needed.',
              },
              {
                num: '03.',
                title: 'Receive a booking reference',
                desc: 'Your request enters Processing status immediately. No upfront online charge is collected.',
              },
              {
                num: '04.',
                title: 'Admin review & verification',
                desc: 'Management reviews availability, verifies GCash or onsite payment, and updates your status.',
              },
            ].map((step) => (
              <div key={step.num} className="pt-5 border-t border-[#143628]/25">
                <p
                  className="text-sm font-semibold text-[#1F513D] tabular-nums mb-2"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {step.num}
                </p>
                <h3 className="text-base font-semibold text-[#1E2421] mb-2">{step.title}</h3>
                <p className="text-sm text-[#555F59] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E2421]">Simple Hourly Rates</h2>
            <p className="text-sm sm:text-base text-[#555F59] leading-relaxed">
              Rates apply per hour based on the schedule period. Reservations that cross the 6:00 PM
              boundary automatically split the charge by hour.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={() => onNavigate('/book')}>
                Check Availability
              </Button>
              <Button variant="outline" onClick={() => onNavigate('/pricing')}>
                Full Pricing Details
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#DCD9D0] rounded-[6px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F5F0] border-b border-[#DCD9D0] text-xs font-semibold text-[#1E2421]">
                    <th className="py-3.5 px-5">Schedule</th>
                    <th className="py-3.5 px-5 text-right">Hourly Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEAE4] text-sm">
                  <tr>
                    <td className="py-3.5 px-5 text-[#1E2421]">
                      7:00 AM – Before 6:00 PM (Daytime)
                    </td>
                    <td className="py-3.5 px-5 text-right font-semibold text-[#143628] tabular-nums">
                      {formatCurrencyPHP(settings.daytimeRate)}/hour
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-5 text-[#1E2421]">
                      6:00 PM – 2:00 AM (Evening)
                    </td>
                    <td className="py-3.5 px-5 text-right font-semibold text-[#143628] tabular-nums">
                      {formatCurrencyPHP(settings.eveningRate)}/hour
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="px-5 py-4 bg-[#FAF9F6] border-t border-[#DCD9D0]">
              <p className="text-xs font-medium text-[#555F59] mb-2.5">Sample calculations</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm tabular-nums">
                {examples.map((ex) => {
                  const b = calculatePriceBreakdown(ex.start, ex.end, settings);
                  return (
                    <div key={ex.label} className="pt-2 border-t border-[#DCD9D0] sm:border-t-0 sm:pt-0">
                      <p className="text-xs text-[#555F59]">{ex.label}</p>
                      <p className="font-semibold text-[#1E2421]">{formatCurrencyPHP(b.totalAmount)}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operating Hours & Contact Strip */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-[#EFEDE7] border border-[#DCD9D0] rounded-[6px] p-7 sm:p-9">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[#143628]">
              <Clock className="w-4 h-4" />
              <h2 className="text-lg font-semibold">Operating Hours</h2>
            </div>
            <p className="text-sm text-[#39423D] tabular-nums">
              Monday – Sunday · {formatHourLabel(settings.openHour)} to{' '}
              {formatHourLabel(settings.closeHour)}
            </p>
            <p className="text-xs text-[#555F59]">
              All schedules follow {settings.timezone} time. Full-hour increments only (1-hour
              minimum).
            </p>
          </div>
          <div className="space-y-2.5 md:border-l md:border-[#DCD9D0] md:pl-8">
            <h2 className="text-lg font-semibold text-[#143628]">Contact & Assistance</h2>
            <div className="space-y-1 text-sm text-[#39423D]">
              <p>{settings.contactEmail}</p>
              <p>{settings.contactMobile}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1F513D] hover:text-[#143628] pt-1 cursor-pointer"
            >
              Go to Contact page
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 ABOUT PAGE                                 */
/* -------------------------------------------------------------------------- */
export function AboutPage({ settings, onNavigate }: PageCommonProps) {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium text-[#1F513D]">About {settings.clubName}</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1E2421] leading-tight">
            Straightforward court scheduling for players and management.
          </h1>
          <p className="text-[15px] text-[#39423D] leading-relaxed">
            {settings.clubName} is an online pickleball court reservation and management system
            designed to keep scheduling accurate and accessible for everyone playing on Court 1 and
            Court 2.
          </p>
          <p className="text-[15px] text-[#39423D] leading-relaxed">
            Players can check open full-hour time slots, review exact daytime and evening rates,
            and submit a reservation request as a guest — without creating an account or managing
            extra passwords.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Button onClick={() => onNavigate('/book')}>Book a Court</Button>
            <Button variant="outline" onClick={() => onNavigate('/check-booking')}>
              Check My Booking
            </Button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <ImageWithFallback
            src={ASSET_IMAGES.aboutDetail}
            alt="Two pickleball paddles and a perforated ball resting on a timber court bench"
            containerClassName="aspect-[4/3] w-full rounded-[6px] border border-[#DCD9D0]"
          />
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-[#DCD9D0]">
        <div>
          <h2 className="text-lg font-semibold text-[#1E2421] mb-2">Purpose & Mission</h2>
          <p className="text-sm text-[#555F59] leading-relaxed">
            Replace manual message threads with a clear reservation record where court availability,
            split pricing, and review status are always visible to both guests and administrators.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#1E2421] mb-2">Guest-First Booking</h2>
          <p className="text-sm text-[#555F59] leading-relaxed">
            Every booking receives a unique reference code. Return to Check My Booking with your
            reference and email address to review status updates without exposing other players'
            information.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#1E2421] mb-2">Manual Verification</h2>
          <p className="text-sm text-[#555F59] leading-relaxed">
            Submissions enter Processing status for administrator review. GCash transfers are
            verified manually and onsite payments are recorded directly by club staff.
          </p>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                COURTS PAGE                                 */
/* -------------------------------------------------------------------------- */
export function CourtsPage({ settings, onNavigate }: PageCommonProps) {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#1F513D] mb-2">Available Courts</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1E2421]">Court 1 & Court 2</h1>
        <p className="text-[15px] text-[#555F59] mt-3 leading-relaxed">
          Two courts are currently available for full-hour reservations from{' '}
          {formatHourLabel(settings.openHour)} to {formatHourLabel(settings.closeHour)} (
          {settings.timezone}).
        </p>
      </div>

      <div className="space-y-8">
        {settings.courts.map((court, idx) => (
          <article
            key={court.id}
            className="bg-white border border-[#DCD9D0] rounded-[6px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
              <ImageWithFallback
                src={court.imageUrl}
                alt={`${court.name} pickleball court`}
                containerClassName="h-full min-h-[260px] lg:min-h-[340px] w-full"
              />
            </div>
            <div className={`lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-6 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4 border-b border-[#ECEAE4] pb-4">
                  <h2 className="text-2xl font-bold text-[#1E2421]">{court.name}</h2>
                  <span className="text-xs font-medium text-[#174C35]">
                    {court.status === 'Active' ? 'Accepting reservations' : 'Maintenance'}
                  </span>
                </div>
                <p className="text-[15px] text-[#39423D] leading-relaxed">
                  {court.shortDescription}
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm tabular-nums">
                  <div>
                    <dt className="text-xs text-[#555F59]">Operating Hours</dt>
                    <dd className="font-medium text-[#1E2421] mt-0.5">
                      {formatHourLabel(settings.openHour, true)} –{' '}
                      {formatHourLabel(settings.closeHour, true)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#555F59]">Booking Increment</dt>
                    <dd className="font-medium text-[#1E2421] mt-0.5">Full hours (1 hr min.)</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#555F59]">Daytime Rate</dt>
                    <dd className="font-medium text-[#1E2421] mt-0.5">
                      {formatCurrencyPHP(settings.daytimeRate)}/hour
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#555F59]">Evening Rate</dt>
                    <dd className="font-medium text-[#1E2421] mt-0.5">
                      {formatCurrencyPHP(settings.eveningRate)}/hour
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  disabled={court.status !== 'Active'}
                  onClick={() => onNavigate('/book', { courtId: court.id })}
                >
                  Book {court.name}
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button variant="outline" onClick={() => onNavigate('/pricing')}>
                  View Pricing
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                PRICING PAGE                                */
/* -------------------------------------------------------------------------- */
export function PricingPage({ settings, onNavigate }: PageCommonProps) {
  const [previewStart, setPreviewStart] = useState(17);
  const [previewEnd, setPreviewEnd] = useState(19);

  const preview = calculatePriceBreakdown(previewStart, previewEnd, settings);
  const requiredExamples = [
    { label: '5 PM – 7 PM', start: 17, end: 19, detail: '1 hr daytime + 1 hr evening' },
    { label: '4 PM – 8 PM', start: 16, end: 20, detail: '2 hrs daytime + 2 hrs evening' },
    { label: '8 PM – 10 PM', start: 20, end: 22, detail: '2 hrs evening' },
  ];

  const startOptions = Array.from({ length: settings.closeHour - settings.openHour }, (_, i) => settings.openHour + i);
  const endOptions = Array.from({ length: settings.closeHour - previewStart }, (_, i) => previewStart + 1 + i);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#1F513D] mb-2">Court Rates</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1E2421]">Pricing</h1>
        <p className="text-[15px] text-[#555F59] mt-3 leading-relaxed">
          All bookings are charged per full hour using the applicable schedule rate. Reservations
          that cross from daytime into evening automatically apply split pricing for each hour.
        </p>
      </div>

      {/* Main Rate Table */}
      <div className="bg-white border border-[#DCD9D0] rounded-[6px] overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F7F5F0] border-b border-[#DCD9D0] text-xs font-semibold text-[#1E2421]">
              <th className="py-4 px-6">Schedule</th>
              <th className="py-4 px-6 hidden sm:table-cell">Period</th>
              <th className="py-4 px-6 text-right">Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECEAE4] text-sm sm:text-base">
            <tr>
              <td className="py-4 px-6 font-medium text-[#1E2421]">7:00 AM – Before 6:00 PM</td>
              <td className="py-4 px-6 text-[#555F59] hidden sm:table-cell">Daytime rate</td>
              <td className="py-4 px-6 text-right font-bold text-[#143628] tabular-nums">
                {formatCurrencyPHP(settings.daytimeRate)}/hour
              </td>
            </tr>
            <tr>
              <td className="py-4 px-6 font-medium text-[#1E2421]">6:00 PM – 2:00 AM</td>
              <td className="py-4 px-6 text-[#555F59] hidden sm:table-cell">Evening & late-night rate</td>
              <td className="py-4 px-6 text-right font-bold text-[#143628] tabular-nums">
                {formatCurrencyPHP(settings.eveningRate)}/hour
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Required Split Pricing Examples */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#1E2421]">Pricing Examples</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {requiredExamples.map((ex) => {
            const b = calculatePriceBreakdown(ex.start, ex.end, settings);
            return (
              <div key={ex.label} className="bg-white border border-[#DCD9D0] rounded-[6px] p-6 space-y-3">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#ECEAE4] pb-3">
                  <span className="text-base font-semibold text-[#1E2421] tabular-nums">
                    {ex.label}
                  </span>
                  <span className="text-xl font-bold text-[#143628] tabular-nums">
                    {formatCurrencyPHP(b.totalAmount)}
                  </span>
                </div>
                <p className="text-xs text-[#555F59]">{ex.detail}</p>
                <ul className="space-y-1 text-xs text-[#39423D] tabular-nums">
                  {b.daytimeHours > 0 && (
                    <li className="flex justify-between">
                      <span>
                        {b.daytimeHours} {b.daytimeHours === 1 ? 'hr' : 'hrs'} ×{' '}
                        {formatCurrencyPHP(settings.daytimeRate)}
                      </span>
                      <span>{formatCurrencyPHP(b.daytimeSubtotal)}</span>
                    </li>
                  )}
                  {b.eveningHours > 0 && (
                    <li className="flex justify-between">
                      <span>
                        {b.eveningHours} {b.eveningHours === 1 ? 'hr' : 'hrs'} ×{' '}
                        {formatCurrencyPHP(settings.eveningRate)}
                      </span>
                      <span>{formatCurrencyPHP(b.eveningSubtotal)}</span>
                    </li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Rate Estimator */}
      <section className="bg-[#EFEDE7] border border-[#DCD9D0] rounded-[6px] p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-xl font-bold text-[#1E2421]">Estimate a Time Window</h2>
            <p className="text-sm text-[#555F59]">
              Preview how split pricing applies to any full-hour duration, including bookings past
              midnight. Final pricing is verified by the server when submitting a request.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <FieldLabel htmlFor="calc-start">Start Time</FieldLabel>
                <select
                  id="calc-start"
                  value={previewStart}
                  onChange={(e) => {
                    const nextStart = Number(e.target.value);
                    setPreviewStart(nextStart);
                    if (previewEnd <= nextStart) {
                      setPreviewEnd(Math.min(nextStart + 1, settings.closeHour));
                    }
                  }}
                  className={inputBaseClass}
                >
                  {startOptions.map((h) => (
                    <option key={h} value={h}>
                      {formatHourLabel(h)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="calc-end">End Time</FieldLabel>
                <select
                  id="calc-end"
                  value={previewEnd}
                  onChange={(e) => setPreviewEnd(Number(e.target.value))}
                  className={inputBaseClass}
                >
                  {endOptions.map((h) => (
                    <option key={h} value={h}>
                      {formatHourLabel(h)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Button
              onClick={() => onNavigate('/book', { startHour: previewStart, endHour: previewEnd })}
            >
              Book This Time Window
            </Button>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#DCD9D0] rounded-[4px] p-5 sm:p-6 space-y-3 tabular-nums">
            <div className="flex justify-between text-sm pb-3 border-b border-[#ECEAE4]">
              <span className="text-[#555F59]">Total Duration</span>
              <span className="font-semibold text-[#1E2421]">
                {preview.totalHours} {preview.totalHours === 1 ? 'hour' : 'hours'}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#555F59]">
                Daytime ({preview.daytimeHours} hr × {formatCurrencyPHP(preview.daytimeRate)})
              </span>
              <span className="text-[#1E2421]">{formatCurrencyPHP(preview.daytimeSubtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#555F59]">
                Evening ({preview.eveningHours} hr × {formatCurrencyPHP(preview.eveningRate)})
              </span>
              <span className="text-[#1E2421]">{formatCurrencyPHP(preview.eveningSubtotal)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-[#DCD9D0]">
              <span className="text-sm font-semibold text-[#1E2421]">Estimated Total</span>
              <span className="text-2xl font-bold text-[#143628]">
                {formatCurrencyPHP(preview.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                CONTACT PAGE                                */
/* -------------------------------------------------------------------------- */
export function ContactPage({
  settings,
  onToast,
}: {
  settings: SystemSettings;
  onToast: (type: 'success' | 'error', title: string, description?: string) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Please enter your name.';
    if (!isValidEmail(email)) nextErrors.email = 'Please enter a valid email address.';
    if (!message.trim()) nextErrors.message = 'Please enter your inquiry message.';
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setSubmitted(true);
    onToast(
      'success',
      'Message prepared',
      'In production, this form submits directly to the club management inbox via Flask.'
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#1F513D] mb-2">Get in Touch</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1E2421]">Contact</h1>
        <p className="text-[15px] text-[#555F59] mt-3 leading-relaxed">
          Contact details below are placeholders until configured by management in System Settings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Info placeholders */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DCD9D0] rounded-[6px] p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-[#1F513D] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1E2421]">Email</h2>
                <p className="text-sm text-[#555F59] mt-0.5">{settings.contactEmail}</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 pt-4 border-t border-[#ECEAE4]">
              <Phone className="w-5 h-5 text-[#1F513D] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1E2421]">Mobile Number</h2>
                <p className="text-sm text-[#555F59] mt-0.5">{settings.contactMobile}</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 pt-4 border-t border-[#ECEAE4]">
              <MapPin className="w-5 h-5 text-[#1F513D] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1E2421]">Location</h2>
                <p className="text-sm text-[#555F59] mt-0.5">{settings.clubAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 pt-4 border-t border-[#ECEAE4]">
              <Clock className="w-5 h-5 text-[#1F513D] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#1E2421]">Operating Hours</h2>
                <p className="text-sm text-[#555F59] mt-0.5 tabular-nums">
                  Monday – Sunday · {formatHourLabel(settings.openHour)} –{' '}
                  {formatHourLabel(settings.closeHour)}
                </p>
              </div>
            </div>
          </div>

          {/* Location Placeholder Box (No invented map coordinates) */}
          <div className="bg-[#EFEDE7] border border-dashed border-[#C6C2B6] rounded-[6px] p-8 text-center">
            <MapPin className="w-6 h-6 text-[#555F59] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#1E2421]">Location Map Placeholder</p>
            <p className="text-xs text-[#555F59] mt-1">
              Insert verified venue address or map embed once finalized.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white border border-[#DCD9D0] rounded-[6px] p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#174C35] mx-auto" />
              <h2 className="text-xl font-bold text-[#1E2421]">Inquiry Submitted</h2>
              <p className="text-sm text-[#555F59] max-w-md mx-auto leading-relaxed">
                Your contact form message passed validation. Once connected to the Flask backend,
                management will receive this inquiry at the configured club email.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setName('');
                  setEmail('');
                  setSubject('');
                  setMessage('');
                  setSubmitted(false);
                }}
              >
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <h2 className="text-xl font-bold text-[#1E2421]">Send an Inquiry</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel htmlFor="contact-name" required>
                    Full Name
                  </FieldLabel>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className={inputBaseClass}
                  />
                  {errors.name && <p className="text-xs text-[#84251E] mt-1">{errors.name}</p>}
                </div>
                <div>
                  <FieldLabel htmlFor="contact-email" required>
                    Email Address
                  </FieldLabel>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputBaseClass}
                  />
                  {errors.email && <p className="text-xs text-[#84251E] mt-1">{errors.email}</p>}
                </div>
              </div>
              <div>
                <FieldLabel htmlFor="contact-subject">Subject (Optional)</FieldLabel>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Booking question, schedule request, etc."
                  className={inputBaseClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="contact-message" required>
                  Message
                </FieldLabel>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  className={inputBaseClass}
                />
                {errors.message && <p className="text-xs text-[#84251E] mt-1">{errors.message}</p>}
              </div>
              <Button type="submit" size="lg">
                Send Message
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                         PRIVACY INFORMATION PAGE                           */
/* -------------------------------------------------------------------------- */
export function PrivacyInfoPage({ settings, onNavigate }: PageCommonProps) {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-3 border-b border-[#DCD9D0] pb-6">
        <div className="flex items-center gap-2 text-[#1F513D]">
          <ShieldCheck className="w-5 h-5" />
          <span className="text-xs font-medium">Privacy Information</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1E2421]">
          How your reservation information is handled
        </h1>
        <p className="text-[15px] text-[#555F59] leading-relaxed">
          {settings.clubName} collects only the minimum details needed to review court bookings,
          verify lookup requests, and communicate about reservations.
        </p>
      </header>

      <div className="space-y-6 text-sm sm:text-[15px] text-[#39423D] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#1E2421]">What you provide as a guest</h2>
          <p>
            No account registration is required. Booking requests collect your full name, email
            address, and contact mobile number alongside your selected court, date, and hours.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#1E2421]">Verification before viewing</h2>
          <p>
            Your booking status and payment information are never publicly visible. Lookup requires
            both your unique Booking Reference and matching Email Address.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#1E2421]">Cookies and local storage</h2>
          <p>
            Only strictly necessary cookies are enabled by default. Optional preference and
            analytics categories remain disabled unless you provide consent.
          </p>
        </section>
      </div>

      <section className="pt-8 border-t border-[#DCD9D0]">
        <h2 className="text-base font-semibold text-[#1E2421] mb-4">Detailed Policy Documents</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { title: 'Privacy Policy', desc: 'Data collection, usage, retention, and contact rights.', path: '/legal/privacy-policy' as RoutePath },
            { title: 'Terms and Conditions', desc: 'Booking approval rules, split pricing, and cancellations.', path: '/legal/terms' as RoutePath },
            { title: 'Cookie Policy', desc: 'Categories and purposes of necessary and optional cookies.', path: '/legal/cookie-policy' as RoutePath },
            { title: 'Cookie Preferences', desc: 'Review or update your cookie consent settings.', path: '/legal/cookie-preferences' as RoutePath },
          ].map((doc) => (
            <button
              key={doc.path}
              type="button"
              onClick={() => onNavigate(doc.path)}
              className="text-left p-5 bg-white border border-[#DCD9D0] rounded-[6px] hover:border-[#1F513D] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#1E2421]">{doc.title}</h3>
                <ArrowRight className="w-4 h-4 text-[#1F513D] shrink-0" />
              </div>
              <p className="text-xs text-[#555F59] mt-1.5 leading-relaxed">{doc.desc}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
