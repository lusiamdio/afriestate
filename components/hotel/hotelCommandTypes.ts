export type CommandTab =
  | 'Overview'
  | 'Bookings'
  | 'Calendar'
  | 'Rooms'
  | 'Rates'
  | 'Guests'
  | 'Messages'
  | 'Reviews'
  | 'Analytics'
  | 'Marketing'
  | 'Payments'
  | 'Property'
  | 'Team'
  | 'Settings';

export type HotelOperatingView = 'command' | 'operations' | 'guest-portal';

export type DateHorizon = 'Today' | 'Yesterday' | 'This Week' | 'This Month' | 'YTD';

export type BookingStatus =
  | 'Inquiry'
  | 'Pending'
  | 'Awaiting payment'
  | 'Confirmed'
  | 'Checked in'
  | 'Checked out'
  | 'Cancelled'
  | 'No-show'
  | 'Refunded'
  | 'On hold';

export type BookingChannel =
  | 'Direct Website'
  | 'AfriEstate'
  | 'Booking.com'
  | 'Expedia'
  | 'Airbnb'
  | 'Agoda'
  | 'Travel Agent'
  | 'Corporate Partner'
  | 'Walk-in'
  | 'Telephone'
  | 'Email';

export type RoomCategoryName =
  | 'Standard'
  | 'Deluxe'
  | 'Executive'
  | 'Superior'
  | 'Family'
  | 'Suite'
  | 'Presidential Suite'
  | 'Accessible Room'
  | 'Serviced Apartment';

export type RoomOperationalStatus =
  | 'Available'
  | 'Occupied'
  | 'Reserved'
  | 'Dirty'
  | 'Cleaning in progress'
  | 'Clean'
  | 'Inspected'
  | 'Out of service'
  | 'Out of order'
  | 'Maintenance required';

export interface HotelPropertyAsset {
  id: string;
  name: string;
  brandIdentity: string;
  category: string;
  starRating: number;
  country: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  taxNumber: string;
  registrationNumber: string;
  baseCurrency: string;
  buildings: number;
  floors: number;
  totalRooms: number;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  status: 'Verified' | 'Verification' | 'Active';
  managerName: string;
  amenities: string[];
  facilities: Array<{
    name: string;
    type: 'Restaurant' | 'Conference' | 'Meeting' | 'Pool' | 'Fitness' | 'Spa' | 'Parking';
    capacity: string;
    status: 'Operational' | 'Scheduled Maintenance';
  }>;
  complianceDocs: Array<{
    id: string;
    title: string;
    authority: string;
    expiryDate: string;
    status: 'Valid' | 'Expiring Soon' | 'Renewal Required';
  }>;
  sustainability: {
    energyKwhToday: number;
    waterLitresToday: number;
    wasteDivertedPct: number;
    solarSharePct: number;
    carbonKgPerNight: number;
  };
}

export interface HotelRoomUnit {
  id: string;
  propertyId: string;
  roomNumber: string;
  floor: number;
  building: string;
  category: RoomCategoryName;
  bedConfig: string;
  maxAdults: number;
  maxChildren: number;
  sizeSqm: number;
  baseRate: number;
  status: RoomOperationalStatus;
  amenities: string[];
  minibarItems: Array<{ item: string; qty: number; price: number }>;
  smartRoom: {
    lockStatus: 'Locked' | 'Unlocked' | 'Digital Key Active';
    tempCelsius: number;
    lightsOn: boolean;
    occupiedSensor: boolean;
    energyWatts: number;
  };
  assignedHousekeeper?: string;
  lastInspectedAt?: string;
}

export interface HotelReservation {
  id: string;
  propertyId: string;
  reference: string;
  guestId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  nationality: string;
  channel: BookingChannel;
  roomCategory: RoomCategoryName;
  assignedRoomId?: string;
  assignedRoomNumber?: string;
  roomCount: number;
  bookingType: 'Standard' | 'Group' | 'Corporate' | 'Long-stay' | 'Walk-in' | 'Recurring';
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  nights: number;
  adults: number;
  children: number;
  status: BookingStatus;
  paymentStatus: 'Paid' | 'Deposit Paid' | 'Awaiting Payment' | 'Partial' | 'Refunded';
  ratePlanName: string;
  nightlyRate: number;
  extrasTotal: number;
  depositAmount: number;
  paidAmount: number;
  totalAmount: number;
  specialRequests: string;
  mealPreference: 'Room Only' | 'Bed & Breakfast' | 'Half Board' | 'Full Board' | 'All-Inclusive';
  isVip?: boolean;
  isFlaggedDuplicate?: boolean;
  isWaitlisted?: boolean;
  notes: string;
  history: Array<{ timestamp: string; actor: string; action: string }>;
}

