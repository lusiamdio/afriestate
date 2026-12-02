export type AppPage =
  | 'home'
  | 'about'
  | 'services'
  | 'contact'
  | 'pricing'
  | 'rent-a-car'
  | 'find-wellness'
  | 'book-a-stay'
  | 'long-term-stays'
  | 'book-flights'
  | 'auth'
  | 'property-detail'
  | 'neighborhood-explorer'
  | 'find-professional'
  | 'hotel-registration'
  | 'list-service'
  | 'list-transport'
  | 'list-wellness'
  | 'dashboard'
  | 'seeker-dashboard'
  | 'agent-platform'
  | 'investor-platform'
  | 'compare'
  | 'privacy-policy'
  | 'data-protection'
  | 'popia';

export interface PageRouteDefinition {
  page: AppPage;
  path: string;
  redirectSlug: string;
  label: string;
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
  indexable: boolean;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  schemaType: string;
}

export const PAGE_ROUTE_CONFIG: Record<AppPage, PageRouteDefinition> = {
  home: {
    page: 'home',
    path: '/',
    redirectSlug: 'home',
    label: 'Home',
    title: 'AfriEstate – Verified Homes, Stays & Land in Africa',
    description:
      'Buy, rent, book verified short stays, car hire, and flights across Africa with title-deed checks, escrow protection, and local agents on AfriEstate.',
    keywords:
      'Africa real estate, houses for sale Africa, apartments for rent South Africa Kenya Nigeria Ghana, verified property marketplace, short stays Africa, diaspora property investment',
    ogImage: '/images/coastal_mansion_1779978805301.png',
    indexable: true,
    changefreq: 'daily',
    priority: '1.0',
    schemaType: 'RealEstateAgent',
  },
  about: {
    page: 'about',
    path: '/about',
    redirectSlug: 'about',
    label: 'About Us',
    title: 'About AfriEstate – Trusted African Property Platform',
    description:
      'Learn how AfriEstate connects homebuyers, renters, diaspora investors, and verified real estate professionals across 54 African property markets.',
    keywords:
      'about AfriEstate, African real estate technology, title deed verification Africa, diaspora real estate platform',
    ogImage: '/images/city_johannesburg_skyline.jpg',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.8',
    schemaType: 'AboutPage',
  },
  services: {
    page: 'services',
    path: '/services',
    redirectSlug: 'services',
    label: 'Services',
    title: 'Property, Escrow & Relocation Services | AfriEstate',
    description:
      'Explore title deed verification, bond calculators, rental screening, hospitality onboarding, and cross-border real estate services on AfriEstate.',
    keywords:
      'real estate services Africa, title deed verification, mortgage pre-approval, rental screening, diaspora property management',
    ogImage: '/images/luxury_kitchen_living_1779978720358.png',
    indexable: true,
    changefreq: 'weekly',
    priority: '0.8',
    schemaType: 'Service',
  },
  contact: {
    page: 'contact',
    path: '/contact',
    redirectSlug: 'contact',
    label: 'Contact',
    title: 'Contact AfriEstate – Support & Regional Desks',
    description:
      'Reach AfriEstate regional property advisors, compliance teams, and partner onboarding specialists in Johannesburg, Nairobi, Lagos, and Accra.',
    keywords:
      'contact AfriEstate, African real estate support, property advisor contact, partner onboarding Africa',
    ogImage: '/images/city_nairobi_skyline.jpg',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.7',
    schemaType: 'ContactPage',
  },
  pricing: {
    page: 'pricing',
    path: '/pricing',
    redirectSlug: 'pricing',
    label: 'Plans & Pricing',
    title: 'Plans & Pricing for Seekers, Agents & Investors | AfriEstate',
    description:
      'Compare transparent membership plans for property seekers, accredited real estate agents, landlords, and diaspora investors across Africa.',
    keywords:
      'AfriEstate pricing, real estate agent plans, investor membership Africa, property listing fees',
    ogImage: '/images/house_pool_1779978750296.png',
    indexable: true,
    changefreq: 'weekly',
    priority: '0.8',
    schemaType: 'WebPage',
  },
  'book-a-stay': {
    page: 'book-a-stay',
    path: '/book-a-stay',
    redirectSlug: 'book-a-stay',
    label: 'Short-Term Stays & Hotels',
    title: 'Book Verified Hotels & Short Stays in Africa | AfriEstate',
    description:
      'Reserve boutique hotels, serviced apartments, and verified short-term stays across Cape Town, Nairobi, Lagos, Accra, and Kigali with instant confirmation.',
    keywords:
      'book hotels Africa, short term rentals Cape Town Nairobi Lagos Accra, serviced apartments Africa, verified stays',
    ogImage: '/images/841376502.webp',
    indexable: true,
    changefreq: 'daily',
    priority: '0.9',
    schemaType: 'LodgingBusiness',
  },
  'long-term-stays': {
    page: 'long-term-stays',
    path: '/long-term-stays',
    redirectSlug: 'long-term-stays',
    label: 'Long-Term Rentals',
    title: 'Long-Term Apartments & Homes for Rent | AfriEstate',
    description:
      'Find verified residential leases, student housing, family homes, and corporate apartments across Africa with transparent landlord screening.',
    keywords:
      'long term rentals Africa, apartments for rent, student housing South Africa Kenya, verified residential leases',
    ogImage: '/images/2ec34ce4ca57aef13fc8b3239a99345e.jpg',
    indexable: true,
    changefreq: 'daily',
    priority: '0.9',
    schemaType: 'CollectionPage',
  },
  'rent-a-car': {
    page: 'rent-a-car',
    path: '/rent-a-car',
    redirectSlug: 'rent-a-car',
    label: 'Car Hire & Transport',
    title: 'Car Hire, Airport Transfers & Fleet Rentals | AfriEstate',
    description:
      'Compare airport car rentals, executive SUVs, and chauffeur fleets across major African cities with verified providers and secure Visa checkout.',
    keywords:
      'car hire Africa, airport car rental Johannesburg Nairobi Lagos, executive SUV hire, fleet transport rentals',
    ogImage: '/images/luxury_suv_fleet.jpg',
    indexable: true,
    changefreq: 'daily',
    priority: '0.9',
    schemaType: 'AutoRental',
  },
  'find-wellness': {
    page: 'find-wellness',
    path: '/find-wellness',
    redirectSlug: 'find-wellness',
    label: 'Wellness & Safari Retreats',
    title: 'Luxury Spas, Eco-Lodges & Wellness Retreats | AfriEstate',
    description:
      'Discover curated wellness sanctuaries, safari lodges, and holistic spa retreats across Southern, East, and West Africa with instant booking.',
    keywords:
      'wellness retreats Africa, safari eco lodges, luxury spa destinations South Africa Kenya Morocco',
    ogImage: '/images/safari_lodge_retreat.jpg',
    indexable: true,
    changefreq: 'weekly',
    priority: '0.8',
    schemaType: 'HealthAndBeautyBusiness',
  },
  'book-flights': {
    page: 'book-flights',
    path: '/book-flights',
    redirectSlug: 'book-flights',
    label: 'Book Flights',
    title: 'Book African & International Flights | AfriEstate Travel',
    description:
      'Search live airline fares, compare cabin baggage rules, and book domestic, regional, and international flights across Africa with secure Visa payments.',
    keywords:
      'book flights Africa, cheap flights Johannesburg Nairobi Lagos London, African airline tickets, flight search GDS',
    ogImage: '/images/book_flights_africa.jpg',
    indexable: true,
    changefreq: 'daily',
    priority: '0.9',
    schemaType: 'TravelAgency',
  },
  'property-detail': {
    page: 'property-detail',
    path: '/property',
    redirectSlug: 'property',
    label: 'Property Details',
    title: 'Verified Property Listing Details | AfriEstate',
    description:
      'Inspect floorplans, title-deed verification status, mortgage calculators, neighborhood scores, and book tours directly with verified agents on AfriEstate.',
    keywords:
      'property listing details, verified title deed real estate, buy house Africa, schedule property tour',
    ogImage: '/images/house_suburbs_1779978598551.png',
    indexable: true,
    changefreq: 'daily',
    priority: '0.9',
    schemaType: 'RealEstateListing',
  },
  'neighborhood-explorer': {
    page: 'neighborhood-explorer',
    path: '/neighborhoods',
    redirectSlug: 'neighborhoods',
    label: 'Neighborhood Explorer',
    title: 'African Neighborhood Guides & Price Trends | AfriEstate',
    description:
      'Compare neighborhood safety, schools, transit, nightlife, and property price growth across top African suburbs and urban investment corridors.',
    keywords:
      'African neighborhood guide, Cape Town Johannesburg Nairobi Lagos suburbs, property price trends Africa',
    ogImage: '/images/city_accra_coast.jpg',
    indexable: true,
    changefreq: 'weekly',
    priority: '0.8',
    schemaType: 'CollectionPage',
  },
  'find-professional': {
    page: 'find-professional',
    path: '/find-professional',
    redirectSlug: 'find-professional',
    label: 'Find a Professional',
    title: 'Accredited Real Estate Agents & Conveyancers | AfriEstate',
    description:
      'Connect with vetted real estate agents, property attorneys, valuers, architects, and mortgage originators across Africa on AfriEstate.',
    keywords:
      'real estate agents Africa, property lawyers conveyancers, certified property valuers, mortgage brokers Africa',
    ogImage: '/images/city_lagos_sunset.jpg',
    indexable: true,
    changefreq: 'weekly',
    priority: '0.8',
    schemaType: 'ProfessionalService',
  },
  'hotel-registration': {
    page: 'hotel-registration',
    path: '/hotel-registration',
    redirectSlug: 'hotel-registration',
    label: 'List a Hotel or Stay',
    title: 'Register Your Hotel or Short-Stay Property | AfriEstate',
    description:
      'Onboard boutique hotels, guesthouses, and serviced villas on AfriEstate to accept verified bookings and instant Visa payouts.',
    keywords:
      'register hotel Africa, list short term rental, hospitality partner onboarding, Visa hotel payouts',
    ogImage: '/images/harbour_house_1779978766107.png',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.7',
    schemaType: 'WebPage',
  },
  'list-service': {
    page: 'list-service',
    path: '/list-service',
    redirectSlug: 'list-service',
    label: 'List a Property or Service',
    title: 'Publish Property, Stay or Mobility Listings | AfriEstate',
    description:
      'List verified residential homes, short stays, fleet vehicles, or wellness sanctuaries and reach buyers and travelers across 54 African markets.',
    keywords:
      'list property Africa, publish real estate listing, list car fleet, host short stays',
    ogImage: '/images/modern_house_tan_1779978632706.png',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.7',
    schemaType: 'WebPage',
  },
  'list-transport': {
    page: 'list-transport',
    path: '/list-transport',
    redirectSlug: 'list-transport',
    label: 'List Fleet & Transport',
    title: 'List Rental Vehicles & Chauffeur Fleets | AfriEstate',
    description:
      'Publish verified rental cars, airport shuttles, and executive SUVs on AfriEstate Mobility with transparent daily rates and Visa Direct payouts.',
    keywords:
      'list rental car Africa, fleet partner registration, chauffeur vehicle marketplace',
    ogImage: '/images/executive_sedan_fleet.jpg',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.6',
    schemaType: 'WebPage',
  },
  'list-wellness': {
    page: 'list-wellness',
    path: '/list-wellness',
    redirectSlug: 'list-wellness',
    label: 'List Wellness Sanctuary',
    title: 'List Your Spa or Wellness Retreat | AfriEstate',
    description:
      'Showcase holistic spas, eco-lodges, and wellness retreats to African and international travelers seeking verified sanctuary bookings.',
    keywords:
      'list spa retreat Africa, wellness partner onboarding, eco lodge directory',
    ogImage: '/images/spa_wellness_1779978823248.png',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.6',
    schemaType: 'WebPage',
  },
  compare: {
    page: 'compare',
    path: '/compare',
    redirectSlug: 'compare',
    label: 'Compare Properties',
    title: 'Side-by-Side Property Comparison Tool | AfriEstate',
    description:
      'Compare verified property prices, yields, bedrooms, square footage, infrastructure, and neighborhood amenities side by side on AfriEstate.',
    keywords:
      'compare properties side by side, real estate investment comparison, home buying tool Africa',
    ogImage: '/images/apartment_block_1779978678706.png',
    indexable: true,
    changefreq: 'weekly',
    priority: '0.7',
    schemaType: 'WebApplication',
  },
  auth: {
    page: 'auth',
    path: '/auth',
    redirectSlug: 'auth',
    label: 'Sign In & Registration',
    title: 'Sign In or Create Account | AfriEstate',
    description:
      'Sign in to your AfriEstate seeker, agent, or investor account to manage saved listings, bookings, escrow payments, and verified documents.',
    keywords: 'AfriEstate login, create AfriEstate account, property portal sign in',
    ogImage: '/images/coastal_mansion_1779978805301.png',
    indexable: false,
    changefreq: 'monthly',
    priority: '0.3',
    schemaType: 'WebPage',
  },
  dashboard: {
    page: 'dashboard',
    path: '/dashboard',
    redirectSlug: 'dashboard',
    label: 'Member Hub',
    title: 'Member Hub & Dashboard | AfriEstate',
    description:
      'Manage your saved listings, property tours, escrow payments, KYC documents, and account settings inside the AfriEstate Member Hub.',
    keywords: 'AfriEstate dashboard, member hub, property payments escrow',
    ogImage: '/images/coastal_mansion_1779978805301.png',
    indexable: false,
    changefreq: 'monthly',
    priority: '0.3',
    schemaType: 'WebPage',
  },
  'seeker-dashboard': {
    page: 'seeker-dashboard',
    path: '/seeker-dashboard',
    redirectSlug: 'seeker-dashboard',
    label: 'Property Seeker Hub',
    title: 'Property Seeker Dashboard & Workbench | AfriEstate',
    description:
      'Track saved properties, mortgage affordability, tours, KYC vault, and Visa escrow payments in your Property Seeker Hub.',
    keywords: 'property seeker dashboard, home buyer tools, rental escrow Africa',
    ogImage: '/images/coastal_mansion_1779978805301.png',
    indexable: false,
    changefreq: 'monthly',
    priority: '0.3',
    schemaType: 'WebPage',
  },
  'agent-platform': {
    page: 'agent-platform',
    path: '/agent-platform',
    redirectSlug: 'agent-platform',
    label: 'Agent Platform',
    title: 'Accredited Agent Workspace & Payouts | AfriEstate',
    description:
      'Manage property listings, qualified buyer leads, commission payouts, and scheduling tools on the AfriEstate Agent Platform.',
    keywords: 'real estate agent portal, listing management, agent payouts Africa',
    ogImage: '/images/coastal_mansion_1779978805301.png',
    indexable: false,
    changefreq: 'monthly',
    priority: '0.3',
    schemaType: 'WebPage',
  },
  'investor-platform': {
    page: 'investor-platform',
    path: '/investor-platform',
    redirectSlug: 'investor-platform',
    label: 'Investor Platform',
    title: 'Investor Deal Desk & Portfolio Analytics | AfriEstate',
    description:
      'Review vetted high-yield developments, co-investment allocations, and cross-border distributions on the AfriEstate Investor Platform.',
    keywords: 'African real estate investing, diaspora property portfolio, REIT deals',
    ogImage: '/images/coastal_mansion_1779978805301.png',
    indexable: false,
    changefreq: 'monthly',
    priority: '0.3',
    schemaType: 'WebPage',
  },
  'privacy-policy': {
    page: 'privacy-policy',
    path: '/privacy-policy',
    redirectSlug: 'privacy-policy',
    label: 'Privacy Policy',
    title: 'Privacy Policy & Data Rights | AfriEstate',
    description:
      'Read AfriEstate privacy commitments, user data handling standards, and consent controls across our property and travel marketplace.',
    keywords: 'AfriEstate privacy policy, user data rights, real estate marketplace privacy',
    ogImage: '/images/coastal_mansion_1779978805301.png',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.4',
    schemaType: 'WebPage',
  },
  'data-protection': {
    page: 'data-protection',
    path: '/data-protection',
    redirectSlug: 'data-protection',
    label: 'Data Protection',
    title: 'Data Protection & Security Standards | AfriEstate',
    description:
      'Discover how AfriEstate protects user identity, KYC records, digital signatures, and payment tokens with end-to-end security controls.',
    keywords: 'AfriEstate data protection, KYC encryption, payment security Africa',
    ogImage: '/images/coastal_mansion_1779978805301.png',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.4',
    schemaType: 'WebPage',
  },
  popia: {
    page: 'popia',
    path: '/popia',
    redirectSlug: 'popia',
    label: 'POPIA Compliance',
    title: 'POPIA Compliance & Information Officer | AfriEstate',
    description:
      'Review AfriEstate compliance with South Africa Protection of Personal Information Act (POPIA) standards and information access procedures.',
    keywords: 'POPIA compliance South Africa, AfriEstate POPIA, personal information act real estate',
    ogImage: '/images/coastal_mansion_1779978805301.png',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.4',
    schemaType: 'WebPage',
  },
};

