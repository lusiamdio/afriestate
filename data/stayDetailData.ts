export type UserIntentType = 'Traveler' | 'Business Traveler' | 'Family Traveler' | 'Investor' | 'Property Professional';
export type StayTermMode = 'short-term' | 'long-term';
export type MapModeType = 'Standard' | 'Satellite' | 'Nearby' | 'Transport' | 'Attractions' | 'Restaurants' | 'Investment';

export interface StayPropertyProfile {
  id: string;
  name: string;
  subtitle: string;
  country: string;
  province: string;
  city: string;
  suburb: string;
  category: string;
  propertyType: 'Hotel' | 'Resort' | 'Villa' | 'Serviced Apartment' | 'Safari Lodge';
  starRating: number;
  score: number;
  scoreLabel: string;
  reviewCount: number;
  nightlyFromZar: number;
  monthlyFromZar: number;
  locationLabel: string;
  heroImages: {
    url: string;
    category: 'Rooms' | 'Suites' | 'Pool' | 'Dining' | 'Spa' | 'Exterior' | 'Views' | 'Amenities';
    caption: string;
    specs: string;
    aiTags: string[];
  }[];
  overviewShort: string;
  overviewExtended: string;
  investmentEligible: boolean;
  investmentData?: {
    estimatedValue: string;
    annualRevenue: string;
    averageOccupancy: string;
    grossYield: string;
    marketGrowth: string;
    demand: string;
    risk: string;
    growth: string;
    liquidity: string;
    aiSummary: string;
  };
  specs: {
    rooms: number;
    floors: number;
    opened: number;
    lastRenovated: number;
    languages: string;
    checkIn: string;
    checkOut: string;
  };
  sustainabilityScore: number;
  certifications: string[];
}

export interface RatePlanOption {
  id: string;
  name: 'Flexible' | 'Non-refundable' | 'Breakfast Included' | 'Long-Term Corporate Monthly';
  nightlyZar: number;
  monthlyZar: number;
  perks: string[];
  excluded?: string;
  badgeText?: string;
}

export interface RoomCatalogItem {
  id: string;
  name: string;
  category: 'Rooms' | 'Suites' | 'Villas' | 'Entire Residence';
  sizeSqm: number;
  viewLabel: string;
  bedConfig: string;
  sleeps: number;
  leftCount: number;
  image: string;
  features: string[];
  cancellationSummary: string;
  cancellationCutoff: string;
  afterCutoffRule: string;
  ratePlans: RatePlanOption[];
}

export interface VerifiedGuestReview {
  id: string;
  guestName: string;
  country: string;
  rating: number;
  stayedNights: number;
  travelType: 'Couples' | 'Families' | 'Business' | 'Solo' | 'Friends';
  roomName: string;
  date: string;
  quote: string;
  helpfulCount: number;
}

export function createDefaultStayProfileTemplate(
  overrides: Partial<StayPropertyProfile> = {}
): StayPropertyProfile {
  return {
    id: '',
    name: 'Verified Stay Listing',
    subtitle: 'Hospitality Listing',
    country: 'South Africa',
    province: '',
    city: '',
    suburb: '',
    category: 'Hotels',
    propertyType: 'Hotel',
    starRating: 4,
    score: 0,
    scoreLabel: 'Verified Stay',
    reviewCount: 0,
    nightlyFromZar: 0,
    monthlyFromZar: 0,
    locationLabel: '',
    heroImages: [
      {
        url: '/images/841376502.webp',
        category: 'Exterior',
        caption: 'Property Overview',
        specs: 'Verified Hospitality Listing',
        aiTags: ['Verified'],
      },
    ],
    overviewShort: '',
    overviewExtended: '',
    investmentEligible: false,
    specs: {
      rooms: 1,
      floors: 1,
      opened: 2024,
      lastRenovated: 2025,
      languages: 'English',
      checkIn: '14:00',
      checkOut: '11:00',
    },
    sustainabilityScore: 80,
    certifications: [],
    ...overrides,
  };
}

export const STAY_CATALOG_PROPERTIES: StayPropertyProfile[] = [];

