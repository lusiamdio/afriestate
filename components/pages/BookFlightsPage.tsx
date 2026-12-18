import React, { useState } from 'react';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BellAlertIcon,
  BuildingOffice2Icon,
  CheckCircleIcon,
  SparklesIcon,
  TruckIcon,
} from '@heroicons/react/24/outline';
import type { User } from '../../types';
import { isValidEmail, sanitizeText } from '../../lib/security';
import { useToast } from '../../contexts/ToastContext';
import { fetchJsonStrict } from '../../lib/http';

interface BookFlightsPageProps {
  currentUser: User | null;
  onBack: () => void;
  onNavigate?: (target: 'book-a-stay' | 'long-term-stays' | 'rent-a-car' | 'find-wellness') => void;
}

const WAITLIST_STORAGE_KEY = 'afriestate_flights_waitlist_v1';

const LAUNCH_HIGHLIGHTS = [
  {
    index: '01.',
    title: 'Direct Pan-African & International Corridors',
    detail:
      'Live multi-carrier airfare search connecting Cape Town, Johannesburg, Lagos, Abuja, Nairobi, Accra, and major diaspora gateways.',
  },
  {
    index: '02.',
    title: 'Unified Stay, Airport Transfer & Flight Itineraries',
    detail:
      'Pair arrival schedules seamlessly with verified short-stay apartments, boutique hotels, and executive chauffeur pickups.',
  },
  {
    index: '03.',
    title: 'Server-Verified Settlement & Instant E-Tickets',
    detail:
      'Encrypted Stripe checkout, clear baggage and fare rules, and downloadable itinerary receipts issued inside your dashboard.',
  },
];