export const ROUTE_ALIASES: Record<string, AppPage> = {
  index: 'home',
  stays: 'book-a-stay',
  hotels: 'book-a-stay',
  rentals: 'long-term-stays',
  'long-term': 'long-term-stays',
  cars: 'rent-a-car',
  transport: 'rent-a-car',
  wellness: 'find-wellness',
  flights: 'book-flights',
  signin: 'auth',
  login: 'auth',
  signup: 'auth',
  register: 'auth',
  'neighborhood-explorer': 'neighborhood-explorer',
  neighborhood: 'neighborhood-explorer',
  professionals: 'find-professional',
  agents: 'agent-platform',
  investors: 'investor-platform',
  seeker: 'seeker-dashboard',
  hub: 'dashboard',
  privacy: 'privacy-policy',
  security: 'data-protection',
};

const PATH_TO_PAGE_MAP: Record<string, AppPage> = Object.values(PAGE_ROUTE_CONFIG).reduce(
  (acc, item) => {
    acc[item.path.toLowerCase()] = item.page;
    return acc;
  },
  {} as Record<string, AppPage>
);

export function normalizePathname(rawPathname: string): string {
  const cleaned = (rawPathname || '/').split('?')[0].split('#')[0].trim();
  if (!cleaned || cleaned === '/') return '/';
  return cleaned.replace(/\/+$/, '') || '/';
}

