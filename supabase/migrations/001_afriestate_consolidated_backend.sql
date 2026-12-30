-- =======================================================================================
-- AFRIESTATE — CONSOLIDATED PRODUCTION DATABASE, AUTH, STORAGE & RLS MIGRATION
-- =======================================================================================
-- Single canonical schema & security migration replacing all historical SQL files.
-- Safe to run on a fresh database or to upgrade an existing AfriEstate project.
-- =======================================================================================

BEGIN;

-- ---------------------------------------------------------------------------------------
-- 1. EXTENSIONS
-- ---------------------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ---------------------------------------------------------------------------------------
-- 2. CUSTOM ENUM TYPES (Idempotent Creation)
-- ---------------------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'role_type' AND typnamespace = 'public'::regnamespace) THEN
    CREATE TYPE public.role_type AS ENUM (
      'super_admin', 'user', 'agent', 'investor', 'hotel_manager', 'transport', 'wellness', 'developer', 'agency'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'listing_type_enum' AND typnamespace = 'public'::regnamespace) THEN
    CREATE TYPE public.listing_type_enum AS ENUM ('All', 'For Rent', 'For Sale', 'For Investment');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'property_type_enum' AND typnamespace = 'public'::regnamespace) THEN
    CREATE TYPE public.property_type_enum AS ENUM (
      'All Types', 'Apartment', 'House', 'Commercial', 'Student Housing', 'Township Home',
      'Rural Property', 'Land', 'Luxury Estate', 'In Construction', 'Short-term Stay',
      'Hotel', 'Transport Rental', 'Wellness Retreat'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'property_status_enum' AND typnamespace = 'public'::regnamespace) THEN
    CREATE TYPE public.property_status_enum AS ENUM ('Active', 'Draft', 'Pending Approval', 'Expired', 'Sold');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'service_status' AND typnamespace = 'public'::regnamespace) THEN
    CREATE TYPE public.service_status AS ENUM ('pending_review', 'active', 'suspended', 'archived');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'vehicle_transmission' AND typnamespace = 'public'::regnamespace) THEN
    CREATE TYPE public.vehicle_transmission AS ENUM ('auto', 'manual');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'kyc_status_enum' AND typnamespace = 'public'::regnamespace) THEN
    CREATE TYPE public.kyc_status_enum AS ENUM (
      'Not Started', 'Pending Review', 'Needs Manual Review', 'Approved', 'Rejected', 'Flagged'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'booking_status_enum' AND typnamespace = 'public'::regnamespace) THEN
    CREATE TYPE public.booking_status_enum AS ENUM ('Pending', 'Confirmed', 'Completed', 'Cancelled');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'account_status_enum' AND typnamespace = 'public'::regnamespace) THEN
    CREATE TYPE public.account_status_enum AS ENUM ('Active', 'Pending Verification', 'Restricted', 'Suspended');
  END IF;
END
$$;

ALTER TYPE public.role_type ADD VALUE IF NOT EXISTS 'super_admin';
ALTER TYPE public.role_type ADD VALUE IF NOT EXISTS 'user';
ALTER TYPE public.role_type ADD VALUE IF NOT EXISTS 'agent';
ALTER TYPE public.role_type ADD VALUE IF NOT EXISTS 'investor';
ALTER TYPE public.role_type ADD VALUE IF NOT EXISTS 'hotel_manager';
ALTER TYPE public.role_type ADD VALUE IF NOT EXISTS 'transport';
ALTER TYPE public.role_type ADD VALUE IF NOT EXISTS 'wellness';
ALTER TYPE public.role_type ADD VALUE IF NOT EXISTS 'developer';
ALTER TYPE public.role_type ADD VALUE IF NOT EXISTS 'agency';

ALTER TYPE public.listing_type_enum ADD VALUE IF NOT EXISTS 'All';
ALTER TYPE public.listing_type_enum ADD VALUE IF NOT EXISTS 'For Rent';
ALTER TYPE public.listing_type_enum ADD VALUE IF NOT EXISTS 'For Sale';
ALTER TYPE public.listing_type_enum ADD VALUE IF NOT EXISTS 'For Investment';

ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'All Types';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Apartment';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'House';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Commercial';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Student Housing';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Township Home';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Rural Property';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Land';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Luxury Estate';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'In Construction';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Short-term Stay';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Hotel';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Transport Rental';
ALTER TYPE public.property_type_enum ADD VALUE IF NOT EXISTS 'Wellness Retreat';

ALTER TYPE public.property_status_enum ADD VALUE IF NOT EXISTS 'Active';
ALTER TYPE public.property_status_enum ADD VALUE IF NOT EXISTS 'Draft';
ALTER TYPE public.property_status_enum ADD VALUE IF NOT EXISTS 'Pending Approval';
ALTER TYPE public.property_status_enum ADD VALUE IF NOT EXISTS 'Expired';
ALTER TYPE public.property_status_enum ADD VALUE IF NOT EXISTS 'Sold';

ALTER TYPE public.service_status ADD VALUE IF NOT EXISTS 'pending_review';
ALTER TYPE public.service_status ADD VALUE IF NOT EXISTS 'active';
ALTER TYPE public.service_status ADD VALUE IF NOT EXISTS 'suspended';
ALTER TYPE public.service_status ADD VALUE IF NOT EXISTS 'archived';

ALTER TYPE public.vehicle_transmission ADD VALUE IF NOT EXISTS 'auto';
ALTER TYPE public.vehicle_transmission ADD VALUE IF NOT EXISTS 'manual';

ALTER TYPE public.kyc_status_enum ADD VALUE IF NOT EXISTS 'Not Started';
ALTER TYPE public.kyc_status_enum ADD VALUE IF NOT EXISTS 'Pending Review';
ALTER TYPE public.kyc_status_enum ADD VALUE IF NOT EXISTS 'Needs Manual Review';
ALTER TYPE public.kyc_status_enum ADD VALUE IF NOT EXISTS 'Approved';
ALTER TYPE public.kyc_status_enum ADD VALUE IF NOT EXISTS 'Rejected';
ALTER TYPE public.kyc_status_enum ADD VALUE IF NOT EXISTS 'Flagged';

ALTER TYPE public.booking_status_enum ADD VALUE IF NOT EXISTS 'Pending';
ALTER TYPE public.booking_status_enum ADD VALUE IF NOT EXISTS 'Confirmed';
ALTER TYPE public.booking_status_enum ADD VALUE IF NOT EXISTS 'Completed';
ALTER TYPE public.booking_status_enum ADD VALUE IF NOT EXISTS 'Cancelled';

ALTER TYPE public.account_status_enum ADD VALUE IF NOT EXISTS 'Active';
ALTER TYPE public.account_status_enum ADD VALUE IF NOT EXISTS 'Pending Verification';
ALTER TYPE public.account_status_enum ADD VALUE IF NOT EXISTS 'Restricted';
ALTER TYPE public.account_status_enum ADD VALUE IF NOT EXISTS 'Suspended';

COMMIT;

BEGIN;

-- ---------------------------------------------------------------------------------------
-- 3. CORE TABLES
-- ---------------------------------------------------------------------------------------