export type RatePlanCategory =
  | 'Standard'
  | 'Flexible'
  | 'Non-refundable'
  | 'Corporate'
  | 'Government'
  | 'Long-stay'
  | 'Weekend'
  | 'Seasonal'
  | 'Promotional'
  | 'Group'
  | 'Early-bird'
  | 'Last-minute';

export interface HotelRatePlan {
  id: string;
  propertyId: string;
  name: string;
  type: RatePlanCategory;
  roomCategory: RoomCategoryName;
  baseRate: number;
  dynamicRate: number;
  minRate: number;
  maxRate: number;
  minStay: number;
  maxStay: number;
  advanceDays: number;
  cancellationRule: string;
  stopSell: boolean;
  checkInRestrictedDays: string[];
  channels: string[];
  autoDynamicEnabled: boolean;
  competitorAvgRate: number;
}

export type GuestSegment =
  | 'First-time'
  | 'Returning'
  | 'VIP'
  | 'Corporate'
  | 'International'
  | 'Domestic'
  | 'Family'
  | 'Business'
  | 'Long-stay'
  | 'High-value';

export interface HotelGuestProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  nationality: string;
  countryOfResidence: string;
  preferredLanguage: string;
  dob?: string;
  idDocumentRef?: string;
  idVerified: boolean;
  consentRecorded: boolean;
  contactPreference: 'Email' | 'WhatsApp' | 'SMS' | 'Phone';
  segments: GuestSegment[];
  loyaltyTier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  loyaltyPoints: number;
  totalStays: number;
  totalNights: number;
  lifetimeSpend: number;
  roomPreferences: string;
  specialOccasion?: string;
  satisfactionScore: number;
  complaintsCount: number;
  digitalCheckInDone: boolean;
}

export type MessageChannel =
  | 'Email'
  | 'SMS'
  | 'WhatsApp Business'
  | 'Live Chat'
  | 'Booking.com'
  | 'Expedia'
  | 'Internal Staff';

export interface HotelConversation {
  id: string;
  propertyId: string;
  guestName: string;
  guestId?: string;
  bookingRef?: string;
  channel: MessageChannel;
  subject: string;
  unread: boolean;
  priority: 'Urgent' | 'High' | 'Normal';
  sentiment: 'Positive' | 'Neutral' | 'Concern';
  assignedTo: string;
  tags: string[];
  internalNotes: string;
  responseTimeMins: number;
  resolved: boolean;
  messages: Array<{
    id: string;
    sender: 'guest' | 'staff' | 'system';
    senderName: string;
    text: string;
    timestamp: string;
  }>;
}

export type ReviewSource =
  | 'Google Reviews'
  | 'TripAdvisor'
  | 'Booking.com'
  | 'Expedia'
  | 'Airbnb'
  | 'Direct Website'
  | 'Internal Survey';

export interface HotelReviewItem {
  id: string;
  propertyId: string;
  guestName: string;
  source: ReviewSource;
  roomCategory: RoomCategoryName;
  department: 'Rooms' | 'Front Desk' | 'Housekeeping' | 'Dining' | 'Facilities';
  rating: number;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  date: string;
  comment: string;
  reply?: string;
  escalated?: boolean;
  assignedManager?: string;
  npsScore: number;
}

export interface HotelHousekeepingTask {
  id: string;
  propertyId: string;
  roomId: string;
  roomNumber: string;
  taskType: 'Daily Turnaround' | 'Deep Clean' | 'Inspection' | 'Linen Change' | 'VIP Prep';
  assignee: string;
  priority: 'Urgent' | 'High' | 'Normal';
  status: 'Pending' | 'In Progress' | 'Awaiting Inspection' | 'Approved';
  checklistCompleted: number;
  checklistTotal: number;
  dueTime: string;
  notes?: string;
}

export interface HotelMaintenanceTicket {
  id: string;
  propertyId: string;
  roomId?: string;
  locationLabel: string;
  category: 'HVAC' | 'Plumbing' | 'Electrical' | 'Smart Lock / IoT' | 'Structural' | 'Appliance';
  description: string;
  technician: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Preventative Scheduled';
  estimatedCost: number;
  createdAt: string;
}

export interface HotelPaymentRecord {
  id: string;
  propertyId: string;
  bookingRef: string;
  guestName: string;
  kind: 'Deposit' | 'Balance' | 'Full Settlement' | 'POS Folio Charge' | 'Refund' | 'Reversal';
  method: 'Credit Card' | 'Debit Card' | 'EFT / Bank Transfer' | 'Mobile Money' | 'Digital Wallet' | 'Cash' | 'Corporate Account';
  amount: number;
  taxAmount: number;
  status: 'Settled' | 'Pending' | 'Refunded' | 'Overdue';
  timestamp: string;
  invoiceNumber: string;
}