export function resolveRouteFromLocation(
  rawPathname: string,
  rawSearch = ''
): {
  page: AppPage;
  propertyId?: string;
  neighborhoodId?: string;
  authView?: string;
  redirectNeeded?: boolean;
} {
  const pathname = normalizePathname(rawPathname);
  const searchParams = new URLSearchParams(rawSearch.startsWith('?') ? rawSearch : `?${rawSearch}`);
  const queryPropertyId = searchParams.get('property')?.trim() || undefined;
  const authView = searchParams.get('view')?.trim() || undefined;

  if (pathname === '/' && queryPropertyId) {
    return { page: 'property-detail', propertyId: queryPropertyId, redirectNeeded: true };
  }

  // Handle /go/<slug> or /go/<slug>/<id>
  if (pathname.toLowerCase().startsWith('/go/')) {
    const parts = pathname.slice(4).split('/').filter(Boolean);
    const slug = (parts[0] || '').toLowerCase();
    const tailId = parts[1] ? decodeURIComponent(parts[1]) : undefined;
    const matched =
      (Object.keys(PAGE_ROUTE_CONFIG) as AppPage[]).find(
        (key) => PAGE_ROUTE_CONFIG[key].redirectSlug === slug || key === slug
      ) || ROUTE_ALIASES[slug];

    if (matched === 'property-detail') {
      return { page: 'property-detail', propertyId: tailId || queryPropertyId, redirectNeeded: true };
    }
    if (matched === 'neighborhood-explorer') {
      return { page: 'neighborhood-explorer', neighborhoodId: tailId, redirectNeeded: true };
    }
    if (matched) {
      return { page: matched, authView, redirectNeeded: true };
    }
    return { page: 'home', redirectNeeded: true };
  }

  // Handle /property/:id
  if (pathname.toLowerCase().startsWith('/property/')) {
    const id = decodeURIComponent(pathname.slice('/property/'.length)).trim();
    return { page: 'property-detail', propertyId: id || queryPropertyId };
  }

  // Handle /neighborhoods/:id
  if (pathname.toLowerCase().startsWith('/neighborhoods/')) {
    const id = decodeURIComponent(pathname.slice('/neighborhoods/'.length)).trim();
    return { page: 'neighborhood-explorer', neighborhoodId: id || undefined };
  }

  const exactMatch = PATH_TO_PAGE_MAP[pathname.toLowerCase()];
  if (exactMatch) {
    if (exactMatch === 'property-detail' && queryPropertyId) {
      return { page: 'property-detail', propertyId: queryPropertyId };
    }
    return { page: exactMatch, authView };
  }

  const bareSlug = pathname.slice(1).toLowerCase();
  const aliasMatch = ROUTE_ALIASES[bareSlug];
  if (aliasMatch) {
    return {
      page: aliasMatch,
      authView: bareSlug === 'signup' || bareSlug === 'register' ? 'signup' : authView,
      redirectNeeded: true,
    };
  }

  return { page: 'home' };
}

