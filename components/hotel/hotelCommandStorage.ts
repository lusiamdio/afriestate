import type {
  HotelOperatingSystemState,
  HotelPropertyAsset,
  HotelReservation,
  HotelRoomUnit,
  HotelRatePlan,
  HotelGuestProfile,
  RoomCategoryName,
} from './hotelCommandTypes';

const HOTEL_OS_STORAGE_KEY = 'afriestate_hotel_command_os_v1';

export function formatIsoDateOffset(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function diffNights(startIso: string, endIso: string): number {
  const s = new Date(startIso).getTime();
  const e = new Date(endIso).getTime();
  if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) return 1;
  return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)));
}

export function createInitialPropertyFromContext(seed?: {
  hotelName?: string;
  hotelType?: string;
  starRating?: number;
  city?: string;
  country?: string;
  street?: string;
  phone?: string;
  email?: string;
  baseCurrency?: string;
  buildingsCount?: number;
  floorsCount?: number;
  totalRoomsCount?: number;
  checkInTime?: string;
  checkOutTime?: string;
  cancellationPolicy?: string;
  taxNumber?: string;
  regNumber?: string;
  amenities?: string[];
  flexibleRate?: number;
  roomTypes?: Array<{
    id: string;
    name: string;
    category: string;
    bedConfig: string;
    maxAdults: number;
    maxChildren: number;
    sizeSqm: number;
    availableCount: number;
    baseRate: number;
    amenities: string[];
  }>;
}): HotelOperatingSystemState {
  const today = formatIsoDateOffset(0);
  const yesterday = formatIsoDateOffset(-1);
  const plus1 = formatIsoDateOffset(1);
  const plus2 = formatIsoDateOffset(2);
  const plus3 = formatIsoDateOffset(3);
  const plus4 = formatIsoDateOffset(4);
  const plus5 = formatIsoDateOffset(5);

  const propId = 'prop_primary_hotel';
  const cleanHotelName = seed?.hotelName?.trim() || 'Primary Partner Hotel';
  const cleanCurrency = seed?.baseCurrency || 'ZAR';
  const baseRateFallback = seed?.flexibleRate && seed.flexibleRate > 0 ? seed.flexibleRate : 2450;

  const primaryProperty: HotelPropertyAsset = {
    id: propId,
    name: cleanHotelName,
    brandIdentity: seed?.hotelType || 'Luxury Hospitality',
    category: seed?.hotelType || 'Hotel',
    starRating: seed?.starRating || 5,
    country: seed?.country?.trim() || 'South Africa',
    city: seed?.city?.trim() || 'Cape Town',
    address: seed?.street?.trim() || 'Hospitality Boulevard',
    phone: seed?.phone?.trim() || '+27 21 555 0140',
    email: seed?.email?.trim() || 'reservations@partnerhotel.africa',
    website: 'https://afriestate.africa',
    taxNumber: seed?.taxNumber?.trim() || 'VAT-49201829',
    registrationNumber: seed?.regNumber?.trim() || 'REG-2026/08412',
    baseCurrency: cleanCurrency,
    buildings: Math.max(1, seed?.buildingsCount || 1),
    floors: Math.max(1, seed?.floorsCount || 4),
    totalRooms: Math.max(8, seed?.totalRoomsCount || 24),
    checkInTime: seed?.checkInTime || '14:00',
    checkOutTime: seed?.checkOutTime || '11:00',
    cancellationPolicy: seed?.cancellationPolicy || 'Free cancellation up to 48 hours prior to arrival',
    status: 'Verified',
    managerName: 'Operations Director',
    amenities:
      seed?.amenities && seed.amenities.length > 0
        ? seed.amenities
        : ['Wi-Fi', '24-hour reception', 'Concierge', 'Restaurant', 'Spa', 'Swimming pool', 'Meeting rooms'],
    facilities: [
      { name: 'Signature Dining Room', type: 'Restaurant', capacity: '96 covers', status: 'Operational' },
      { name: 'Executive Boardroom A', type: 'Conference', capacity: '40 delegates', status: 'Operational' },
      { name: 'Thermal Hydrotherapy Deck', type: 'Spa', capacity: '18 guests', status: 'Operational' },
      { name: 'Heated Courtyard Pool', type: 'Pool', capacity: '35 guests', status: 'Operational' },
    ],
    complianceDocs: [
      {
        id: 'cmp-1',
        title: 'Hospitality Operating Licence',
        authority: 'Municipal Tourism Board',
        expiryDate: '2027-09-30',
        status: 'Valid',
      },
      {
        id: 'cmp-2',
        title: 'Fire & Life Safety Certificate',
        authority: 'Fire & Emergency Inspectorate',
        expiryDate: '2027-02-15',
        status: 'Valid',
      },
      {
        id: 'cmp-3',
        title: 'Food Hygiene & Beverage Compliance',
        authority: 'Department of Health',
        expiryDate: '2026-12-31',
        status: 'Expiring Soon',
      },
    ],
    sustainability: {
      energyKwhToday: 412,
      waterLitresToday: 6840,
      wasteDivertedPct: 68,
      solarSharePct: 54,
      carbonKgPerNight: 14.2,
    },
  };

  // Build physical room inventory either from submitted roomTypes or clean starter unit layout
  const categoriesPool: Array<{
    cat: RoomCategoryName;
    bed: string;
    sqm: number;
    rate: number;
    floor: number;
  }> =
    seed?.roomTypes && seed.roomTypes.length > 0
      ? seed.roomTypes.slice(0, 6).map((rt, idx) => ({
          cat: (rt.category as RoomCategoryName) || 'Deluxe',
          bed: rt.bedConfig || 'King Bed',
          sqm: rt.sizeSqm || 38,
          rate: rt.baseRate || baseRateFallback,
          floor: (idx % Math.max(1, primaryProperty.floors)) + 1,
        }))
      : [
          { cat: 'Standard', bed: 'Queen Bed', sqm: 28, rate: Math.round(baseRateFallback * 0.78), floor: 1 },
          { cat: 'Deluxe', bed: 'King Bed', sqm: 36, rate: baseRateFallback, floor: 2 },
          { cat: 'Executive', bed: 'King + Workspace', sqm: 44, rate: Math.round(baseRateFallback * 1.25), floor: 3 },
          { cat: 'Suite', bed: 'Super King Suite', sqm: 62, rate: Math.round(baseRateFallback * 1.65), floor: 4 },
          { cat: 'Family', bed: '2 Queen Beds', sqm: 54, rate: Math.round(baseRateFallback * 1.4), floor: 2 },
          { cat: 'Presidential Suite', bed: '2-Bedroom Master', sqm: 112, rate: Math.round(baseRateFallback * 2.8), floor: 4 },
        ];

  const statuses: HotelRoomUnit['status'][] = [
    'Occupied',
    'Reserved',
    'Inspected',
    'Dirty',
    'Clean',
    'Available',
    'Cleaning in progress',
    'Occupied',
    'Reserved',
    'Available',
    'Clean',
    'Out of order',
  ];

  const rooms: HotelRoomUnit[] = Array.from({ length: 12 }, (_, idx) => {
    const spec = categoriesPool[idx % categoriesPool.length];
    const roomNum = `${spec.floor}0${(idx % 4) + 1}`;
    const st = statuses[idx % statuses.length];
    return {
      id: `room_${propId}_${idx + 1}`,
      propertyId: propId,
      roomNumber: roomNum,
      floor: spec.floor,
      building: 'Main Wing',
      category: spec.cat,
      bedConfig: spec.bed,
      maxAdults: spec.cat === 'Family' || spec.cat === 'Presidential Suite' ? 4 : 2,
      maxChildren: spec.cat === 'Standard' ? 1 : 2,
      sizeSqm: spec.sqm,
      baseRate: spec.rate,
      status: st,
      amenities: ['Climate Control', 'Smart TV', 'Fibre Wi-Fi', 'In-Room Safe', 'Espresso Bar'],
      minibarItems: [
        { item: 'Sparkling Mineral Water', qty: 2, price: 45 },
        { item: 'Reserve Red Half-Bottle', qty: 1, price: 240 },
      ],
      smartRoom: {
        lockStatus: st === 'Occupied' ? 'Digital Key Active' : 'Locked',
        tempCelsius: st === 'Occupied' ? 21 : 23,
        lightsOn: st === 'Occupied' || st === 'Cleaning in progress',
        occupiedSensor: st === 'Occupied',
        energyWatts: st === 'Occupied' ? 680 : 45,
      },
      assignedHousekeeper: idx % 2 === 0 ? 'Thandiwe M.' : 'Sipho N.',
      lastInspectedAt: 'Today 09:40',
    };
  });

  const guests: HotelGuestProfile[] = [
    {
      id: 'gst-1',
      fullName: 'Amara Okafor',
      email: 'amara.okafor@lagoscapital.ng',
      phone: '+234 803 555 2109',
      nationality: 'Nigerian',
      countryOfResidence: 'Nigeria',
      preferredLanguage: 'English',
      idDocumentRef: 'NGN-PP-89214',
      idVerified: true,
      consentRecorded: true,
      contactPreference: 'WhatsApp',
      segments: ['VIP', 'Returning', 'Corporate', 'International', 'High-value'],
      loyaltyTier: 'Platinum',
      loyaltyPoints: 18400,
      totalStays: 7,
      totalNights: 28,
      lifetimeSpend: 98400,
      roomPreferences: 'High floor, feather-free pillows, early check-in',
      specialOccasion: 'Anniversary this stay',
      satisfactionScore: 9.6,
      complaintsCount: 0,
      digitalCheckInDone: true,
    },
    {
      id: 'gst-2',
      fullName: 'Daniel Van Der Merwe',
      email: 'daniel@capetech.co.za',
      phone: '+27 82 440 8821',
      nationality: 'South African',
      countryOfResidence: 'South Africa',
      preferredLanguage: 'English',
      idDocumentRef: 'ZAF-ID-91044',
      idVerified: true,
      consentRecorded: true,
      contactPreference: 'Email',
      segments: ['Business', 'Domestic', 'Returning'],
      loyaltyTier: 'Gold',
      loyaltyPoints: 7650,
      totalStays: 4,
      totalNights: 11,
      lifetimeSpend: 34200,
      roomPreferences: 'Quiet courtyard wing, ergonomic desk',
      satisfactionScore: 9.2,
      complaintsCount: 0,
      digitalCheckInDone: false,
    },
    {
      id: 'gst-3',
      fullName: 'Claire Dubois',
      email: 'claire.dubois@atelier-paris.fr',
      phone: '+33 6 12 88 94 20',
      nationality: 'French',
      countryOfResidence: 'France',
      preferredLanguage: 'French',
      idDocumentRef: 'FRA-PP-33109',
      idVerified: false,
      consentRecorded: true,
      contactPreference: 'Email',
      segments: ['First-time', 'International', 'Family'],
      loyaltyTier: 'Bronze',
      loyaltyPoints: 950,
      totalStays: 1,
      totalNights: 4,
      lifetimeSpend: 14800,
      roomPreferences: 'Interconnecting family access, crib requested',
      satisfactionScore: 9.0,
      complaintsCount: 0,
      digitalCheckInDone: false,
    },
    {
      id: 'gst-4',
      fullName: 'Kwame Boateng',
      email: 'k.boateng@accraventures.gh',
      phone: '+233 24 555 7710',
      nationality: 'Ghanaian',
      countryOfResidence: 'Ghana',
      preferredLanguage: 'English',
      idDocumentRef: 'GHA-PP-45012',
      idVerified: true,
      consentRecorded: true,
      contactPreference: 'WhatsApp',
      segments: ['Corporate', 'Long-stay', 'High-value'],
      loyaltyTier: 'Gold',
      loyaltyPoints: 11200,
      totalStays: 3,
      totalNights: 22,
      lifetimeSpend: 68500,
      roomPreferences: 'Airport transfer, express laundry',
      satisfactionScore: 8.8,
      complaintsCount: 1,
      digitalCheckInDone: true,
    },
  ];

  const reservations: HotelReservation[] = [
    {
      id: 'res-1',
      propertyId: propId,
      reference: 'AFR-2601',
      guestId: guests[0].id,
      guestName: guests[0].fullName,
      guestEmail: guests[0].email,
      guestPhone: guests[0].phone,
      nationality: guests[0].nationality,
      channel: 'Direct Website',
      roomCategory: rooms[3].category,
      assignedRoomId: rooms[3].id,
      assignedRoomNumber: rooms[3].roomNumber,
      roomCount: 1,
      bookingType: 'Corporate',
      checkInDate: today,
      checkOutDate: plus3,
      nights: 3,
      adults: 2,
      children: 0,
      status: 'Confirmed',
      paymentStatus: 'Deposit Paid',
      ratePlanName: 'Corporate Rate',
      nightlyRate: rooms[3].baseRate,
      extrasTotal: 650,
      depositAmount: Math.round(rooms[3].baseRate * 1.5),
      paidAmount: Math.round(rooms[3].baseRate * 1.5),
      totalAmount: rooms[3].baseRate * 3 + 650,
      specialRequests: 'VIP fruit platter & late 13:00 checkout',
      mealPreference: 'Bed & Breakfast',
      isVip: true,
      notes: 'Returning Platinum guest arriving 14:30 via airport transfer.',
      history: [{ timestamp: yesterday, actor: 'Reservations Desk', action: 'Booking confirmed with 50% deposit' }],
    },
    {
      id: 'res-2',
      propertyId: propId,
      reference: 'AFR-2602',
      guestId: guests[1].id,
      guestName: guests[1].fullName,
      guestEmail: guests[1].email,
      guestPhone: guests[1].phone,
      nationality: guests[1].nationality,
      channel: 'AfriEstate',
      roomCategory: rooms[1].category,
      assignedRoomId: rooms[1].id,
      assignedRoomNumber: rooms[1].roomNumber,
      roomCount: 1,
      bookingType: 'Standard',
      checkInDate: today,
      checkOutDate: plus2,
      nights: 2,
      adults: 1,
      children: 0,
      status: 'Confirmed',
      paymentStatus: 'Paid',
      ratePlanName: 'Flexible Rate',
      nightlyRate: rooms[1].baseRate,
      extrasTotal: 0,
      depositAmount: rooms[1].baseRate * 2,
      paidAmount: rooms[1].baseRate * 2,
      totalAmount: rooms[1].baseRate * 2,
      specialRequests: 'Quiet wing away from elevator',
      mealPreference: 'Bed & Breakfast',
      notes: 'Settled online via AfriEstate gateway.',
      history: [{ timestamp: yesterday, actor: 'System Sync', action: 'Full payment captured' }],
    },
    {
      id: 'res-3',
      propertyId: propId,
      reference: 'AFR-2603',
      guestId: guests[2].id,
      guestName: guests[2].fullName,
      guestEmail: guests[2].email,
      guestPhone: guests[2].phone,
      nationality: guests[2].nationality,
      channel: 'Booking.com',
      roomCategory: rooms[4].category,
      assignedRoomId: rooms[4].id,
      assignedRoomNumber: rooms[4].roomNumber,
      roomCount: 1,
      bookingType: 'Standard',
      checkInDate: yesterday,
      checkOutDate: plus2,
      nights: 3,
      adults: 2,
      children: 2,
      status: 'Checked in',
      paymentStatus: 'Awaiting Payment',
      ratePlanName: 'Standard Rate',
      nightlyRate: rooms[4].baseRate,
      extrasTotal: 420,
      depositAmount: rooms[4].baseRate,
      paidAmount: rooms[4].baseRate,
      totalAmount: rooms[4].baseRate * 3 + 420,
      specialRequests: 'Baby crib & vegan breakfast options',
      mealPreference: 'Half Board',
      notes: 'Collect remaining balance at checkout or pre-authorize card.',
      history: [{ timestamp: yesterday, actor: 'Front Desk', action: 'Checked in and issued keycards' }],
    },
    {
      id: 'res-4',
      propertyId: propId,
      reference: 'AFR-2604',
      guestId: guests[3].id,
      guestName: guests[3].fullName,
      guestEmail: guests[3].email,
      guestPhone: guests[3].phone,
      nationality: guests[3].nationality,
      channel: 'Corporate Partner',
      roomCategory: rooms[2].category,
      assignedRoomId: rooms[0].id,
      assignedRoomNumber: rooms[0].roomNumber,
      roomCount: 1,
      bookingType: 'Long-stay',
      checkInDate: yesterday,
      checkOutDate: today,
      nights: 1,
      adults: 1,
      children: 0,
      status: 'Checked in',
      paymentStatus: 'Paid',
      ratePlanName: 'Long-Stay Corporate',
      nightlyRate: rooms[2].baseRate,
      extrasTotal: 290,
      depositAmount: rooms[2].baseRate,
      paidAmount: rooms[2].baseRate + 290,
      totalAmount: rooms[2].baseRate + 290,
      specialRequests: 'Express 10:30 checkout invoice to corporate email',
      mealPreference: 'Room Only',
      notes: 'Due to depart today.',
      history: [{ timestamp: yesterday, actor: 'Front Desk', action: 'Checked in' }],
    },
    {
      id: 'res-5',
      propertyId: propId,
      reference: 'AFR-2605',
      guestId: guests[0].id,
      guestName: 'Nadia Mansour',
      guestEmail: 'nadia.m@casablancaholdings.ma',
      phone: '+212 6 61 23 44 90',
      guestPhone: '+212 6 61 23 44 90',
      nationality: 'Moroccan',
      channel: 'Expedia',
      roomCategory: rooms[5].category,
      assignedRoomId: rooms[5].id,
      assignedRoomNumber: rooms[5].roomNumber,
      roomCount: 2,
      bookingType: 'Group',
      checkInDate: plus1,
      checkOutDate: plus5,
      nights: 4,
      adults: 4,
      children: 0,
      status: 'Pending',
      paymentStatus: 'Awaiting Payment',
      ratePlanName: 'Group Rate',
      nightlyRate: rooms[5].baseRate,
      extrasTotal: 1400,
      depositAmount: rooms[5].baseRate * 2,
      paidAmount: 0,
      totalAmount: rooms[5].baseRate * 4 + 1400,
      specialRequests: 'Boardroom access on Day 2',
      mealPreference: 'Full Board',
      notes: 'Awaiting wire confirmation.',
      history: [{ timestamp: today, actor: 'Expedia Channel Sync', action: 'Reservation imported' }],
    } as HotelReservation,
  ];

  const uniqueCats = Array.from(new Set(rooms.map((r) => r.category)));
  const ratePlans: HotelRatePlan[] = uniqueCats.map((cat, idx) => {
    const sample = rooms.find((r) => r.category === cat);
    const base = sample?.baseRate || baseRateFallback;
    return {
      id: `rp_${idx + 1}`,
      propertyId: propId,
      name: `${cat} · Flexible Best Available`,
      type: idx === 0 ? 'Standard' : idx === 1 ? 'Flexible' : idx === 2 ? 'Corporate' : 'Seasonal',
      roomCategory: cat,
      baseRate: base,
      dynamicRate: Math.round(base * 1.06),
      minRate: Math.round(base * 0.75),
      maxRate: Math.round(base * 1.6),
      minStay: 1,
      maxStay: 30,
      advanceDays: 0,
      cancellationRule: primaryProperty.cancellationPolicy,
      stopSell: false,
      checkInRestrictedDays: [],
      channels: ['Direct Website', 'AfriEstate', 'Booking.com', 'Expedia', 'Airbnb'],
      autoDynamicEnabled: true,
      competitorAvgRate: Math.round(base * 1.03),
    };
  });

  return {
    properties: [primaryProperty],
    activePropertyId: propId,
    rooms,
    reservations,
    ratePlans,
    guests,
    conversations: [
      {
        id: 'conv-1',
        propertyId: propId,
        guestName: 'Amara Okafor',
        guestId: 'gst-1',
        bookingRef: 'AFR-2601',
        channel: 'WhatsApp Business',
        subject: 'Early Check-In & Airport Chauffeur Timing',
        unread: true,
        priority: 'Urgent',
        sentiment: 'Positive',
        assignedTo: 'Front Desk Concierge',
        tags: ['VIP Arrival', 'Transfer'],
        internalNotes: 'Driver dispatched to International Arrivals Terminal for 13:45.',
        responseTimeMins: 4,
        resolved: false,
        messages: [
          {
            id: 'm1',
            sender: 'guest',
            senderName: 'Amara Okafor',
            text: 'Good morning! My flight lands at 13:15 — will my suite be ready slightly before 14:00?',
            timestamp: '09:18',
          },
        ],
      },
      {
        id: 'conv-2',
        propertyId: propId,
        guestName: 'Claire Dubois',
        guestId: 'gst-3',
        bookingRef: 'AFR-2603',
        channel: 'Booking.com',
        subject: 'Extra Crib & Vegan Breakfast Request',
        unread: true,
        priority: 'High',
        sentiment: 'Neutral',
        assignedTo: 'Guest Relations',
        tags: ['Family', 'Dining'],
        internalNotes: 'Housekeeping placed crib in room; kitchen notified.',
        responseTimeMins: 9,
        resolved: false,
        messages: [
          {
            id: 'm2',
            sender: 'guest',
            senderName: 'Claire Dubois',
            text: 'Bonjour, could we confirm plant-based milk and warm porridge for breakfast tomorrow at 08:00?',
            timestamp: '08:42',
          },
        ],
      },
      {
        id: 'conv-3',
        propertyId: propId,
        guestName: 'Nadia Mansour',
        bookingRef: 'AFR-2605',
        channel: 'Email',
        subject: 'Corporate Boardroom Catering Invoice',
        unread: false,
        priority: 'Normal',
        sentiment: 'Positive',
        assignedTo: 'Finance & Events',
        tags: ['Group', 'Pro Forma'],
        internalNotes: 'Sent updated pro forma invoice with VAT breakdown.',
        responseTimeMins: 14,
        resolved: true,
        messages: [
          {
            id: 'm3',
            sender: 'guest',
            senderName: 'Nadia Mansour',
            text: 'Please confirm once your finance team approves the corporate EFT reference.',
            timestamp: 'Yesterday',
          },
          {
            id: 'm4',
            sender: 'staff',
            senderName: 'Finance Desk',
            text: 'Confirmed — we have issued pro forma invoice INV-2605 and reserved Executive Boardroom A.',
            timestamp: 'Yesterday',
          },
        ],
      },
    ],
    reviews: [
      {
        id: 'rev-h1',
        propertyId: propId,
        guestName: 'Amara Okafor',
        source: 'Direct Website',
        roomCategory: 'Suite',
        department: 'Front Desk',
        rating: 5.0,
        sentiment: 'Positive',
        date: yesterday,
        comment: 'Seamless digital check-in, immaculate suites, and responsive concierge airport pickup.',
        reply: 'Thank you Ms. Okafor — looking forward to welcoming you back this afternoon.',
        npsScore: 10,
      },
      {
        id: 'rev-h2',
        propertyId: propId,
        guestName: 'Marcus Reid',
        source: 'Google Reviews',
        roomCategory: 'Deluxe',
        department: 'Housekeeping',
        rating: 4.5,
        sentiment: 'Positive',
        date: formatIsoDateOffset(-3),
        comment: 'Quiet room with crisp linens and reliable high-speed Wi-Fi for remote calls.',
        npsScore: 9,
      },
      {
        id: 'rev-h3',
        propertyId: propId,
        guestName: 'Elena Costa',
        source: 'TripAdvisor',
        roomCategory: 'Executive',
        department: 'Facilities',
        rating: 3.2,
        sentiment: 'Negative',
        date: formatIsoDateOffset(-4),
        comment: 'Hot water pressure dipped slightly during morning peak; staff fixed the valve promptly after reporting.',
        escalated: true,
        assignedManager: 'Chief Engineer',
        npsScore: 6,
      },
    ],
    housekeepingTasks: rooms
      .filter((r) => ['Dirty', 'Cleaning in progress', 'Clean', 'Out of order'].includes(r.status))
      .map((r, idx) => ({
        id: `hk-${idx + 1}`,
        propertyId: propId,
        roomId: r.id,
        roomNumber: r.roomNumber,
        taskType: r.status === 'Clean' ? 'Inspection' : idx === 0 ? 'VIP Prep' : 'Daily Turnaround',
        assignee: r.assignedHousekeeper || 'Thandiwe M.',
        priority: r.status === 'Dirty' ? 'High' : 'Normal',
        status: r.status === 'Clean' ? 'Awaiting Inspection' : r.status === 'Cleaning in progress' ? 'In Progress' : 'Pending',
        checklistCompleted: r.status === 'Clean' ? 8 : r.status === 'Cleaning in progress' ? 5 : 1,
        checklistTotal: 8,
        dueTime: idx === 0 ? '12:30' : '13:30',
        notes: r.status === 'Dirty' ? 'Departure clean before 14:00 check-in' : 'Standard linen refresh',
      })),
    maintenanceTickets: [
      {
        id: 'mnt-1',
        propertyId: propId,
        roomId: rooms[11]?.id,
        locationLabel: `Room ${rooms[11]?.roomNumber || '404'}`,
        category: 'HVAC',
        description: 'Compressor fan vibration noise in balcony condenser unit — room held Out of Order pending coil replacement.',
        technician: 'Jabulani K.',
        priority: 'Critical',
        status: 'In Progress',
        estimatedCost: 2850,
        createdAt: yesterday,
      },
      {
        id: 'mnt-2',
        propertyId: propId,
        roomId: rooms[2]?.id,
        locationLabel: `Room ${rooms[2]?.roomNumber || '303'}`,
        category: 'Smart Lock / IoT',
        description: 'Replace low-battery BLE cylinder module on guest door lock.',
        technician: 'Lehlohonolo P.',
        priority: 'Medium',
        status: 'Open',
        estimatedCost: 480,
        createdAt: today,
      },
    ],
    payments: [
      {
        id: 'pay-1',
        propertyId: propId,
        bookingRef: 'AFR-2601',
        guestName: 'Amara Okafor',
        kind: 'Deposit',
        method: 'Credit Card',
        amount: Math.round(rooms[3].baseRate * 1.5),
        taxAmount: Math.round(rooms[3].baseRate * 1.5 * 0.15),
        status: 'Settled',
        timestamp: `${yesterday} 16:40`,
        invoiceNumber: 'INV-2026-2601',
      },
      {
        id: 'pay-2',
        propertyId: propId,
        bookingRef: 'AFR-2602',
        guestName: 'Daniel Van Der Merwe',
        kind: 'Full Settlement',
        method: 'EFT / Bank Transfer',
        amount: rooms[1].baseRate * 2,
        taxAmount: Math.round(rooms[1].baseRate * 2 * 0.15),
        status: 'Settled',
        timestamp: `${yesterday} 11:12`,
        invoiceNumber: 'INV-2026-2602',
      },
      {
        id: 'pay-3',
        propertyId: propId,
        bookingRef: 'AFR-2603',
        guestName: 'Claire Dubois',
        kind: 'Balance',
        method: 'Credit Card',
        amount: rooms[4].baseRate * 2 + 420,
        taxAmount: Math.round((rooms[4].baseRate * 2 + 420) * 0.15),
        status: 'Overdue',
        timestamp: `${today} 08:00`,
        invoiceNumber: 'INV-2026-2603',
      },
    ],
    posCharges: [
      {
        id: 'pos-1',
        propertyId: propId,
        bookingRef: 'AFR-2603',
        roomNumber: rooms[4].roomNumber,
        department: 'Room Service',
        description: 'Family Dinner & Fresh Juice Carafe',
        amount: 420,
        timestamp: `${yesterday} 20:15`,
        postedToFolio: true,
      },
      {
        id: 'pos-2',
        propertyId: propId,
        bookingRef: 'AFR-2604',
        roomNumber: rooms[0].roomNumber,
        department: 'Laundry',
        description: 'Same-day Executive Suit Pressing',
        amount: 290,
        timestamp: `${today} 07:30`,
        postedToFolio: true,
      },
    ],
    campaigns: [
      {
        id: 'cmpg-1',
        propertyId: propId,
        name: 'Direct Web Weekend 12% Advantage',
        channel: 'Promo Code',
        targetSegment: 'Returning & Direct Seekers',
        promoCode: 'DIRECT12',
        discountPct: 12,
        status: 'Active',
        reach: 4280,
        openRatePct: 44.5,
        ctrPct: 11.2,
        conversions: 38,
        revenueGenerated: 184200,
        adSpend: 12500,
      },
      {
        id: 'cmpg-2',
        propertyId: propId,
        name: 'Abandoned Cart WhatsApp Recovery',
        channel: 'Abandoned Recovery',
        targetSegment: 'Unfinished Checkouts (24h)',
        promoCode: 'STAYPLUS',
        discountPct: 8,
        status: 'Active',
        reach: 620,
        openRatePct: 79.0,
        ctrPct: 24.1,
        conversions: 19,
        revenueGenerated: 74900,
        adSpend: 2100,
      },
    ],
    staff: [
      {
        id: 'stf-1',
        propertyId: propId,
        name: 'Nomsa Dlamini',
        email: 'nomsa.d@hotel.africa',
        phone: '+27 82 551 0192',
        role: 'General Manager',
        department: 'Management',
        shift: '07:30 – 17:00',
        attendance: 'Clocked In',
        tasksCompleted: 14,
        satisfactionRating: 4.9,
      },
      {
        id: 'stf-2',
        propertyId: propId,
        name: 'Thandiwe Mokoena',
        email: 'thandiwe@hotel.africa',
        phone: '+27 83 410 9981',
        role: 'Housekeeping Supervisor',
        department: 'Housekeeping',
        shift: '06:30 – 15:00',
        attendance: 'Clocked In',
        tasksCompleted: 26,
        satisfactionRating: 4.8,
      },
      {
        id: 'stf-3',
        propertyId: propId,
        name: 'Jabulani Khumalo',
        email: 'jabulani@hotel.africa',
        phone: '+27 84 221 7740',
        role: 'Maintenance Technician',
        department: 'Maintenance',
        shift: '08:00 – 16:30',
        attendance: 'Clocked In',
        tasksCompleted: 9,
        satisfactionRating: 4.7,
      },
      {
        id: 'stf-4',
        propertyId: propId,
        name: 'Kagiso Molefe',
        email: 'kagiso@hotel.africa',
        phone: '+27 72 904 1185',
        role: 'Front Desk Manager',
        department: 'Front Desk',
        shift: '07:00 – 16:00',
        attendance: 'Clocked In',
        tasksCompleted: 19,
        satisfactionRating: 4.9,
      },
      {
        id: 'stf-5',
        propertyId: propId,
        name: 'Zanele Ndlovu',
        email: 'zanele@hotel.africa',
        phone: '+27 79 331 6620',
        role: 'Revenue Manager',
        department: 'Finance',
        shift: '08:30 – 17:30',
        attendance: 'Clocked In',
        tasksCompleted: 11,
        satisfactionRating: 4.8,
      },
    ],
    events: [
      {
        id: 'evt-1',
        propertyId: propId,
        title: 'Southern Africa Infrastructure Summit Reception',
        clientName: 'Pan-African Development Partners',
        hallName: 'Executive Boardroom A',
        eventDate: plus3,
        attendees: 36,
        cateringPackage: 'Full Day Delegate + Sunset Canapés',
        quotedAmount: 42500,
        status: 'Confirmed',
      },
    ],
    procurement: [
      {
        id: 'prc-1',
        propertyId: propId,
        itemName: 'Egyptian Cotton 400TC King Sheet Sets',
        category: 'Linens',
        supplier: 'Cape Hospitality Textiles',
        stockLevel: 44,
        parLevel: 40,
        unitCost: 1150,
        status: 'Optimal',
      },
      {
        id: 'prc-2',
        propertyId: propId,
        itemName: 'Botanical Room Amenity Kit (50ml)',
        category: 'Amenities',
        supplier: 'Karoo Botanics',
        stockLevel: 18,
        parLevel: 45,
        unitCost: 85,
        status: 'Low Stock',
      },
    ],
    copilotItems: [
      {
        id: 'cp-1',
        propertyId: propId,
        category: 'Occupancy',
        severity: 'High',
        message: 'Weekend occupancy sits 14% below seasonal benchmark for Deluxe & Executive wings.',
        impact: '+9 projected room nights with Targeted Direct Promo',
        suggestedActionLabel: 'Apply -8% Direct Gap Offer',
        status: 'active',
      },
      {
        id: 'cp-2',
        propertyId: propId,
        category: 'Pricing',
        severity: 'Medium',
        message: 'Suite demand for upcoming summit dates supports +7% ADR uplift without conversion loss.',
        impact: '+19,200 incremental RevPAR',
        suggestedActionLabel: 'Raise Suite Rate +7%',
        status: 'active',
      },
      {
        id: 'cp-3',
        propertyId: propId,
        category: 'Rate Parity',
        severity: 'Info',
        message: 'OTA channel Booking.com is undercutting Direct Website by 3.5% on Standard Queen.',
        impact: 'Restore rate parity & protect direct margin',
        suggestedActionLabel: 'Enforce Rate Parity',
        status: 'active',
      },
    ],
    auditLogs: [
      {
        id: 'aud-1',
        timestamp: `${today} 09:00`,
        actor: 'Operations Director',
        module: 'Overview',
        summary: 'Initialized Hotel Command Centre workspace',
      },
    ],
    settings: {
      platformName: cleanHotelName,
      accentColor: '#C9A35D',
      language: 'English (International)',
      timezone: 'Africa/Johannesburg (SAST)',
      dateFormat: 'YYYY-MM-DD',
      baseCurrency: cleanCurrency,
      defaultCheckIn: seed?.checkInTime || '14:00',
      defaultCheckOut: seed?.checkOutTime || '11:00',
      allowOverbookingPct: 0,
      depositRequiredPct: 50,
      vatPct: 15,
      tourismLevyPct: 1,
      serviceChargePct: 0,
      invoicePrefix: 'INV-2026',
      mfaEnforced: true,
      ssoEnabled: false,
      auditRetentionDays: 365,
      notifications: {
        'Email booking confirmations': true,
        'WhatsApp VIP arrival alerts': true,
        'Overbooking & parity warnings': true,
        'Maintenance critical escalation': true,
        'Overdue balance finance digest': true,
      },
      integrations: [
        { id: 'int-1', name: 'AfriEstate Direct Engine', category: 'OTA', connected: true, lastSync: '2 mins ago' },
        { id: 'int-2', name: 'Booking.com Connectivity API', category: 'OTA', connected: true, lastSync: '4 mins ago' },
        { id: 'int-3', name: 'Expedia Partner Central', category: 'OTA', connected: true, lastSync: '7 mins ago' },
        { id: 'int-4', name: 'Airbnb Host Sync', category: 'OTA', connected: false, lastSync: 'Standby' },
        { id: 'int-5', name: 'WhatsApp Business Cloud', category: 'Messaging', connected: true, lastSync: 'Live' },
        { id: 'int-6', name: 'Visa / Mastercard Gateway', category: 'Payment', connected: true, lastSync: 'Verified' },
        { id: 'int-7', name: 'Xero / Sage Ledger Export', category: 'Accounting', connected: true, lastSync: 'Daily 23:00' },
        { id: 'int-8', name: 'Smart Lock & HVAC IoT Bridge', category: 'Smart Room IoT', connected: true, lastSync: 'Online' },
      ],
      autoMessages: {
        'Booking confirmation': true,
        'Payment confirmation': true,
        'Pre-arrival instructions (48h)': true,
        'Digital check-in link': true,
        'Welcome concierge greeting': true,
        'Checkout & folio reminder': true,
        'Post-stay NPS review request': true,
      },
    },
  };
}