export interface HotelPosCharge {
  id: string;
  propertyId: string;
  bookingRef: string;
  roomNumber: string;
  department: 'Restaurant' | 'Bar' | 'Spa' | 'Laundry' | 'Room Service' | 'Minibar' | 'Transfer';
  description: string;
  amount: number;
  timestamp: string;
  postedToFolio: boolean;
}

export interface HotelMarketingCampaign {
  id: string;
  propertyId: string;
  name: string;
  channel: 'Email' | 'WhatsApp' | 'SMS' | 'Promo Code' | 'Abandoned Recovery';
  targetSegment: string;
  promoCode?: string;
  discountPct?: number;
  status: 'Active' | 'Scheduled' | 'Draft' | 'Completed';
  reach: number;
  openRatePct: number;
  ctrPct: number;
  conversions: number;
  revenueGenerated: number;
  adSpend: number;
}

export interface HotelStaffMember {
  id: string;
  propertyId: string;
  name: string;
  email: string;
  phone: string;
  role:
    | 'Super Administrator'
    | 'Hotel Owner'
    | 'General Manager'
    | 'Operations Manager'
    | 'Front Desk Manager'
    | 'Receptionist'
    | 'Revenue Manager'
    | 'Accountant'
    | 'Housekeeping Supervisor'
    | 'Housekeeping Staff'
    | 'Maintenance Technician'
    | 'Marketing Manager';
  department:
    | 'Management'
    | 'Front Desk'
    | 'Reservations'
    | 'Housekeeping'
    | 'Maintenance'
    | 'Finance'
    | 'Sales'
    | 'Marketing'
    | 'Food & Beverage'
    | 'Security';
  shift: string;
  attendance: 'Clocked In' | 'Scheduled' | 'On Leave' | 'Off Duty';
  tasksCompleted: number;
  satisfactionRating: number;
}

export interface HotelEventBooking {
  id: string;
  propertyId: string;
  title: string;
  clientName: string;
  hallName: string;
  eventDate: string;
  attendees: number;
  cateringPackage: string;
  quotedAmount: number;
  status: 'Confirmed' | 'Quotation Sent' | 'Completed';
}

export interface HotelProcurementItem {
  id: string;
  propertyId: string;
  itemName: string;
  category: 'Housekeeping Supplies' | 'Linens' | 'F&B Inventory' | 'Amenities' | 'Engineering';
  supplier: string;
  stockLevel: number;
  parLevel: number;
  unitCost: number;
  status: 'Optimal' | 'Low Stock' | 'PO Requested';
}

export interface HotelCopilotRecommendation {
  id: string;
  propertyId: string;
  category: 'Occupancy' | 'Rate Parity' | 'Pricing' | 'Operations' | 'Guest Experience';
  severity: 'High' | 'Medium' | 'Info';
  message: string;
  impact: string;
  suggestedActionLabel: string;
  status: 'active' | 'applied' | 'dismissed';
}

export interface HotelSettingsConfig {
  platformName: string;
  accentColor: string;
  language: string;
  timezone: string;
  dateFormat: string;
  baseCurrency: string;
  defaultCheckIn: string;
  defaultCheckOut: string;
  allowOverbookingPct: number;
  depositRequiredPct: number;
  vatPct: number;
  tourismLevyPct: number;
  serviceChargePct: number;
  invoicePrefix: string;
  mfaEnforced: boolean;
  ssoEnabled: boolean;
  auditRetentionDays: number;
  notifications: Record<string, boolean>;
  integrations: Array<{
    id: string;
    name: string;
    category: 'OTA' | 'Payment' | 'Messaging' | 'Accounting' | 'Smart Room IoT' | 'Access Control';
    connected: boolean;
    lastSync: string;
  }>;
  autoMessages: Record<string, boolean>;
}

export interface HotelAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  module: string;
  summary: string;
}

export interface HotelOperatingSystemState {
  properties: HotelPropertyAsset[];
  activePropertyId: string;
  rooms: HotelRoomUnit[];
  reservations: HotelReservation[];
  ratePlans: HotelRatePlan[];
  guests: HotelGuestProfile[];
  conversations: HotelConversation[];
  reviews: HotelReviewItem[];
  housekeepingTasks: HotelHousekeepingTask[];
  maintenanceTickets: HotelMaintenanceTicket[];
  payments: HotelPaymentRecord[];
  posCharges: HotelPosCharge[];
  campaigns: HotelMarketingCampaign[];
  staff: HotelStaffMember[];
  events: HotelEventBooking[];
  procurement: HotelProcurementItem[];
  copilotItems: HotelCopilotRecommendation[];
  auditLogs: HotelAuditEntry[];
  settings: HotelSettingsConfig;
}