export function buildPagePath(
  page: AppPage,
  opts?: { propertyId?: string; neighborhoodId?: string; authView?: string }
): string {
  if (page === 'property-detail' && opts?.propertyId) {
    return `/property/${encodeURIComponent(String(opts.propertyId))}`;
  }
  if (page === 'neighborhood-explorer' && opts?.neighborhoodId) {
    return `/neighborhoods/${encodeURIComponent(String(opts.neighborhoodId))}`;
  }
  const basePath = PAGE_ROUTE_CONFIG[page]?.path || '/';
  if (page === 'auth' && opts?.authView && opts.authView !== 'login') {
    return `${basePath}?view=${encodeURIComponent(opts.authView)}`;
  }
  return basePath;
}

export function buildRedirectPath(
  page: AppPage,
  opts?: { propertyId?: string; neighborhoodId?: string }
): string {
  const def = PAGE_ROUTE_CONFIG[page] || PAGE_ROUTE_CONFIG.home;
  if (page === 'property-detail' && opts?.propertyId) {
    return `/go/property/${encodeURIComponent(String(opts.propertyId))}`;
  }
  if (page === 'neighborhood-explorer' && opts?.neighborhoodId) {
    return `/go/neighborhoods/${encodeURIComponent(String(opts.neighborhoodId))}`;
  }
  return `/go/${def.redirectSlug}`;
}

