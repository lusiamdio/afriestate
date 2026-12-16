import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '../types';
import { sanitizeText } from '../lib/security';
import { fetchJsonStrict } from '../lib/http';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface SharedJourneyState {
  destinationCity: string;
  originAirport: string;
  destinationAirport: string;
  checkInDate: string;
  returnDate: string;
  guestsLabel: string;
  travelerCount: number;
}

export type PlatformBookingCategory =
  | 'flight'
  | 'short-stay'
  | 'lease-inquiry'
  | 'car-hire'
  | 'wellness';

export type PlatformVerticalTarget =
  | 'book-flights'
  | 'book-a-stay'
  | 'long-term-stays'
  | 'rent-a-car'
  | 'find-wellness';

export interface PlatformBookingRecord {
  id: string;
  category: PlatformBookingCategory;
  reference: string;
  title: string;
  subtitle: string;
  city: string;
  startDate: string;
  endDate?: string;
  amountZar: number;
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
  customerName: string;
  customerEmail: string;
  createdAt: string;
  targetPage: PlatformVerticalTarget;
}

const AIRPORT_TO_CITY: Record<string, string> = {
  CPT: 'Cape Town',
  JNB: 'Johannesburg',
  DUR: 'Durban',
  LOS: 'Lagos',
  ABV: 'Abuja',
  NBO: 'Nairobi',
  ACC: 'Accra',
  ADD: 'Addis Ababa',
  CAI: 'Cairo',
  CMN: 'Casablanca',
  DAR: 'Dar es Salaam',
  KGL: 'Kigali',
  LAD: 'Luanda',
  EBB: 'Entebbe',
  MPM: 'Maputo',
  WDH: 'Windhoek',
  GBE: 'Gaborone',
  HRE: 'Harare',
  LUN: 'Lusaka',
  MRU: 'Port Louis',
  LHR: 'London',
  DXB: 'Dubai',
};

const CITY_TO_AIRPORT: Record<string, string> = Object.entries(AIRPORT_TO_CITY).reduce(
  (acc, [code, city]) => {
    acc[city.toLowerCase()] = code;
    return acc;
  },
  {} as Record<string, string>
);

export function resolveCityFromAirport(code?: string): string {
  if (!code) return '';
  return AIRPORT_TO_CITY[code.trim().toUpperCase()] || '';
}

export function resolveAirportFromCity(city?: string): string {
  if (!city) return '';
  const clean = city.trim().toLowerCase();
  if (CITY_TO_AIRPORT[clean]) return CITY_TO_AIRPORT[clean];
  for (const [cityKey, code] of Object.entries(CITY_TO_AIRPORT)) {
    if (clean.includes(cityKey) || cityKey.includes(clean)) {
      return code;
    }
  }
  return '';
}

const DEFAULT_JOURNEY: SharedJourneyState = {
  destinationCity: 'Cape Town',
  originAirport: 'CPT',
  destinationAirport: 'LOS',
  checkInDate: '2026-12-12',
  returnDate: '2026-12-15',
  guestsLabel: '2 guests · 1 room',
  travelerCount: 2,
};

const JOURNEY_STORAGE_KEY = 'afriestate_shared_journey_v1';
const BOOKINGS_STORAGE_PREFIX = 'afriestate_unified_bookings_v1_';
const SAVED_STAYS_PREFIX = 'afriestate_saved_stays_v1_';

interface PlatformStateContextValue {
  currentUser: User | null;
  isAuthLoading: boolean;
  setSessionUser: (user: User | null) => void;
  setAuthLoading: (loading: boolean) => void;
  sharedJourney: SharedJourneyState;
  updateSharedJourney: (patch: Partial<SharedJourneyState>) => void;
  unifiedBookings: PlatformBookingRecord[];
  addPlatformBooking: (
    booking: Omit<PlatformBookingRecord, 'id' | 'createdAt'> & { id?: string; createdAt?: string }
  ) => void;
  updatePlatformBookingStatus: (
    reference: string,
    status: PlatformBookingRecord['status']
  ) => void;
  savedStayIds: string[];
  toggleSavedStay: (stayId: string) => boolean;
  compareStayIds: string[];
  toggleCompareStay: (stayId: string) => void;
}