export const ROOM_CATALOG: RoomCatalogItem[] = [
  {
    id: 'deluxe-ocean-suite',
    name: 'Deluxe Ocean View Suite',
    category: 'Suites',
    sizeSqm: 42,
    viewLabel: 'Ocean view',
    bedConfig: 'King bed',
    sleeps: 2,
    leftCount: 3,
    image: '/images/841376502.webp',
    features: ['Free Wi-Fi', 'Breakfast available', 'Free cancellation', 'Private ocean terrace', 'Workspace desk'],
    cancellationSummary: 'Free cancellation Until 10 December',
    cancellationCutoff: '10 December 2026',
    afterCutoffRule: "First night's charge applies after 10 December 2026.",
    ratePlans: [
      {
        id: 'flex',
        name: 'Flexible',
        nightlyZar: 2450,
        monthlyZar: 48500,
        perks: ['Free cancellation', 'Pay at property or online', 'Breakfast optional'],
      },
      {
        id: 'nonref',
        name: 'Non-refundable',
        nightlyZar: 2180,
        monthlyZar: 43200,
        perks: ['Save 11%', 'Instant confirmation'],
        excluded: 'No cancellation after booking',
        badgeText: 'Best Value',
      },
      {
        id: 'breakfast',
        name: 'Breakfast Included',
        nightlyZar: 2850,
        monthlyZar: 54900,
        perks: ['Daily Ubuntu breakfast for 2', 'Free cancellation'],
      },
      {
        id: 'longterm',
        name: 'Long-Term Corporate Monthly',
        nightlyZar: 1790,
        monthlyZar: 44500,
        perks: ['30+ night monthly rate', 'Weekly housekeeping & fibre included', 'Flexible corporate invoice'],
      },
    ],
  },
  {
    id: 'executive-courtyard-suite',
    name: 'Executive Residence One-Bedroom',
    category: 'Entire Residence',
    sizeSqm: 68,
    viewLabel: 'Pool & Mountain view',
    bedConfig: 'Super King + Lounge Sofa',
    sleeps: 4,
    leftCount: 4,
    image: '/images/280162474.jpg',
    features: ['Full kitchen', 'Free Wi-Fi', 'Dedicated workspace', 'Free cancellation', 'Washer & dryer'],
    cancellationSummary: 'Free cancellation Until 10 December',
    cancellationCutoff: '10 December 2026',
    afterCutoffRule: "First night's charge applies for cancellations within 48 hours of arrival.",
    ratePlans: [
      {
        id: 'flex',
        name: 'Flexible',
        nightlyZar: 3450,
        monthlyZar: 62000,
        perks: ['Free cancellation', 'Pay at property', 'Full residence kitchen'],
      },
      {
        id: 'nonref',
        name: 'Non-refundable',
        nightlyZar: 3070,
        monthlyZar: 55800,
        perks: ['Save 11%', 'Priority check-in'],
        excluded: 'No cancellation',
      },
      {
        id: 'breakfast',
        name: 'Breakfast Included',
        nightlyZar: 3890,
        monthlyZar: 68500,
        perks: ['Daily Ubuntu breakfast', 'Free cancellation'],
      },
      {
        id: 'longterm',
        name: 'Long-Term Corporate Monthly',
        nightlyZar: 2290,
        monthlyZar: 56000,
        perks: ['Ideal for 1–12 month relocations', 'Dedicated parking bay & fibre included'],
      },
    ],
  },
  {
    id: 'presidential-atlantic-villa',
    name: 'Presidential Two-Bedroom Ocean Villa',
    category: 'Villas',
    sizeSqm: 138,
    viewLabel: 'Panoramic Atlantic Ocean',
    bedConfig: '2 King Beds',
    sleeps: 4,
    leftCount: 1,
    image: '/images/photo-1600596542815-ffad4c1539a9.avif',
    features: ['Private plunge pool', 'Dedicated butler', 'Free Wi-Fi', 'Airport transfer included', 'Family dining deck'],
    cancellationSummary: 'Free cancellation Until 8 December',
    cancellationCutoff: '8 December 2026',
    afterCutoffRule: '50% deposit retained if cancelled within 72 hours of check-in.',
    ratePlans: [
      {
        id: 'flex',
        name: 'Flexible',
        nightlyZar: 6850,
        monthlyZar: 118000,
        perks: ['Free cancellation', 'Chauffeur airport pick-up', 'Private pool deck'],
      },
      {
        id: 'nonref',
        name: 'Non-refundable',
        nightlyZar: 6090,
        monthlyZar: 105000,
        perks: ['Save 11%', 'Guaranteed top floor wing'],
        excluded: 'No cancellation',
      },
      {
        id: 'breakfast',
        name: 'Breakfast Included',
        nightlyZar: 7450,
        monthlyZar: 126000,
        perks: ['Private chef breakfast on terrace', 'Free cancellation'],
      },
      {
        id: 'longterm',
        name: 'Long-Term Corporate Monthly',
        nightlyZar: 4950,
        monthlyZar: 109000,
        perks: ['Private diplomatic security wing', 'Concierge & spa membership included'],
      },
    ],
  },
];