export interface SeoPropertyInput {
  id: string;
  title: string;
  location: string;
  price: number;
  currency?: string;
  description?: string;
  images?: string[];
  bedrooms?: number;
  bathrooms?: number;
  sqft?: number;
  listingType?: string;
  propertyType?: string;
  agent?: { name?: string };
}

export interface SeoMetadataBundle {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  redirectUrl: string;
  robots: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: string;
  ogUrl: string;
  siteName: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  jsonLd: Record<string, any>[];
}

function toAbsoluteUrl(origin: string, pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const cleanOrigin = (origin || '').replace(/\/+$/, '');
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return cleanOrigin ? `${cleanOrigin}${cleanPath}` : cleanPath;
}

export function buildSeoMetadataForRoute(params: {
  page: AppPage;
  origin: string;
  brandName?: string;
  tagline?: string;
  property?: SeoPropertyInput | null;
  neighborhoodId?: string;
  neighborhoodName?: string;
}): SeoMetadataBundle {
  const brand = (params.brandName || 'AfriEstate').trim() || 'AfriEstate';
  const def = PAGE_ROUTE_CONFIG[params.page] || PAGE_ROUTE_CONFIG.home;
  const origin = (params.origin || '').replace(/\/+$/, '');

  let title = def.title.replace(/AfriEstate/g, brand);
  let description = def.description.replace(/AfriEstate/g, brand);
  let keywords = def.keywords;
  let ogImagePath = def.ogImage;
  let ogType = 'website';

  const canonicalPath = buildPagePath(params.page, {
    propertyId: params.property?.id,
    neighborhoodId: params.neighborhoodId,
  });
  const redirectPath = buildRedirectPath(params.page, {
    propertyId: params.property?.id,
    neighborhoodId: params.neighborhoodId,
  });

  if (params.page === 'home' && params.tagline) {
    const candidate = `${brand} – ${params.tagline}`;
    title = candidate.length <= 65 ? candidate : def.title.replace(/AfriEstate/g, brand);
  }

  if (params.page === 'property-detail' && params.property) {
    const p = params.property;
    const rawTitle = `${p.title} – ${p.location} | ${brand}`;
    title = rawTitle.length > 68 ? `${p.title.slice(0, 42)} – ${brand}` : rawTitle;
    const rawDesc =
      p.description?.trim() ||
      `${p.title} in ${p.location}. ${p.bedrooms || 0} beds, ${p.bathrooms || 0} baths, verified listing with title checks on ${brand}.`;
    description = rawDesc.length > 160 ? `${rawDesc.slice(0, 157)}...` : rawDesc;
    keywords = `${p.title}, ${p.location} real estate, ${p.propertyType || 'property'} ${p.listingType || 'for sale'}, ${brand}`;
    if (Array.isArray(p.images) && p.images[0]) {
      ogImagePath = p.images[0];
    }
    ogType = 'product';
  } else if (params.page === 'neighborhood-explorer' && params.neighborhoodName) {
    title = `${params.neighborhoodName} Neighborhood Guide | ${brand}`;
    description = `Explore ${params.neighborhoodName} safety, schools, transit, rent & sale price trends, and verified properties on ${brand}.`.slice(
      0,
      160
    );
  }

  const canonicalUrl = toAbsoluteUrl(origin, canonicalPath);
  const redirectUrl = toAbsoluteUrl(origin, redirectPath);
  const ogImage = toAbsoluteUrl(origin, ogImagePath);

  const breadcrumbItems: Array<Record<string, any>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: `${brand} Home`,
      item: toAbsoluteUrl(origin, '/'),
    },
  ];
  if (params.page !== 'home') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name:
        params.page === 'property-detail' && params.property
          ? params.property.title
          : params.neighborhoodName || def.label,
      item: canonicalUrl,
    });
  }

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: brand,
    url: toAbsoluteUrl(origin, '/'),
    logo: toAbsoluteUrl(origin, '/images/coastal_mansion_1779978805301.png'),
    sameAs: ['https://www.instagram.com/afriestate'],
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: brand,
    url: toAbsoluteUrl(origin, '/'),
    potentialAction: {
      '@type': 'SearchAction',
      target: `${toAbsoluteUrl(origin, '/')}?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  };

  const jsonLd: Record<string, any>[] = [organizationSchema, websiteSchema, breadcrumbSchema];

  if (params.page === 'property-detail' && params.property) {
    const p = params.property;
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: p.title,
      description,
      url: canonicalUrl,
      image: ogImage,
      offers: {
        '@type': 'Offer',
        price: p.price,
        priceCurrency: p.currency || 'ZAR',
        availability: 'https://schema.org/InStock',
        url: canonicalUrl,
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: p.location,
      },
      numberOfRooms: p.bedrooms || undefined,
      numberOfBathroomsTotal: p.bathrooms || undefined,
    });
  } else {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': def.schemaType,
      name: title,
      description,
      url: canonicalUrl,
      image: ogImage,
      ...(params.page === 'home'
        ? {
            areaServed: 'Africa',
            serviceType: [
              'Residential Real Estate',
              'Short-Term Stays',
              'Long-Term Rentals',
              'Car Hire',
              'Flight Bookings',
            ],
          }
        : {}),
    });
  }

  if (params.page === 'home' || params.page === 'pricing') {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: `How does ${brand} verify property listings across Africa?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `${brand} performs agent identity KYC, title-deed document integrity checks, and escrow verification before publishing residential, rental, and stay listings.`,
          },
        },
        {
          '@type': 'Question',
          name: `Can diaspora buyers and travelers pay securely on ${brand}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Yes. Short-stay reservations, car hire, and flight bookings support card validation, Visa checkout, and verified bank payout rails.`,
          },
        },
      ],
    });
  }

  return {
    title,
    description,
    keywords,
    canonicalUrl,
    redirectUrl,
    robots: def.indexable
      ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      : 'noindex, nofollow',
    ogTitle: title,
    ogDescription: description,
    ogImage,
    ogType,
    ogUrl: canonicalUrl,
    siteName: brand,
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: ogImage,
    jsonLd,
  };
}