const PlatformStateContext = createContext<PlatformStateContextValue | undefined>(undefined);

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota issues
  }
}

export const PlatformStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setSessionUser] = useState<User | null>(null);
  const [isAuthLoading, setAuthLoading] = useState<boolean>(true);

  const [sharedJourney, setSharedJourney] = useState<SharedJourneyState>(() => {
    const stored = readStorageJson<Partial<SharedJourneyState>>(JOURNEY_STORAGE_KEY, {});
    return {
      ...DEFAULT_JOURNEY,
      ...stored,
    };
  });

  const userScope = currentUser?.id || currentUser?.username || 'guest';

  const [unifiedBookings, setUnifiedBookings] = useState<PlatformBookingRecord[]>(() =>
    readStorageJson<PlatformBookingRecord[]>(`${BOOKINGS_STORAGE_PREFIX}guest`, [])
  );

  const [savedStayIds, setSavedStayIds] = useState<string[]>(() =>
    readStorageJson<string[]>(`${SAVED_STAYS_PREFIX}guest`, ['african-grand-hotel'])
  );

  const [compareStayIds, setCompareStayIds] = useState<string[]>([]);
  const prefSyncTimerRef = useRef<number | null>(null);
  const sharedJourneyRef = useRef<SharedJourneyState>(sharedJourney);
  const savedStayIdsRef = useRef<string[]>(savedStayIds);
  const unifiedBookingsRef = useRef<PlatformBookingRecord[]>(unifiedBookings);

  sharedJourneyRef.current = sharedJourney;
  savedStayIdsRef.current = savedStayIds;
  unifiedBookingsRef.current = unifiedBookings;

  const syncTravelPrefsToSupabase = useCallback(
    (userId: string, username: string | undefined, journey: SharedJourneyState, stays: string[]) => {
      if (prefSyncTimerRef.current) {
        window.clearTimeout(prefSyncTimerRef.current);
      }
      prefSyncTimerRef.current = window.setTimeout(() => {
        Promise.resolve(
          supabase.from('user_travel_preferences').upsert(
            {
              user_id: userId,
              username: username || null,
              destination_city: journey.destinationCity,
              origin_airport: journey.originAirport,
              destination_airport: journey.destinationAirport,
              check_in_date: journey.checkInDate,
              return_date: journey.returnDate,
              guests_label: journey.guestsLabel,
              traveler_count: Math.max(1, Math.min(20, Number(journey.travelerCount) || 2)),
              saved_stay_ids: stays,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id' }
          )
        ).catch(() => undefined);
      }, 450);
    },
    []
  );

  // Clean up any pending preference sync timer on unmount
  useEffect(() => {
    return () => {
      if (prefSyncTimerRef.current) {
        window.clearTimeout(prefSyncTimerRef.current);
      }
    };
  }, []);

  // Cross-tab synchronization via window storage events
  useEffect(() => {
    const scopedBookingsKey = `${BOOKINGS_STORAGE_PREFIX}${userScope}`;
    const scopedStaysKey = `${SAVED_STAYS_PREFIX}${userScope}`;

    const handleStorageSync = (event: StorageEvent) => {
      if (!event.key || event.newValue == null) return;
      try {
        if (event.key === JOURNEY_STORAGE_KEY) {
          const parsed = JSON.parse(event.newValue) as Partial<SharedJourneyState>;
          const merged = { ...DEFAULT_JOURNEY, ...parsed };
          sharedJourneyRef.current = merged;
          setSharedJourney(merged);
        } else if (event.key === scopedBookingsKey) {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) {
            unifiedBookingsRef.current = parsed;
            setUnifiedBookings(parsed);
          }
        } else if (event.key === scopedStaysKey) {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) {
            savedStayIdsRef.current = parsed;
            setSavedStayIds(parsed);
          }
        }
      } catch {
        // Ignore malformed cross-tab payload
      }
    };

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, [userScope]);

  // Synchronize user-scoped bookings & saved stays cleanly whenever auth scope changes,
  // merging guest-session actions into the signed-in user scope and Supabase persistence.
  useEffect(() => {
    const scopedBookingsKey = `${BOOKINGS_STORAGE_PREFIX}${userScope}`;
    const scopedStaysKey = `${SAVED_STAYS_PREFIX}${userScope}`;

    const scopedBookings = readStorageJson<PlatformBookingRecord[]>(scopedBookingsKey, []);
    const scopedStays = readStorageJson<string[]>(
      scopedStaysKey,
      userScope === 'guest' ? ['african-grand-hotel'] : []
    );

    if (userScope !== 'guest') {
      const guestBookings = readStorageJson<PlatformBookingRecord[]>(`${BOOKINGS_STORAGE_PREFIX}guest`, []);
      const seenRefs = new Set(scopedBookings.map((b) => b.reference));
      const mergedBookings = [
        ...scopedBookings,
        ...guestBookings.filter((g) => !seenRefs.has(g.reference)),
      ];
      if (mergedBookings.length !== scopedBookings.length) {
        writeStorageJson(scopedBookingsKey, mergedBookings);
        writeStorageJson(`${BOOKINGS_STORAGE_PREFIX}guest`, []);
      }
      unifiedBookingsRef.current = mergedBookings;
      setUnifiedBookings(mergedBookings);

      const guestStays = readStorageJson<string[]>(`${SAVED_STAYS_PREFIX}guest`, []);
      const mergedStays = Array.from(new Set([...scopedStays, ...guestStays]));
      if (mergedStays.length === 0) {
        mergedStays.push('african-grand-hotel');
      }
      savedStayIdsRef.current = mergedStays;
      setSavedStayIds(mergedStays);
      writeStorageJson(scopedStaysKey, mergedStays);
    } else {
      const resolvedStays = scopedStays.length > 0 ? scopedStays : ['african-grand-hotel'];
      unifiedBookingsRef.current = scopedBookings;
      savedStayIdsRef.current = resolvedStays;
      setUnifiedBookings(scopedBookings);
      setSavedStayIds(resolvedStays);
    }

    if (!currentUser?.id || !isSupabaseConfigured) return;

    let active = true;

    const mapDbBookingRow = (row: any): PlatformBookingRecord => ({
      id: String(row.id),
      category: row.category,
      reference: row.reference,
      title: row.title,
      subtitle: row.subtitle || '',
      city: row.city || '',
      startDate: row.start_date || '',
      endDate: row.end_date || undefined,
      amountZar: Number(row.amount_zar) || 0,
      status: row.status || 'Confirmed',
      customerName: row.customer_name || '',
      customerEmail: row.customer_email || '',
      createdAt: row.created_at || new Date().toISOString(),
      targetPage: row.target_page,
    });

    const mergeBookingsWithDb = (dbRows: any[]) => {
      const mappedDb = dbRows.map(mapDbBookingRow);
      const byRef = new Map<string, PlatformBookingRecord>();
      mappedDb.forEach((b) => byRef.set(b.reference, b));
      unifiedBookingsRef.current.forEach((b) => {
        if (!byRef.has(b.reference)) byRef.set(b.reference, b);
      });
      const merged = Array.from(byRef.values())
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 60);
      unifiedBookingsRef.current = merged;
      setUnifiedBookings(merged);
      writeStorageJson(scopedBookingsKey, merged);
    };

    (async () => {
      try {
        await supabase.rpc('claim_guest_bookings');
      } catch {
        // Non-fatal if pre-migration
      }

      try {
        const [{ data: prefRow }, { data: dbBookings }] = await Promise.all([
          supabase
            .from('user_travel_preferences')
            .select('*')
            .eq('user_id', currentUser.id)
            .maybeSingle(),
          supabase
            .from('platform_bookings')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(60),
        ]);

        if (!active) return;

        if (prefRow) {
          const latestJourney = sharedJourneyRef.current;
          const mergedPrefs: SharedJourneyState = {
            destinationCity: prefRow.destination_city || latestJourney.destinationCity,
            originAirport: prefRow.origin_airport || latestJourney.originAirport,
            destinationAirport: prefRow.destination_airport || latestJourney.destinationAirport,
            checkInDate: prefRow.check_in_date || latestJourney.checkInDate,
            returnDate: prefRow.return_date || latestJourney.returnDate,
            guestsLabel: prefRow.guests_label || latestJourney.guestsLabel,
            travelerCount: Number(prefRow.traveler_count) || latestJourney.travelerCount,
          };
          sharedJourneyRef.current = mergedPrefs;
          setSharedJourney(mergedPrefs);
          writeStorageJson(JOURNEY_STORAGE_KEY, mergedPrefs);

          if (Array.isArray(prefRow.saved_stay_ids) && prefRow.saved_stay_ids.length > 0) {
            const nextStays = Array.from(new Set([...prefRow.saved_stay_ids, ...savedStayIdsRef.current]));
            savedStayIdsRef.current = nextStays;
            setSavedStayIds(nextStays);
            writeStorageJson(scopedStaysKey, nextStays);
          }
        }

        if (Array.isArray(dbBookings) && dbBookings.length > 0) {
          mergeBookingsWithDb(dbBookings);
        }
      } catch {
        // Offline / local fallback preserved
      }
    })();

    const bookingsChannel = supabase
      .channel(`platform-bookings:${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'platform_bookings' },
        async () => {
          if (!active) return;
          try {
            const { data: latestDbBookings } = await supabase
              .from('platform_bookings')
              .select('*')
              .order('created_at', { ascending: false })
              .limit(60);
            if (active && Array.isArray(latestDbBookings)) {
              mergeBookingsWithDb(latestDbBookings);
            }
          } catch {
            // Keep local synchronized state on transient error
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(bookingsChannel);
    };
  }, [userScope, currentUser?.id]);

  const updateSharedJourney = useCallback(
    (patch: Partial<SharedJourneyState>) => {
      const next: SharedJourneyState = { ...sharedJourneyRef.current, ...patch };
      // Auto-resolve city <-> airport when only one side is updated
      if (patch.destinationAirport && !patch.destinationCity) {
        const mappedCity = resolveCityFromAirport(patch.destinationAirport);
        if (mappedCity) next.destinationCity = mappedCity;
      } else if (patch.destinationCity && !patch.destinationAirport) {
        const mappedCode = resolveAirportFromCity(patch.destinationCity);
        if (mappedCode) next.destinationAirport = mappedCode;
      }
      sharedJourneyRef.current = next;
      setSharedJourney(next);
      writeStorageJson(JOURNEY_STORAGE_KEY, next);
      if (currentUser?.id) {
        syncTravelPrefsToSupabase(currentUser.id, currentUser.username, next, savedStayIdsRef.current);
      }
    },
    [currentUser?.id, currentUser?.username, syncTravelPrefsToSupabase]
  );

  const addPlatformBooking = useCallback(
    (
      booking: Omit<PlatformBookingRecord, 'id' | 'createdAt'> & { id?: string; createdAt?: string }
    ) => {
      const initialStatus: PlatformBookingRecord['status'] =
        booking.status === 'Cancelled'
          ? 'Cancelled'
          : booking.category === 'lease-inquiry'
          ? 'Pending'
          : currentUser?.id
          ? booking.status
          : 'Pending';

      const entry: PlatformBookingRecord = {
        id: booking.id || `pb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: booking.createdAt || new Date().toISOString(),
        category: booking.category,
        reference: sanitizeText(booking.reference, 60),
        title: sanitizeText(booking.title, 160),
        subtitle: sanitizeText(booking.subtitle, 220),
        city: sanitizeText(booking.city, 80),
        startDate: sanitizeText(booking.startDate, 40),
        endDate: booking.endDate ? sanitizeText(booking.endDate, 40) : undefined,
        amountZar: Number.isFinite(booking.amountZar) ? Math.max(0, Math.round(booking.amountZar)) : 0,
        status: initialStatus,
        customerName: sanitizeText(booking.customerName, 120),
        customerEmail: sanitizeText(booking.customerEmail, 120).toLowerCase(),
        targetPage: booking.targetPage,
      };

      const deduped = unifiedBookingsRef.current.filter((item) => item.reference !== entry.reference);
      const next = [entry, ...deduped].slice(0, 60);
      unifiedBookingsRef.current = next;
      setUnifiedBookings(next);
      writeStorageJson(`${BOOKINGS_STORAGE_PREFIX}${userScope}`, next);

      if (currentUser?.id) {
        fetchJsonStrict<{
          ok: boolean;
          booking?: {
            reference: string;
            status: PlatformBookingRecord['status'];
            amountZar: number;
          };
        }>('/api/bookings/platform', {
          method: 'POST',
          body: JSON.stringify(entry),
        })
          .then((res) => {
            if (res?.booking) {
              const synced = unifiedBookingsRef.current.map((b) =>
                b.reference === res.booking!.reference
                  ? { ...b, status: res.booking!.status, amountZar: res.booking!.amountZar }
                  : b
              );
              unifiedBookingsRef.current = synced;
              setUnifiedBookings(synced);
              writeStorageJson(`${BOOKINGS_STORAGE_PREFIX}${userScope}`, synced);
            }
          })
          .catch(() => undefined);
      }
    },
    [userScope, currentUser?.id]
  );

  const updatePlatformBookingStatus = useCallback(
    (reference: string, status: PlatformBookingRecord['status']) => {
      if (status !== 'Cancelled' && !currentUser?.isSuperAdmin) {
        return;
      }
      const prevBookings = unifiedBookingsRef.current;
      const next = prevBookings.map((b) =>
        b.reference === reference ? { ...b, status } : b
      );
      unifiedBookingsRef.current = next;
      setUnifiedBookings(next);
      writeStorageJson(`${BOOKINGS_STORAGE_PREFIX}${userScope}`, next);

      if (currentUser?.id) {
        fetchJsonStrict<{ ok: boolean; status: PlatformBookingRecord['status'] }>(
          `/api/bookings/platform/${encodeURIComponent(reference)}/status`,
          {
            method: 'PATCH',
            body: JSON.stringify({ status }),
          }
        ).catch(() => {
          unifiedBookingsRef.current = prevBookings;
          setUnifiedBookings(prevBookings);
          writeStorageJson(`${BOOKINGS_STORAGE_PREFIX}${userScope}`, prevBookings);
        });
      }
    },
    [userScope, currentUser?.id, currentUser?.isSuperAdmin]
  );

  const toggleSavedStay = useCallback(
    (stayId: string): boolean => {
      const current = savedStayIdsRef.current;
      const exists = current.includes(stayId);
      const added = !exists;
      const next = exists ? current.filter((id) => id !== stayId) : [...current, stayId];
      savedStayIdsRef.current = next;
      setSavedStayIds(next);
      writeStorageJson(`${SAVED_STAYS_PREFIX}${userScope}`, next);
      if (currentUser?.id) {
        syncTravelPrefsToSupabase(currentUser.id, currentUser.username, sharedJourneyRef.current, next);
      }
      return added;
    },
    [userScope, currentUser?.id, currentUser?.username, syncTravelPrefsToSupabase]
  );

  const toggleCompareStay = useCallback((stayId: string) => {
    setCompareStayIds((prev) => {
      if (prev.includes(stayId)) return prev.filter((id) => id !== stayId);
      if (prev.length >= 3) return prev;
      return [...prev, stayId];
    });
  }, []);

  const value = useMemo<PlatformStateContextValue>(
    () => ({
      currentUser,
      isAuthLoading,
      setSessionUser,
      setAuthLoading,
      sharedJourney,
      updateSharedJourney,
      unifiedBookings,
      addPlatformBooking,
      updatePlatformBookingStatus,
      savedStayIds,
      toggleSavedStay,
      compareStayIds,
      toggleCompareStay,
    }),
    [
      currentUser,
      isAuthLoading,
      sharedJourney,
      updateSharedJourney,
      unifiedBookings,
      addPlatformBooking,
      updatePlatformBookingStatus,
      savedStayIds,
      toggleSavedStay,
      compareStayIds,
      toggleCompareStay,
    ]
  );

  return <PlatformStateContext.Provider value={value}>{children}</PlatformStateContext.Provider>;
};

export function usePlatformState(): PlatformStateContextValue {
  const ctx = useContext(PlatformStateContext);
  if (!ctx) {
    throw new Error('usePlatformState must be used within PlatformStateProvider');
  }
  return ctx;
}
