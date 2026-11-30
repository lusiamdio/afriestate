import { fetchJsonStrict } from './http';

export interface GdsOriginDestinationSegment {
  departureDate: string;
  airportOriginCode: string;
  airportDestinationCode: string;
  cabinPreference?: string;
  flightNumber?: string;
  airlineCode?: string;
}

export interface GdsSearchParams {
  requiredCurrency?: string;
  journeyType?: 'OneWay' | 'Return' | 'Circle';
  OriginDestinationInfo: GdsOriginDestinationSegment[];
  class?: 'Economy' | 'Business' | 'First' | 'PremiumEconomy';
  adults: number;
  childs?: number;
  infants?: number;
}

export interface GdsFareRulesParams {
  session_id: string;
  fare_source_code: string;
}

export interface GdsPostTicketingPax {
  type: 'ADT' | 'CHD' | 'INF';
  title: string;
  firstName: string;
  lastName: string;
  eTicket: string;
}

export type GdsPostTicketingAction =
  | 'void'
  | 'void-quote'
  | 'reissue-quote'
  | 'reissue-confirm'
  | 'refund'
  | 'refund-quote';

export interface GdsStatusResponse {
  configured: boolean;
  poolSize: number;
  accessMode: string | null;
  baseUrlHost: string;
  supportedOperations: string[];
  checkedAt: string;
}

export async function getFlightGdsStatus(): Promise<GdsStatusResponse> {
  return fetchJsonStrict<GdsStatusResponse>('/api/travel/gds/status', { timeoutMs: 8000 });
}

export async function searchGdsFlights<T = any>(params: GdsSearchParams): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/gds/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    timeoutMs: 25000,
  });
}

export async function getGdsFareRules<T = any>(params: GdsFareRulesParams): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/gds/fare-rules', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    timeoutMs: 20000,
  });
}

export async function bookGdsFlight<T = any>(payload: {
  flightBookingInfo: Record<string, any>;
  paxInfo: Record<string, any>;
}): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/gds/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    timeoutMs: 25000,
  });
}

export async function getGdsTripDetails<T = any>(uniqueId: string): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/gds/trip-details', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ UniqueID: uniqueId }),
    timeoutMs: 15000,
  });
}

export async function orderGdsTicket<T = any>(uniqueId: string): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/gds/ticket-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ UniqueID: uniqueId }),
    timeoutMs: 25000,
  });
}

export async function cancelGdsBooking<T = any>(uniqueId: string): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/gds/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ UniqueID: uniqueId }),
    timeoutMs: 20000,
  });
}

export async function addGdsBookingNote<T = any>(uniqueId: string, notes: string): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/gds/booking-notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ UniqueID: uniqueId, notes }),
    timeoutMs: 15000,
  });
}

export async function fetchGdsAirlines<T = any>(): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/gds/airlines', { timeoutMs: 15000 });
}

export async function fetchGdsAirports<T = any>(): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/gds/airports', { timeoutMs: 15000 });
}

export async function submitGdsPostTicketing<T = any>(
  action: GdsPostTicketingAction,
  payload: {
    UniqueID: string;
    ptrUniqueID?: string;
    PreferenceOption?: number;
    remark?: string;
    paxDetails?: GdsPostTicketingPax[];
    OriginDestinationInfo?: GdsOriginDestinationSegment[];
  }
): Promise<T> {
  return fetchJsonStrict<T>(`/api/travel/gds/post-ticketing/${encodeURIComponent(action)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    timeoutMs: 25000,
  });
}