function upsertMetaTag(
  selectorAttr: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${selectorAttr}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(selectorAttr, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyClientSeoMetadata(bundle: SeoMetadataBundle): void {
  if (typeof document === 'undefined') return;
  document.title = bundle.title;

  upsertMetaTag('name', 'description', bundle.description);
  upsertMetaTag('name', 'keywords', bundle.keywords);
  upsertMetaTag('name', 'robots', bundle.robots);
  upsertMetaTag('property', 'og:type', bundle.ogType);
  upsertMetaTag('property', 'og:site_name', bundle.siteName);
  upsertMetaTag('property', 'og:title', bundle.ogTitle);
  upsertMetaTag('property', 'og:description', bundle.ogDescription);
  upsertMetaTag('property', 'og:url', bundle.ogUrl);
  upsertMetaTag('property', 'og:image', bundle.ogImage);
  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', bundle.twitterTitle);
  upsertMetaTag('name', 'twitter:description', bundle.twitterDescription);
  upsertMetaTag('name', 'twitter:image', bundle.twitterImage);

  let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', bundle.canonicalUrl);

  let ldScript = document.getElementById('afriestate-dynamic-jsonld') as HTMLScriptElement | null;
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.id = 'afriestate-dynamic-jsonld';
    ldScript.type = 'application/ld+json';
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(bundle.jsonLd);
}

function escapeHtmlAttr(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function injectSeoMetadataIntoHtml(html: string, bundle: SeoMetadataBundle): string {
  const safeJsonLd = JSON.stringify(bundle.jsonLd).replace(/</g, '\\u003c');
  const headTags = [
    `<title>${escapeHtmlAttr(bundle.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(bundle.description)}" />`,
    `<meta name="keywords" content="${escapeHtmlAttr(bundle.keywords)}" />`,
    `<meta name="robots" content="${escapeHtmlAttr(bundle.robots)}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(bundle.canonicalUrl)}" />`,
    `<meta property="og:type" content="${escapeHtmlAttr(bundle.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(bundle.siteName)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(bundle.ogTitle)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(bundle.ogDescription)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(bundle.ogUrl)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(bundle.ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(bundle.twitterTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(bundle.twitterDescription)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(bundle.twitterImage)}" />`,
    `<script id="afriestate-dynamic-jsonld" type="application/ld+json">${safeJsonLd}</script>`,
  ].join('\n    ');

  let next = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name=["'](?:description|keywords|robots)["'][^>]*>/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<meta\s+property=["']og:(?:type|site_name|title|description|url|image)["'][^>]*>/gi, '')
    .replace(/<meta\s+name=["']twitter:(?:card|title|description|image)["'][^>]*>/gi, '')
    .replace(/<script\s+id=["']afriestate-dynamic-jsonld["'][\s\S]*?<\/script>/gi, '');

  return next.replace('</head>', `    ${headTags}\n  </head>`);
}