-- 3.1 User Profiles (never stores passwords; public signups start unprivileged as role = 'user')
CREATE TABLE IF NOT EXISTS public.profiles (
  username text NOT NULL PRIMARY KEY,
  id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT 'AfriEstate Member',
  email text NOT NULL UNIQUE,
  role public.role_type NOT NULL DEFAULT 'user',
  requested_role text,
  phone text,
  office_address text,
  agency_name text,
  company_name text,
  business_reg_number text,
  agent_license text,
  investment_type text,
  location_preference text,
  budget_min numeric,
  budget_max numeric,
  profile_picture text,
  country text DEFAULT 'South Africa',
  city text,
  preferred_currency text DEFAULT 'ZAR',
  preferred_language text DEFAULT 'en',
  has_2fa_enabled boolean NOT NULL DEFAULT false,
  is_verified boolean NOT NULL DEFAULT false,
  kyc_status public.kyc_status_enum NOT NULL DEFAULT 'Not Started',
  status public.account_status_enum NOT NULL DEFAULT 'Active',
  is_wallet_frozen boolean NOT NULL DEFAULT false,
  can_publish boolean NOT NULL DEFAULT true,
  admin_note text,
  last_sign_in_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS requested_role text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS country text DEFAULT 'South Africa';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS preferred_currency text DEFAULT 'ZAR';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS preferred_language text DEFAULT 'en';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS has_2fa_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_verified boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS kyc_status public.kyc_status_enum NOT NULL DEFAULT 'Not Started';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status public.account_status_enum NOT NULL DEFAULT 'Active';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_wallet_frozen boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS can_publish boolean NOT NULL DEFAULT true;
ALTER TABLE public.profiles ALTER COLUMN can_publish SET DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS admin_note text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_sign_in_at timestamptz;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT timezone('utc', now());
ALTER TABLE public.profiles DROP COLUMN IF EXISTS password;

-- 3.2 Agent Public Profiles (created only upon admin verification/approval)
CREATE TABLE IF NOT EXISTS public.agent_profiles (
  username text NOT NULL PRIMARY KEY REFERENCES public.profiles(username) ON DELETE CASCADE,
  bio text,
  email text,
  phone text,
  profile_picture text,
  socials jsonb NOT NULL DEFAULT '{}'::jsonb,
  listings_count integer NOT NULL DEFAULT 0,
  sales_completed integer NOT NULL DEFAULT 0,
  active_since text,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 3.3 KYC Verifications & Audit Trail
CREATE TABLE IF NOT EXISTS public.kyc_verifications (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL UNIQUE REFERENCES public.profiles(username) ON DELETE CASCADE,
  role public.role_type NOT NULL DEFAULT 'user',
  status public.kyc_status_enum NOT NULL DEFAULT 'Pending Review',
  provider text NOT NULL DEFAULT 'FaceOnLive Face Recognition SDK for Windows',
  repository_url text DEFAULT 'https://github.com/FaceOnLive/Face-Recognition-SDK-Windows.git',
  face_match_score numeric(5, 4) CHECK (face_match_score IS NULL OR (face_match_score >= 0 AND face_match_score <= 1)),
  liveness_score numeric(5, 4) CHECK (liveness_score IS NULL OR (liveness_score >= 0 AND liveness_score <= 1)),
  provider_reference text,
  provider_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  document_type text,
  document_storage_path text,
  selfie_storage_path text,
  rejection_reason text,
  reviewed_by text,
  reviewed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.kyc_verifications ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.kyc_verifications ADD COLUMN IF NOT EXISTS document_type text;
ALTER TABLE public.kyc_verifications ADD COLUMN IF NOT EXISTS document_storage_path text;
ALTER TABLE public.kyc_verifications ADD COLUMN IF NOT EXISTS selfie_storage_path text;
ALTER TABLE public.kyc_verifications ADD COLUMN IF NOT EXISTS provider_payload jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.kyc_verifications ADD COLUMN IF NOT EXISTS rejection_reason text;
ALTER TABLE public.kyc_verifications ADD COLUMN IF NOT EXISTS reviewed_by text;
ALTER TABLE public.kyc_verifications ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;
ALTER TABLE public.kyc_verifications ADD COLUMN IF NOT EXISTS expires_at timestamptz;
ALTER TABLE public.kyc_verifications ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT timezone('utc', now());

CREATE TABLE IF NOT EXISTS public.kyc_audit_events (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  kyc_id uuid REFERENCES public.kyc_verifications(id) ON DELETE CASCADE,
  verification_id uuid REFERENCES public.kyc_verifications(id) ON DELETE CASCADE,
  username text,
  actor_username text,
  actor_role text DEFAULT coalesce(auth.role(), 'system'),
  event_type text,
  action text,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 3.4 Properties
CREATE TABLE IF NOT EXISTS public.properties (
  id text NOT NULL PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  listing_type public.listing_type_enum NOT NULL DEFAULT 'For Sale',
  property_type public.property_type_enum NOT NULL DEFAULT 'House',
  address jsonb NOT NULL DEFAULT '{}'::jsonb,
  coordinates jsonb NOT NULL DEFAULT '{}'::jsonb,
  price numeric NOT NULL CHECK (price >= 0),
  purchase_price numeric CHECK (purchase_price IS NULL OR purchase_price >= 0),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  description text NOT NULL,
  neighborhood_info text,
  amenities text[] NOT NULL DEFAULT '{}'::text[],
  images text[] NOT NULL DEFAULT '{}'::text[],
  virtual_tour_url text,
  vr_tour_url text,
  agent_name text,
  agent jsonb NOT NULL DEFAULT '{}'::jsonb,
  featured boolean NOT NULL DEFAULT false,
  verified boolean NOT NULL DEFAULT false,
  smart_contract_ready boolean NOT NULL DEFAULT false,
  views integer NOT NULL DEFAULT 0 CHECK (views >= 0),
  status public.property_status_enum NOT NULL DEFAULT 'Pending Approval',
  date_listed bigint NOT NULL DEFAULT ((extract(epoch FROM now()) * 1000)::bigint),
  saves integer NOT NULL DEFAULT 0 CHECK (saves >= 0),
  price_history jsonb[] NOT NULL DEFAULT '{}'::jsonb[],
  occupancy_rate numeric,
  market_roi numeric,
  financials jsonb[] NOT NULL DEFAULT '{}'::jsonb[],
  guests integer,
  vehicle_type text,
  package_includes text[] NOT NULL DEFAULT '{}'::text[],
  per_night_price boolean NOT NULL DEFAULT false,
  country text,
  region text,
  has_solar boolean NOT NULL DEFAULT false,
  has_generator boolean NOT NULL DEFAULT false,
  has_borehole boolean NOT NULL DEFAULT false,
  has_water_tank boolean NOT NULL DEFAULT false,
  has_fibre boolean NOT NULL DEFAULT false,
  security_features text[] NOT NULL DEFAULT '{}'::text[],
  proximity text[] NOT NULL DEFAULT '{}'::text[],
  lease_duration text,
  target_return numeric,
  rental_yield numeric,
  projected_roi numeric,
  min_investment numeric,
  investment_type text,
  risk_level text,
  local_currency text DEFAULT 'ZAR',
  foreign_buyer_eligible boolean DEFAULT true,
  verification_details jsonb,
  rating_average numeric(3, 2) NOT NULL DEFAULT 0,
  rating_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 3.5 Saved Properties, Searches, Alerts & Reviews
CREATE TABLE IF NOT EXISTS public.saved_properties (
  username text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  property_id text NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  PRIMARY KEY (username, property_id)
);

CREATE TABLE IF NOT EXISTS public.saved_searches (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  name text,
  filters jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.property_alerts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  name text NOT NULL,
  criteria jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_name text NOT NULL,
  property_id text REFERENCES public.properties(id) ON DELETE SET NULL,
  reviewer_username text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL,
  timestamp bigint NOT NULL DEFAULT ((extract(epoch FROM now()) * 1000)::bigint),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 3.6 Hotels & Stay Bookings
CREATE TABLE IF NOT EXISTS public.hotel_registrations (
  id text NOT NULL PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  hotel_name text NOT NULL,
  hotel_type text NOT NULL DEFAULT 'Hotel',
  star_rating integer NOT NULL DEFAULT 5 CHECK (star_rating >= 1 AND star_rating <= 5),
  company_name text NOT NULL,
  trading_name text,
  business_email text NOT NULL,
  phone text NOT NULL,
  country text NOT NULL,
  province text,
  city text NOT NULL,
  district text,
  street text,
  postal text,
  base_currency text NOT NULL DEFAULT 'ZAR',
  check_in_time text NOT NULL DEFAULT '14:00',
  check_out_time text NOT NULL DEFAULT '11:00',
  cancellation_policy text NOT NULL DEFAULT 'Flexible',
  gallery_images text[] NOT NULL DEFAULT '{}'::text[],
  amenities text[] NOT NULL DEFAULT '{}'::text[],
  integrity_signature text,
  status public.service_status NOT NULL DEFAULT 'pending_review',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.hotel_rooms (
  id text NOT NULL PRIMARY KEY,
  hotel_id text NOT NULL REFERENCES public.hotel_registrations(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL,
  bed_config text NOT NULL,
  max_adults integer NOT NULL DEFAULT 2 CHECK (max_adults >= 1),
  max_children integer NOT NULL DEFAULT 0 CHECK (max_children >= 0),
  size_sqm numeric NOT NULL DEFAULT 35,
  view_type text,
  available_count integer NOT NULL DEFAULT 1 CHECK (available_count >= 0),
  base_rate numeric NOT NULL CHECK (base_rate >= 0),
  amenities text[] NOT NULL DEFAULT '{}'::text[],
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.stay_bookings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_ref text NOT NULL UNIQUE,
  property_id text NOT NULL,
  property_name text NOT NULL,
  room_id text NOT NULL,
  room_name text NOT NULL,
  rate_plan_name text NOT NULL,
  term_mode text NOT NULL CHECK (term_mode IN ('short-term', 'long-term')),
  check_in text NOT NULL,
  check_out text NOT NULL,
  guests_label text NOT NULL,
  nights integer NOT NULL DEFAULT 1 CHECK (nights >= 0),
  months integer NOT NULL DEFAULT 0 CHECK (months >= 0),
  guest_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  guest_name text NOT NULL,
  guest_email text NOT NULL,
  pay_option text NOT NULL CHECK (pay_option IN ('now', 'property')),
  base_subtotal_zar numeric(14, 2) NOT NULL CHECK (base_subtotal_zar >= 0),
  taxes_zar numeric(14, 2) NOT NULL DEFAULT 0 CHECK (taxes_zar >= 0),
  service_fee_zar numeric(14, 2) NOT NULL DEFAULT 0 CHECK (service_fee_zar >= 0),
  grand_total_zar numeric(14, 2) NOT NULL CHECK (grand_total_zar >= 0),
  pay_today_zar numeric(14, 2) NOT NULL DEFAULT 0 CHECK (pay_today_zar >= 0),
  pay_at_property_zar numeric(14, 2) NOT NULL DEFAULT 0 CHECK (pay_at_property_zar >= 0),
  status public.booking_status_enum NOT NULL DEFAULT 'Pending',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 3.7 Vertical Services (Car Rentals, Wellness, Direct Accommodations)
CREATE TABLE IF NOT EXISTS public.car_rentals (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_id text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  listing_mode text NOT NULL DEFAULT 'hire' CHECK (listing_mode IN ('hire', 'sale')),
  business_name text NOT NULL,
  trading_name text,
  registration_number text,
  vat_number text,
  business_type text NOT NULL,
  contact_person text NOT NULL,
  mobile_number text NOT NULL,
  whatsapp_number text NOT NULL,
  email_address text NOT NULL,
  website text,
  country text NOT NULL,
  province text NOT NULL,
  city text NOT NULL,
  pickup_address text NOT NULL,
  vehicle_title text NOT NULL,
  vehicle_category text NOT NULL,
  vehicle_make_model text NOT NULL,
  vehicle_year integer NOT NULL CHECK (vehicle_year >= 1980 AND vehicle_year <= 2100),
  transmission public.vehicle_transmission NOT NULL DEFAULT 'auto',
  fuel_type text,
  mileage_km numeric(12, 0) CHECK (mileage_km IS NULL OR mileage_km >= 0),
  vehicle_condition text,
  financing_available boolean NOT NULL DEFAULT false,
  daily_rate numeric(12, 2) NOT NULL CHECK (daily_rate >= 0),
  currency text NOT NULL DEFAULT 'ZAR',
  description text NOT NULL,
  images text[] NOT NULL DEFAULT '{}'::text[],
  is_verified boolean NOT NULL DEFAULT false,
  status public.service_status NOT NULL DEFAULT 'pending_review',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.car_rentals ADD COLUMN IF NOT EXISTS listing_mode text NOT NULL DEFAULT 'hire';
ALTER TABLE public.car_rentals ADD COLUMN IF NOT EXISTS fuel_type text;
ALTER TABLE public.car_rentals ADD COLUMN IF NOT EXISTS mileage_km numeric(12, 0);
ALTER TABLE public.car_rentals ADD COLUMN IF NOT EXISTS vehicle_condition text;
ALTER TABLE public.car_rentals ADD COLUMN IF NOT EXISTS financing_available boolean NOT NULL DEFAULT false;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'car_rentals_listing_mode_check' AND conrelid = 'public.car_rentals'::regclass
  ) THEN
    ALTER TABLE public.car_rentals
      ADD CONSTRAINT car_rentals_listing_mode_check CHECK (listing_mode IN ('hire', 'sale'));
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public.wellness_services (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_id text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  business_name text NOT NULL,
  trading_name text,
  registration_number text,
  wellness_category text NOT NULL,
  contact_person text NOT NULL,
  mobile_number text NOT NULL,
  whatsapp_number text NOT NULL,
  email_address text NOT NULL,
  website text,
  country text NOT NULL,
  province text,
  city text NOT NULL,
  physical_address text,
  session_price numeric(12, 2) DEFAULT 650,
  description text NOT NULL,
  images text[] NOT NULL DEFAULT '{}'::text[],
  is_verified boolean NOT NULL DEFAULT false,
  status public.service_status NOT NULL DEFAULT 'pending_review',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.accommodation_services (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  accommodation_type text NOT NULL,
  country text NOT NULL,
  city text NOT NULL,
  address text,
  nightly_rate numeric(12, 2) NOT NULL CHECK (nightly_rate >= 0),
  currency text NOT NULL DEFAULT 'ZAR',
  max_guests integer NOT NULL DEFAULT 2 CHECK (max_guests >= 1),
  description text NOT NULL,
  images text[] NOT NULL DEFAULT '{}'::text[],
  is_verified boolean NOT NULL DEFAULT false,
  status public.service_status NOT NULL DEFAULT 'pending_review',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 3.8 Tour Requests, Messages, Calendar & Notifications
CREATE TABLE IF NOT EXISTS public.tour_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id text NOT NULL,
  property_title text NOT NULL,
  username text NOT NULL,
  requester_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  request_type text NOT NULL DEFAULT 'property_tour',
  booking_ref text,
  client_name text,
  client_email text,
  client_phone text,
  date text NOT NULL,
  time text NOT NULL,
  message text,
  status text NOT NULL DEFAULT 'Pending',
  timestamp bigint NOT NULL DEFAULT ((extract(epoch FROM now()) * 1000)::bigint),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.tour_requests DROP CONSTRAINT IF EXISTS tour_requests_property_id_fkey;
ALTER TABLE public.tour_requests DROP CONSTRAINT IF EXISTS tour_requests_username_fkey;
ALTER TABLE public.tour_requests ADD COLUMN IF NOT EXISTS requester_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.tour_requests ADD COLUMN IF NOT EXISTS request_type text NOT NULL DEFAULT 'property_tour';
ALTER TABLE public.tour_requests ADD COLUMN IF NOT EXISTS booking_ref text;
ALTER TABLE public.tour_requests ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT timezone('utc', now());

CREATE TABLE IF NOT EXISTS public.messages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id text REFERENCES public.properties(id) ON DELETE SET NULL,
  property_title text,
  sender_username text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  receiver_username text NOT NULL,
  text text NOT NULL,
  timestamp bigint NOT NULL DEFAULT ((extract(epoch FROM now()) * 1000)::bigint),
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.calendar_events (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  title text NOT NULL,
  date text NOT NULL,
  start_time text NOT NULL,
  end_time text NOT NULL,
  description text,
  event_type text DEFAULT 'Property Showing',
  notes text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  property_id text REFERENCES public.properties(id) ON DELETE SET NULL,
  type text NOT NULL DEFAULT 'New Listing',
  title text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  timestamp bigint NOT NULL DEFAULT ((extract(epoch FROM now()) * 1000)::bigint),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 3.9 Investor Desk & Private User Document Vault
CREATE TABLE IF NOT EXISTS public.investor_settings (
  username text NOT NULL PRIMARY KEY REFERENCES public.profiles(username) ON DELETE CASCADE,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.investment_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  investor_username text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  request_details text NOT NULL,
  assigned_agent_username text REFERENCES public.profiles(username) ON DELETE SET NULL,
  timestamp bigint NOT NULL DEFAULT ((extract(epoch FROM now()) * 1000)::bigint),
  status text NOT NULL DEFAULT 'Open',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.user_documents (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL,
  upload_date bigint NOT NULL DEFAULT ((extract(epoch FROM now()) * 1000)::bigint),
  status text NOT NULL DEFAULT 'Pending',
  url text NOT NULL,
  sha256_hash text,
  file_size bigint CHECK (file_size IS NULL OR file_size >= 0),
  signature_metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.user_documents ADD COLUMN IF NOT EXISTS sha256_hash text;
ALTER TABLE public.user_documents ADD COLUMN IF NOT EXISTS file_size bigint;
ALTER TABLE public.user_documents ADD COLUMN IF NOT EXISTS signature_metadata jsonb;

-- 3.10 Governance Split: Public Config vs Super-Admin-Only User Overrides
CREATE TABLE IF NOT EXISTS public.platform_governance (
  id text NOT NULL PRIMARY KEY DEFAULT 'global',
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  role_controls jsonb NOT NULL DEFAULT '{}'::jsonb,
  country_configs jsonb NOT NULL DEFAULT '[]'::jsonb,
  listing_overrides jsonb NOT NULL DEFAULT '{}'::jsonb,
  commission_rates jsonb NOT NULL DEFAULT '{}'::jsonb,
  feature_flags jsonb NOT NULL DEFAULT '{}'::jsonb,
  moderation_settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.platform_governance ADD COLUMN IF NOT EXISTS commission_rates jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.platform_governance ADD COLUMN IF NOT EXISTS feature_flags jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.platform_governance ADD COLUMN IF NOT EXISTS moderation_settings jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS public.user_governance_overrides (
  id text NOT NULL PRIMARY KEY DEFAULT 'global',
  user_overrides jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Migrate any legacy user_overrides column into admin-only table before dropping it from public table
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'platform_governance' AND column_name = 'user_overrides'
  ) THEN
    EXECUTE $sql$
      INSERT INTO public.user_governance_overrides (id, user_overrides, updated_by, updated_at)
      SELECT id, COALESCE(user_overrides, '{}'::jsonb), updated_by, updated_at
      FROM public.platform_governance
      ON CONFLICT (id) DO UPDATE SET
        user_overrides = EXCLUDED.user_overrides,
        updated_at = EXCLUDED.updated_at;
    $sql$;
    ALTER TABLE public.platform_governance DROP COLUMN IF EXISTS user_overrides;
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public.country_configs (
  code text NOT NULL PRIMARY KEY,
  name text NOT NULL,
  region text NOT NULL,
  currency text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  featured_hub boolean NOT NULL DEFAULT false,
  vat_rate_pct numeric(5, 2) NOT NULL DEFAULT 15.0,
  stamp_duty_pct numeric(5, 2) NOT NULL DEFAULT 2.0,
  target_rental_yield_pct numeric(5, 2) NOT NULL DEFAULT 9.0,
  monthly_revenue_target_zar numeric(14, 2) NOT NULL DEFAULT 250000,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.role_policies (
  role_key text NOT NULL PRIMARY KEY,
  label text NOT NULL,
  can_login boolean NOT NULL DEFAULT true,
  can_publish_listings boolean NOT NULL DEFAULT true,
  can_access_investment_desk boolean NOT NULL DEFAULT false,
  requires_kyc_approval boolean NOT NULL DEFAULT false,
  max_active_listings integer NOT NULL DEFAULT 25,
  verification_badge_required boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.governance_audit_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category text NOT NULL,
  action text NOT NULL,
  actor text NOT NULL,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.escrow_transactions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  booking_ref text,
  property_id text REFERENCES public.properties(id) ON DELETE SET NULL,
  property_title text,
  payer_username text REFERENCES public.profiles(username) ON DELETE SET NULL,
  buyer_username text,
  sender_name text,
  payee_username text,
  seller_username text,
  recipient_name text,
  country text NOT NULL DEFAULT 'South Africa',
  currency text NOT NULL DEFAULT 'ZAR',
  gross_amount_zar numeric(14, 2) NOT NULL DEFAULT 0 CHECK (gross_amount_zar >= 0),
  amount_zar numeric(14, 2) NOT NULL DEFAULT 0 CHECK (amount_zar >= 0),
  platform_fee_zar numeric(14, 2) NOT NULL DEFAULT 0 CHECK (platform_fee_zar >= 0),
  net_payout_zar numeric(14, 2) NOT NULL DEFAULT 0 CHECK (net_payout_zar >= 0),
  status text NOT NULL DEFAULT 'Held in Escrow',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.escrow_transactions ADD COLUMN IF NOT EXISTS property_title text;
ALTER TABLE public.escrow_transactions ADD COLUMN IF NOT EXISTS buyer_username text;
ALTER TABLE public.escrow_transactions ADD COLUMN IF NOT EXISTS sender_name text;
ALTER TABLE public.escrow_transactions ADD COLUMN IF NOT EXISTS seller_username text;
ALTER TABLE public.escrow_transactions ADD COLUMN IF NOT EXISTS recipient_name text;
ALTER TABLE public.escrow_transactions ADD COLUMN IF NOT EXISTS amount_zar numeric(14, 2) NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.moderation_reports (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  target_type text NOT NULL,
  content_type text,
  target_id text NOT NULL,
  reporter_username text REFERENCES public.profiles(username) ON DELETE SET NULL,
  reason text NOT NULL,
  details text,
  status text NOT NULL DEFAULT 'Open',
  resolution_notes text,
  resolved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.moderation_reports ADD COLUMN IF NOT EXISTS content_type text;
ALTER TABLE public.moderation_reports ADD COLUMN IF NOT EXISTS details text;

-- 3.11 Cross-Vertical Bookings, Server-Verified Payment Settlements, Travel, Compliance & Payouts
CREATE TABLE IF NOT EXISTS public.platform_bookings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  username text,
  category text NOT NULL CHECK (category IN ('flight', 'short-stay', 'lease-inquiry', 'car-hire', 'wellness')),
  reference text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text,
  city text,
  start_date text,
  end_date text,
  amount_zar numeric(14, 2) NOT NULL DEFAULT 0 CHECK (amount_zar >= 0),
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Confirmed', 'Pending', 'Completed', 'Cancelled')),
  customer_name text,
  customer_email text NOT NULL DEFAULT '',
  target_page text NOT NULL CHECK (target_page IN ('book-flights', 'book-a-stay', 'long-term-stays', 'rent-a-car', 'find-wellness')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.payment_settlements (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  settlement_id text NOT NULL UNIQUE,
  transaction_ref text NOT NULL UNIQUE,
  authorization_code text,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  booking_category text NOT NULL CHECK (
    booking_category IN ('flight', 'short-stay', 'car-hire', 'wellness', 'long-term', 'investment', 'distributions', 'subscription', 'boost')
  ),
  item_id text,
  item_title text NOT NULL,
  amount numeric(14, 2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'ZAR',
  payment_method text NOT NULL CHECK (
    payment_method IN ('Card', 'Stripe', 'Stripe Checkout', 'Direct Bank EFT', 'Payflex (Pay in 4)', 'M-Pesa / Mobile Money', 'Pay later (mobicred)')
  ),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  status text NOT NULL DEFAULT 'Settled' CHECK (status IN ('Settled', 'Refunded', 'Disputed', 'Cancelled')),
  protection_guarantee text NOT NULL DEFAULT 'AfriEstate Real-Time Verified Settlement & Escrow Protection',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  settled_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Upgrade existing CHECK constraints idempotently for live databases
ALTER TABLE public.payment_settlements DROP CONSTRAINT IF EXISTS payment_settlements_booking_category_check;
ALTER TABLE public.payment_settlements
  ADD CONSTRAINT payment_settlements_booking_category_check
  CHECK (booking_category IN ('flight', 'short-stay', 'car-hire', 'wellness', 'long-term', 'investment', 'distributions', 'subscription', 'boost'));

ALTER TABLE public.payment_settlements DROP CONSTRAINT IF EXISTS payment_settlements_payment_method_check;
ALTER TABLE public.payment_settlements
  ADD CONSTRAINT payment_settlements_payment_method_check
  CHECK (payment_method IN ('Card', 'Stripe', 'Stripe Checkout', 'Direct Bank EFT', 'Payflex (Pay in 4)', 'M-Pesa / Mobile Money', 'Pay later (mobicred)'));

CREATE TABLE IF NOT EXISTS public.user_travel_preferences (
  user_id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE,
  destination_city text NOT NULL DEFAULT 'Cape Town',
  origin_airport text NOT NULL DEFAULT 'CPT',
  destination_airport text NOT NULL DEFAULT 'LOS',
  check_in_date text,
  return_date text,
  guests_label text NOT NULL DEFAULT '2 guests · 1 room',
  traveler_count integer NOT NULL DEFAULT 2 CHECK (traveler_count >= 1 AND traveler_count <= 20),
  saved_stay_ids text[] NOT NULL DEFAULT '{}'::text[],
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.flight_bookings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  username text,
  booking_ref text NOT NULL UNIQUE,
  airline text,
  flight_number text,
  origin_airport text NOT NULL,
  destination_airport text NOT NULL,
  departure_date text NOT NULL,
  return_date text,
  cabin_class text NOT NULL DEFAULT 'Economy',
  passengers integer NOT NULL DEFAULT 1 CHECK (passengers >= 1 AND passengers <= 20),
  passenger_name text,
  passenger_email text,
  total_amount_zar numeric(14, 2) NOT NULL CHECK (total_amount_zar >= 0),
  currency text NOT NULL DEFAULT 'ZAR',
  status public.booking_status_enum NOT NULL DEFAULT 'Pending',
  itinerary jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.flight_price_alerts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  username text,
  origin_airport text NOT NULL,
  destination_airport text NOT NULL,
  target_price_zar numeric(14, 2) NOT NULL CHECK (target_price_zar > 0),
  departure_date text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.compliance_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  requester_email text NOT NULL,
  requester_name text,
  framework text NOT NULL DEFAULT 'POPIA' CHECK (framework IN ('POPIA', 'GDPR', 'DataProtection', 'Privacy')),
  request_type text NOT NULL CHECK (
    request_type IN ('access_export', 'rectification', 'erasure', 'objection', 'consent_withdrawal')
  ),
  details text,
  status text NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'In Review', 'Fulfilled', 'Rejected')),
  handled_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.privacy_consents (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  consent_token text NOT NULL,
  essential boolean NOT NULL DEFAULT true,
  analytics boolean NOT NULL DEFAULT false,
  marketing boolean NOT NULL DEFAULT false,
  personalization boolean NOT NULL DEFAULT false,
  consent_version text NOT NULL DEFAULT '2026.1',
  policy_slug text NOT NULL DEFAULT 'popia' CHECK (policy_slug IN ('privacy-policy', 'data-protection', 'popia')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.payout_bank_accounts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL,
  account_holder_name text NOT NULL,
  bank_name text NOT NULL,
  country text NOT NULL DEFAULT 'South Africa',
  settlement_currency text NOT NULL DEFAULT 'ZAR',
  payout_rail text NOT NULL CHECK (payout_rail IN ('local_eft_visa', 'bank_iban_visa', 'visa_direct_card')),
  account_last4 text NOT NULL CHECK (char_length(account_last4) = 4),
  iban_masked text,
  swift_bic text,
  routing_code_masked text,
  visa_card_brand text NOT NULL DEFAULT 'Visa Direct Supported',
  visa_direct_supported boolean NOT NULL DEFAULT true,
  verification_ref text,
  verification_status text NOT NULL DEFAULT 'Verified' CHECK (verification_status IN ('Pending', 'Verified', 'Paused')),
  is_default boolean NOT NULL DEFAULT false,
  accepted_categories text[] NOT NULL DEFAULT ARRAY['short-stay', 'car-hire', 'commissions']::text[],
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ---------------------------------------------------------------------------------------
-- 4. SECURITY HELPER FUNCTIONS (SECURITY DEFINER + search_path LOCKED)
-- ---------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_service_role()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(auth.role() = 'service_role' OR (auth.jwt() ->> 'role') = 'service_role', false);
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND role = 'super_admin'
        AND status NOT IN ('Suspended', 'Restricted')
    )
    OR (
      NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid())
      AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    ),
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_account()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    public.is_service_role()
    OR (
      auth.uid() IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND status IN ('Suspended', 'Restricted')
      )
    );
$$;

CREATE OR REPLACE FUNCTION public.is_financial_active_account()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    public.is_service_role()
    OR (
      auth.uid() IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid()
          AND (status IN ('Suspended', 'Restricted') OR is_wallet_frozen = true)
      )
    );
$$;

CREATE OR REPLACE FUNCTION public.can_publish_listings()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    public.is_service_role()
    OR public.is_super_admin()
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND status NOT IN ('Suspended', 'Restricted')
        AND is_wallet_frozen = false
        AND can_publish = true
    );
$$;

CREATE OR REPLACE FUNCTION public.current_username()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(
    (SELECT username FROM public.profiles WHERE id = auth.uid() LIMIT 1),
    lower(auth.jwt() ->> 'email')
  );
$$;

CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(
    (SELECT role::text FROM public.profiles WHERE id = auth.uid() LIMIT 1),
    auth.jwt() -> 'app_metadata' ->> 'role',
    'user'
  );
$$;

CREATE OR REPLACE FUNCTION public.has_approved_kyc(p_username text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.kyc_verifications kv
    JOIN public.profiles p ON lower(p.username) = lower(kv.username)
    WHERE lower(kv.username) = lower(p_username)
      AND kv.status = 'Approved'
      AND (kv.expires_at IS NULL OR kv.expires_at > now())
      AND p.is_verified = true
      AND p.status NOT IN ('Suspended', 'Restricted')
  );
$$;

-- ---------------------------------------------------------------------------------------
-- 5. AUTHENTICATION, INTEGRITY & COLUMN PROTECTION TRIGGERS
-- ---------------------------------------------------------------------------------------

-- 5.1 Public sign-ups always start unprivileged as 'user'; requested_role stored for admin review
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_email text;
  v_base_username text;
  v_username text;
  v_existing_username text;
  v_requested_role text;
  v_safe_role public.role_type;
  v_full_name text;
  v_avatar text;
BEGIN
  v_email := lower(COALESCE(NEW.email, NEW.id::text || '@afriestate.local'));
  v_base_username := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'username'), ''),
    v_email
  );
  v_full_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    split_part(v_email, '@', 1)
  );
  v_avatar := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'avatar_url'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'picture'), '')
  );

  v_requested_role := NULLIF(trim(COALESCE(
    NEW.raw_user_meta_data ->> 'requested_role',
    NEW.raw_user_meta_data ->> 'role',
    'user'
  )), '');

  IF (NEW.raw_app_meta_data ->> 'role') = 'super_admin' THEN
    v_safe_role := 'super_admin';
  ELSE
    v_safe_role := 'user';
  END IF;

  SELECT username INTO v_existing_username
  FROM public.profiles
  WHERE id = NEW.id OR lower(email) = v_email
  LIMIT 1;

  IF v_existing_username IS NOT NULL THEN
    UPDATE public.profiles
    SET
      id = NEW.id,
      email = v_email,
      full_name = COALESCE(NULLIF(full_name, ''), v_full_name),
      profile_picture = COALESCE(profile_picture, v_avatar),
      requested_role = COALESCE(requested_role, v_requested_role),
      last_sign_in_at = timezone('utc', now()),
      updated_at = timezone('utc', now())
    WHERE username = v_existing_username;
  ELSE
    IF EXISTS (SELECT 1 FROM public.profiles WHERE username = v_base_username) THEN
      v_username := v_base_username || '_' || left(NEW.id::text, 6);
    ELSE
      v_username := v_base_username;
    END IF;

    INSERT INTO public.profiles (
      username,
      id,
      full_name,
      email,
      role,
      requested_role,
      phone,
      office_address,
      business_reg_number,
      agent_license,
      investment_type,
      company_name,
      profile_picture,
      is_verified,
      kyc_status,
      status,
      can_publish,
      last_sign_in_at
    ) VALUES (
      v_username,
      NEW.id,
      v_full_name,
      v_email,
      v_safe_role,
      v_requested_role,
      NEW.raw_user_meta_data ->> 'phone',
      NEW.raw_user_meta_data ->> 'officeAddress',
      NEW.raw_user_meta_data ->> 'businessRegNumber',
      NEW.raw_user_meta_data ->> 'agentLicense',
      NEW.raw_user_meta_data ->> 'investment_type',
      NEW.raw_user_meta_data ->> 'company_name',
      v_avatar,
      (v_safe_role = 'super_admin'),
      'Not Started'::public.kyc_status_enum,
      'Active'::public.account_status_enum,
      true,
      timezone('utc', now())
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS create_profile_on_auth_signup ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 5.2 Protect privileged columns on public.profiles
CREATE OR REPLACE FUNCTION public.protect_profile_sensitive_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_service_role() OR public.is_super_admin()) THEN
    NEW.id := OLD.id;
    NEW.username := OLD.username;
    NEW.email := OLD.email;
    NEW.role := OLD.role;
    NEW.is_verified := OLD.is_verified;
    NEW.kyc_status := OLD.kyc_status;
    NEW.status := OLD.status;
    NEW.is_wallet_frozen := OLD.is_wallet_frozen;
    NEW.can_publish := OLD.can_publish;
    NEW.admin_note := OLD.admin_note;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_sensitive_columns();

-- 5.3 Pin listing moderation, counters & paid visibility fields on public.properties
CREATE OR REPLACE FUNCTION public.protect_property_sensitive_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_service_role() OR public.is_super_admin()) THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.owner_id IS NULL OR NEW.owner_id <> auth.uid() THEN
        RAISE EXCEPTION 'Authenticated property owner_id is required.';
      END IF;
      NEW.featured := false;
      NEW.verified := false;
      NEW.smart_contract_ready := false;
      NEW.views := 0;
      NEW.saves := 0;
      NEW.rating_average := 0;
      NEW.rating_count := 0;
      NEW.verification_details := NULL;
      IF NEW.status IS NULL OR NEW.status NOT IN ('Draft'::public.property_status_enum, 'Pending Approval'::public.property_status_enum) THEN
        NEW.status := 'Pending Approval'::public.property_status_enum;
      END IF;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.owner_id := OLD.owner_id;
      NEW.featured := OLD.featured;
      NEW.verified := OLD.verified;
      NEW.smart_contract_ready := OLD.smart_contract_ready;
      NEW.views := OLD.views;
      NEW.saves := OLD.saves;
      NEW.rating_average := OLD.rating_average;
      NEW.rating_count := OLD.rating_count;
      NEW.verification_details := OLD.verification_details;
      IF NEW.status IS DISTINCT FROM OLD.status
         AND NEW.status NOT IN ('Draft'::public.property_status_enum, 'Pending Approval'::public.property_status_enum) THEN
        NEW.status := OLD.status;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_property_columns ON public.properties;
CREATE TRIGGER trg_protect_property_columns
  BEFORE INSERT OR UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.protect_property_sensitive_columns();

-- 5.3b Pin moderation & verification flags on hotels, car_rentals, wellness_services, accommodation_services
CREATE OR REPLACE FUNCTION public.protect_service_listing_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_service_role() OR public.is_super_admin()) THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.owner_id IS NULL OR NEW.owner_id <> auth.uid() THEN
        RAISE EXCEPTION 'Authenticated owner_id is required.';
      END IF;
      NEW.status := 'pending_review'::public.service_status;
      IF TG_TABLE_NAME IN ('car_rentals', 'wellness_services', 'accommodation_services') THEN
        NEW := jsonb_populate_record(NEW, jsonb_build_object('is_verified', false));
      END IF;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.owner_id := OLD.owner_id;
      IF NEW.status IS DISTINCT FROM OLD.status
         AND NEW.status NOT IN ('pending_review'::public.service_status, 'archived'::public.service_status) THEN
        NEW.status := OLD.status;
      END IF;
      IF TG_TABLE_NAME IN ('car_rentals', 'wellness_services', 'accommodation_services') THEN
        NEW := jsonb_populate_record(NEW, jsonb_build_object('is_verified', COALESCE((to_jsonb(OLD)->>'is_verified')::boolean, false)));
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_hotel_columns ON public.hotel_registrations;
CREATE TRIGGER trg_protect_hotel_columns
  BEFORE INSERT OR UPDATE ON public.hotel_registrations
  FOR EACH ROW EXECUTE FUNCTION public.protect_service_listing_columns();

DROP TRIGGER IF EXISTS trg_protect_car_rental_columns ON public.car_rentals;
CREATE TRIGGER trg_protect_car_rental_columns
  BEFORE INSERT OR UPDATE ON public.car_rentals
  FOR EACH ROW EXECUTE FUNCTION public.protect_service_listing_columns();

DROP TRIGGER IF EXISTS trg_protect_wellness_columns ON public.wellness_services;
CREATE TRIGGER trg_protect_wellness_columns
  BEFORE INSERT OR UPDATE ON public.wellness_services
  FOR EACH ROW EXECUTE FUNCTION public.protect_service_listing_columns();

DROP TRIGGER IF EXISTS trg_protect_accommodation_columns ON public.accommodation_services;
CREATE TRIGGER trg_protect_accommodation_columns
  BEFORE INSERT OR UPDATE ON public.accommodation_services
  FOR EACH ROW EXECUTE FUNCTION public.protect_service_listing_columns();

-- 5.3c Protect tour_requests, messages & notifications from client status/content tampering
CREATE OR REPLACE FUNCTION public.protect_tour_request_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_service_role() OR public.is_super_admin()) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status := 'Pending';
      IF auth.uid() IS NULL THEN
        NEW.requester_user_id := NULL;
      END IF;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.requester_user_id := OLD.requester_user_id;
      NEW.booking_ref := OLD.booking_ref;
      NEW.property_id := OLD.property_id;
      IF NOT EXISTS (SELECT 1 FROM public.properties p WHERE p.id = OLD.property_id AND p.owner_id = auth.uid()) THEN
        IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status NOT IN ('Pending', 'Cancelled') THEN
          NEW.status := OLD.status;
        END IF;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_tour_request_columns ON public.tour_requests;
CREATE TRIGGER trg_protect_tour_request_columns
  BEFORE INSERT OR UPDATE ON public.tour_requests
  FOR EACH ROW EXECUTE FUNCTION public.protect_tour_request_columns();

CREATE OR REPLACE FUNCTION public.protect_message_update_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_service_role() OR public.is_super_admin()) THEN
    NEW.property_id := OLD.property_id;
    NEW.property_title := OLD.property_title;
    NEW.sender_username := OLD.sender_username;
    NEW.receiver_username := OLD.receiver_username;
    NEW.text := OLD.text;
    NEW.timestamp := OLD.timestamp;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_message_update ON public.messages;
CREATE TRIGGER trg_protect_message_update
  BEFORE UPDATE ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.protect_message_update_columns();

CREATE OR REPLACE FUNCTION public.protect_notification_update_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_service_role() OR public.is_super_admin()) THEN
    NEW.username := OLD.username;
    NEW.property_id := OLD.property_id;
    NEW.type := OLD.type;
    NEW.title := OLD.title;
    NEW.message := OLD.message;
    NEW.timestamp := OLD.timestamp;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_notification_update ON public.notifications;
CREATE TRIGGER trg_protect_notification_update
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.protect_notification_update_columns();

-- 5.3d Keep escrow_transactions & moderation_reports compatibility columns in sync
CREATE OR REPLACE FUNCTION public.sync_escrow_compatibility_columns()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.payer_username := COALESCE(NEW.payer_username, NEW.buyer_username);
  NEW.buyer_username := COALESCE(NEW.buyer_username, NEW.payer_username);
  NEW.sender_name := COALESCE(NEW.sender_name, NEW.payer_username, NEW.buyer_username);

  NEW.payee_username := COALESCE(NEW.payee_username, NEW.seller_username, NEW.recipient_name);
  NEW.seller_username := COALESCE(NEW.seller_username, NEW.payee_username);
  NEW.recipient_name := COALESCE(NEW.recipient_name, NEW.payee_username, NEW.seller_username);

  NEW.gross_amount_zar := COALESCE(NULLIF(NEW.gross_amount_zar, 0), NEW.amount_zar, 0);
  NEW.amount_zar := COALESCE(NULLIF(NEW.amount_zar, 0), NEW.gross_amount_zar, 0);
  NEW.property_title := COALESCE(NEW.property_title, NEW.reference);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_escrow_aliases ON public.escrow_transactions;
CREATE TRIGGER trg_sync_escrow_aliases
  BEFORE INSERT OR UPDATE ON public.escrow_transactions
  FOR EACH ROW EXECUTE FUNCTION public.sync_escrow_compatibility_columns();

CREATE OR REPLACE FUNCTION public.sync_moderation_report_aliases()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.target_type := COALESCE(NULLIF(trim(NEW.target_type), ''), NULLIF(trim(NEW.content_type), ''), 'Property Listing');
  NEW.content_type := COALESCE(NULLIF(trim(NEW.content_type), ''), NEW.target_type);
  NEW.details := COALESCE(NEW.details, NEW.reason);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_moderation_aliases ON public.moderation_reports;
CREATE TRIGGER trg_sync_moderation_aliases
  BEFORE INSERT OR UPDATE ON public.moderation_reports
  FOR EACH ROW EXECUTE FUNCTION public.sync_moderation_report_aliases();

-- 5.4 Pin financial amounts and confirmation status on stay_bookings & platform_bookings
CREATE OR REPLACE FUNCTION public.protect_stay_booking_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_service_role() OR public.is_super_admin()) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status := 'Pending'::public.booking_status_enum;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.base_subtotal_zar := OLD.base_subtotal_zar;
      NEW.taxes_zar := OLD.taxes_zar;
      NEW.service_fee_zar := OLD.service_fee_zar;
      NEW.grand_total_zar := OLD.grand_total_zar;
      NEW.pay_today_zar := OLD.pay_today_zar;
      NEW.pay_at_property_zar := OLD.pay_at_property_zar;
      IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status <> 'Cancelled'::public.booking_status_enum THEN
        NEW.status := OLD.status;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_stay_booking_columns ON public.stay_bookings;
CREATE TRIGGER trg_protect_stay_booking_columns
  BEFORE INSERT OR UPDATE ON public.stay_bookings
  FOR EACH ROW EXECUTE FUNCTION public.protect_stay_booking_columns();

CREATE OR REPLACE FUNCTION public.protect_platform_booking_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_service_role() OR public.is_super_admin()) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status := 'Pending';
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.amount_zar := OLD.amount_zar;
      NEW.category := OLD.category;
      NEW.reference := OLD.reference;
      NEW.user_id := OLD.user_id;
      IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status <> 'Cancelled' THEN
        NEW.status := OLD.status;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_platform_booking_columns ON public.platform_bookings;
CREATE TRIGGER trg_protect_platform_booking_columns
  BEFORE INSERT OR UPDATE ON public.platform_bookings
  FOR EACH ROW EXECUTE FUNCTION public.protect_platform_booking_columns();

-- 5.5 Protect KYC scores/approval from client modification
CREATE OR REPLACE FUNCTION public.protect_kyc_sensitive_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_service_role() OR public.is_super_admin()) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status := 'Pending Review'::public.kyc_status_enum;
      NEW.face_match_score := NULL;
      NEW.liveness_score := NULL;
      NEW.provider_reference := NULL;
      NEW.rejection_reason := NULL;
    ELSIF TG_OP = 'UPDATE' THEN
      IF OLD.status = 'Approved' THEN
        RAISE EXCEPTION 'Approved KYC verification records cannot be modified directly.';
      END IF;
      NEW.status := 'Pending Review'::public.kyc_status_enum;
      NEW.face_match_score := OLD.face_match_score;
      NEW.liveness_score := OLD.liveness_score;
      NEW.provider_reference := OLD.provider_reference;
      NEW.rejection_reason := NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_kyc_columns ON public.kyc_verifications;
CREATE TRIGGER trg_protect_kyc_columns
  BEFORE INSERT OR UPDATE ON public.kyc_verifications
  FOR EACH ROW EXECUTE FUNCTION public.protect_kyc_sensitive_columns();

-- 5.6 Save counters, rating summaries, KYC sync & investment gating
CREATE OR REPLACE FUNCTION public.sync_property_save_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_prop_id text;
BEGIN
  v_prop_id := COALESCE(NEW.property_id, OLD.property_id);
  UPDATE public.properties
  SET saves = (SELECT count(*)::integer FROM public.saved_properties WHERE property_id = v_prop_id)
  WHERE id = v_prop_id;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_saved_properties_counter ON public.saved_properties;
CREATE TRIGGER trg_saved_properties_counter
  AFTER INSERT OR DELETE ON public.saved_properties
  FOR EACH ROW EXECUTE FUNCTION public.sync_property_save_count();

CREATE OR REPLACE FUNCTION public.sync_property_rating_summary()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_prop_id text;
BEGIN
  v_prop_id := COALESCE(NEW.property_id, OLD.property_id);
  IF v_prop_id IS NOT NULL THEN
    UPDATE public.properties
    SET
      rating_count = (SELECT count(*)::integer FROM public.reviews WHERE property_id = v_prop_id),
      rating_average = COALESCE((SELECT round(avg(rating)::numeric, 2) FROM public.reviews WHERE property_id = v_prop_id), 0)
    WHERE id = v_prop_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_reviews_rating_summary ON public.reviews;
CREATE TRIGGER trg_reviews_rating_summary
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.sync_property_rating_summary();

CREATE OR REPLACE FUNCTION public.sync_profile_kyc_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE public.profiles
  SET
    kyc_status = NEW.status,
    is_verified = (NEW.status = 'Approved'),
    can_publish = CASE WHEN NEW.status = 'Approved' THEN true ELSE can_publish END,
    status = CASE
      WHEN NEW.status = 'Approved' AND status = 'Pending Verification' THEN 'Active'::public.account_status_enum
      WHEN NEW.status = 'Flagged' THEN 'Restricted'::public.account_status_enum
      ELSE status
    END
  WHERE username = NEW.username;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_profile_kyc ON public.kyc_verifications;
CREATE TRIGGER trg_sync_profile_kyc
  AFTER INSERT OR UPDATE ON public.kyc_verifications
  FOR EACH ROW EXECUTE FUNCTION public.sync_profile_kyc_status();

CREATE OR REPLACE FUNCTION public.require_approved_kyc_for_investment_request()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_super_admin() OR public.is_service_role() OR public.has_approved_kyc(NEW.investor_username)) THEN
    RAISE EXCEPTION 'Verified KYC approval is required before submitting investment requests.' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_require_approved_kyc_for_investment_request ON public.investment_requests;
CREATE TRIGGER trg_require_approved_kyc_for_investment_request
  BEFORE INSERT ON public.investment_requests
  FOR EACH ROW EXECUTE FUNCTION public.require_approved_kyc_for_investment_request();

-- Standard updated_at triggers (every mutable table)
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_agent_profiles_updated_at ON public.agent_profiles;
CREATE TRIGGER trg_agent_profiles_updated_at BEFORE UPDATE ON public.agent_profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_kyc_verifications_updated_at ON public.kyc_verifications;
CREATE TRIGGER trg_kyc_verifications_updated_at BEFORE UPDATE ON public.kyc_verifications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_properties_updated_at ON public.properties;
CREATE TRIGGER trg_properties_updated_at BEFORE UPDATE ON public.properties FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_hotel_reg_updated_at ON public.hotel_registrations;
CREATE TRIGGER trg_hotel_reg_updated_at BEFORE UPDATE ON public.hotel_registrations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_hotel_rooms_updated_at ON public.hotel_rooms;
CREATE TRIGGER trg_hotel_rooms_updated_at BEFORE UPDATE ON public.hotel_rooms FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_stay_bookings_updated_at ON public.stay_bookings;
CREATE TRIGGER trg_stay_bookings_updated_at BEFORE UPDATE ON public.stay_bookings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_car_rentals_updated_at ON public.car_rentals;
CREATE TRIGGER trg_car_rentals_updated_at BEFORE UPDATE ON public.car_rentals FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_wellness_updated_at ON public.wellness_services;
CREATE TRIGGER trg_wellness_updated_at BEFORE UPDATE ON public.wellness_services FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_accom_updated_at ON public.accommodation_services;
CREATE TRIGGER trg_accom_updated_at BEFORE UPDATE ON public.accommodation_services FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_investor_settings_updated_at ON public.investor_settings;
CREATE TRIGGER trg_investor_settings_updated_at BEFORE UPDATE ON public.investor_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_platform_governance_updated_at ON public.platform_governance;
CREATE TRIGGER trg_platform_governance_updated_at BEFORE UPDATE ON public.platform_governance FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_user_gov_overrides_updated_at ON public.user_governance_overrides;
CREATE TRIGGER trg_user_gov_overrides_updated_at BEFORE UPDATE ON public.user_governance_overrides FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_country_configs_updated_at ON public.country_configs;
CREATE TRIGGER trg_country_configs_updated_at BEFORE UPDATE ON public.country_configs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_role_policies_updated_at ON public.role_policies;
CREATE TRIGGER trg_role_policies_updated_at BEFORE UPDATE ON public.role_policies FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_escrow_updated_at ON public.escrow_transactions;
CREATE TRIGGER trg_escrow_updated_at BEFORE UPDATE ON public.escrow_transactions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_moderation_reports_updated_at ON public.moderation_reports;
CREATE TRIGGER trg_moderation_reports_updated_at BEFORE UPDATE ON public.moderation_reports FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_tour_requests_updated_at ON public.tour_requests;
CREATE TRIGGER trg_tour_requests_updated_at BEFORE UPDATE ON public.tour_requests FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_platform_bookings_updated_at ON public.platform_bookings;
CREATE TRIGGER trg_platform_bookings_updated_at BEFORE UPDATE ON public.platform_bookings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_user_travel_prefs_updated_at ON public.user_travel_preferences;
CREATE TRIGGER trg_user_travel_prefs_updated_at BEFORE UPDATE ON public.user_travel_preferences FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_flight_bookings_updated_at ON public.flight_bookings;
CREATE TRIGGER trg_flight_bookings_updated_at BEFORE UPDATE ON public.flight_bookings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_flight_price_alerts_updated_at ON public.flight_price_alerts;
CREATE TRIGGER trg_flight_price_alerts_updated_at BEFORE UPDATE ON public.flight_price_alerts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_compliance_requests_updated_at ON public.compliance_requests;
CREATE TRIGGER trg_compliance_requests_updated_at BEFORE UPDATE ON public.compliance_requests FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_privacy_consents_updated_at ON public.privacy_consents;
CREATE TRIGGER trg_privacy_consents_updated_at BEFORE UPDATE ON public.privacy_consents FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_payout_bank_accounts_updated_at ON public.payout_bank_accounts;
CREATE TRIGGER trg_payout_bank_accounts_updated_at BEFORE UPDATE ON public.payout_bank_accounts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------------------
-- 6. INDEXES (FK Coverage, Search Trigrams, Hot Filters & Single-Default Constraint)
-- ---------------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_profiles_id ON public.profiles(id);
CREATE INDEX IF NOT EXISTS idx_profiles_email_lower ON public.profiles(lower(email));
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_kyc_status ON public.profiles(kyc_status);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_user_id ON public.kyc_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_status ON public.kyc_verifications(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_kyc_audit_events_kyc_id ON public.kyc_audit_events(kyc_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_properties_owner_id ON public.properties(owner_id);
CREATE INDEX IF NOT EXISTS idx_properties_owner_status ON public.properties(owner_id, status);
CREATE INDEX IF NOT EXISTS idx_properties_country_status ON public.properties(country, status);
CREATE INDEX IF NOT EXISTS idx_properties_agent_name ON public.properties(agent_name);
CREATE INDEX IF NOT EXISTS idx_properties_active_catalog ON public.properties(listing_type, property_type, country, price DESC) WHERE status = 'Active';
CREATE INDEX IF NOT EXISTS idx_properties_date_listed ON public.properties(date_listed DESC);
CREATE INDEX IF NOT EXISTS idx_properties_title_trgm ON public.properties USING gin(title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_properties_city_trgm ON public.properties USING gin((address->>'city') gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_saved_properties_property_id ON public.saved_properties(property_id);
CREATE INDEX IF NOT EXISTS idx_saved_searches_username ON public.saved_searches(username);
CREATE INDEX IF NOT EXISTS idx_property_alerts_username ON public.property_alerts(username);
CREATE INDEX IF NOT EXISTS idx_reviews_agent_ts ON public.reviews(agent_name, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_property_id ON public.reviews(property_id);
CREATE INDEX IF NOT EXISTS idx_tour_requests_username ON public.tour_requests(username, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_tour_requests_requester_user_id ON public.tour_requests(requester_user_id);
CREATE INDEX IF NOT EXISTS idx_tour_requests_property_id ON public.tour_requests(property_id);
CREATE INDEX IF NOT EXISTS idx_tour_requests_booking_ref ON public.tour_requests(booking_ref);
CREATE INDEX IF NOT EXISTS idx_messages_participants ON public.messages(sender_username, receiver_username, timestamp ASC);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_unread ON public.messages(receiver_username, is_read, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_calendar_events_username_date ON public.calendar_events(username, date);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(username, is_read, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_investment_requests_investor ON public.investment_requests(investor_username, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_investment_requests_agent ON public.investment_requests(assigned_agent_username);
CREATE INDEX IF NOT EXISTS idx_user_documents_owner_id ON public.user_documents(owner_id);
CREATE INDEX IF NOT EXISTS idx_user_documents_username ON public.user_documents(username, upload_date DESC);
CREATE INDEX IF NOT EXISTS idx_hotel_registrations_owner_id ON public.hotel_registrations(owner_id);
CREATE INDEX IF NOT EXISTS idx_hotel_registrations_status ON public.hotel_registrations(country, city, status);
CREATE INDEX IF NOT EXISTS idx_hotel_rooms_hotel_id ON public.hotel_rooms(hotel_id);
CREATE INDEX IF NOT EXISTS idx_stay_bookings_guest_user_id ON public.stay_bookings(guest_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stay_bookings_email ON public.stay_bookings(lower(guest_email), created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stay_bookings_property ON public.stay_bookings(property_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stay_bookings_status ON public.stay_bookings(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_car_rentals_owner_id ON public.car_rentals(owner_id);
CREATE INDEX IF NOT EXISTS idx_car_rentals_city_status ON public.car_rentals(country, city, status);
CREATE INDEX IF NOT EXISTS idx_wellness_owner_id ON public.wellness_services(owner_id);
CREATE INDEX IF NOT EXISTS idx_wellness_city_status ON public.wellness_services(country, city, status);
CREATE INDEX IF NOT EXISTS idx_accommodation_owner_id ON public.accommodation_services(owner_id);
CREATE INDEX IF NOT EXISTS idx_escrow_country_status ON public.escrow_transactions(country, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_escrow_parties ON public.escrow_transactions(payer_username, payee_username, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moderation_reports_status ON public.moderation_reports(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.governance_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_platform_bookings_user_created ON public.platform_bookings(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_platform_bookings_email ON public.platform_bookings(lower(customer_email), created_at DESC);
CREATE INDEX IF NOT EXISTS idx_platform_bookings_status ON public.platform_bookings(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_settlements_user ON public.payment_settlements(user_id, settled_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_settlements_email ON public.payment_settlements(lower(customer_email), settled_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_settlements_tx_ref_status ON public.payment_settlements(transaction_ref, status);
CREATE INDEX IF NOT EXISTS idx_flight_bookings_user ON public.flight_bookings(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_flight_price_alerts_user ON public.flight_price_alerts(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_compliance_requests_user_id ON public.compliance_requests(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_compliance_requests_status ON public.compliance_requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_privacy_consents_user ON public.privacy_consents(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_payout_bank_accounts_user ON public.payout_bank_accounts(user_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_payout_bank_accounts_single_default ON public.payout_bank_accounts(user_id) WHERE is_default = true;

-- ---------------------------------------------------------------------------------------
-- 7. SECURE RPC FUNCTIONS
-- ---------------------------------------------------------------------------------------

-- 7.1 Server-only view counter (invoked strictly by Express POST /api/properties/:id/view)
CREATE OR REPLACE FUNCTION public.increment_views(prop_id text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE public.properties
  SET views = views + 1
  WHERE id = prop_id AND status = 'Active';
END;
$$;

REVOKE ALL ON FUNCTION public.increment_views(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_views(text) TO service_role;

-- 7.2 Listing moderation RPC (Super Admin or Service Role only)
CREATE OR REPLACE FUNCTION public.review_property_listing(
  p_property_id text,
  p_status public.property_status_enum,
  p_verified boolean DEFAULT NULL,
  p_featured boolean DEFAULT NULL
)
RETURNS public.properties
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_row public.properties;
BEGIN
  IF NOT (public.is_super_admin() OR public.is_service_role()) THEN
    RAISE EXCEPTION 'Forbidden: Super Admin clearance required.';
  END IF;

  UPDATE public.properties
  SET
    status = p_status,
    verified = COALESCE(p_verified, verified),
    featured = COALESCE(p_featured, featured)
  WHERE id = p_property_id
  RETURNING * INTO v_row;

  INSERT INTO public.governance_audit_logs (category, action, actor, actor_id, metadata)
  VALUES (
    'Listing Moderation',
    format('Set property %s to status=%s', p_property_id, p_status::text),
    COALESCE(public.current_username(), 'super_admin'),
    auth.uid(),
    jsonb_build_object('property_id', p_property_id, 'status', p_status, 'verified', p_verified, 'featured', p_featured)
  );

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.review_service_listing(
  p_table text,
  p_id uuid,
  p_status public.service_status,
  p_verified boolean DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NOT (public.is_super_admin() OR public.is_service_role()) THEN
    RAISE EXCEPTION 'Forbidden: Super Admin clearance required.';
  END IF;

  IF p_table = 'car_rentals' THEN
    UPDATE public.car_rentals SET status = p_status, is_verified = COALESCE(p_verified, is_verified) WHERE id = p_id;
  ELSIF p_table = 'wellness_services' THEN
    UPDATE public.wellness_services SET status = p_status, is_verified = COALESCE(p_verified, is_verified) WHERE id = p_id;
  ELSIF p_table = 'accommodation_services' THEN
    UPDATE public.accommodation_services SET status = p_status, is_verified = COALESCE(p_verified, is_verified) WHERE id = p_id;
  ELSE
    RAISE EXCEPTION 'Unsupported service table: %', p_table;
  END IF;
END;
$$;

-- 7.3 KYC submission RPC (always marks Pending Review; accepts optional selfie path)
CREATE OR REPLACE FUNCTION public.submit_kyc_verification(
  p_document_type text,
  p_document_storage_path text DEFAULT NULL,
  p_selfie_storage_path text DEFAULT NULL
)
RETURNS public.kyc_verifications
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_username text := public.current_username();
  v_role public.role_type;
  v_row public.kyc_verifications;
BEGIN
  IF v_user_id IS NULL OR v_username IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  IF NOT public.is_active_account() THEN
    RAISE EXCEPTION 'Suspended accounts cannot submit KYC documents.';
  END IF;

  SELECT role INTO v_role FROM public.profiles WHERE id = v_user_id;

  IF EXISTS (
    SELECT 1 FROM public.kyc_verifications
    WHERE username = v_username
      AND status = 'Approved'
      AND (expires_at IS NULL OR expires_at > now())
  ) THEN
    RAISE EXCEPTION 'Your KYC verification is already approved and active.';
  END IF;

  INSERT INTO public.kyc_verifications (
    user_id, username, role, status, document_type, document_storage_path, selfie_storage_path, provider_payload
  ) VALUES (
    v_user_id,
    v_username,
    COALESCE(v_role, 'user'::public.role_type),
    'Pending Review',
    p_document_type,
    p_document_storage_path,
    p_selfie_storage_path,
    jsonb_build_object('submitted_at', now(), 'source', 'web')
  )
  ON CONFLICT (username) DO UPDATE SET
    status = 'Pending Review',
    document_type = EXCLUDED.document_type,
    document_storage_path = COALESCE(EXCLUDED.document_storage_path, public.kyc_verifications.document_storage_path),
    selfie_storage_path = COALESCE(EXCLUDED.selfie_storage_path, public.kyc_verifications.selfie_storage_path),
    rejection_reason = NULL,
    updated_at = timezone('utc', now())
  RETURNING * INTO v_row;

  INSERT INTO public.kyc_audit_events (kyc_id, verification_id, username, actor_username, actor_role, event_type, action, actor_id, details)
  VALUES (
    v_row.id,
    v_row.id,
    v_username,
    v_username,
    'authenticated',
    'submitted',
    'kyc_submitted',
    v_user_id,
    jsonb_build_object('document_type', p_document_type, 'has_selfie', p_selfie_storage_path IS NOT NULL)
  );

  RETURN v_row;
END;
$$;

-- 7.4 Biometric provider KYC decision RPC
CREATE OR REPLACE FUNCTION public.faceonlive_update_kyc_result(
  p_username text,
  p_match_score numeric,
  p_liveness_score numeric,
  p_provider_reference text DEFAULT NULL,
  p_rejection_reason text DEFAULT NULL
)
RETURNS public.kyc_verifications
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_status public.kyc_status_enum;
  v_row public.kyc_verifications;
BEGIN
  IF NOT (public.is_super_admin() OR public.is_service_role()) THEN
    RAISE EXCEPTION 'Forbidden: Admin or biometric service role required.';
  END IF;

  IF p_rejection_reason IS NOT NULL AND length(trim(p_rejection_reason)) > 0 THEN
    v_status := 'Rejected';
  ELSIF COALESCE(p_match_score, 0) >= 0.82 AND COALESCE(p_liveness_score, 0) >= 0.82 THEN
    v_status := 'Approved';
  ELSE
    v_status := 'Needs Manual Review';
  END IF;

  UPDATE public.kyc_verifications
  SET
    status = v_status,
    face_match_score = p_match_score,
    liveness_score = p_liveness_score,
    provider_reference = COALESCE(p_provider_reference, provider_reference),
    rejection_reason = p_rejection_reason,
    reviewed_by = COALESCE(public.current_username(), 'faceonlive-service'),
    reviewed_at = timezone('utc', now()),
    expires_at = CASE WHEN v_status = 'Approved' THEN timezone('utc', now()) + interval '12 months' ELSE NULL END,
    updated_at = timezone('utc', now())
  WHERE username = p_username
  RETURNING * INTO v_row;

  IF v_row.id IS NOT NULL THEN
    INSERT INTO public.kyc_audit_events (kyc_id, verification_id, username, actor_username, event_type, action, actor_id, details)
    VALUES (
      v_row.id,
      v_row.id,
      p_username,
      'faceonlive-service',
      'biometric_decision',
      'biometric_decision',
      auth.uid(),
      jsonb_build_object('status', v_status, 'match_score', p_match_score, 'liveness_score', p_liveness_score)
    );
  END IF;

  RETURN v_row;
END;
$$;

-- 7.5 Super Admin user governance RPC (also provisions agent_profiles / investor_settings upon approval)
CREATE OR REPLACE FUNCTION public.admin_update_user_governance(
  p_username text,
  p_role public.role_type DEFAULT NULL,
  p_status public.account_status_enum DEFAULT NULL,
  p_kyc_status public.kyc_status_enum DEFAULT NULL,
  p_is_wallet_frozen boolean DEFAULT NULL,
  p_can_publish boolean DEFAULT NULL,
  p_admin_note text DEFAULT NULL
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_row public.profiles;
BEGIN
  IF NOT (public.is_super_admin() OR public.is_service_role()) THEN
    RAISE EXCEPTION 'Forbidden: Super Admin clearance required.';
  END IF;

  UPDATE public.profiles
  SET
    role = COALESCE(p_role, role),
    status = COALESCE(p_status, status),
    kyc_status = COALESCE(p_kyc_status, kyc_status),
    is_verified = CASE WHEN p_kyc_status = 'Approved' THEN true WHEN p_kyc_status IN ('Rejected', 'Flagged') THEN false ELSE is_verified END,
    is_wallet_frozen = COALESCE(p_is_wallet_frozen, is_wallet_frozen),
    can_publish = COALESCE(p_can_publish, can_publish),
    admin_note = COALESCE(p_admin_note, admin_note)
  WHERE username = p_username OR email = p_username
  RETURNING * INTO v_row;

  IF v_row.username IS NOT NULL THEN
    IF v_row.role IN ('agent', 'agency') AND (v_row.is_verified = true OR v_row.can_publish = true) THEN
      INSERT INTO public.agent_profiles (username, bio, email, phone, profile_picture, active_since)
      VALUES (
        v_row.username,
        'Accredited AfriEstate Property Advisor.',
        v_row.email,
        v_row.phone,
        v_row.profile_picture,
        to_char(now(), 'YYYY')
      )
      ON CONFLICT (username) DO NOTHING;
    ELSIF v_row.role = 'investor' THEN
      INSERT INTO public.investor_settings (username, settings)
      VALUES (v_row.username, '{}'::jsonb)
      ON CONFLICT (username) DO NOTHING;
    END IF;
  END IF;

  INSERT INTO public.governance_audit_logs (category, action, actor, actor_id, metadata)
  VALUES (
    'User Governance',
    format('Updated governance controls for %s', p_username),
    COALESCE(public.current_username(), 'super_admin'),
    auth.uid(),
    jsonb_build_object('target', p_username, 'role', p_role, 'status', p_status, 'kyc_status', p_kyc_status, 'wallet_frozen', p_is_wallet_frozen)
  );

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_assign_investment_agent(
  p_request_id uuid,
  p_agent_username text
)
RETURNS public.investment_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_row public.investment_requests;
BEGIN
  IF NOT (public.is_super_admin() OR public.is_service_role()) THEN
    RAISE EXCEPTION 'Forbidden: Super Admin clearance required.';
  END IF;

  UPDATE public.investment_requests
  SET assigned_agent_username = p_agent_username, status = 'Contacted'
  WHERE id = p_request_id
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_guest_bookings()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_email text := lower(COALESCE(auth.jwt() ->> 'email', ''));
  v_claimed integer := 0;
  v_rows integer := 0;
BEGIN
  IF v_uid IS NULL OR v_email = '' OR NOT public.is_active_account() THEN
    RETURN 0;
  END IF;

  UPDATE public.platform_bookings SET user_id = v_uid WHERE user_id IS NULL AND lower(customer_email) = v_email;
  GET DIAGNOSTICS v_rows = ROW_COUNT; v_claimed := v_claimed + v_rows;

  UPDATE public.stay_bookings SET guest_user_id = v_uid WHERE guest_user_id IS NULL AND lower(guest_email) = v_email;
  GET DIAGNOSTICS v_rows = ROW_COUNT; v_claimed := v_claimed + v_rows;

  UPDATE public.flight_bookings SET user_id = v_uid WHERE user_id IS NULL AND lower(COALESCE(passenger_email, '')) = v_email;
  GET DIAGNOSTICS v_rows = ROW_COUNT; v_claimed := v_claimed + v_rows;

  UPDATE public.payment_settlements SET user_id = v_uid WHERE user_id IS NULL AND lower(customer_email) = v_email;
  GET DIAGNOSTICS v_rows = ROW_COUNT; v_claimed := v_claimed + v_rows;

  UPDATE public.tour_requests SET requester_user_id = v_uid WHERE requester_user_id IS NULL AND lower(username) = v_email;
  GET DIAGNOSTICS v_rows = ROW_COUNT; v_claimed := v_claimed + v_rows;

  UPDATE public.compliance_requests SET user_id = v_uid WHERE user_id IS NULL AND lower(requester_email) = v_email;
  GET DIAGNOSTICS v_rows = ROW_COUNT; v_claimed := v_claimed + v_rows;

  RETURN v_claimed;
END;
$$;

REVOKE ALL ON FUNCTION public.has_approved_kyc(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_approved_kyc(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.review_property_listing(text, public.property_status_enum, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_property_listing(text, public.property_status_enum, boolean, boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.review_service_listing(text, uuid, public.service_status, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_service_listing(text, uuid, public.service_status, boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.submit_kyc_verification(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_kyc_verification(text, text, text) TO authenticated;
REVOKE ALL ON FUNCTION public.faceonlive_update_kyc_result(text, numeric, numeric, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.faceonlive_update_kyc_result(text, numeric, numeric, text, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_update_user_governance(text, public.role_type, public.account_status_enum, public.kyc_status_enum, boolean, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_user_governance(text, public.role_type, public.account_status_enum, public.kyc_status_enum, boolean, boolean, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_assign_investment_agent(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_assign_investment_agent(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.claim_guest_bookings() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_guest_bookings() TO authenticated;

-- ---------------------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) ON EVERY TABLE
-- ---------------------------------------------------------------------------------------
DO $$
DECLARE
  t text;
  r record;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles', 'agent_profiles', 'kyc_verifications', 'kyc_audit_events',
    'properties', 'saved_properties', 'saved_searches', 'property_alerts', 'reviews',
    'hotel_registrations', 'hotel_rooms', 'stay_bookings', 'car_rentals',
    'wellness_services', 'accommodation_services', 'tour_requests', 'messages',
    'calendar_events', 'notifications', 'investor_settings', 'investment_requests',
    'user_documents', 'platform_governance', 'user_governance_overrides',
    'country_configs', 'role_policies', 'governance_audit_logs', 'escrow_transactions',
    'moderation_reports', 'platform_bookings', 'payment_settlements',
    'user_travel_preferences', 'flight_bookings', 'flight_price_alerts',
    'compliance_requests', 'privacy_consents', 'payout_bank_accounts'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
  END LOOP;

  FOR r IN SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END
$$;

-- 8.1 profiles & agent_profiles
CREATE POLICY "profiles_select_self_or_admin" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR username = public.current_username() OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "profiles_insert_self_or_admin" ON public.profiles
  FOR INSERT WITH CHECK (id = auth.uid() OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "profiles_update_self_or_admin" ON public.profiles
  FOR UPDATE USING ((id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  WITH CHECK ((id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "profiles_delete_admin_only" ON public.profiles
  FOR DELETE USING (public.is_super_admin() OR public.is_service_role());

CREATE POLICY "agent_profiles_select_public" ON public.agent_profiles
  FOR SELECT USING (true);
CREATE POLICY "agent_profiles_write_owner_or_admin" ON public.agent_profiles
  FOR ALL USING (
    ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  )
  WITH CHECK (
    ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  );

-- 8.2 kyc_verifications & kyc_audit_events
CREATE POLICY "kyc_select_owner_or_admin" ON public.kyc_verifications
  FOR SELECT USING (
    public.is_service_role() OR public.is_super_admin()
    OR (
      (user_id = auth.uid() OR username = public.current_username())
      AND NOT EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND status = 'Suspended'
      )
    )
  );
CREATE POLICY "kyc_insert_owner_or_admin" ON public.kyc_verifications
  FOR INSERT WITH CHECK (
    public.is_service_role() OR public.is_super_admin()
    OR ((user_id = auth.uid() AND username = public.current_username()) AND public.is_active_account())
  );
CREATE POLICY "kyc_update_owner_resubmit_or_admin" ON public.kyc_verifications
  FOR UPDATE USING (
    public.is_service_role() OR public.is_super_admin()
    OR (
      (user_id = auth.uid() OR username = public.current_username())
      AND public.is_active_account()
      AND status IN ('Not Started', 'Pending Review', 'Needs Manual Review', 'Rejected')
    )
  )
  WITH CHECK (
    public.is_service_role() OR public.is_super_admin()
    OR (
      (user_id = auth.uid() OR username = public.current_username())
      AND public.is_active_account()
    )
  );
CREATE POLICY "kyc_delete_admin_only" ON public.kyc_verifications
  FOR DELETE USING (public.is_super_admin() OR public.is_service_role());

CREATE POLICY "kyc_audit_select" ON public.kyc_audit_events
  FOR SELECT USING (
    public.is_service_role() OR public.is_super_admin()
    OR ((username = public.current_username() OR actor_username = public.current_username()) AND public.is_active_account())
  );
CREATE POLICY "kyc_audit_insert" ON public.kyc_audit_events
  FOR INSERT WITH CHECK (public.is_service_role() OR public.is_super_admin());

-- 8.3 properties (enforces owner_id = auth.uid(), is_active_account(), can_publish_listings())
CREATE POLICY "properties_select_active_or_owner" ON public.properties
  FOR SELECT USING (
    status = 'Active'
    OR (owner_id = auth.uid() AND public.is_active_account())
    OR public.is_super_admin()
    OR public.is_service_role()
  );
CREATE POLICY "properties_insert_publisher" ON public.properties
  FOR INSERT WITH CHECK (
    public.is_service_role()
    OR public.is_super_admin()
    OR (
      auth.uid() IS NOT NULL
      AND owner_id IS NOT NULL
      AND owner_id = auth.uid()
      AND public.is_active_account()
      AND public.can_publish_listings()
    )
  );
CREATE POLICY "properties_update_owner_or_admin" ON public.properties
  FOR UPDATE USING (
    public.is_service_role()
    OR public.is_super_admin()
    OR (owner_id = auth.uid() AND public.is_active_account())
  )
  WITH CHECK (
    public.is_service_role()
    OR public.is_super_admin()
    OR (owner_id = auth.uid() AND public.is_active_account())
  );
CREATE POLICY "properties_delete_owner_or_admin" ON public.properties
  FOR DELETE USING (
    public.is_service_role()
    OR public.is_super_admin()
    OR (owner_id = auth.uid() AND public.is_active_account())
  );

-- 8.4 saved_properties, saved_searches, property_alerts, reviews
CREATE POLICY "saved_properties_owner" ON public.saved_properties
  FOR ALL USING ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin())
  WITH CHECK ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin());

CREATE POLICY "saved_searches_owner" ON public.saved_searches
  FOR ALL USING ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin())
  WITH CHECK ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin());

CREATE POLICY "property_alerts_owner" ON public.property_alerts
  FOR ALL USING ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin())
  WITH CHECK ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin());

CREATE POLICY "reviews_select_public" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "reviews_insert_active" ON public.reviews
  FOR INSERT WITH CHECK ((reviewer_username = public.current_username() AND public.is_active_account()) OR public.is_super_admin());
CREATE POLICY "reviews_update_active" ON public.reviews
  FOR UPDATE USING ((reviewer_username = public.current_username() AND public.is_active_account()) OR public.is_super_admin())
  WITH CHECK ((reviewer_username = public.current_username() AND public.is_active_account()) OR public.is_super_admin());
CREATE POLICY "reviews_delete_active" ON public.reviews
  FOR DELETE USING ((reviewer_username = public.current_username() AND public.is_active_account()) OR public.is_super_admin());

-- 8.5 hotels & stay_bookings
CREATE POLICY "hotels_select" ON public.hotel_registrations
  FOR SELECT USING (status = 'active' OR (owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "hotels_insert" ON public.hotel_registrations
  FOR INSERT WITH CHECK ((auth.uid() IS NOT NULL AND owner_id = auth.uid() AND public.can_publish_listings()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "hotels_update" ON public.hotel_registrations
  FOR UPDATE USING ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  WITH CHECK ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "hotels_delete" ON public.hotel_registrations
  FOR DELETE USING ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());

CREATE POLICY "hotel_rooms_select" ON public.hotel_rooms
  FOR SELECT USING (
    public.is_service_role() OR EXISTS (
      SELECT 1 FROM public.hotel_registrations h
      WHERE h.id = hotel_id AND (h.status = 'active' OR (h.owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
    )
  );
CREATE POLICY "hotel_rooms_write" ON public.hotel_rooms
  FOR ALL USING (
    public.is_service_role() OR EXISTS (
      SELECT 1 FROM public.hotel_registrations h
      WHERE h.id = hotel_id AND ((h.owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
    )
  )
  WITH CHECK (
    public.is_service_role() OR EXISTS (
      SELECT 1 FROM public.hotel_registrations h
      WHERE h.id = hotel_id AND ((h.owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
    )
  );

CREATE POLICY "stay_bookings_select_scoped" ON public.stay_bookings
  FOR SELECT USING (
    public.is_service_role() OR public.is_super_admin()
    OR (
      public.is_active_account()
      AND (
        guest_user_id = auth.uid()
        OR lower(guest_email) = lower(COALESCE(public.current_username(), ''))
        OR EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND p.owner_id = auth.uid())
      )
    )
  );
CREATE POLICY "stay_bookings_insert_scoped" ON public.stay_bookings
  FOR INSERT WITH CHECK (
    public.is_service_role()
    OR public.is_super_admin()
    OR (
      auth.uid() IS NOT NULL
      AND guest_user_id = auth.uid()
      AND public.is_financial_active_account()
      AND status = 'Pending'::public.booking_status_enum
    )
  );
CREATE POLICY "stay_bookings_update_scoped" ON public.stay_bookings
  FOR UPDATE USING (
    public.is_service_role() OR public.is_super_admin()
    OR (guest_user_id = auth.uid() AND public.is_financial_active_account())
  )
  WITH CHECK (
    public.is_service_role() OR public.is_super_admin()
    OR (guest_user_id = auth.uid() AND public.is_financial_active_account() AND status = 'Cancelled'::public.booking_status_enum)
  );

-- 8.6 car_rentals, wellness_services, accommodation_services
CREATE POLICY "car_rentals_select" ON public.car_rentals
  FOR SELECT USING (status = 'active' OR (owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "car_rentals_insert" ON public.car_rentals
  FOR INSERT WITH CHECK ((owner_id = auth.uid() AND public.can_publish_listings()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "car_rentals_update" ON public.car_rentals
  FOR UPDATE USING ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  WITH CHECK ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "car_rentals_delete" ON public.car_rentals
  FOR DELETE USING ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());

CREATE POLICY "wellness_select" ON public.wellness_services
  FOR SELECT USING (status = 'active' OR (owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "wellness_insert" ON public.wellness_services
  FOR INSERT WITH CHECK ((owner_id = auth.uid() AND public.can_publish_listings()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "wellness_update" ON public.wellness_services
  FOR UPDATE USING ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  WITH CHECK ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "wellness_delete" ON public.wellness_services
  FOR DELETE USING ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());

CREATE POLICY "accommodation_select" ON public.accommodation_services
  FOR SELECT USING (status = 'active' OR (owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "accommodation_insert" ON public.accommodation_services
  FOR INSERT WITH CHECK ((owner_id = auth.uid() AND public.can_publish_listings()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "accommodation_update" ON public.accommodation_services
  FOR UPDATE USING ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  WITH CHECK ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "accommodation_delete" ON public.accommodation_services
  FOR DELETE USING ((owner_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());

-- 8.7 tour_requests, messages, calendar_events, notifications
CREATE POLICY "tour_requests_select_scoped" ON public.tour_requests
  FOR SELECT USING (
    public.is_super_admin() OR public.is_service_role()
    OR (
      public.is_active_account()
      AND (
        requester_user_id = auth.uid()
        OR lower(username) = lower(COALESCE(public.current_username(), ''))
        OR EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND p.owner_id = auth.uid())
      )
    )
  );
CREATE POLICY "tour_requests_insert_scoped" ON public.tour_requests
  FOR INSERT WITH CHECK (
    public.is_service_role()
    OR (auth.uid() IS NULL AND requester_user_id IS NULL AND status = 'Pending' AND char_length(trim(username)) >= 3 AND char_length(trim(property_title)) >= 2)
    OR (
      public.is_active_account()
      AND (requester_user_id IS NULL OR requester_user_id = auth.uid())
      AND status = 'Pending'
      AND (lower(username) = lower(COALESCE(public.current_username(), '')) OR public.is_super_admin())
    )
  );
CREATE POLICY "tour_requests_update_scoped" ON public.tour_requests
  FOR UPDATE USING (
    public.is_super_admin() OR public.is_service_role() OR (
      public.is_active_account()
      AND (
        requester_user_id = auth.uid()
        OR lower(username) = lower(COALESCE(public.current_username(), ''))
        OR EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND p.owner_id = auth.uid())
      )
    )
  )
  WITH CHECK (
    public.is_super_admin() OR public.is_service_role() OR (
      public.is_active_account()
      AND (
        requester_user_id = auth.uid()
        OR lower(username) = lower(COALESCE(public.current_username(), ''))
        OR EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND p.owner_id = auth.uid())
      )
    )
  );
CREATE POLICY "tour_requests_delete_scoped" ON public.tour_requests
  FOR DELETE USING (
    public.is_super_admin() OR public.is_service_role() OR (
      public.is_active_account()
      AND (requester_user_id = auth.uid() OR lower(username) = lower(COALESCE(public.current_username(), '')))
    )
  );

CREATE POLICY "messages_participants_only" ON public.messages
  FOR SELECT USING (
    public.is_super_admin() OR public.is_service_role() OR (
      public.is_active_account()
      AND (sender_username = public.current_username() OR receiver_username = public.current_username())
    )
  );
CREATE POLICY "messages_insert_sender" ON public.messages
  FOR INSERT WITH CHECK ((sender_username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "messages_update_recipient" ON public.messages
  FOR UPDATE USING ((receiver_username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  WITH CHECK ((receiver_username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());

CREATE POLICY "calendar_events_owner" ON public.calendar_events
  FOR ALL USING ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  WITH CHECK ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());

CREATE POLICY "notifications_owner" ON public.notifications
  FOR SELECT USING ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "notifications_insert_service_or_admin" ON public.notifications
  FOR INSERT WITH CHECK (public.is_service_role() OR public.is_super_admin());
CREATE POLICY "notifications_update_owner" ON public.notifications
  FOR UPDATE USING ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  WITH CHECK ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());

-- 8.8 investor_settings, investment_requests, user_documents
CREATE POLICY "investor_settings_owner" ON public.investor_settings
  FOR ALL USING ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role())
  WITH CHECK ((username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());

CREATE POLICY "investment_requests_select_verified" ON public.investment_requests
  FOR SELECT USING (
    public.is_super_admin() OR public.is_service_role()
    OR (
      public.is_active_account()
      AND (
        investor_username = public.current_username()
        OR (
          assigned_agent_username = public.current_username()
          AND EXISTS (
            SELECT 1 FROM public.profiles pr
            WHERE pr.id = auth.uid() AND pr.is_verified = true AND pr.status IS DISTINCT FROM 'Suspended'
          )
        )
      )
    )
  );
CREATE POLICY "investment_requests_insert_verified" ON public.investment_requests
  FOR INSERT WITH CHECK (
    public.is_super_admin() OR public.is_service_role()
    OR (
      public.is_financial_active_account()
      AND investor_username = public.current_username()
      AND assigned_agent_username IS NULL
      AND public.has_approved_kyc(investor_username)
    )
  );
CREATE POLICY "investment_requests_update_assigned" ON public.investment_requests
  FOR UPDATE USING (
    public.is_super_admin() OR public.is_service_role() OR (assigned_agent_username = public.current_username() AND public.is_active_account())
  )
  WITH CHECK (
    public.is_super_admin() OR public.is_service_role() OR (assigned_agent_username = public.current_username() AND public.is_active_account())
  );

CREATE POLICY "user_documents_owner_or_admin" ON public.user_documents
  FOR ALL USING (
    public.is_super_admin() OR public.is_service_role()
    OR ((owner_id = auth.uid() OR username = public.current_username()) AND public.is_active_account())
  )
  WITH CHECK (
    public.is_super_admin() OR public.is_service_role()
    OR ((owner_id = auth.uid() AND username = public.current_username()) AND public.is_active_account())
  );

-- 8.9 Governance, User Overrides (Admin Only), Escrow & Moderation
CREATE POLICY "governance_read_public" ON public.platform_governance FOR SELECT USING (true);
CREATE POLICY "governance_admin_write" ON public.platform_governance
  FOR ALL USING (public.is_super_admin() OR public.is_service_role())
  WITH CHECK (public.is_super_admin() OR public.is_service_role());

CREATE POLICY "user_governance_overrides_admin_only" ON public.user_governance_overrides
  FOR ALL USING (public.is_super_admin() OR public.is_service_role())
  WITH CHECK (public.is_super_admin() OR public.is_service_role());

CREATE POLICY "country_configs_read_all" ON public.country_configs FOR SELECT USING (true);
CREATE POLICY "country_configs_admin_write" ON public.country_configs
  FOR ALL USING (public.is_super_admin() OR public.is_service_role()) WITH CHECK (public.is_super_admin() OR public.is_service_role());

CREATE POLICY "role_policies_read_all" ON public.role_policies FOR SELECT USING (true);
CREATE POLICY "role_policies_admin_write" ON public.role_policies
  FOR ALL USING (public.is_super_admin() OR public.is_service_role()) WITH CHECK (public.is_super_admin() OR public.is_service_role());

CREATE POLICY "audit_logs_admin_only" ON public.governance_audit_logs
  FOR ALL USING (public.is_super_admin() OR public.is_service_role())
  WITH CHECK (public.is_super_admin() OR public.is_service_role());

CREATE POLICY "escrow_scoped_select" ON public.escrow_transactions
  FOR SELECT USING (
    public.is_super_admin() OR public.is_service_role()
    OR (
      public.is_active_account()
      AND (
        payer_username = public.current_username()
        OR payee_username = public.current_username()
        OR buyer_username = public.current_username()
        OR seller_username = public.current_username()
        OR recipient_name = public.current_username()
      )
    )
  );
CREATE POLICY "escrow_admin_write" ON public.escrow_transactions
  FOR ALL USING (public.is_super_admin() OR public.is_service_role())
  WITH CHECK (public.is_super_admin() OR public.is_service_role());

CREATE POLICY "moderation_reports_select" ON public.moderation_reports
  FOR SELECT USING ((reporter_username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "moderation_reports_insert" ON public.moderation_reports
  FOR INSERT WITH CHECK ((reporter_username = public.current_username() AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "moderation_reports_admin_update" ON public.moderation_reports
  FOR UPDATE USING (public.is_super_admin() OR public.is_service_role())
  WITH CHECK (public.is_super_admin() OR public.is_service_role());

-- 8.10 platform_bookings, payment_settlements (service_role insert ONLY), travel, compliance, privacy, payouts
CREATE POLICY "platform_bookings_select_scoped" ON public.platform_bookings
  FOR SELECT USING (
    public.is_service_role() OR public.is_super_admin()
    OR (public.is_active_account() AND (user_id = auth.uid() OR lower(customer_email) = lower(COALESCE(public.current_username(), ''))))
  );
CREATE POLICY "platform_bookings_insert_scoped" ON public.platform_bookings
  FOR INSERT WITH CHECK (
    public.is_service_role() OR public.is_super_admin()
    OR (auth.uid() IS NOT NULL AND user_id = auth.uid() AND public.is_financial_active_account() AND status = 'Pending')
  );
CREATE POLICY "platform_bookings_update_scoped" ON public.platform_bookings
  FOR UPDATE USING (
    public.is_service_role() OR public.is_super_admin()
    OR (user_id = auth.uid() AND public.is_financial_active_account())
  )
  WITH CHECK (
    public.is_service_role() OR public.is_super_admin()
    OR (user_id = auth.uid() AND public.is_financial_active_account() AND status = 'Cancelled')
  );

-- CRITICAL: Only verified server (service_role) can insert or mutate settlement receipts
CREATE POLICY "payment_settlements_select_scoped" ON public.payment_settlements
  FOR SELECT USING (
    public.is_service_role() OR public.is_super_admin()
    OR (public.is_active_account() AND (user_id = auth.uid() OR lower(customer_email) = lower(COALESCE(public.current_username(), ''))))
  );
CREATE POLICY "payment_settlements_service_insert" ON public.payment_settlements
  FOR INSERT WITH CHECK (public.is_service_role());
CREATE POLICY "payment_settlements_service_update" ON public.payment_settlements
  FOR UPDATE USING (public.is_service_role()) WITH CHECK (public.is_service_role());
CREATE POLICY "payment_settlements_service_delete" ON public.payment_settlements
  FOR DELETE USING (public.is_service_role());

CREATE POLICY "user_travel_prefs_owner" ON public.user_travel_preferences
  FOR ALL USING ((user_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
  WITH CHECK ((user_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin());

CREATE POLICY "flight_bookings_select" ON public.flight_bookings
  FOR SELECT USING (
    public.is_service_role() OR public.is_super_admin()
    OR (public.is_active_account() AND (user_id = auth.uid() OR lower(COALESCE(passenger_email, '')) = lower(COALESCE(public.current_username(), ''))))
  );
CREATE POLICY "flight_bookings_insert" ON public.flight_bookings
  FOR INSERT WITH CHECK (
    public.is_service_role() OR public.is_super_admin()
    OR (user_id = auth.uid() AND public.is_financial_active_account() AND status = 'Pending'::public.booking_status_enum)
  );
CREATE POLICY "flight_bookings_update" ON public.flight_bookings
  FOR UPDATE USING (public.is_service_role() OR public.is_super_admin() OR (user_id = auth.uid() AND public.is_financial_active_account()))
  WITH CHECK (public.is_service_role() OR public.is_super_admin() OR (user_id = auth.uid() AND status = 'Cancelled'::public.booking_status_enum));

CREATE POLICY "flight_price_alerts_owner" ON public.flight_price_alerts
  FOR ALL USING ((user_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
  WITH CHECK ((user_id = auth.uid() AND public.is_active_account()) OR public.is_super_admin());

CREATE POLICY "compliance_requests_select" ON public.compliance_requests
  FOR SELECT USING (
    public.is_service_role() OR public.is_super_admin()
    OR (public.is_active_account() AND (user_id = auth.uid() OR lower(requester_email) = lower(COALESCE(public.current_username(), ''))))
  );
CREATE POLICY "compliance_requests_insert" ON public.compliance_requests
  FOR INSERT WITH CHECK (
    public.is_service_role() OR public.is_super_admin()
    OR (auth.uid() IS NOT NULL AND user_id = auth.uid() AND public.is_active_account())
  );
CREATE POLICY "compliance_requests_admin_update" ON public.compliance_requests
  FOR UPDATE USING (public.is_super_admin() OR public.is_service_role())
  WITH CHECK (public.is_super_admin() OR public.is_service_role());

CREATE POLICY "privacy_consents_owner_or_admin" ON public.privacy_consents
  FOR ALL USING (public.is_service_role() OR public.is_super_admin() OR (user_id = auth.uid() AND public.is_active_account()))
  WITH CHECK (public.is_service_role() OR public.is_super_admin() OR (user_id = auth.uid() AND public.is_active_account()));

CREATE POLICY "payout_bank_accounts_select" ON public.payout_bank_accounts
  FOR SELECT USING ((auth.uid() = user_id AND public.is_active_account()) OR public.is_super_admin() OR public.is_service_role());
CREATE POLICY "payout_bank_accounts_write" ON public.payout_bank_accounts
  FOR ALL USING ((auth.uid() = user_id AND public.is_financial_active_account()) OR public.is_super_admin() OR public.is_service_role())
  WITH CHECK ((auth.uid() = user_id AND public.is_financial_active_account()) OR public.is_super_admin() OR public.is_service_role());

-- ---------------------------------------------------------------------------------------
-- 9. SUPABASE STORAGE BUCKETS (Private KYC & User Document Vault)
-- ---------------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('property-media', 'property-media', true, 15728640, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif', 'image/gif']),
  ('service-images', 'service-images', true, 15728640, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif', 'image/gif']),
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif']),
  ('kyc-documents', 'kyc-documents', false, 10485760, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']),
  ('user-documents', 'user-documents', false, 15728640, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'text/csv'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END
$$;

CREATE POLICY "property_media_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'property-media');
CREATE POLICY "property_media_owner_write" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'property-media'
    AND public.is_active_account()
    AND (storage.foldername(name))[1] IN (auth.uid()::text, 'properties', 'hotels', 'listings')
  );
CREATE POLICY "property_media_owner_update" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'property-media'
    AND ((owner = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
  )
  WITH CHECK (
    bucket_id = 'property-media'
    AND ((owner = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
    AND (storage.foldername(name))[1] IN (auth.uid()::text, 'properties', 'hotels', 'listings')
  );
CREATE POLICY "property_media_owner_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'property-media'
    AND ((owner = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
  );

CREATE POLICY "service_images_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'service-images');
CREATE POLICY "service_images_owner_write" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'service-images'
    AND public.is_active_account()
    AND (storage.foldername(name))[1] IN (auth.uid()::text, 'transport', 'wellness', 'accommodations', 'listings')
  );
CREATE POLICY "service_images_owner_update" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'service-images'
    AND ((owner = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
  )
  WITH CHECK (
    bucket_id = 'service-images'
    AND ((owner = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
    AND (storage.foldername(name))[1] IN (auth.uid()::text, 'transport', 'wellness', 'accommodations', 'listings')
  );
CREATE POLICY "service_images_owner_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'service-images'
    AND ((owner = auth.uid() AND public.is_active_account()) OR public.is_super_admin())
  );

CREATE POLICY "avatars_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "avatars_owner_write" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars'
    AND public.is_active_account()
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
CREATE POLICY "avatars_owner_update" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars'
    AND (((storage.foldername(name))[1] = auth.uid()::text AND public.is_active_account()) OR public.is_super_admin())
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND (((storage.foldername(name))[1] = auth.uid()::text AND public.is_active_account()) OR public.is_super_admin())
  );
CREATE POLICY "avatars_owner_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars'
    AND (((storage.foldername(name))[1] = auth.uid()::text AND public.is_active_account()) OR public.is_super_admin())
  );

-- Private buckets: strict per-user folder isolation + Super Admin / Service Role only
CREATE POLICY "kyc_documents_select_private" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'kyc-documents'
    AND (
      public.is_service_role()
      OR public.is_super_admin()
      OR ((storage.foldername(name))[1] = auth.uid()::text AND public.is_active_account())
    )
  );
CREATE POLICY "kyc_documents_insert_private" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'kyc-documents'
    AND public.is_active_account()
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
CREATE POLICY "kyc_documents_update_private" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'kyc-documents'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_super_admin() OR public.is_service_role())
  )
  WITH CHECK (
    bucket_id = 'kyc-documents'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_super_admin() OR public.is_service_role())
  );
CREATE POLICY "kyc_documents_delete_private" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'kyc-documents'
    AND public.is_super_admin()
  );

CREATE POLICY "user_documents_select_private" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'user-documents'
    AND (
      public.is_service_role()
      OR public.is_super_admin()
      OR ((storage.foldername(name))[1] = auth.uid()::text AND public.is_active_account())
    )
  );
CREATE POLICY "user_documents_insert_private" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'user-documents'
    AND public.is_active_account()
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
CREATE POLICY "user_documents_update_private" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'user-documents'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_super_admin())
  )
  WITH CHECK (
    bucket_id = 'user-documents'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_super_admin())
  );
CREATE POLICY "user_documents_delete_private" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'user-documents'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_super_admin())
  );

-- ---------------------------------------------------------------------------------------
-- 10. REALTIME PUBLICATION
-- ---------------------------------------------------------------------------------------
DO $$
DECLARE
  v_tables text[] := ARRAY[
    'properties', 'notifications', 'messages', 'tour_requests', 'stay_bookings',
    'platform_governance', 'platform_bookings', 'flight_bookings',
    'user_travel_preferences', 'hotel_registrations', 'hotel_rooms',
    'car_rentals', 'wellness_services', 'accommodation_services', 'kyc_verifications'
  ];
  v_tbl text;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH v_tbl IN ARRAY v_tables LOOP
      IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = v_tbl
      ) THEN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', v_tbl);
      END IF;
    END LOOP;
  END IF;
END
$$;

-- ---------------------------------------------------------------------------------------
-- 11. IDEMPOTENT SEED DATA
-- ---------------------------------------------------------------------------------------
INSERT INTO public.country_configs (code, name, region, currency, enabled, featured_hub, vat_rate_pct, stamp_duty_pct, target_rental_yield_pct, monthly_revenue_target_zar)
VALUES
  ('ZA', 'South Africa', 'Southern Africa', 'ZAR', true, true, 15.0, 3.5, 9.8, 1850000),
  ('NG', 'Nigeria', 'West Africa', 'NGN', true, true, 7.5, 2.0, 14.2, 1420000),
  ('KE', 'Kenya', 'East Africa', 'KES', true, true, 16.0, 4.0, 11.4, 980000),
  ('GH', 'Ghana', 'West Africa', 'GHS', true, true, 15.0, 1.0, 12.1, 640000),
  ('RW', 'Rwanda', 'East Africa', 'RWF', true, true, 18.0, 1.5, 10.6, 520000),
  ('EG', 'Egypt', 'North Africa', 'EGP', true, false, 14.0, 2.5, 9.4, 790000),
  ('MA', 'Morocco', 'North Africa', 'MAD', true, false, 20.0, 4.0, 8.7, 610000),
  ('TZ', 'Tanzania', 'East Africa', 'TZS', true, false, 18.0, 1.0, 11.9, 440000),
  ('AO', 'Angola', 'Central Africa', 'AOA', true, false, 14.0, 2.0, 12.8, 380000),
  ('BW', 'Botswana', 'Southern Africa', 'BWP', true, false, 14.0, 5.0, 8.9, 310000),
  ('NA', 'Namibia', 'Southern Africa', 'NAD', true, false, 15.0, 3.0, 8.5, 270000),
  ('SN', 'Senegal', 'West Africa', 'XOF', true, false, 18.0, 5.0, 10.4, 295000)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.role_policies (role_key, label, can_login, can_publish_listings, can_access_investment_desk, requires_kyc_approval, max_active_listings, verification_badge_required)
VALUES
  ('user', 'Property Seeker & Host', true, true, false, false, 5, false),
  ('agent', 'Real Estate Agent', true, true, false, false, 100, true),
  ('investor', 'Investor', true, true, true, false, 25, true),
  ('hotel_manager', 'Hotel Partner & Manager', true, true, false, false, 250, true),
  ('transport', 'Transport Fleet Operator', true, true, false, false, 60, true),
  ('wellness', 'Wellness Sanctuary Partner', true, true, false, false, 40, true),
  ('developer', 'Property Developer', true, true, true, true, 300, true),
  ('agency', 'Brokerage Agency', true, true, false, true, 500, true)
ON CONFLICT (role_key) DO NOTHING;

INSERT INTO public.platform_governance (id, settings, role_controls, country_configs, commission_rates, feature_flags, moderation_settings)
VALUES (
  'global',
  '{
    "siteName": "AfriEstate",
    "tagline": "Real Estate for Real People",
    "maintenanceMode": false,
    "defaultCurrency": "ZAR",
    "defaultLanguage": "en",
    "commissionRates": {"shortStayPercent": 7, "longTermPlacementPercent": 2.5, "salesBoostZar": 299, "propertyManagerMonthlyZar": 199, "hotelCommissionPercent": 5},
    "featureFlags": {"shortStays": true, "longTerm": true, "transport": true, "wellness": true, "flights": true, "neighborhoods": true, "professionals": true, "hotelRegistration": true, "aiConcierge": true, "aiValuation": true},
    "securityPolicies": {"requireKycToPublish": false, "autoModerateListings": true, "strictTitleDeedVerification": true, "sessionTimeoutMinutes": 15, "autoThrottleCooldownSeconds": 15, "aiModel": "gemini-4-hydrogen"}
  }'::jsonb,
  '{
    "user": {"roleKey":"user","label":"Property Seeker & Host","canLogin":true,"canPublishListings":true,"canAccessInvestmentDesk":false,"requiresKycApproval":false,"maxActiveListings":5,"verificationBadgeRequired":false},
    "agent": {"roleKey":"agent","label":"Real Estate Agent","canLogin":true,"canPublishListings":true,"canAccessInvestmentDesk":false,"requiresKycApproval":false,"maxActiveListings":100,"verificationBadgeRequired":true},
    "investor": {"roleKey":"investor","label":"Investor","canLogin":true,"canPublishListings":true,"canAccessInvestmentDesk":true,"requiresKycApproval":false,"maxActiveListings":25,"verificationBadgeRequired":true},
    "hotel_manager": {"roleKey":"hotel_manager","label":"Hotel Partner & Manager","canLogin":true,"canPublishListings":true,"canAccessInvestmentDesk":false,"requiresKycApproval":false,"maxActiveListings":250,"verificationBadgeRequired":true},
    "transport": {"roleKey":"transport","label":"Transport Fleet Operator","canLogin":true,"canPublishListings":true,"canAccessInvestmentDesk":false,"requiresKycApproval":false,"maxActiveListings":60,"verificationBadgeRequired":true},
    "wellness": {"roleKey":"wellness","label":"Wellness Sanctuary Partner","canLogin":true,"canPublishListings":true,"canAccessInvestmentDesk":false,"requiresKycApproval":false,"maxActiveListings":40,"verificationBadgeRequired":true},
    "developer": {"roleKey":"developer","label":"Property Developer","canLogin":true,"canPublishListings":true,"canAccessInvestmentDesk":true,"requiresKycApproval":true,"maxActiveListings":300,"verificationBadgeRequired":true},
    "agency": {"roleKey":"agency","label":"Brokerage Agency","canLogin":true,"canPublishListings":true,"canAccessInvestmentDesk":false,"requiresKycApproval":true,"maxActiveListings":500,"verificationBadgeRequired":true}
  }'::jsonb,
  '[
    {"code":"ZA","name":"South Africa","region":"Southern Africa","currency":"ZAR","enabled":true,"featuredHub":true,"vatRatePct":15,"stampDutyPct":3.5,"targetRentalYieldPct":9.8,"monthlyRevenueTargetZar":1850000},
    {"code":"NG","name":"Nigeria","region":"West Africa","currency":"NGN","enabled":true,"featuredHub":true,"vatRatePct":7.5,"stampDutyPct":2.0,"targetRentalYieldPct":14.2,"monthlyRevenueTargetZar":1420000},
    {"code":"KE","name":"Kenya","region":"East Africa","currency":"KES","enabled":true,"featuredHub":true,"vatRatePct":16,"stampDutyPct":4.0,"targetRentalYieldPct":11.4,"monthlyRevenueTargetZar":980000},
    {"code":"GH","name":"Ghana","region":"West Africa","currency":"GHS","enabled":true,"featuredHub":true,"vatRatePct":15,"stampDutyPct":1.0,"targetRentalYieldPct":12.1,"monthlyRevenueTargetZar":640000},
    {"code":"RW","name":"Rwanda","region":"East Africa","currency":"RWF","enabled":true,"featuredHub":true,"vatRatePct":18,"stampDutyPct":1.5,"targetRentalYieldPct":10.6,"monthlyRevenueTargetZar":520000},
    {"code":"EG","name":"Egypt","region":"North Africa","currency":"EGP","enabled":true,"featuredHub":false,"vatRatePct":14,"stampDutyPct":2.5,"targetRentalYieldPct":9.4,"monthlyRevenueTargetZar":790000},
    {"code":"MA","name":"Morocco","region":"North Africa","currency":"MAD","enabled":true,"featuredHub":false,"vatRatePct":20,"stampDutyPct":4.0,"targetRentalYieldPct":8.7,"monthlyRevenueTargetZar":610000},
    {"code":"TZ","name":"Tanzania","region":"East Africa","currency":"TZS","enabled":true,"featuredHub":false,"vatRatePct":18,"stampDutyPct":1.0,"targetRentalYieldPct":11.9,"monthlyRevenueTargetZar":440000},
    {"code":"AO","name":"Angola","region":"Central Africa","currency":"AOA","enabled":true,"featuredHub":false,"vatRatePct":14,"stampDutyPct":2.0,"targetRentalYieldPct":12.8,"monthlyRevenueTargetZar":380000},
    {"code":"BW","name":"Botswana","region":"Southern Africa","currency":"BWP","enabled":true,"featuredHub":false,"vatRatePct":14,"stampDutyPct":5.0,"targetRentalYieldPct":8.9,"monthlyRevenueTargetZar":310000},
    {"code":"NA","name":"Namibia","region":"Southern Africa","currency":"NAD","enabled":true,"featuredHub":false,"vatRatePct":15,"stampDutyPct":3.0,"targetRentalYieldPct":8.5,"monthlyRevenueTargetZar":270000},
    {"code":"SN","name":"Senegal","region":"West Africa","currency":"XOF","enabled":true,"featuredHub":false,"vatRatePct":18,"stampDutyPct":5.0,"targetRentalYieldPct":10.4,"monthlyRevenueTargetZar":295000}
  ]'::jsonb,
  '{"shortStayPercent": 7, "longTermPlacementPercent": 2.5, "salesBoostZar": 299, "propertyManagerMonthlyZar": 199, "hotelCommissionPercent": 5}'::jsonb,
  '{"shortStays": true, "longTerm": true, "transport": true, "wellness": true, "flights": true, "neighborhoods": true, "professionals": true, "hotelRegistration": true, "aiConcierge": true, "aiValuation": true}'::jsonb,
  '{"requireKycToPublish": false, "autoModerateListings": true, "strictTitleDeedVerification": true, "sessionTimeoutMinutes": 15, "autoThrottleCooldownSeconds": 15, "aiModel": "gemini-4-hydrogen"}'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_governance_overrides (id, user_overrides)
VALUES ('global', '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

COMMIT;
