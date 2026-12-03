import { fetchJsonStrict } from './http';
import { supabase } from './supabase';

export interface OagStatusResponse {
  baseUrlHost: string;
  baseUrlPoolSize: number;
  flightInfoConfigured: boolean;
  flightInfoPoolSize: number;
  connectionsConfigured: boolean;
  connectionsPoolSize: number;
  masterDataConfigured: boolean;
  masterDataPoolSize: number;
  rotationCounters: {
    flightInfo: number;
    connections: number;
    masterData: number;
  };
  checkedAt: string;
}

export interface OagApiResult<T = any> {
  ok: boolean;
  endpoint: string;
  data: T;
}

export function getOagStatus() {
  return fetchJsonStrict<OagStatusResponse>('/api/travel/oag/status', {
    timeoutMs: 10000,
    retries: 0,
  });
}

export function searchOagFlightInstances(params: {
  departureAirport?: string;
  arrivalAirport?: string;
  departureDate?: string;
  carrierCode?: string;
  flightNumber?: string;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params.departureAirport) qs.set('departureAirport', params.departureAirport);
  if (params.arrivalAirport) qs.set('arrivalAirport', params.arrivalAirport);
  if (params.departureDate) qs.set('departureDate', params.departureDate);
  if (params.carrierCode) qs.set('carrierCode', params.carrierCode);
  if (params.flightNumber) qs.set('flightNumber', params.flightNumber);
  if (params.limit) qs.set('limit', String(params.limit));
  return fetchJsonStrict<OagApiResult>(`/api/travel/oag/flight-instances?${qs.toString()}`, {
    timeoutMs: 16000,
    retries: 0,
  });
}

export function searchOagConnections(params: {
  departureAirport: string;
  arrivalAirport: string;
  departureDate?: string;
  carrierCode?: string;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  qs.set('departureAirport', params.departureAirport);
  qs.set('arrivalAirport', params.arrivalAirport);
  if (params.departureDate) qs.set('departureDate', params.departureDate);
  if (params.carrierCode) qs.set('carrierCode', params.carrierCode);
  if (params.limit) qs.set('limit', String(params.limit));
  return fetchJsonStrict<OagApiResult>(`/api/travel/oag/connections?${qs.toString()}`, {
    timeoutMs: 16000,
    retries: 0,
  });
}

export function searchOagMasterLocations(params: {
  query?: string;
  iataCode?: string;
  icaoCode?: string;
  countryCode?: string;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params.query) qs.set('query', params.query);
  if (params.iataCode) qs.set('iataCode', params.iataCode);
  if (params.icaoCode) qs.set('icaoCode', params.icaoCode);
  if (params.countryCode) qs.set('countryCode', params.countryCode);
  if (params.limit) qs.set('limit', String(params.limit));
  return fetchJsonStrict<OagApiResult>(`/api/travel/oag/master-data/locations?${qs.toString()}`, {
    timeoutMs: 15000,
    retries: 0,
  });
}

export function searchOagMasterCarriers(params: {
  query?: string;
  iataCode?: string;
  icaoCode?: string;
  countryCode?: string;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params.query) qs.set('query', params.query);
  if (params.iataCode) qs.set('iataCode', params.iataCode);
  if (params.icaoCode) qs.set('icaoCode', params.icaoCode);
  if (params.countryCode) qs.set('countryCode', params.countryCode);
  if (params.limit) qs.set('limit', String(params.limit));
  return fetchJsonStrict<OagApiResult>(`/api/travel/oag/master-data/carriers?${qs.toString()}`, {
    timeoutMs: 15000,
    retries: 0,
  });
}

export function searchOagFlightsDirect(params: {
  iataCarrierCode: string;
  flightNumber: string;
  departureDate?: string;
  content?: string;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  qs.set('iataCarrierCode', params.iataCarrierCode);
  qs.set('flightNumber', params.flightNumber);
  if (params.departureDate) qs.set('departureDate', params.departureDate);
  if (params.content) qs.set('content', params.content);
  if (params.limit) qs.set('limit', String(params.limit));
  return fetchJsonStrict<OagApiResult>(`/api/travel/oag/flights?${qs.toString()}`, {
    timeoutMs: 16000,
    retries: 0,
  });
}

export function searchOagMasterEquipment(params: {
  query?: string;
  iataCode?: string;
  icaoCode?: string;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params.query) qs.set('query', params.query);
  if (params.iataCode) qs.set('iataCode', params.iataCode);
  if (params.icaoCode) qs.set('icaoCode', params.icaoCode);
  if (params.limit) qs.set('limit', String(params.limit));
  return fetchJsonStrict<OagApiResult>(`/api/travel/oag/master-data/equipment?${qs.toString()}`, {
    timeoutMs: 15000,
    retries: 0,
  });
}

async function getOagAuthHeaders(extra: Record<string, string> = {}): Promise<Record<string, string>> {
  const headers: Record<string, string> = { ...extra };
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Allow server auth check to return 401
  }
  return headers;
}

export async function getOagAlertsProfile(accountId: string) {
  return fetchJsonStrict<OagApiResult>(
    `/api/travel/oag/alerts/profile/${encodeURIComponent(accountId.trim())}`,
    {
      headers: await getOagAuthHeaders(),
      timeoutMs: 15000,
      retries: 0,
    }
  );
}

export async function updateOagAlertsProfile(accountId: string, payload: Record<string, any>) {
  return fetchJsonStrict<OagApiResult>(
    `/api/travel/oag/alerts/profile/${encodeURIComponent(accountId.trim())}`,
    {
      method: 'POST',
      headers: await getOagAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
      timeoutMs: 15000,
      retries: 0,
    }
  );
}