const BookFlightsPage: React.FC<BookFlightsPageProps> = ({ currentUser, onBack, onNavigate }) => {
  const { addToast } = useToast();
  const [notifyEmail, setNotifyEmail] = useState<string>(() => currentUser?.email || '');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(WAITLIST_STORAGE_KEY);
      return saved ? sanitizeText(saved, 140) : null;
    } catch {
      return null;
    }
  });
  const [heroImageError, setHeroImageError] = useState<boolean>(false);

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setEmailError(null);

    const cleaned = sanitizeText(notifyEmail, 140).toLowerCase();
    if (!isValidEmail(cleaned)) {
      setEmailError('Please enter a valid email address so we can notify you at launch.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (currentUser?.id) {
        await fetchJsonStrict('/api/integrations/newsletter/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          timeoutMs: 10_000,
          body: JSON.stringify({
            email: cleaned,
            name: currentUser.fullName || currentUser.username || 'AfriEstate Traveller',
            fields: { interest: 'flights-launch-waitlist' },
          }),
        }).catch(() => null);
      }

      try {
        localStorage.setItem(WAITLIST_STORAGE_KEY, cleaned);
      } catch {
        // ignore storage restrictions
      }
      setRegisteredEmail(cleaned);
      addToast(`Early-access launch alert saved for ${cleaned}.`, 'success');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#071511] text-slate-900 dark:text-slate-100">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/80">
        <div className="absolute inset-0 pointer-events-none">
          {!heroImageError ? (
            <img
              src="/images/flights_hero_sky_wing.jpg"
              alt="Aircraft wing above sunlit African clouds"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageError(true)}
              className="w-full h-full object-cover object-right opacity-30 dark:opacity-20"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#EFECE4] via-[#FAF8F5] to-[#E6EFE9] dark:from-[#0B1F1A] dark:via-[#071511] dark:to-[#0F2D25]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FAF8F5] via-[#FAF8F5]/92 to-[#FAF8F5]/65 dark:from-[#071511] dark:via-[#071511]/92 dark:to-[#071511]/65" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-16 lg:py-24">
          <div className="mb-10">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0F2D25] dark:hover:text-[#C9A35D] transition-colors whitespace-nowrap"
            >
              <ArrowLeftIcon className="w-4 h-4 shrink-0" />
              <span>Back to Marketplace</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
                  <span>AfriEstate Travel</span>
                  <span aria-hidden="true">·</span>
                  <span>Flights Booking</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0F2D25] dark:text-[#C9A35D]">Coming Soon</span>
                </div>

                <h1
                  className="font-heading font-bold tracking-tight text-slate-950 dark:text-white leading-[1.08] max-w-2xl"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', textWrap: 'balance' }}
                >
                  Pan-African &amp; Global Flights, Launching Soon.
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  We are completing airline ticketing integration and real-time fare settlement for domestic, regional, and international routes. Flight search and booking will open right here as soon as carrier verification goes live.
                </p>
              </div>

              <div className="pt-2 max-w-xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  Get Notified When Flight Booking Opens
                </p>

                {registeredEmail ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-[#0B1F1A] border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2.5 text-sm text-slate-800 dark:text-slate-100">
                      <CheckCircleIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        Launch notification queued for <strong>{registeredEmail}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setRegisteredEmail(null);
                        setNotifyEmail(currentUser?.email || '');
                      }}
                      className="text-xs font-semibold text-[#0F2D25] dark:text-[#C9A35D] hover:underline whitespace-nowrap shrink-0"
                    >
                      Use another email
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleNotifySubmit} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      required
                      value={notifyEmail}
                      onChange={(e) => {
                        setNotifyEmail(e.target.value);
                        if (emailError) setEmailError(null);
                      }}
                      placeholder="Enter your email for launch access"
                      aria-label="Email address for flight booking launch alerts"
                      className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-white dark:bg-[#0B1F1A] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0F2D25] dark:focus:border-[#C9A35D]"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F2D25] hover:bg-[#173f34] dark:bg-[#C9A35D] dark:hover:bg-[#d8b46e] text-white dark:text-[#0B1F1A] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                    >
                      <BellAlertIcon className="w-4 h-4 shrink-0" />
                      <span>{isSubmitting ? 'Saving...' : 'Notify Me at Launch'}</span>
                    </button>
                  </form>
                )}

                {emailError && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{emailError}</p>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0B1F1A]">
                <img
                  src="/images/book_flights_africa.jpg"
                  alt="African skyline and aviation corridor preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What's Arriving + Live Active Travel Verticals */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16 space-y-14">
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
                What Launches Next on AfriEstate Flights
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Built to connect verified accommodation and mobility seamlessly in one itinerary.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {LAUNCH_HIGHLIGHTS.map((item) => (
              <div
                key={item.index}
                className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <p className="text-xs font-mono tabular-nums font-semibold text-[#C9A35D]">{item.index}</p>
                <h3 className="text-lg font-semibold text-slate-950 dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {onNavigate && (
          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-6">
            <div>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-950 dark:text-white tracking-tight">
                Available to Book Today
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Verified stays, executive transport, and wellness sanctuaries remain open for immediate reservation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => onNavigate('book-a-stay')}
                className="group text-left p-5 rounded-xl bg-white dark:bg-[#0B1F1A] border border-slate-200 dark:border-slate-800 hover:border-[#0F2D25] dark:hover:border-[#C9A35D] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <BuildingOffice2Icon className="w-5 h-5 text-[#0F2D25] dark:text-[#C9A35D]" />
                  <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                    Short Stays &amp; Hotels
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Reserve verified villas, serviced suites, and boutique hotels with live Stripe checkout.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2D25] dark:text-[#C9A35D]">
                  <span>Browse Stays</span>
                  <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('rent-a-car')}
                className="group text-left p-5 rounded-xl bg-white dark:bg-[#0B1F1A] border border-slate-200 dark:border-slate-800 hover:border-[#0F2D25] dark:hover:border-[#C9A35D] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <TruckIcon className="w-5 h-5 text-[#0F2D25] dark:text-[#C9A35D]" />
                  <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                    Car Hire &amp; Transfers
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Book executive SUVs, sedans, and airport dispatch vehicles across key hubs.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2D25] dark:text-[#C9A35D]">
                  <span>Explore Fleet</span>
                  <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('find-wellness')}
                className="group text-left p-5 rounded-xl bg-white dark:bg-[#0B1F1A] border border-slate-200 dark:border-slate-800 hover:border-[#0F2D25] dark:hover:border-[#C9A35D] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <SparklesIcon className="w-5 h-5 text-[#0F2D25] dark:text-[#C9A35D]" />
                  <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                    Wellness &amp; Retreats
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Discover vetted spas, safari lodges, and restorative retreats across Africa.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2D25] dark:text-[#C9A35D]">
                  <span>Discover Retreats</span>
                  <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default BookFlightsPage;