export const AMENITIES_BY_GROUP = {
  Popular: ['Free Wi-Fi', 'Swimming pool', 'Free parking', 'Restaurant', 'Air conditioning', 'Room service'],
  Wellness: ['Spa', 'Gym', 'Sauna', 'Massage', 'Steam room'],
  Business: ['Business centre', 'Meeting rooms', 'Conference facilities', 'Printing', 'High-speed Wi-Fi'],
  Family: ['Family rooms', "Children's pool", 'Kids activities', 'Babysitting'],
};

export const ALL_64_AMENITIES = [
  'Free high-speed Wi-Fi (300 Mbps)', 'Solar-backed power resilience', 'Heated infinity pool', 'Free gated underground parking',
  'Ubuntu Signature Restaurant', 'Sunset Rooftop Lounge', '24-hour room service', 'Individual climate control',
  'Full-service mineral spa', '24/7 fitness studio', 'Cedarwood sauna', 'Aromatherapy massage suites',
  'Eucalyptus steam room', 'Yoga & breathwork deck', 'Executive business centre', '6 private meeting boardrooms',
  '320-seat Atlantic conference hall', 'Wireless printing & concierge tech', 'Dual-ISP redundant enterprise Wi-Fi', 'Soundproofed acoustic glazing',
  'Interconnecting family suites', "Heated children's splash pool", 'Curated kids discovery club', 'Vetted evening babysitting',
  'Bottle warmers & cribs on request', 'Wheelchair accessible step-free lobby', 'Accessible basement elevator', 'Accessible roll-in rain showers',
  'Priority accessible parking bays', 'Visual & audio fire alarms', '24-hour multi-lingual front desk', 'Private airport chauffeur fleet',
  'Electric vehicle fast chargers', 'In-suite espresso machine', 'Walk-in rain shower & soaking tub', 'Organic African botanical toiletries',
  'Digital mobile room key access', 'In-room laptop safe', 'Iron & vertical steamer', 'Daily housekeeping & turndown',
  'Extended-stay washer & dryer suites', 'Full designer induction kitchenettes', 'Dishwasher & wine cooler', 'Private oceanfront dining terrace',
  'Baggage vault & early shower lounge', 'On-site medical doctor on call', '24/7 biometric perimeter security', 'CCTV monitored grounds',
  'Tour & safari desk', 'Curated Winelands shuttle', 'Private art gallery corridor', 'Filtered sparkling & still water taps',
  'Rainwater harvesting irrigation', 'Zero single-use plastics', 'Vegetarian, vegan & halal kitchens', 'Sommelier cellar tastings',
  'Poolside cabana dining', 'Shoe shine & express pressing', 'Currency exchange & multi-currency POS', 'Corporate VAT invoicing',
  'Flexible monthly extended-stay billing', 'Luggage porter & valet', 'Pet-friendly diplomatic arrangements on request', 'Direct Camps Bay beach gate',
];

export const ACCESSIBILITY_FEATURES = [
  { label: 'Wheelchair accessible entrance', category: 'Mobility' },
  { label: 'Accessible parking', category: 'Parking' },
  { label: 'Accessible rooms', category: 'Rooms' },
  { label: 'Elevator', category: 'Vertical Access' },
  { label: 'Accessible bathroom', category: 'Bathroom' },
  { label: 'Step-free dining terrace', category: 'Dining' },
  { label: 'Braille floor signage', category: 'Visual' },
  { label: 'Hearing loop at reception', category: 'Audio' },
];

export const NEARBY_LANDMARKS = [
  { name: 'Camps Bay Beach', dist: '400 m', mode: 'Nearby' as MapModeType, walkTime: '5 min walk', x: '24%', y: '56%' },
  { name: 'Promenade Restaurants', dist: '150 m', mode: 'Restaurants' as MapModeType, walkTime: '2 min walk', x: '36%', y: '48%' },
  { name: 'V&A Waterfront', dist: '7.2 km', mode: 'Attractions' as MapModeType, walkTime: '14 min drive', x: '68%', y: '28%' },
  { name: 'Cape Town CBD', dist: '5.4 km', mode: 'Transport' as MapModeType, walkTime: '11 min drive', x: '74%', y: '44%' },
  { name: 'Table Mountain Aerial Cableway', dist: '4.8 km', mode: 'Attractions' as MapModeType, walkTime: '9 min drive', x: '58%', y: '68%' },
  { name: 'Cape Town International Airport', dist: '24 km', mode: 'Transport' as MapModeType, walkTime: '26 min express', x: '84%', y: '72%' },
];

export const NEIGHBORHOOD_AI_SCORES = [
  { label: 'Walkability', score: 92 },
  { label: 'Safety', score: 89 },
  { label: 'Dining', score: 96 },
  { label: 'Transport', score: 87 },
  { label: 'Tourism', score: 98 },
  { label: 'Business access', score: 84 },
];

