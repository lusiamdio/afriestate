import { fetchJsonStrict } from './http';

export interface HotelV6OccupancyRoom {
  room_no: number;
  adult: number;
  child: number;
  child_age: number[];
}

export interface HotelV6SearchParams {
  checkin: string;
  checkout: string;
  occupancy: HotelV6OccupancyRoom[];
  requiredCurrency?: string;
  city_name?: string;
  country_name?: string;
  hotelCodes?: string[];
  latitude?: string | number;
  longitude?: string | number;
}

export interface HotelV6RoomPax {
  room_no: number;
  adult: {
    title: string[];
    firstName: string[];
    lastName: string[];
  };
  child?: {
    title: string[];
    firstName: string[];
    lastName: string[];
  };
}

export interface HotelV6StatusResponse {
  configured: boolean;
  poolSize: number;
  accessMode: string | null;
  baseUrlHost: string;
  supportedOperations: string[];
  checkedAt: string;
}

export async function getHotelV6Status(): Promise<HotelV6StatusResponse> {
  return fetchJsonStrict<HotelV6StatusResponse>('/api/travel/hotel-v6/status', { timeoutMs: 8000 });
}

export async function searchHotelsV6<T = any>(params: HotelV6SearchParams): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/hotel-v6/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    timeoutMs: 25000,
  });
}

export async function fetchMoreHotelResultsV6<T = any>(
  sessionId: string,
  nextToken = '',
  maxResult = 20
): Promise<T> {
  const qs = new URLSearchParams({
    sessionId,
    nextToken,
    maxResult: String(maxResult),
  });
  return fetchJsonStrict<T>(`/api/travel/hotel-v6/more-results?${qs.toString()}`, { timeoutMs: 20000 });
}

export async function fetchMoreHotelPaginationV6<T = any>(sessionId: string, nextToken = ''): Promise<T> {
  const qs = new URLSearchParams({ sessionId, nextToken });
  return fetchJsonStrict<T>(`/api/travel/hotel-v6/more-results-pagination?${qs.toString()}`, { timeoutMs: 20000 });
}

export async function fetchHotelDetailsV6<T = any>(params: {
  sessionId: string;
  hotelId: string;
  productId: string;
  tokenId: string;
}): Promise<T> {
  const qs = new URLSearchParams(params);
  return fetchJsonStrict<T>(`/api/travel/hotel-v6/hotel-details?${qs.toString()}`, { timeoutMs: 20000 });
}

export async function fetchHotelRoomRatesV6<T = any>(params: {
  sessionId: string;
  productId: string;
  tokenId: string;
  hotelId: string;
}): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/hotel-v6/room-rates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    timeoutMs: 20000,
  });
}

export async function fetchHotelRateRulesV6<T = any>(params: {
  sessionId: string;
  productId: string;
  tokenId: string;
  rateBasisId: string;
}): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/hotel-v6/rate-rules', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    timeoutMs: 20000,
  });
}

export async function bookHotelV6<T = any>(params: {
  sessionId: string;
  productId: string;
  tokenId: string;
  rateBasisId: string;
  clientRef?: string;
  customerEmail: string;
  customerPhone: string;
  bookingNote?: string;
  paxDetails: HotelV6RoomPax[];
}): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/hotel-v6/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    timeoutMs: 25000,
  });
}

export async function fetchHotelBookingDetailsV6<T = any>(
  supplierConfirmationNum: string,
  referenceNum: string
): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/hotel-v6/booking-details', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ supplierConfirmationNum, referenceNum }),
    timeoutMs: 15000,
  });
}

export async function cancelHotelBookingV6<T = any>(
  supplierConfirmationNum: string,
  referenceNum: string
): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/hotel-v6/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ supplierConfirmationNum, referenceNum }),
    timeoutMs: 20000,
  });
}

export async function fetchHotelStaticContentV6<T = any>(params: {
  from?: number;
  to?: number;
  city_name?: string;
  country_name?: string;
} = {}): Promise<T> {
  const qs = new URLSearchParams();
  qs.set('from', String(params.from ?? 1));
  qs.set('to', String(params.to ?? 100));
  if (params.city_name) qs.set('city_name', params.city_name);
  if (params.country_name) qs.set('country_name', params.country_name);
  return fetchJsonStrict<T>(`/api/travel/hotel-v6/static-content?${qs.toString()}`, { timeoutMs: 20000 });
}

export async function fetchHotelCitiesV6<T = any>(from = 1, to = 100): Promise<T> {
  return fetchJsonStrict<T>(`/api/travel/hotel-v6/cities?from=${from}&to=${to}`, { timeoutMs: 15000 });
}

export async function fetchHotelLanguagesV6<T = any>(): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/hotel-v6/languages', { timeoutMs: 15000 });
}
