import { fetchJsonStrict } from './http';

export interface CarV1SearchParams {
  pickup_id: string;
  dropoff_id: string;
  pickup_date: string;
  pickup_time?: string;
  dropoff_date: string;
  dropoff_time?: string;
  driver_age?: string;
  country_res?: string;
  currency?: string;
}

export interface CarV1PaxDetails {
  title: string;
  first_name: string;
  last_name: string;
  email_id: string;
  area_code: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

export interface CarV1PaymentDetails {
  card_type: string;
  card_code: string;
  card_last4?: string;
  payment_token?: string;
  expiry_date: string;
  card_holder_name: string;
}

export interface CarV1StatusResponse {
  configured: boolean;
  poolSize: number;
  accessMode: string | null;
  baseUrlHost: string;
  supportedOperations: string[];
  checkedAt: string;
}

export async function getCarV1Status(): Promise<CarV1StatusResponse> {
  return fetchJsonStrict<CarV1StatusResponse>('/api/travel/car-v1/status', { timeoutMs: 8000 });
}

export async function fetchCarCountriesV1<T = any>(): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/car-v1/countries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
    timeoutMs: 15000,
  });
}

export async function fetchCarLocationsV1<T = any>(): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/car-v1/locations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
    timeoutMs: 15000,
  });
}

export async function searchCarsV1<T = any>(params: CarV1SearchParams): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/car-v1/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    timeoutMs: 25000,
  });
}

export async function fetchCarRateRulesV1<T = any>(sessionId: string, referenceId: string): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/car-v1/rate-rules', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, reference_id: referenceId }),
    timeoutMs: 15000,
  });
}

export async function preBookCarV1<T = any>(params: {
  session_id: string;
  reference_id: string;
  first_name: string;
  last_name: string;
}): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/car-v1/pre-book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    timeoutMs: 20000,
  });
}

export async function bookCarV1<T = any>(params: {
  session_id: string;
  reference_id: string;
  client_reference?: string;
  remark?: string;
  no_of_passenger?: string;
  pax_details: CarV1PaxDetails;
  payment_details?: CarV1PaymentDetails;
  airline_details?: { airline_code?: string; airline_number?: string };
}): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/car-v1/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    timeoutMs: 25000,
  });
}

export async function fetchCarBookingDetailsV1<T = any>(confirmationId: string): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/car-v1/booking-details', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirmation_id: confirmationId }),
    timeoutMs: 15000,
  });
}

export async function cancelCarBookingV1<T = any>(confirmationId: string): Promise<T> {
  return fetchJsonStrict<T>('/api/travel/car-v1/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirmation_id: confirmationId }),
    timeoutMs: 20000,
  });
}