export function loadHotelCommandState(
  seed?: Parameters<typeof createInitialPropertyFromContext>[0]
): HotelOperatingSystemState {
  try {
    const raw = localStorage.getItem(HOTEL_OS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HotelOperatingSystemState;
      if (parsed && Array.isArray(parsed.properties) && parsed.properties.length > 0) {
        // Keep active primary hotel synced with wizard name/currency if user updated it
        if (seed?.hotelName && seed.hotelName.trim()) {
          parsed.properties = parsed.properties.map((p, idx) =>
            idx === 0
              ? {
                  ...p,
                  name: seed.hotelName!.trim(),
                  city: seed.city?.trim() || p.city,
                  country: seed.country?.trim() || p.country,
                  baseCurrency: seed.baseCurrency || p.baseCurrency,
                  starRating: seed.starRating || p.starRating,
                  totalRooms: seed.totalRoomsCount && seed.totalRoomsCount > 0 ? seed.totalRoomsCount : p.totalRooms,
                }
              : p
          );
        }
        return parsed;
      }
    }
  } catch {
    // ignore storage corruption and regenerate cleanly
  }
  return createInitialPropertyFromContext(seed);
}

export function persistHotelCommandState(state: HotelOperatingSystemState): void {
  try {
    localStorage.setItem(HOTEL_OS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota limits
  }
}

export function downloadCsvFile(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escape = (val: string | number) => {
    const s = String(val ?? '');
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadTextDocument(filename: string, content: string, mime = 'text/plain;charset=utf-8;'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