export const REVIEW_CATEGORY_SCORES = [
  { label: 'Cleanliness', score: 9.6 },
  { label: 'Comfort', score: 9.5 },
  { label: 'Location', score: 9.7 },
  { label: 'Facilities', score: 9.3 },
  { label: 'Staff', score: 9.6 },
  { label: 'Value', score: 9.1 },
  { label: 'Wi-Fi', score: 9.2 },
];

export const VERIFIED_REVIEWS: VerifiedGuestReview[] = [
  {
    id: 'rev-1',
    guestName: 'Maria S.',
    country: 'Angola',
    rating: 5,
    stayedNights: 5,
    travelType: 'Families',
    roomName: 'Executive Residence One-Bedroom',
    date: 'October 2026',
    quote:
      'Beautiful property with excellent service. Having both hotel breakfast at Ubuntu and a full kitchen for our children made a five-night Cape Town stay effortless.',
    helpfulCount: 28,
  },
  {
    id: 'rev-2',
    guestName: 'David M.',
    country: 'South Africa',
    rating: 5,
    stayedNights: 3,
    travelType: 'Business',
    roomName: 'Deluxe Ocean View Suite',
    date: 'October 2026',
    quote:
      'Fibre speed stayed rock solid across back-to-back video calls and board meetings in the business wing, and Sunset Terrace was ideal for client dinners.',
    helpfulCount: 19,
  },
  {
    id: 'rev-3',
    guestName: 'Amara K.',
    country: 'Kenya',
    rating: 5,
    stayedNights: 4,
    travelType: 'Couples',
    roomName: 'Deluxe Ocean View Suite',
    date: 'September 2026',
    quote:
      'Unbeatable ocean views, quiet soundproofed rooms, and genuinely warm concierge help booking our Winelands driver.',
    helpfulCount: 24,
  },
  {
    id: 'rev-4',
    guestName: 'Tariq B.',
    country: 'Nigeria',
    rating: 4,
    stayedNights: 32,
    travelType: 'Solo',
    roomName: 'Executive Residence One-Bedroom',
    date: 'August 2026',
    quote:
      'Booked a one-month corporate extended stay. Monthly pricing was transparent, laundry and parking ran smoothly, though weekend street parking outside can fill fast.',
    helpfulCount: 15,
  },
  {
    id: 'rev-5',
    guestName: 'Claire & Hugo V.',
    country: 'France',
    rating: 5,
    stayedNights: 6,
    travelType: 'Friends',
    roomName: 'Presidential Two-Bedroom Ocean Villa',
    date: 'August 2026',
    quote:
      'The villa plunge pool overlooking Camps Bay at dusk felt extraordinary. Everything matched the verified photos completely.',
    helpfulCount: 31,
  },
];

export const UBUNTU_MENU_HIGHLIGHTS = [
  { course: 'Starter', name: 'West Coast Mussel & Saffron Velouté', priceZar: 195, notes: 'Artisan sourdough · Fresh sea fennel' },
  { course: 'Signature', name: 'Cape Malay Spiced Linefish', priceZar: 365, notes: 'Sustainably caught · Jasmine rice & charred baby carrots' },
  { course: 'Signature', name: 'Karoo Lamb Saddle & Herb Jus', priceZar: 410, notes: 'Roasted heirloom squash · Red wine reduction' },
  { course: 'Plant-Based', name: 'Charred Aubergine & Harissa Chickpea Bowl', priceZar: 245, notes: 'Tahini yogurt · Pomegranate & flatbread' },
  { course: 'Dessert', name: 'Rooibos Crème Brûlée', priceZar: 145, notes: 'Caramelized fig & honeycomb' },
];

export const WELLNESS_EXPERIENCES = [
  { title: 'Cape Town Wine Tour', duration: 'Half Day · Private Chauffeur', priceZar: 1950, tag: 'Curated Excursion' },
  { title: 'Table Mountain Summit Pass', duration: '3 Hours · Priority Cableway', priceZar: 890, tag: 'Landmark Access' },
  { title: 'Camps Bay Sunset Beach Experience', duration: '2 Hours · Private Cabana', priceZar: 650, tag: 'Coastal Leisure' },
  { title: 'Big Five Private Safari Transfer', duration: 'Full Day · Aquila / Reserve', priceZar: 3450, tag: 'Wildlife' },
  { title: 'Bo-Kaap & Waterfront Cultural Tour', duration: '3.5 Hours · Guided Historian', priceZar: 980, tag: 'Heritage' },
];

export const INVESTMENT_MODE_DEVELOPMENTS: Array<{
  name: string;
  price: string;
  yield: string;
  demand: string;
  x: string;
  y: string;
}> = [];
