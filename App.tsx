import React, { Suspense, useState, useEffect, useMemo, useRef } from 'react';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import Header from './components/Header';
import Footer from './components/Footer';
import Hero from './components/Hero';
import BrandLogo from './components/BrandLogo';
import PropertyList from './components/PropertyList';
import { CATEGORIES, AGENT_ACHIEVEMENTS, INVESTOR_ACHIEVEMENTS, DEFAULT_BLOG_POSTS, NEIGHBORHOOD_GUIDES } from './constants';
import type { Property, SearchFilters, TourRequest, User, Message, Review, CalendarEvent, AgentProfile, Lead, Achievement, InvestorSettings, InvestmentRequest, BlogPost, Notification } from './types';
import { ListingType, PropertyType, PropertyStatus, NotificationType } from './types';
import CategoryCard from './components/CategoryCard';
import Chatbot from './components/Chatbot';
import MortgageCalculator from './components/MortgageCalculator';
import ScheduleTourModal from './components/ScheduleTourModal';
import MarketInsights from './components/MarketInsights';
import MarketPriceInsightCard from './components/MarketPriceInsightCard';
import RecommendedProperties from './components/RecommendedProperties';
import CompareBar from './components/CompareBar';
import CompareModal from './components/CompareModal';
import type { AuthView } from './components/pages/AuthPage';
import PropertyFormModal from './components/PropertyFormModal';
import ServiceListingFormModal from './components/ServiceListingFormModal';
import FinancialServices from './components/FinancialServices';
import AIResponseModal from './components/AIResponseModal';
import {
  getProperties,
  saveProperties,
  upsertPublishedProperty,
  removePublishedProperty,
  getPublishedStayProfiles,
  getTourRequests,
  addTourRequest,
  getSavedPropertiesForUser,
  savePropertiesForUser,
  getInquiriesForSeller,
  getSavedSearchesForUser,
  saveSearchesForUser,
  incrementPropertyView,
  getMessagesForUser,
  sendMessage,
  addReview,
  getEvents,
  addEvent,
  updateEvent,
  deleteEvent,
  getAgentProfile,
  updateAgentProfile,
  getReviewsForAgent as getAllReviewsForAgent,
  getLeadsForAgent,
  getInvestorSettings,
  saveInvestorSettings,
  getInvestmentRequests,
  addInvestmentRequest,
  getNotifications,
  getReadNotificationIds,
  markNotificationsAsRead,
  getLocalUserProfilePatch,
  updateUserProfile,
} from './lib/data';
import type { StayPropertyProfile } from './data/stayDetailData';
import PersonalizedMatches from './components/PersonalizedMatches';
import AgentContactModal from './components/AgentContactModal';
import NeighborhoodSection from './components/NeighborhoodSection';
import BlogSection from './components/BlogSection';
import { BookmarkIcon, ChatBubbleLeftRightIcon } from './components/icons/ActionIcons';
import MessageModal from './components/MessageModal';
import AgentReviewModal from './components/AgentReviewModal';
import AIImprovementModal from './components/AIImprovementModal';
import { useTranslations } from './contexts/LanguageContext';
import InvestmentRequestModal from './components/InvestmentRequestModal';
import { useCurrency } from './contexts/CurrencyContext';
import UpgradeToInvestorModal from './components/UpgradeToInvestorModal';
import { GoogleGenAI, Type, parseAiJson } from "./lib/ai";
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import TermsOfServiceModal from './components/TermsOfServiceModal';
import CareersModal from './components/CareersModal';
import ApplicationModal from './components/ApplicationModal';
import ServiceRegistrationModal from './components/ServiceRegistrationModal';
import BlogDetailModal from './components/BlogDetailModal';
import SessionTimeoutModal from './components/SessionTimeoutModal';
import { useToast } from './contexts/ToastContext';
import { useAdminState, type SovereignRoleKey } from './contexts/AdminStateContext';
import { sanitizeSafeUrl, sanitizeText } from './lib/security';
import MapInterface from './components/MapInterface';
import ExploreAfricaMap from './components/ExploreAfricaMap';
import BookingStyleFilterSidebar from './components/BookingStyleFilterSidebar';
import PropertyVerificationModal from './components/PropertyVerificationModal';
import { evaluatePropertyAgainstInvestmentAlerts } from './lib/investmentAlerts';
import { GoogleMapsProvider } from './components/maps/GoogleMapsProvider';

import { usePlatformState } from './contexts/PlatformStateContext';
import {
  applyClientSeoMetadata,
  buildPagePath,
  buildSeoMetadataForRoute,
  resolveRouteFromLocation,
  type AppPage,
} from './lib/seoRouting';

const SuperAdminDashboard = React.lazy(() => import('./components/dashboards/SuperAdminDashboard'));
const AuthPage = React.lazy(() => import('./components/pages/AuthPage'));
const PropertyDetailPage = React.lazy(() => import('./components/pages/PropertyDetailPage'));
const VRTourModal = React.lazy(() => import('./components/VRTourModal'));
const AboutPage = React.lazy(() => import('./components/pages/AboutPage'));
const ContactPage = React.lazy(() => import('./components/pages/ContactPage'));
const ServicesPage = React.lazy(() => import('./components/pages/ServicesPage'));
const PricingPage = React.lazy(() => import('./components/pages/PricingPage'));
const RentACarPage = React.lazy(() => import('./components/pages/RentACarPage'));
const FindWellnessPage = React.lazy(() => import('./components/pages/FindWellnessPage'));
const BookAStayPage = React.lazy(() => import('./components/pages/BookAStayPage'));
const NeighborhoodExplorerPage = React.lazy(() => import('./components/pages/NeighborhoodExplorerPage'));
const FindProfessionalPage = React.lazy(() => import('./components/pages/FindProfessionalPage'));
const HotelRegistrationPage = React.lazy(() => import('./components/pages/HotelRegistrationPage'));
const ServiceListingPage = React.lazy(() => import('./components/pages/ServiceListingPage'));
const DashboardPortalPage = React.lazy(() => import('./components/pages/DashboardPortalPage'));
const BookFlightsPage = React.lazy(() => import('./components/pages/BookFlightsPage'));
const ComparePropertiesPage = React.lazy(() => import('./components/pages/ComparePropertiesPage'));
const PrivacyPolicyPage = React.lazy(() =>
  import('./components/pages/LegalCompliancePages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const DataProtectionPage = React.lazy(() =>
  import('./components/pages/LegalCompliancePages').then((m) => ({ default: m.DataProtectionPage }))
);
const PopiaCompliancePage = React.lazy(() =>
  import('./components/pages/LegalCompliancePages').then((m) => ({ default: m.PopiaCompliancePage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[50vh] flex items-center justify-center px-6 py-16">
    <div className="flex items-center gap-3 text-sm font-medium text-slate-500 dark:text-slate-300">
      <span className="h-4 w-4 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
      <span>Loading experience...</span>
    </div>
  </div>
);

type Page = AppPage;

const initialFilters: SearchFilters = {
    location: '',
    listingType: ListingType.ALL,
    propertyType: PropertyType.ALL,
    priceMin: 0,
    priceMax: 10000000,
    bedrooms: 0,
    bathrooms: 0,
    amenities: [],
    mode: 'buy',
    region: '',
    country: '',
    leaseDuration: '',
    investmentType: '',
    targetReturnMin: 0,
    infrastructure: [],
    security: [],
    proximity: [],
    verifiedOnly: false,
    checkIn: '',
    checkOut: '',
    guests: 0,
    vehicleType: '',
    wellnessType: '',
};

const aiFilterSchema = {
    type: Type.OBJECT,
    properties: {
        location: { type: Type.STRING, description: "The city or neighborhood the user is searching in." },
        listingType: { type: Type.STRING, enum: Object.values(ListingType), description: "The type of listing, e.g., For Sale or For Rent." },
        propertyType: { type: Type.STRING, enum: Object.values(PropertyType), description: "The type of property, e.g., Apartment or House." },
        priceMin: { type: Type.NUMBER, description: "The minimum price, if specified." },
        priceMax: { type: Type.NUMBER, description: "The maximum price, if specified." },
        bedrooms: { type: Type.NUMBER, description: "The minimum number of bedrooms." },
        bathrooms: { type: Type.NUMBER, description: "The minimum number of bathrooms." },
        amenities: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of any requested amenities." },
    },
};

const blogSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING, description: "A catchy, SEO-friendly title for the blog post." },
            author: { type: Type.STRING, description: "A realistic-sounding author name." },
            date: { type: Type.STRING, description: "A recent date in the format 'Month Day, Year'." },
            image: { type: Type.STRING, description: "A verified local image path under /images/, e.g., /images/383842941.jpg." },
            summary: { type: Type.STRING, description: "A concise, one-sentence summary of the article." },
            content: { type: Type.STRING, description: "The full content of the blog post, formatted in Markdown with headings (e.g., ## My Heading), lists, and paragraphs. It should be 3-4 paragraphs long." },
        },
        required: ["title", "author", "date", "image", "summary", "content"]
    }
};

const App: React.FC = () => {
  const { settings, roleControls, userOverrides, applyListingOverrides, lastAction } = useAdminState();
  const { setSessionUser, setAuthLoading, updateSharedJourney } = usePlatformState();
  const initialResolvedRoute = useMemo(() => {
    if (typeof window === 'undefined') return { page: 'home' as Page };
    return resolveRouteFromLocation(window.location.pathname, window.location.search);
  }, []);
  const [page, setPage] = useState<Page>(initialResolvedRoute.page);
  const [pendingPropertyIdFromUrl, setPendingPropertyIdFromUrl] = useState<string | undefined>(
    initialResolvedRoute.propertyId
  );
  const [transportListMode, setTransportListMode] = useState<'hire' | 'sale'>('hire');
  const [hotelRegInitialMode, setHotelRegInitialMode] = useState<'landing' | 'command-center'>('landing');
  const [hotelRegMode, setHotelRegMode] = useState<'landing' | 'wizard' | 'submitted' | 'command-center'>('landing');
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const allPropertiesRef = useRef<Property[]>([]);

  const navigateToPage = (
    targetPage: Page,
    options?: {
      sectionId?: string;
      property?: Property | null;
      neighborhoodId?: string;
      authView?: AuthView;
      replace?: boolean;
      fromPopState?: boolean;
    }
  ) => {
    const targetProp = options?.property;
    const targetNeighborhoodId =
      options && 'neighborhoodId' in options ? options.neighborhoodId : undefined;
    const targetAuthView = options?.authView;

    if (targetProp) {
      setSelectedProperty(targetProp);
      setPendingPropertyIdFromUrl(targetProp.id);
    } else if (targetPage !== 'property-detail') {
      setPendingPropertyIdFromUrl(undefined);
    }

    if (targetPage === 'neighborhood-explorer' && targetNeighborhoodId !== undefined) {
      setInitialNeighborhoodId(targetNeighborhoodId);
    } else if (targetPage !== 'neighborhood-explorer' && options?.fromPopState) {
      setInitialNeighborhoodId(undefined);
    }

    if (targetPage === 'auth' && targetAuthView) {
      setAuthPageView(targetAuthView);
    }

    const nextPath = buildPagePath(targetPage, {
      propertyId: targetPage === 'property-detail' ? targetProp?.id || pendingPropertyIdFromUrl : undefined,
      neighborhoodId: targetPage === 'neighborhood-explorer' ? targetNeighborhoodId : undefined,
      authView: targetPage === 'auth' ? targetAuthView || authPageView : undefined,
    });

    if (!options?.fromPopState && typeof window !== 'undefined') {
      const currentFull = `${window.location.pathname}${window.location.search}`;
      try {
        if (options?.replace || currentFull === nextPath) {
          window.history.replaceState(
            {
              page: targetPage,
              propertyId: targetProp?.id,
              neighborhoodId: targetNeighborhoodId,
              authView: targetAuthView,
            },
            '',
            nextPath
          );
        } else {
          window.history.pushState(
            {
              page: targetPage,
              propertyId: targetProp?.id,
              neighborhoodId: targetNeighborhoodId,
              authView: targetAuthView,
            },
            '',
            nextPath
          );
        }
      } catch {
        // ignore history API errors in restricted sandboxes
      }
    }

    const didChangePage = page !== targetPage;
    if (targetPage !== 'hotel-registration') {
      setHotelRegInitialMode('landing');
      setHotelRegMode('landing');
    }
    setPage(targetPage);

    const scrollNow = () => {
      const element = options?.sectionId ? document.getElementById(options.sectionId) : null;
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    if (didChangePage) {
      setTimeout(scrollNow, 120);
    } else {
      scrollNow();
    }
  };

  const scrollToSection = (targetPage: Page, sectionId?: string) => {
    navigateToPage(targetPage, { sectionId });
  };
  
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [publishedStayProfiles, setPublishedStayProfiles] = useState<StayPropertyProfile[]>(() => getPublishedStayProfiles());
  const [investmentProperties, setInvestmentProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [isLoadingProperties, setIsLoadingProperties] = useState(true);
  
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [pendingAuthRedirect, setPendingAuthRedirect] = useState<Page | null>(null);

  // Saved Properties State
  const [savedPropertyIds, setSavedPropertyIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'all' | 'saved'>('all');
  
  // Tour Requests State
  const [tourRequests, setTourRequests] = useState<TourRequest[]>([]);

  // Enquiries & Live Engagement Tracking for Automatic Trending Ranking
  const [enquiryCounts, setEnquiryCounts] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('afriestate_enquiry_counts');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return {
      '8': 34,
      '6': 29,
      '4': 26,
      '17': 24,
      '12': 21,
      '1': 19,
      '2': 17,
      '11': 15,
      '5': 14,
    };
  });

  // Saved Searches State
  const [savedSearches, setSavedSearches] = useState<SearchFilters[]>([]);
  
  // Messages State
  const [messages, setMessages] = useState<Message[]>([]);
  
  // Calendar Events State
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  
  // Investment Requests State
  const [investmentRequests, setInvestmentRequests] = useState<InvestmentRequest[]>([]);

  // Agent Profile State
  const [agentProfile, setAgentProfile] = useState<AgentProfile | null>(null);
  const [agentReviews, setAgentReviews] = useState<Review[]>([]);
  
  // Leads State
  const [leads, setLeads] = useState<Lead[]>([]);
  
  // Achievements State
  const [agentAchievements, setAgentAchievements] = useState<Achievement[]>(AGENT_ACHIEVEMENTS.map((a, i) => ({...a, id: `ach_${i}`})));
  const [investorAchievements, setInvestorAchievements] = useState<Achievement[]>(INVESTOR_ACHIEVEMENTS.map((a, i) => ({...a, id: `inv_ach_${i}`})));

  // Investor Settings State
  const [investorSettings, setInvestorSettings] = useState<InvestorSettings | null>(null);

  // Currency & Theme State from Context
  const { currency, setCurrency } = useCurrency();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        return 'dark';
    }
    return 'light';
  });
  
  // AI Search State
  const [isSearchingAI, setIsSearchingAI] = useState(false);

  // Modal States
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isTourModalOpen, setIsTourModalOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [authPageView, setAuthPageView] = useState<AuthView>(() => {
    const viewParam = initialResolvedRoute.authView;
    if (
      viewParam === 'signup' ||
      viewParam === 'userSignup' ||
      viewParam === 'agentSignup' ||
      viewParam === 'investorSignup'
    ) {
      return viewParam;
    }
    return 'login';
  });
  const openAuthPage = (view: AuthView = 'login', returnToPage?: Page) => {
    const redirectTarget = returnToPage || (page !== 'auth' && page !== 'home' ? page : null);
    if (redirectTarget) {
      setPendingAuthRedirect(redirectTarget);
    }
    navigateToPage('auth', { authView: view });
  };
  const openDashboardPage = (target: 'dashboard' | 'seeker-dashboard' | 'agent-platform' | 'investor-platform' = 'dashboard') => {
    scrollToSection(target);
  };
  const [isPropertyFormOpen, setIsPropertyFormOpen] = useState(false);
  const [propertyFormInitialListingType, setPropertyFormInitialListingType] = useState<ListingType | undefined>(undefined);
  const [isServiceListingFormOpen, setIsServiceListingFormOpen] = useState(false);
  const [isAIResponseModalOpen, setIsAIResponseModalOpen] = useState(false);
  const [isAgentContactModalOpen, setIsAgentContactModalOpen] = useState(false);
  const [isVRTourOpen, setIsVRTourOpen] = useState(false);
  const [vrTourProperty, setVrTourProperty] = useState<Property | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isAIImprovementModalOpen, setIsAIImprovementModalOpen] = useState(false);
  const [isInvestmentRequestModalOpen, setIsInvestmentRequestModalOpen] = useState(false);
  const [isUpgradeToInvestorModalOpen, setIsUpgradeToInvestorModalOpen] = useState(false);
  const [isPrivacyPolicyModalOpen, setIsPrivacyPolicyModalOpen] = useState(false);
  const [isTermsOfServiceModalOpen, setIsTermsOfServiceModalOpen] = useState(false);
  const [isCareersModalOpen, setIsCareersModalOpen] = useState(false);
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
  const [initialNeighborhoodId, setInitialNeighborhoodId] = useState<string | undefined>(
    initialResolvedRoute.neighborhoodId
  );
  const [isServiceRegistrationModalOpen, setIsServiceRegistrationModalOpen] = useState(false);
  const [isBlogDetailModalOpen, setIsBlogDetailModalOpen] = useState(false);
  const [selectedBlogPost, setSelectedBlogPost] = useState<BlogPost | null>(null);
  const [providerServiceFilter, setProviderServiceFilter] = useState<string | undefined>(undefined);
  const [initialNeighborhoodFilter, setInitialNeighborhoodFilter] = useState<string | undefined>(undefined);
  
  const [isSessionWarningOpen, setIsSessionWarningOpen] = useState(false);
  const [sessionCountdown, setSessionCountdown] = useState(60);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<Set<string>>(new Set());
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => {
    try {
      const cached = localStorage.getItem('blogPosts');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((post: any) => ({
            title: sanitizeText(post?.title, 180) || 'African Real Estate Insight',
            author: sanitizeText(post?.author, 80) || 'AfriEstate Research',
            date: sanitizeText(post?.date, 40) || 'Recent',
            image: sanitizeSafeUrl(post?.image, '/images/383842941.jpg'),
            summary: sanitizeText(post?.summary, 400),
            content: String(post?.content || '').slice(0, 12000),
          }));
        }
      }
    } catch {
      // ignore JSON errors
    }
    return DEFAULT_BLOG_POSTS;
  });
  const [isLoadingBlog, setIsLoadingBlog] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [propertyToEdit, setPropertyToEdit] = useState<Property | null>(null);
  const [compareList, setCompareList] = useState<Property[]>([]);
  const [targetPropertyForSimilar, setTargetPropertyForSimilar] = useState<Property | null>(null);
  const [inquiryForResponse, setInquiryForResponse] = useState<TourRequest | null>(null);
  const [agentForReview, setAgentForReview] = useState<Property['agent'] | null>(null);
  const [agentContactMode, setAgentContactMode] = useState<'chat' | 'video'>('chat');
  const [agentContactName, setAgentContactName] = useState('');
  const [vrTourUrl, setVrTourUrl] = useState('');
  const [aiImprovementProperty, setAIImprovementProperty] = useState<Property | null>(null);
  const [applyingForJob, setApplyingForJob] = useState('');
  const [savedNeighborhoodIds, setSavedNeighborhoodIds] = useState<Set<string>>(new Set());
  const [isMapView, setIsMapView] = useState(false);
  const [verificationProperty, setVerificationProperty] = useState<Property | null>(null);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState<'recommended' | 'price_low' | 'price_high' | 'yield_high' | 'rating'>('recommended');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [isSuperAdminLoggedIn, setIsSuperAdminLoggedIn] = useState(false);
  const [hasSuperAdminSession, setHasSuperAdminSession] = useState(false);
  const { t } = useTranslations();
  const { addToast } = useToast();

  // Session Timeout Logic
  const warningTimerRef = useRef<number | null>(null);
  const logoutTimerRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const timeoutMinutes = Math.max(5, settings.securityPolicies?.sessionTimeoutMinutes || 15);
  const INACTIVITY_TIMEOUT = timeoutMinutes * 60 * 1000;
  const WARNING_TIMEOUT = Math.max(60 * 1000, INACTIVITY_TIMEOUT - 60 * 1000);

  useEffect(() => {
    let active = true;

    const hydrateAuthenticatedUser = async (session: any) => {
      if (!active) return;
      if (!session?.user) {
        setCurrentUser(null);
        setSessionUser(null);
        setIsSuperAdminLoggedIn(false);
        setHasSuperAdminSession(false);
        return;
      }

      const authUser = session.user;
      const appRole = authUser.app_metadata?.role;
      let profile: any = null;
      try {
        const { data } = await supabase
          .from('profiles')
          .select('id, username, full_name, email, role, phone, profile_picture, country, is_verified, kyc_status, status, is_wallet_frozen, agency_name, company_name')
          .eq('id', authUser.id)
          .maybeSingle();
        profile = data;
      } catch {
        // Offline / pre-schema fallback
      }

      if (!active) return;

      const resolvedDbRole = profile?.role || appRole || 'user';
      if (profile?.status === 'Suspended') {
        await supabase.auth.signOut().catch(() => undefined);
        setCurrentUser(null);
        setSessionUser(null);
        setIsSuperAdminLoggedIn(false);
        return;
      }

      const uiRole: User['role'] =
        resolvedDbRole === 'agent' || resolvedDbRole === 'investor' ? resolvedDbRole : 'user';

      if (resolvedDbRole === 'super_admin') {
        setIsSuperAdminLoggedIn(true);
        setHasSuperAdminSession(true);
      }

      const cachedPatch = getLocalUserProfilePatch(authUser.id, authUser.email);
      const meta = authUser.user_metadata || {};

      const hydratedUser: User = {
        id: authUser.id,
        username: profile?.username || authUser.email || authUser.id,
        fullName: cachedPatch.fullName || profile?.full_name || meta.full_name || 'AfriEstate Member',
        email: profile?.email || authUser.email || '',
        role: uiRole,
        platformRole: resolvedDbRole,
        isSuperAdmin: resolvedDbRole === 'super_admin',
        phone: cachedPatch.phone ?? profile?.phone ?? meta.phone ?? undefined,
        profilePicture: cachedPatch.profilePicture ?? profile?.profile_picture ?? undefined,
        country: cachedPatch.country ?? profile?.country ?? meta.country ?? undefined,
        locationPreference: cachedPatch.locationPreference ?? meta.location_preference ?? undefined,
        budgetMin:
          cachedPatch.budgetMin ??
          (typeof meta.budget_min === 'number' ? meta.budget_min : undefined),
        budgetMax:
          cachedPatch.budgetMax ??
          (typeof meta.budget_max === 'number' ? meta.budget_max : undefined),
        has2FAEnabled: cachedPatch.has2FAEnabled ?? Boolean(meta.has_2fa_enabled),
        currency: cachedPatch.currency,
        isVerified: Boolean(profile?.is_verified),
        kycStatus: profile?.kyc_status || undefined,
        status: profile?.status || 'Active',
        isWalletFrozen: Boolean(profile?.is_wallet_frozen),
        agencyName: profile?.agency_name || undefined,
        companyName: profile?.company_name || undefined,
      };
      setCurrentUser(hydratedUser);
      setSessionUser(hydratedUser);
    };

    if (!isSupabaseConfigured) {
      setIsAuthLoading(false);
      setAuthLoading(false);
      return;
    }

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => hydrateAuthenticatedUser(session))
      .finally(() => {
        if (active) {
          setIsAuthLoading(false);
          setAuthLoading(false);
        }
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      hydrateAuthenticatedUser(session);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Real-time properties subscription
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    const propertiesChannel = supabase
      .channel('public:properties')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'properties' },
        async () => {
          try {
            const allProps = await getProperties(false);
            if (!active) return;
            setAllProperties(allProps);
            setInvestmentProperties(allProps.filter(p => p.listingType === ListingType.FOR_INVESTMENT));
          } catch {
            // Preserve last known properties snapshot on transient realtime failure
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(propertiesChannel);
    };
  }, []);

  // Real-time user specific data subscriptions
  useEffect(() => {
    if (!currentUser || !isSupabaseConfigured) return;
    let active = true;
    const safeFilterUsername = currentUser.username.replace(/[,()"\\*]/g, '').trim();

    const userChannel = supabase
      .channel(`user-data:${safeFilterUsername || currentUser.id || 'user'}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          ...(safeFilterUsername ? { filter: `username=eq.${safeFilterUsername}` } : {}),
        },
        async () => {
          try {
            const [notifs, readIds] = await Promise.all([
              getNotifications(currentUser),
              getReadNotificationIds(currentUser.username),
            ]);
            if (!active) return;
            setNotifications(notifs.map(n => ({ ...n, isRead: false })));
            setReadNotificationIds(readIds);
          } catch {
            // Preserve existing notifications on transient sync error
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        async () => {
          try {
            const latestMessages = await getMessagesForUser(currentUser.username);
            if (active) setMessages(latestMessages);
          } catch {
            // Preserve existing messages on transient sync error
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tour_requests' },
        async () => {
          try {
            const latestTours = await getTourRequests(currentUser.username);
            if (active) setTourRequests(latestTours);
          } catch {
            // Preserve existing tour requests on transient sync error
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(userChannel);
    };
  }, [currentUser]);

  // Respond to real-time administrative changes (from Super Admin)
  useEffect(() => {
    if (!lastAction) return;
    const { type, data } = lastAction;
    const matchesCurrentUser = Boolean(
      currentUser &&
        data &&
        (currentUser.id === data.id ||
          currentUser.username.toLowerCase() === String(data.id || '').toLowerCase() ||
          (currentUser.email &&
            data.email &&
            currentUser.email.toLowerCase() === String(data.email).toLowerCase()))
    );

    switch (type) {
      case "suspend": {
        if (matchesCurrentUser) {
          addToast("Your account has been suspended by the administrator.", "error");
          setCurrentUser(null);
        } else {
          addToast(`User ${data.name} has been suspended by administration.`, "info");
        }
        break;
      }
      case "freeze_wallet": {
        if (matchesCurrentUser) {
          addToast("Your sovereign wallet has been frozen by administration.", "error");
          setCurrentUser(prev => prev ? { ...prev, isWalletFrozen: true } : null);
        } else {
          addToast(`Wallet security lock applied to user ${data.name}.`, "info");
        }
        break;
      }
      case "kyc_audit": {
        if (matchesCurrentUser) {
          addToast("Sovereign KYC biometric audit scheduled. Account restricted.", "warn");
          setCurrentUser(prev => prev ? { ...prev, kycStatus: "Flagged", status: "Restricted" } : null);
        }
        break;
      }
      case "approve_verification": {
        if (matchesCurrentUser) {
          addToast("Congratulations! Your biometrics have been approved by administration.", "success");
          setCurrentUser(prev => prev ? { ...prev, status: "Active", kycStatus: "Approved", isVerified: true } : null);
        } else {
          addToast(`KYC biometrics cleared for ${data.name}.`, "success");
        }
        break;
      }
      case "role_changed": {
        if (matchesCurrentUser && data?.role) {
          const nextUiRole: User['role'] =
            data.role === 'investor'
              ? 'investor'
              : ['agent', 'hotel_manager', 'developer', 'agency'].includes(data.role)
              ? 'agent'
              : 'user';
          setCurrentUser(prev => prev ? { ...prev, role: nextUiRole, platformRole: data.role } : null);
          addToast(`Your platform role was updated to ${data.role} by Super Admin.`, "info");
        }
        break;
      }
      case "user_override_updated": {
        if (matchesCurrentUser && data) {
          if (data.status === 'Suspended' && !currentUser?.isSuperAdmin) {
            setCurrentUser(null);
          } else {
            setCurrentUser(prev =>
              prev
                ? {
                    ...prev,
                    ...(data.status ? { status: data.status } : {}),
                    ...(data.kycStatus ? { kycStatus: data.kycStatus, isVerified: data.kycStatus === 'Approved' } : {}),
                    ...(data.isWalletFrozen !== undefined ? { isWalletFrozen: data.isWalletFrozen } : {}),
                  }
                : null
            );
          }
        }
        break;
      }
      case "approve_listing_asset": {
        addToast(`Asset '${data.title}' has been successfully verified & published by administration.`, "success");
        setAllProperties(prev => prev.map(p => {
          if (p.id === data.id) {
            return { ...p, status: PropertyStatus.ACTIVE, verified: true };
          }
          return p;
        }));
        break;
      }
      case "send_listing_warning": {
        addToast(`Asset flag: '${data.title}' has been flagged and suspended for review.`, "error");
        setAllProperties(prev => prev.map(p => {
          if (p.id === data.id) {
            return { ...p, status: PropertyStatus.PENDING };
          }
          return p;
        }));
        break;
      }
      case "verify_geo_property": {
        addToast(`Geospatial data verified for asset '${data.title}'!`, "success");
        setAllProperties(prev => prev.map(p => {
          if (p.id === data.id) {
            return { ...p, verified: true };
          }
          return p;
        }));
        break;
      }
      default:
        break;
    }
  }, [lastAction, currentUser]);

  // Keep allPropertiesRef current for browser Back/Forward property restoration
  useEffect(() => {
    allPropertiesRef.current = allProperties;
  }, [allProperties]);

  // Normalize alias/redirect URLs on initial load and listen to browser Back/Forward (popstate)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (initialResolvedRoute.redirectNeeded) {
      const canonical = buildPagePath(initialResolvedRoute.page, {
        propertyId: initialResolvedRoute.propertyId,
        neighborhoodId: initialResolvedRoute.neighborhoodId,
        authView: initialResolvedRoute.authView,
      });
      try {
        window.history.replaceState({ page: initialResolvedRoute.page }, '', canonical);
      } catch {
        // ignore
      }
    }

    const handlePopState = () => {
      const resolved = resolveRouteFromLocation(window.location.pathname, window.location.search);
      const matchedProp = resolved.propertyId
        ? allPropertiesRef.current.find((p) => String(p.id) === String(resolved.propertyId))
        : undefined;

      navigateToPage(resolved.page, {
        property: matchedProp || undefined,
        neighborhoodId: resolved.neighborhoodId,
        authView:
          resolved.authView === 'signup' ||
          resolved.authView === 'userSignup' ||
          resolved.authView === 'agentSignup' ||
          resolved.authView === 'investorSignup'
            ? resolved.authView
            : 'login',
        fromPopState: true,
      });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Synchronize page title, meta tags, canonical URL, OpenGraph, Twitter Cards & Schema.org JSON-LD per page
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const brand = settings.siteName || 'AfriEstate';
    const tag = settings.tagline || 'Real Estate for Real People';
    const matchedNeighborhood = initialNeighborhoodId
      ? NEIGHBORHOOD_GUIDES.find((n) => n.id === initialNeighborhoodId)
      : undefined;

    const seoBundle = buildSeoMetadataForRoute({
      page,
      origin: window.location.origin,
      brandName: brand,
      tagline: tag,
      property:
        page === 'property-detail' && selectedProperty
          ? {
              id: selectedProperty.id,
              title: selectedProperty.title,
              location: `${selectedProperty.address.street}, ${selectedProperty.address.city}, ${selectedProperty.country}`,
              price: selectedProperty.price,
              currency,
              description: selectedProperty.description,
              images: selectedProperty.images,
              bedrooms: selectedProperty.details?.beds,
              bathrooms: selectedProperty.details?.baths,
              sqft: selectedProperty.details?.area,
              listingType: selectedProperty.listingType,
              propertyType: selectedProperty.propertyType,
              agent: selectedProperty.agent,
            }
          : undefined,
      neighborhoodId: initialNeighborhoodId,
      neighborhoodName: matchedNeighborhood?.name,
    });
    applyClientSeoMetadata(seoBundle);
  }, [
    page,
    selectedProperty,
    initialNeighborhoodId,
    currency,
    settings.siteName,
    settings.tagline,
  ]);

  // Enforce active role/user suspension & overrides pushed from Super Admin
  const currentUserOverride = useMemo(() => {
    if (!currentUser) return undefined;
    const byUsername = userOverrides[currentUser.username.toLowerCase()];
    const byEmail = currentUser.email ? userOverrides[currentUser.email.toLowerCase()] : undefined;
    return byUsername || byEmail;
  }, [currentUser, userOverrides]);

  const effectiveUserRoleKey = ((currentUserOverride?.role || currentUser?.role || 'user') as SovereignRoleKey);
  const effectiveRolePolicy = roleControls[effectiveUserRoleKey] || roleControls.user;
  const isSuperAdminSession = Boolean(currentUser?.isSuperAdmin || hasSuperAdminSession || isSuperAdminLoggedIn);

  useEffect(() => {
    if (!currentUser) return;
    if (!isSuperAdminSession && (currentUserOverride?.status === 'Suspended' || effectiveRolePolicy?.canLogin === false)) {
      addToast('Account access has been suspended by Platform Administration.', 'error');
      setCurrentUser(null);
      if (['dashboard', 'seeker-dashboard', 'agent-platform', 'investor-platform'].includes(page)) {
        navigateToPage('home');
      }
    }
  }, [currentUser, isSuperAdminSession, currentUserOverride?.status, effectiveRolePolicy?.canLogin, addToast]);

  // Data Fetching and Initial Setup
  useEffect(() => {
    const fetchData = async () => {
        setIsLoadingProperties(true);
        const allProps = await getProperties();
        let savedViews: Record<string, number> = {};
        try {
          const raw = localStorage.getItem('afriestate_view_counts');
          if (raw) savedViews = JSON.parse(raw);
        } catch {
          // ignore
        }
        const hydratedProps = allProps.map(p => ({
          ...p,
          views: (p.views || 0) + (savedViews[p.id] || 0),
        }));
        const investmentProps = hydratedProps.filter(p => p.listingType === ListingType.FOR_INVESTMENT);

        setAllProperties(hydratedProps);
        setInvestmentProperties(investmentProps);
        setIsLoadingProperties(false);

        try {
          const targetPropId =
            pendingPropertyIdFromUrl || new URLSearchParams(window.location.search).get('property');
          if (targetPropId) {
            const matched = hydratedProps.find(p => String(p.id) === String(targetPropId));
            if (matched) {
              setSelectedProperty(matched);
              navigateToPage('property-detail', { property: matched, replace: true });
            }
          }
        } catch {
          // ignore query param parsing errors
        }

        if (currentUser) {
            setSavedPropertyIds(await getSavedPropertiesForUser(currentUser.username));
            setTourRequests(await getTourRequests(currentUser.username));
            setSavedSearches(await getSavedSearchesForUser(currentUser.username));
            setMessages(await getMessagesForUser(currentUser.username));
            setNotifications((await getNotifications(currentUser)).map(n => ({...n, isRead: false })));
            setReadNotificationIds(await getReadNotificationIds(currentUser.username));

            if(currentUser.role === 'agent') {
                setCalendarEvents(await getEvents(currentUser.username));
                const profile = await getAgentProfile(currentUser.username);
                setAgentProfile(profile);
                setAgentReviews(await getAllReviewsForAgent(currentUser.username));
                setLeads(await getLeadsForAgent(currentUser.username));
                setInvestmentRequests(await getInvestmentRequests());
            }

            if (currentUser.role === 'investor') {
                setInvestorSettings(await getInvestorSettings(currentUser.username));
            }
        } else {
            setSavedPropertyIds(new Set<string>());
            setNotifications([]);
            setReadNotificationIds(new Set<string>());
        }
    }
    fetchData();
  }, [currentUser]);

  // Blog Post Initialization & Safe Cache (defaults to verified African real estate articles)
  useEffect(() => {
    try {
      const cached = localStorage.getItem('blogPosts');
      if (!cached) {
        localStorage.setItem('blogPosts', JSON.stringify(DEFAULT_BLOG_POSTS));
        setBlogPosts(DEFAULT_BLOG_POSTS);
      } else {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setBlogPosts(parsed);
        } else {
          setBlogPosts(DEFAULT_BLOG_POSTS);
        }
      }
    } catch {
      setBlogPosts(DEFAULT_BLOG_POSTS);
    } finally {
      setIsLoadingBlog(false);
    }
  }, []);
  
  const governedProperties = useMemo(() => {
    return applyListingOverrides(allProperties);
  }, [allProperties, applyListingOverrides]);

  const governedInvestmentProperties = useMemo(() => {
    return governedProperties.filter(p => p.listingType === ListingType.FOR_INVESTMENT);
  }, [governedProperties]);

  // Centralized Filtering & Sorting Logic (operates on Super Admin governed properties)
  useEffect(() => {
    const isTraditionalSearch = [PropertyType.ALL, PropertyType.APARTMENT, PropertyType.HOUSE, PropertyType.COMMERCIAL, PropertyType.STUDENT_HOUSING, PropertyType.TOWNSHIP, PropertyType.RURAL, PropertyType.LAND, PropertyType.LUXURY_ESTATE, PropertyType.IN_CONSTRUCTION].includes(filters.propertyType);
    const isStaySearch = [PropertyType.SHORT_TERM_RENTAL, PropertyType.HOTEL].includes(filters.propertyType);
    const isTransportSearch = filters.propertyType === PropertyType.TRANSPORT;
    const isWellnessSearch = filters.propertyType === PropertyType.WELLNESS;

    const filtered = governedProperties.filter(p => {
        if (p.status === PropertyStatus.DRAFT || p.status === PropertyStatus.PENDING) {
          return false;
        }
        // 1. Pan-African Location & Cross-Border Geographic matching
        const locQuery = (filters.location || '').toLowerCase().trim();
        const matchesLocation = !locQuery || 
          p.address.city.toLowerCase().includes(locQuery) || 
          p.address.street.toLowerCase().includes(locQuery) ||
          (p.country && p.country.toLowerCase().includes(locQuery)) ||
          (p.region && p.region.toLowerCase().includes(locQuery));

        // 2. Transaction Mode / Intent (Buy / Rent / Invest)
        let matchesListingType = true;
        if (filters.listingType === ListingType.SALE || filters.mode === 'buy') {
          matchesListingType = p.listingType === ListingType.SALE;
        } else if (filters.listingType === ListingType.RENT || filters.mode === 'rent') {
          matchesListingType = p.listingType === ListingType.RENT;
        } else if (filters.listingType === ListingType.FOR_INVESTMENT || filters.mode === 'invest') {
          matchesListingType = p.listingType === ListingType.FOR_INVESTMENT || p.investmentType !== undefined || (p.targetReturn || 0) > 0;
        }

        // 3. Region and Country filter
        const matchesRegion = !filters.region || p.region === filters.region;
        const matchesCountry = !filters.country || p.country === filters.country;

        // 4. Price filter
        const matchesPrice = p.price >= filters.priceMin && p.price <= filters.priceMax;

        // 5. Property type
        const matchesPropertyType = filters.propertyType === PropertyType.ALL || p.propertyType === filters.propertyType;

        // 6. Bedrooms & Bathrooms
        const matchesBedrooms = filters.bedrooms === 0 || p.details.beds >= filters.bedrooms;
        const matchesBathrooms = filters.bathrooms === 0 || p.details.baths >= filters.bathrooms;

        // 7. African Infrastructure Filters
        let matchesInfra = true;
        if (filters.infrastructure && filters.infrastructure.length > 0) {
          for (const inf of filters.infrastructure) {
            if (inf === 'solar' && !p.hasSolar) matchesInfra = false;
            if (inf === 'generator' && !p.hasGenerator) matchesInfra = false;
            if (inf === 'borehole' && !p.hasBorehole) matchesInfra = false;
            if (inf === 'waterTank' && !p.hasWaterTank) matchesInfra = false;
            if (inf === 'fibre' && !p.hasFibre) matchesInfra = false;
          }
        }

        // 8. African Security Filters
        let matchesSec = true;
        if (filters.security && filters.security.length > 0) {
          const pSec = (p.securityFeatures || []).join(' ').toLowerCase();
          for (const sec of filters.security) {
            if (sec === 'gated' && !pSec.includes('gated')) matchesSec = false;
            if (sec === 'guards' && !pSec.includes('guard')) matchesSec = false;
            if (sec === 'cctv' && !pSec.includes('cctv')) matchesSec = false;
            if (sec === 'perimeter' && !pSec.includes('perimeter') && !pSec.includes('fence')) matchesSec = false;
          }
        }

        // 9. Accessibility / Proximity
        let matchesProx = true;
        if (filters.proximity && filters.proximity.length > 0) {
          const pProx = (p.proximity || []).join(' ').toLowerCase();
          for (const prox of filters.proximity) {
            if (prox === 'university' && !pProx.includes('university') && !pProx.includes('school')) matchesProx = false;
            if (prox === 'cbd' && !pProx.includes('cbd') && !pProx.includes('business')) matchesProx = false;
            if (prox === 'airport' && !pProx.includes('airport')) matchesProx = false;
            if (prox === 'hospital' && !pProx.includes('hospital')) matchesProx = false;
          }
        }

        // 10. Target Return Minimum
        let matchesYield = true;
        if (filters.targetReturnMin && filters.targetReturnMin > 0) {
          const y = p.targetReturn || p.rentalYield || p.marketROI || 0;
          if (y < filters.targetReturnMin) matchesYield = false;
        }

        // 11. Verified Properties Only
        const matchesVerified = !filters.verifiedOnly || p.verified === true;

        if (isTraditionalSearch) {
          const matchesAmenities = filters.amenities.length === 0 || filters.amenities.every(a => p.amenities.includes(a));
          return matchesLocation && matchesListingType && matchesRegion && matchesCountry && matchesPropertyType && matchesPrice && matchesBedrooms && matchesBathrooms && matchesAmenities && matchesInfra && matchesSec && matchesProx && matchesYield && matchesVerified;
        }

        if (isStaySearch) {
          const matchesGuests = !filters.guests || (p.guests || 0) >= filters.guests;
          return matchesLocation && [PropertyType.SHORT_TERM_RENTAL, PropertyType.HOTEL].includes(p.propertyType) && matchesGuests && matchesPrice && matchesVerified;
        }

        if (isTransportSearch) {
          const matchesVehicleType = !filters.vehicleType || p.vehicleType === filters.vehicleType;
          return matchesLocation && p.propertyType === filters.propertyType && matchesVehicleType && matchesPrice;
        }

        if (isWellnessSearch) {
          return matchesLocation && p.propertyType === filters.propertyType && matchesPrice;
        }

        return matchesLocation && matchesListingType && matchesPrice && matchesVerified;
    });

    // Apply Sorting
    filtered.sort((a, b) => {
      if (sortOrder === 'price_low') return a.price - b.price;
      if (sortOrder === 'price_high') return b.price - a.price;
      if (sortOrder === 'yield_high') {
        const yA = a.targetReturn || a.rentalYield || a.marketROI || 0;
        const yB = b.targetReturn || b.rentalYield || b.marketROI || 0;
        return yB - yA;
      }
      if (sortOrder === 'rating') return b.agent.rating - a.agent.rating;
      // Default: 'recommended'
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.agent.rating - a.agent.rating;
    });

    setFilteredProperties(filtered);
  }, [filters, governedProperties, sortOrder]);


  // Derived State
  const featuredProperties = useMemo(() => {
    return governedProperties.filter(p => p.featured && p.status === PropertyStatus.ACTIVE && ![PropertyType.HOTEL, PropertyType.SHORT_TERM_RENTAL, PropertyType.TRANSPORT, PropertyType.WELLNESS].includes(p.propertyType));
  }, [governedProperties]);

  const recentProperties = useMemo(() => {
    return [...governedProperties]
      .filter(p => p.status === PropertyStatus.ACTIVE && ![PropertyType.HOTEL, PropertyType.SHORT_TERM_RENTAL, PropertyType.TRANSPORT, PropertyType.WELLNESS].includes(p.propertyType))
      .sort((a, b) => b.dateListed - a.dateListed)
      .slice(0, 4);
  }, [governedProperties]);

  const savedProperties = useMemo(() => {
    return Array.from(savedPropertyIds).map(id => governedProperties.find(p => p.id === id)).filter((p): p is Property => p !== undefined);
  }, [savedPropertyIds, governedProperties]);
  
  const receivedInquiries = useMemo(() => {
      return tourRequests; 
  }, [tourRequests]);
  
  const notificationsWithReadStatus = useMemo(() => {
      return notifications
        .map(n => ({ ...n, isRead: readNotificationIds.has(n.id) }))
        .sort((a, b) => b.timestamp - a.timestamp);
  }, [notifications, readNotificationIds]);

  const computedEnquiryCounts = useMemo(() => {
      const merged: Record<string, number> = { ...enquiryCounts };
      tourRequests.forEach(tr => {
        if (tr.propertyId) {
          merged[tr.propertyId] = (merged[tr.propertyId] || 0) + 1;
        }
      });
      messages.forEach(msg => {
        if (msg.propertyId) {
          merged[msg.propertyId] = (merged[msg.propertyId] || 0) + 1;
        }
      });
      return merged;
  }, [enquiryCounts, tourRequests, messages]);

  const averageEnquiryCount = useMemo(() => {
      const positiveCounts = Object.values(computedEnquiryCounts).filter((n) => typeof n === 'number' && n > 0);
      if (positiveCounts.length === 0) return Infinity;
      return positiveCounts.reduce((acc, n) => acc + n, 0) / positiveCounts.length;
  }, [computedEnquiryCounts]);

  const recordPropertyEnquiry = (propertyId: string) => {
      setEnquiryCounts(prev => {
        const next = { ...prev, [propertyId]: (prev[propertyId] || 0) + 1 };
        try {
          localStorage.setItem('afriestate_enquiry_counts', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
  };
  
  // Handlers
  const handleOpenVerificationModal = (property: Property) => {
    setVerificationProperty(property);
    setIsVerificationModalOpen(true);
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const handleSelectHub = (city: string, country: string, region: string, listingType?: ListingType) => {
    setFilters(prev => ({
      ...prev,
      location: city,
      country,
      region,
      listingType: listingType || prev.listingType,
      mode: listingType === ListingType.FOR_INVESTMENT ? 'invest' : prev.mode,
    }));
    if (city) {
      updateSharedJourney({ destinationCity: city });
    }
    scrollToSection('home', 'all-listings');
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    if (key === 'location' && typeof value === 'string' && value.trim()) {
      updateSharedJourney({ destinationCity: value.trim() });
    }
  };

  const fallbackParseQuery = (q: string): Partial<SearchFilters> => {
    const lower = q.toLowerCase();
    const result: Partial<SearchFilters> = {};

    const knownLocations = [
      'cape town', 'johannesburg', 'sandton', 'camps bay', 'durban', 'lagos', 
      'abuja', 'victoria island', 'nairobi', 'westlands', 'kigali', 'accra', 
      'cantonments', 'cairo', 'casablanca', 'luanda', 'south africa', 'nigeria', 
      'kenya', 'ghana', 'rwanda', 'egypt', 'morocco', 'angola'
    ];
    for (const loc of knownLocations) {
      if (lower.includes(loc)) {
        result.location = loc.charAt(0).toUpperCase() + loc.slice(1);
        break;
      }
    }

    if (lower.includes('invest') || lower.includes('yield') || lower.includes('roi')) {
      result.mode = 'invest';
      result.listingType = ListingType.FOR_INVESTMENT;
    } else if (lower.includes('rent') || lower.includes('to let') || lower.includes('lease')) {
      result.mode = 'rent';
      result.listingType = ListingType.RENT;
    } else if (lower.includes('buy') || lower.includes('sale') || lower.includes('for sale')) {
      result.mode = 'buy';
      result.listingType = ListingType.SALE;
    }

    if (lower.includes('apartment') || lower.includes('flat')) {
      result.propertyType = PropertyType.APARTMENT;
    } else if (lower.includes('house') || lower.includes('villa') || lower.includes('mansion')) {
      result.propertyType = PropertyType.HOUSE;
    } else if (lower.includes('commercial') || lower.includes('office')) {
      result.propertyType = PropertyType.COMMERCIAL;
    }

    const bedMatch = lower.match(/(\d+)\s*(?:bed|bedroom)/);
    if (bedMatch) {
      result.bedrooms = parseInt(bedMatch[1], 10);
    }

    const infra: string[] = [];
    if (lower.includes('solar') || lower.includes('inverter')) infra.push('solar');
    if (lower.includes('generator') || lower.includes('genset')) infra.push('generator');
    if (lower.includes('borehole')) infra.push('borehole');
    if (lower.includes('water tank')) infra.push('water_tank');
    if (lower.includes('fibre') || lower.includes('fiber')) infra.push('fibre');
    if (infra.length > 0) result.infrastructure = infra;

    return result;
  };

  const handleAISearch = async (query: string) => {
    if (!query.trim()) return;
    setIsSearchingAI(true);
    try {
        const ai = new GoogleGenAI();
        const prompt = `Parse the following user query into a JSON object of search filters. Use the provided schema. If a value isn't specified, omit the key.
        Query: "${query}"`;
        
        const response = await ai.models.generateContent({
            model: settings.securityPolicies.aiModel || 'gemini-4-hydrogen',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: aiFilterSchema
            }
        });
        
        const parsedFilters = parseAiJson<Partial<SearchFilters>>(response.text);
        const newFilters = { ...initialFilters, ...parsedFilters };

        setFilters(newFilters);
        setActiveTab('all');
        scrollToSection('home', 'all-listings');

    } catch (error) {
        const fallback = fallbackParseQuery(query);
        setFilters(prev => ({ 
          ...prev, 
          ...fallback, 
          location: fallback.location || query 
        }));
        setActiveTab('all');
        scrollToSection('home', 'all-listings');
        addToast(`Filtered listings matching "${query}"`, 'info');
    } finally {
        setIsSearchingAI(false);
    }
  };
  
  const withRoleGate = (property: Property, action: (p: Property) => void) => {
      if (
        property.listingType === ListingType.FOR_INVESTMENT &&
        currentUser &&
        !isSuperAdminSession &&
        !effectiveRolePolicy.canAccessInvestmentDesk
      ) {
          setIsUpgradeToInvestorModalOpen(true);
      } else {
          action(property);
      }
  };

  const withIdRoleGate = (propertyId: string, action: (id: string) => void) => {
      const property = [...allProperties, ...investmentProperties].find(p => p.id === propertyId);
      if (
        property &&
        property.listingType === ListingType.FOR_INVESTMENT &&
        currentUser &&
        !isSuperAdminSession &&
        !effectiveRolePolicy.canAccessInvestmentDesk
      ) {
          setIsUpgradeToInvestorModalOpen(true);
      } else {
          action(propertyId);
      }
  };

  const handleOpenDetailModal = async (property: Property) => {
    withRoleGate(property, async (p) => {
        navigateToPage('property-detail', { property: p });
        await incrementPropertyView(p.id);
        setAllProperties(prev => prev.map(item => item.id === p.id ? { ...item, views: (item.views || 0) + 1 } : item));
        try {
          const raw = localStorage.getItem('afriestate_view_counts');
          const counts = raw ? JSON.parse(raw) : {};
          counts[p.id] = (counts[p.id] || 0) + 1;
          localStorage.setItem('afriestate_view_counts', JSON.stringify(counts));
        } catch {
          // ignore
        }
    });
  };

  const handleSaveToggle = async (propertyId: string) => {
    withIdRoleGate(propertyId, async (id) => {
        if (!currentUser) {
            openAuthPage('login');
            return;
        }
        const newSaved = new Set(savedPropertyIds);
        let updatedProperties = [...allProperties];
        if (newSaved.has(id)) {
            newSaved.delete(id);
            updatedProperties = updatedProperties.map(p => p.id === id ? { ...p, saves: Math.max(0, (p.saves || 0) - 1) } : p);
        } else {
            newSaved.add(id);
            updatedProperties = updatedProperties.map(p => p.id === id ? { ...p, saves: (p.saves || 0) + 1 } : p);
        }
        setSavedPropertyIds(newSaved);
        setAllProperties(updatedProperties);
        await savePropertiesForUser(currentUser.username, Array.from(newSaved) as string[]);
    });
  };

  const handleToggleCompare = (property: Property) => {
    withRoleGate(property, (p) => {
        const exists = compareList.some(item => item.id === p.id);
        if (exists) {
            setCompareList(prev => prev.filter(item => item.id !== p.id));
            addToast(`Removed "${p.title}" from comparison.`, 'info');
            return;
        }
        if (compareList.length >= 3) {
            addToast('You can compare up to 3 properties at a time. Remove one to add another.', 'info');
            return;
        }
        setCompareList(prev => [...prev, p]);
        addToast(`Added "${p.title}" to comparison (${compareList.length + 1}/3).`, 'success');
    });
  };
  
  const handleOpenCalculator = (property: Property) => {
    withRoleGate(property, (p) => {
      setSelectedProperty(p);
      setIsCalculatorOpen(true);
    });
  };
  
  const handleOpenTourModal = (property: Property) => {
    withRoleGate(property, (p) => {
      if (!currentUser) {
        openAuthPage('login');
        return;
      }
      setSelectedProperty(p);
      setIsTourModalOpen(true);
    });
  };

  const handleFindSimilar = (property: Property) => {
    withRoleGate(property, (p) => {
      setTargetPropertyForSimilar(p);
      setTimeout(() => {
        const recs = document.getElementById('recommendations');
        if (recs) recs.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });
  };

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const handleOpenVRTour = (url: string, property?: Property) => {
    setVrTourUrl(url);
    setVrTourProperty(property || null);
    setIsVRTourOpen(true);
  };
  
  const handleLogin = () => {
      const target = pendingAuthRedirect || 'home';
      setPendingAuthRedirect(null);
      navigateToPage(target);
  };
  
  const handleLogout = async () => {
    try {
        await supabase.auth.signOut();
    } catch {
        // Proceed clearing client session state
    }
    setCurrentUser(null);
    setSessionUser(null);
    setPendingAuthRedirect(null);
    setIsSuperAdminLoggedIn(false);
    setHasSuperAdminSession(false);
    setSavedPropertyIds(new Set());
    setTourRequests([]);
    setSavedSearches([]);
    setMessages([]);
    setCalendarEvents([]);
    setLeads([]);
    setInvestmentRequests([]);
    setNotifications([]);
    if (['dashboard', 'seeker-dashboard', 'agent-platform', 'investor-platform', 'list-service', 'list-transport', 'list-wellness'].includes(page)) {
      navigateToPage('home');
    }
    setIsSessionWarningOpen(false);
  };

  const handleUpdateUserProfile = async (patch: Partial<User>) => {
    if (!currentUser) return;
    const result = await updateUserProfile(currentUser, patch);
    setCurrentUser(result.user);
    setSessionUser(result.user);
    return result;
  };

  const canCurrentUserPublish = (): boolean => {
    if (!currentUser) return false;
    if (isSuperAdminSession) return true;
    if (currentUserOverride?.status === 'Suspended' || currentUserOverride?.status === 'Restricted') {
      addToast('Your account is restricted by Platform Administration.', 'error');
      return false;
    }
    if (currentUserOverride?.canPublish === false || !effectiveRolePolicy.canPublishListings) {
      addToast(`Publishing is currently disabled for ${effectiveRolePolicy.label} accounts.`, 'error');
      return false;
    }
    const effectiveKyc = currentUserOverride?.kycStatus || currentUser.kycStatus || (currentUser.isVerified ? 'Approved' : 'Pending');
    if ((settings.securityPolicies.requireKycToPublish || effectiveRolePolicy.requiresKycApproval) && effectiveKyc !== 'Approved') {
      addToast('KYC approval is required before publishing listings. Review status in your Member Hub.', 'error');
      return false;
    }
    const userOwnedCount = allProperties.filter(p => p.agent.name === currentUser.username).length;
    if (userOwnedCount >= effectiveRolePolicy.maxActiveListings) {
      addToast(`Listing limit reached (${effectiveRolePolicy.maxActiveListings} listings for ${effectiveRolePolicy.label}).`, 'error');
      return false;
    }
    return true;
  };

  const handleListPropertyClick = () => {
    if (!currentUser) {
        navigateToPage('pricing');
        return;
    }

    if (!canCurrentUserPublish()) return;
    
    if (effectiveUserRoleKey === 'investor') {
        if (!effectiveRolePolicy.canAccessInvestmentDesk) {
          addToast('Investment Desk access is currently paused for Investor accounts.', 'error');
          return;
        }
        setIsInvestmentRequestModalOpen(true);
    } else if (effectiveUserRoleKey === 'user') {
        scrollToSection('list-service');
    } else {
        setPropertyToEdit(null);
        setPropertyFormInitialListingType(undefined);
        setIsPropertyFormOpen(true);
    }
  };

  const handleListLongTermPropertyClick = () => {
    if (!currentUser) {
      navigateToPage('pricing');
      return;
    }
    if (!canCurrentUserPublish()) return;
    setPropertyToEdit(null);
    setPropertyFormInitialListingType(ListingType.RENT);
    setIsPropertyFormOpen(true);
  };

  const handleEditProperty = (property: Property) => {
    setPropertyToEdit(property);
    setIsPropertyFormOpen(true);
  };

  const handleDeleteProperty = async (propertyId: string) => {
    const newProperties = allProperties.filter(p => p.id !== propertyId);
    setAllProperties(newProperties);
    setInvestmentProperties(newProperties.filter(p => p.listingType === ListingType.FOR_INVESTMENT));
    await removePublishedProperty(propertyId);
    addToast('Listing removed from platform directory.', 'info');
  };

    const dispatchInvestmentAlerts = (savedRecord: Property) => {
      const result = evaluatePropertyAgainstInvestmentAlerts(savedRecord);
      if (result.notifications.length > 0) {
        setNotifications(prev => {
          const seen = new Set(prev.map(n => n.id));
          return [...result.notifications.filter(n => !seen.has(n.id)), ...prev];
        });
        addToast(
          `Investment Alert Triggered: "${savedRecord.title}" matched ${result.matchedRules.length} subscription${result.matchedRules.length === 1 ? '' : 's'}!`,
          'info'
        );
      }
    };

    const handleSaveProperty = async (property: Property) => {
    const existing = allProperties.find(p => p.id === property.id);
    const shouldQueueModeration =
      !existing &&
      settings.securityPolicies.autoModerateListings &&
      property.status !== PropertyStatus.DRAFT;

    const preparedProperty: Property = shouldQueueModeration
      ? { ...property, status: PropertyStatus.PENDING }
      : property;

    let savedRecord: Property;
    try {
      savedRecord = await upsertPublishedProperty(preparedProperty);
    } catch (err: any) {
      addToast(err?.message || 'Unable to save listing right now.', 'error');
      return;
    }

    const newProperties = existing
      ? allProperties.map(p => p.id === savedRecord.id ? savedRecord : p)
      : [savedRecord, ...allProperties];

    setAllProperties(newProperties);
    setInvestmentProperties(newProperties.filter(p => p.listingType === ListingType.FOR_INVESTMENT));
    setIsPropertyFormOpen(false);
    const isQueuedPending = savedRecord.status === PropertyStatus.PENDING;
    if (!isQueuedPending && savedRecord.status === PropertyStatus.ACTIVE) {
      dispatchInvestmentAlerts(savedRecord);
    }

    if (isQueuedPending) {
      addToast(`"${savedRecord.title}" queued in Super Admin moderation before public release.`, 'info');
      openDashboardPage('dashboard');
      return;
    }

    if (savedRecord.propertyType === PropertyType.TRANSPORT) {
      addToast(
        savedRecord.listingType === ListingType.SALE
          ? `Published "${savedRecord.title}" to Transport Car Sales.`
          : `Published "${savedRecord.title}" to Transport Rentals.`,
        'success'
      );
      scrollToSection('rent-a-car');
    } else if (savedRecord.propertyType === PropertyType.WELLNESS) {
      addToast(`Published "${savedRecord.title}" to Wellness Retreats.`, 'success');
      scrollToSection('find-wellness');
    } else if (
      savedRecord.propertyType === PropertyType.HOTEL ||
      savedRecord.propertyType === PropertyType.SHORT_TERM_RENTAL
    ) {
      addToast(`Published "${savedRecord.title}" to Short-Term Stays.`, 'success');
      scrollToSection('book-a-stay');
    } else if (savedRecord.listingType === ListingType.RENT) {
      addToast(`Published "${savedRecord.title}" to Long-Term Accommodation & Marketplace.`, 'success');
      scrollToSection('long-term-stays');
    } else {
      addToast(`Published "${savedRecord.title}" to live marketplace.`, 'success');
      openDashboardPage('dashboard');
    }
  };
  
  const handleScheduleTour = async (request: Omit<TourRequest, 'id' | 'username' | 'status' | 'timestamp'>) => {
      if(currentUser) {
          const newRequest = await addTourRequest(currentUser.username, request.propertyId, request.propertyTitle, request.date, request.time);
          setTourRequests(prev => [...prev, newRequest]);
          if (request.propertyId) recordPropertyEnquiry(request.propertyId);
          setIsTourModalOpen(false);
          addToast("Tour requested successfully! The agent will be in touch.", "success");
      }
  };
  
  const handleSaveSearch = async () => {
    if (!currentUser) {
      openAuthPage('login');
      return;
    }
    const newSavedSearches = [...savedSearches, filters];
    setSavedSearches(newSavedSearches);
    await saveSearchesForUser(currentUser.username, newSavedSearches);
    addToast("Search saved!", "success");
  };

  const handleDeleteSearch = async (searchToDelete: SearchFilters) => {
      if (!currentUser) return;
      const newSavedSearches = savedSearches.filter(s => JSON.stringify(s) !== JSON.stringify(searchToDelete));
      setSavedSearches(newSavedSearches);
      await saveSearchesForUser(currentUser.username, newSavedSearches);
  };
  
  const handleRunSearch = (searchToRun: SearchFilters) => {
    setFilters(searchToRun);
    scrollToSection('home', 'all-listings');
  };
  
  const handleMessageAgent = (property: Property) => {
      withRoleGate(property, (p) => {
          if (!currentUser) {
            openAuthPage('login');
            return;
          }
          setSelectedProperty(p);
          setIsMessageModalOpen(true);
      });
  };

  const handleSendMessage = async (text: string, targetProp?: Property) => {
      const prop = targetProp || selectedProperty;
      if(currentUser && prop) {
          const newMessage = await sendMessage({
              propertyId: prop.id,
              propertyTitle: prop.title,
              senderUsername: currentUser.username,
              receiverUsername: prop.agent.name,
              text: text,
          });
          setMessages(prev => [...prev, newMessage]);
          recordPropertyEnquiry(prop.id);
          if (!targetProp) setIsMessageModalOpen(false);
      }
  };
  
  const handleLeaveReview = (agent: Property['agent']) => {
    setAgentForReview(agent);
    setIsReviewModalOpen(true);
  };
  
  const handleSubmitReview = async (reviewData: Omit<Review, 'id'|'timestamp'|'reviewerUsername'|'agentName'>) => {
      if(currentUser && agentForReview) {
          const newReview = await addReview({
              ...reviewData,
              agentName: agentForReview.name,
              reviewerUsername: currentUser.username,
          });
          setAgentReviews(prev => [...prev, newReview]);
          setIsReviewModalOpen(false);
          setAgentForReview(null);
      }
  };
  
  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.theme = newTheme;
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleAddEvent = async (eventData: Omit<CalendarEvent, 'id'>) => {
      if (!currentUser) return;
      const newEvent = await addEvent(currentUser.username, eventData);
      setCalendarEvents(prev => [...prev, newEvent]);
  };
  
  const handleUpdateEvent = async (event: CalendarEvent) => {
      if (!currentUser) return;
      const updatedEvent = await updateEvent(currentUser.username, event);
      setCalendarEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  };
  
  const handleDeleteEvent = async (eventId: string) => {
      if (!currentUser) return;
      await deleteEvent(currentUser.username, eventId);
      setCalendarEvents(prev => prev.filter(e => e.id !== eventId));
  };

  const handleUpdateAgentProfile = async (profile: AgentProfile) => {
      if (!currentUser) return;
      const updatedProfile = await updateAgentProfile(currentUser.username, profile);
      setAgentProfile(updatedProfile);
  };
  
  const handleOpenAIImprovementModal = (property: Property) => {
    setAIImprovementProperty(property);
    setIsAIImprovementModalOpen(true);
  };
  
  const handleUpdateInvestorSettings = async (settings: InvestorSettings) => {
      if(!currentUser) return;
      await saveInvestorSettings(currentUser.username, settings);
      setInvestorSettings(settings);
  };
  
  const handleSendInvestmentRequest = async (details: string) => {
      if (!currentUser) return;
      const newRequest = await addInvestmentRequest(currentUser.username, details);
      setInvestmentRequests(prev => [newRequest, ...prev]);
      setIsInvestmentRequestModalOpen(false);
      addToast('Your request has been sent to agents!', 'success');
  };

  const handleUpgradeAccountRequest = () => {
      setIsUpgradeToInvestorModalOpen(false);
      handlePlanSelect('investor');
  };
  
  const handleBlogClick = (post: BlogPost) => {
    setSelectedBlogPost(post);
    setIsBlogDetailModalOpen(true);
  };

  const handleOpenApplicationModal = (jobTitle: string) => {
    setIsCareersModalOpen(false);
    setApplyingForJob(jobTitle);
    setIsApplicationModalOpen(true);
  };

  const handleApplicationSubmit = () => {
    setIsApplicationModalOpen(false);
    addToast(`Your application for '${applyingForJob}' has been submitted.`, 'success');
    setApplyingForJob('');
  };

  const handleOpenNeighborhoodExplorer = (neighborhoodId?: string) => {
    navigateToPage('neighborhood-explorer', { neighborhoodId });
  };
  
  const handleSaveNeighborhoodToggle = (neighborhoodId: string) => {
    if (!currentUser) {
        openAuthPage('login');
        return;
    }
    setSavedNeighborhoodIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(neighborhoodId)) {
            newSet.delete(neighborhoodId);
        } else {
            newSet.add(neighborhoodId);
        }
        return newSet;
    });
};

  const handleContactProvider = (providerName: string) => {
    setAgentContactMode('chat');
    setAgentContactName(providerName);
    setIsAgentContactModalOpen(true);
  };

  const handleOpenProviderServices = (service: string, neighborhoodFilter?: string) => {
    setProviderServiceFilter(service);
    setInitialNeighborhoodFilter(neighborhoodFilter);
    navigateToPage('find-professional');
  };

  const handlePlanSelect = (role: 'user' | 'agent' | 'investor') => {
      if (role === 'user') {
          openAuthPage('userSignup');
      } else if (role === 'agent') {
          openAuthPage('agentSignup');
      } else {
          openAuthPage('investorSignup');
      }
  };
  
  const handleMarkAsRead = async (id: string) => {
      if (!currentUser) return;
      const updatedReadIds = await markNotificationsAsRead(currentUser.username, [id]);
      setReadNotificationIds(updatedReadIds);
  };
  
  const handleMarkAllAsRead = async () => {
      if (!currentUser) return;
      const allIds = (notifications as any[]).map(n => n.id) as string[];
      const updatedReadIds = await markNotificationsAsRead(currentUser.username, allIds);
      setReadNotificationIds(updatedReadIds);
  };
  
  const handleNotificationClick = (notification: Notification) => {
      handleMarkAsRead(notification.id);
      if (notification.type === NotificationType.NEW_LISTING && notification.propertyId) {
          const property = allProperties.find(p => p.id === notification.propertyId);
          if (property) {
              handleOpenDetailModal(property);
          }
      }
      if (notification.type === NotificationType.INQUIRY) {
          openDashboardPage('dashboard');
      }
  };
  
  const clearTimers = () => {
      if (warningTimerRef.current) window.clearTimeout(warningTimerRef.current);
      if (logoutTimerRef.current) window.clearTimeout(logoutTimerRef.current);
      if (countdownIntervalRef.current) window.clearInterval(countdownIntervalRef.current);
  };

  const handleStayLoggedIn = () => {
      setIsSessionWarningOpen(false);
      resetTimer();
  };

  const resetTimer = () => {
      clearTimers();
      if (currentUser) {
          warningTimerRef.current = window.setTimeout(() => {
              setSessionCountdown(60);
              setIsSessionWarningOpen(true);
              countdownIntervalRef.current = window.setInterval(() => {
                  setSessionCountdown(prev => prev - 1);
              }, 1000);
          }, WARNING_TIMEOUT);

          logoutTimerRef.current = window.setTimeout(() => {
              handleLogout();
          }, INACTIVITY_TIMEOUT);
      }
  };

  useEffect(() => {
      if (currentUser) {
          const events = ['mousemove', 'mousedown', 'keypress', 'scroll', 'touchstart'];
          events.forEach(event => window.addEventListener(event, resetTimer));
          resetTimer();

          return () => {
              events.forEach(event => window.removeEventListener(event, resetTimer));
              clearTimers();
          };
      } else {
          clearTimers();
      }
  }, [currentUser, INACTIVITY_TIMEOUT, WARNING_TIMEOUT]);

  const renderPausedModuleNotice = (moduleName: string) => (
    <div className="min-h-[65vh] flex items-center justify-center px-6 py-16 bg-[#FAF8F5] dark:bg-slate-950">
      <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">
          Platform Administration Notice
        </p>
        <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">
          {moduleName} Temporarily Paused
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          This vertical is currently disabled in Super Admin Command Centre Feature Toggles. Active listings and bookings remain safely stored.
        </p>
        <button
          type="button"
          onClick={() => scrollToSection('home')}
          className="px-5 py-2.5 rounded-xl bg-[#0B1F1A] hover:bg-emerald-900 text-white text-xs font-semibold"
        >
          Return to Marketplace
        </button>
      </div>
    </div>
  );

  const renderPage = () => {
    const flags = settings.featureFlags;
    switch(page) {
      case 'auth':
          return (
            <AuthPage
              initialView={authPageView}
              onBack={() => {
                setPendingAuthRedirect(null);
                scrollToSection('home');
              }}
              onLogin={handleLogin}
              onSwitchToPricing={() => scrollToSection('pricing')}
              onSelectHotelManager={() => navigateToPage('hotel-registration')}
              onSuperAdminLogin={() => {
                setIsSuperAdminLoggedIn(true);
                setHasSuperAdminSession(true);
                setPendingAuthRedirect(null);
                navigateToPage('home');
              }}
              onOpenPrivacyPolicy={() => scrollToSection('privacy-policy')}
              onOpenDataProtection={() => scrollToSection('data-protection')}
              onOpenPopia={() => scrollToSection('popia')}
            />
          );
      case 'privacy-policy':
          return (
            <PrivacyPolicyPage
              onNavigateCompliance={(slug) => scrollToSection(slug)}
              onBackHome={() => scrollToSection('home')}
              onOpenContact={() => scrollToSection('contact', 'contact')}
              onOpenDashboard={() => openDashboardPage('dashboard')}
            />
          );
      case 'data-protection':
          return (
            <DataProtectionPage
              onNavigateCompliance={(slug) => scrollToSection(slug)}
              onBackHome={() => scrollToSection('home')}
              onOpenContact={() => scrollToSection('contact', 'contact')}
              onOpenDashboard={() => openDashboardPage('dashboard')}
            />
          );
      case 'popia':
          return (
            <PopiaCompliancePage
              onNavigateCompliance={(slug) => scrollToSection(slug)}
              onBackHome={() => scrollToSection('home')}
              onOpenContact={() => scrollToSection('contact', 'contact')}
              onOpenDashboard={() => openDashboardPage('dashboard')}
            />
          );
      case 'property-detail':
          if (selectedProperty) {
            const liveProperty = governedProperties.find(p => p.id === selectedProperty.id) || selectedProperty;
            return (
              <PropertyDetailPage
                property={liveProperty}
                allProperties={governedProperties}
                currentUser={currentUser}
                isSaved={savedPropertyIds.has(selectedProperty.id)}
                isCompared={compareList.some(item => item.id === selectedProperty.id)}
                onBack={() => scrollToSection('home', 'all-listings')}
                onSelectProperty={handleOpenDetailModal}
                onSaveToggle={handleSaveToggle}
                onToggleCompare={handleToggleCompare}
                onOpenCalculator={handleOpenCalculator}
                onOpenTourModal={handleOpenTourModal}
                onOpenVRTour={handleOpenVRTour}
                onMessageAgent={handleMessageAgent}
                onLeaveReview={handleLeaveReview}
              />
            );
          }
          if (isLoadingProperties) {
            return <RouteLoadingFallback />;
          }
          return (
            <div className="min-h-[65vh] bg-[#FAF8F5] dark:bg-slate-950 flex items-center justify-center px-6 py-20">
              <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-300">
                  Property Directory
                </p>
                <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">
                  Listing Not Found
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  The requested property may have been sold, removed, or the link is no longer active.
                </p>
                <button
                  type="button"
                  onClick={() => scrollToSection('home', 'all-listings')}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-dark text-white text-sm font-semibold transition-colors"
                >
                  Browse Verified Listings
                </button>
              </div>
            </div>
          );
      case 'compare':
          return (
            <ComparePropertiesPage
              properties={compareList}
              allProperties={governedProperties}
              onBack={() => scrollToSection('home', 'all-listings')}
              onRemoveProperty={(prop) => {
                setCompareList(prev => prev.filter(item => item.id !== prop.id));
              }}
              onAddProperty={(prop) => handleToggleCompare(prop)}
              onClearAll={() => {
                setCompareList([]);
                addToast('Comparison list cleared.', 'info');
              }}
              onSelectProperty={handleOpenDetailModal}
              onMessageAgent={handleMessageAgent}
            />
          );
      case 'about':
          return <AboutPage onExploreProperties={() => scrollToSection('home', 'all-listings')} />;
      case 'services':
          return (
            <ServicesPage
              onServiceClick={(service) =>
                service === 'Legal Services'
                  ? scrollToSection('contact', 'contact')
                  : handleOpenProviderServices(service)
              }
            />
          );
      case 'contact':
          return <ContactPage />;
      case 'pricing':
          return <PricingPage onPlanSelect={handlePlanSelect} onBack={() => scrollToSection('home')} />;
      case 'rent-a-car':
          if (!flags.transport) return renderPausedModuleNotice('Transport Rentals');
          return (
            <RentACarPage
              properties={governedProperties.filter(p => p.propertyType === PropertyType.TRANSPORT && p.status === PropertyStatus.ACTIVE)}
              onNavigate={(target) => scrollToSection(target as Page)}
              onListFleet={(mode = 'hire') => {
                setTransportListMode(mode);
                if (!currentUser) {
                  openAuthPage('login');
                } else if (canCurrentUserPublish()) {
                  scrollToSection('list-transport');
                }
              }}
            />
          );
      case 'find-wellness':
          if (!flags.wellness) return renderPausedModuleNotice('Wellness Retreats');
          return (
            <FindWellnessPage
              properties={governedProperties.filter(p => p.propertyType === PropertyType.WELLNESS && p.status === PropertyStatus.ACTIVE)}
              onNavigate={(target) => scrollToSection(target as Page)}
              onListSanctuary={() => {
                if (!currentUser) {
                  openAuthPage('login');
                } else if (canCurrentUserPublish()) {
                  scrollToSection('list-wellness');
                }
              }}
            />
          );
      case 'book-flights':
          if (!flags.flights) return renderPausedModuleNotice('Flights & Global Airfare');
          return (
            <BookFlightsPage
              currentUser={currentUser}
              onBack={() => scrollToSection('home')}
              onNavigate={(target) => scrollToSection(target as Page)}
            />
          );
      case 'list-service':
      case 'list-transport':
      case 'list-wellness':
          return (
            <ServiceListingPage
              mode={page === 'list-transport' ? 'transport' : page === 'list-wellness' ? 'wellness' : 'hub'}
              initialTransportMode={transportListMode}
              currentUser={currentUser}
              onSelectMode={(nextMode) =>
                scrollToSection(
                  nextMode === 'transport' ? 'list-transport' : nextMode === 'wellness' ? 'list-wellness' : 'list-service'
                )
              }
              onRedirectToHotelRegistration={() => scrollToSection('hotel-registration')}
              onRequireAuth={() => openAuthPage('login')}
              onBack={() =>
                scrollToSection(
                  page === 'list-transport' ? 'rent-a-car' : page === 'list-wellness' ? 'find-wellness' : 'home'
                )
              }
              onListingPublished={(publishedProperty, targetRoute) => {
                setAllProperties(prev => [publishedProperty, ...prev.filter(p => p.id !== publishedProperty.id)]);
                if (publishedProperty.status === PropertyStatus.ACTIVE) {
                  dispatchInvestmentAlerts(publishedProperty);
                }
                scrollToSection(targetRoute);
              }}
            />
          );
      case 'book-a-stay':
      case 'long-term-stays':
          if (page === 'book-a-stay' && !flags.shortStays) return renderPausedModuleNotice('Short-Term Stays');
          if (page === 'long-term-stays' && !flags.longTerm) return renderPausedModuleNotice('Long-Term Accommodation');
          return (
            <BookAStayPage
              initialTermMode={page === 'long-term-stays' ? 'long-term' : 'short-term'}
              properties={governedProperties.filter(
                p =>
                  p.status === PropertyStatus.ACTIVE &&
                  ([PropertyType.HOTEL, PropertyType.SHORT_TERM_RENTAL].includes(p.propertyType) ||
                    (p.listingType === ListingType.RENT &&
                      ![PropertyType.TRANSPORT, PropertyType.WELLNESS].includes(p.propertyType)))
              )}
              publishedStays={publishedStayProfiles}
              onGoHome={() => scrollToSection('home')}
              onOpenAuth={() => openAuthPage('login')}
              onNavigate={(target) => scrollToSection(target as Page)}
              onListProperty={() => scrollToSection('hotel-registration')}
              onListLongTermProperty={handleListLongTermPropertyClick}
            />
          );
      case 'neighborhood-explorer':
          if (!flags.neighborhoods) return renderPausedModuleNotice('Neighborhood Explorer');
          return (
            <NeighborhoodExplorerPage
              initialNeighborhoodId={initialNeighborhoodId}
              allProperties={governedProperties}
              savedNeighborhoodIds={savedNeighborhoodIds}
              onSaveToggle={handleSaveNeighborhoodToggle}
              onBack={() => scrollToSection('home', 'neighborhoods')}
              onSelectProperty={handleOpenDetailModal}
              onFindProfessionalsInNeighborhood={(neighborhoodName) =>
                handleOpenProviderServices('All', neighborhoodName)
              }
            />
          );
      case 'find-professional':
          if (!flags.professionals) return renderPausedModuleNotice('Find a Professional');
          return (
            <FindProfessionalPage
              initialServiceFilter={providerServiceFilter}
              initialNeighborhoodFilter={initialNeighborhoodFilter}
              onBack={() => scrollToSection('home')}
              onContactProvider={handleContactProvider}
              onExploreNeighborhood={(neighborhoodId) =>
                handleOpenNeighborhoodExplorer(neighborhoodId)
              }
            />
          );
      case 'dashboard':
      case 'seeker-dashboard':
      case 'agent-platform':
      case 'investor-platform':
          return (
            <DashboardPortalPage
              portalMode={
                page === 'seeker-dashboard'
                  ? 'seeker'
                  : page === 'agent-platform'
                  ? 'agent'
                  : page === 'investor-platform'
                  ? 'investor'
                  : 'auto'
              }
              user={currentUser}
              isAuthLoading={isAuthLoading}
              allProperties={governedProperties}
              investmentProperties={governedInvestmentProperties}
              canOpenSuperAdmin={isSuperAdminSession}
              onOpenSuperAdmin={() => setIsSuperAdminLoggedIn(true)}
              onOpenHotelCommandCenter={() => {
                setHotelRegInitialMode('command-center');
                setHotelRegMode('command-center');
                navigateToPage('hotel-registration');
              }}
              tourRequests={tourRequests}
              receivedInquiries={receivedInquiries}
              savedSearches={savedSearches}
              savedProperties={savedProperties}
              propertiesToCompare={compareList}
              messages={messages}
              calendarEvents={calendarEvents}
              agentProfile={agentProfile}
              agentReviews={agentReviews}
              leads={leads}
              agentAchievements={agentAchievements}
              investorAchievements={investorAchievements}
              investmentRequests={investmentRequests}
              investorSettings={investorSettings}
              currency={currency}
              theme={theme}
              onBackToMarketplace={() => scrollToSection('home')}
              onOpenAuth={() => openAuthPage('login', page)}
              onLogout={handleLogout}
              onUpdateUser={handleUpdateUserProfile}
              onEditProperty={handleEditProperty}
              onDeleteProperty={handleDeleteProperty}
              onDraftReply={(inquiry) => {
                setInquiryForResponse(inquiry);
                setIsAIResponseModalOpen(true);
              }}
              onRunSearch={handleRunSearch}
              onDeleteSearch={handleDeleteSearch}
              onListPropertyClick={handleListPropertyClick}
              onAddEvent={handleAddEvent}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              onOpenAIImprovementModal={handleOpenAIImprovementModal}
              onUpdateAgentProfile={handleUpdateAgentProfile}
              onUpdateAgentAchievements={setAgentAchievements}
              onUpdateInvestorAchievements={setInvestorAchievements}
              onUpdateInvestorSettings={handleUpdateInvestorSettings}
              onThemeToggle={handleThemeToggle}
              onCompareClick={() => scrollToSection('compare')}
              onCurrencyChange={setCurrency}
              onUpgradeAccountRequest={handleUpgradeAccountRequest}
              onSaveToggle={handleSaveToggle}
              savedPropertyIds={savedPropertyIds}
              onOpenCalculator={handleOpenCalculator}
              onOpenTourModal={handleOpenTourModal}
              onFindSimilar={handleFindSimilar}
              onOpenDetailModal={handleOpenDetailModal}
              onToggleCompare={handleToggleCompare}
              onOpenVRTour={handleOpenVRTour}
              onSendMessage={(prop, text) => handleSendMessage(text, prop)}
              onNavigatePlatformPage={(target) => scrollToSection(target)}
              onNotificationsDispatched={(dispatched) => {
                setNotifications(prev => {
                  const seen = new Set(prev.map(n => n.id));
                  return [...dispatched.filter(n => !seen.has(n.id)), ...prev];
                });
              }}
            />
          );
      case 'hotel-registration':
          if (!flags.hotelRegistration) return renderPausedModuleNotice('Hotel Partner Onboarding');
          return (
            <HotelRegistrationPage
              initialMode={hotelRegInitialMode}
              onModeChange={setHotelRegMode}
              onBack={() => scrollToSection('home')}
              onSignInClick={() => openAuthPage('login')}
              onPublishHotel={(stayProfile, propertyRecord) => {
                setPublishedStayProfiles(prev => [stayProfile, ...prev.filter(s => s.id !== stayProfile.id)]);
                const normalizedProp = settings.securityPolicies.autoModerateListings
                  ? { ...propertyRecord, status: PropertyStatus.PENDING }
                  : propertyRecord;
                setAllProperties(prev => [normalizedProp, ...prev.filter(p => p.id !== normalizedProp.id)]);
                if (normalizedProp.status === PropertyStatus.ACTIVE) {
                  dispatchInvestmentAlerts(normalizedProp);
                }
              }}
              onViewLiveStays={() => scrollToSection('book-a-stay')}
            />
          );
      case 'home':
      default:
          return (
              <>
                  <Hero 
                      onSearch={handleAISearch} 
                      isSearchingAI={isSearchingAI}
                      filters={filters}
                      onFilterChange={handleFilterChange}
                      onMarketSelect={() => scrollToSection('home', 'all-listings')}
                      properties={governedProperties}
                      enquiryCounts={computedEnquiryCounts}
                      onOpenDetailModal={handleOpenDetailModal}
                  />

                  <section className="py-10 lg:py-12 bg-[#0B1F1A] text-white">
                      <div className="w-full px-4 sm:px-6 lg:px-10">
                          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                              <div className="max-w-2xl">
                                  <p className="text-xs font-semibold tracking-widest uppercase text-amber-300 mb-2">
                                      Tailored Discovery
                                  </p>
                                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading tracking-tight text-white" style={{ textWrap: 'balance' }}>
                                      {t.app.exploreByLifestyle}
                                  </h2>
                              </div>
                              <p className="text-sm sm:text-base text-slate-300 max-w-md leading-relaxed">
                                  {t.app.exploreByLifestyleSubtitle}
                              </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
                          {CATEGORIES.filter((category) => {
                            if (category.titleKey === 'shortTermStays') return flags.shortStays;
                            if (category.titleKey === 'transportRentals') return flags.transport;
                            if (category.titleKey === 'wellnessRetreats') return flags.wellness;
                            if (category.titleKey === 'longTermRentals') return flags.longTerm;
                            if (category.titleKey === 'bookFlights') return flags.flights;
                            return true;
                          }).map((category, idx) => {
                              const mediaByKey: Record<string, { image: string; actionLabel: string; onClick: () => void }> = {
                                shortTermStays: { image: '/images/841376502.webp', actionLabel: 'Browse Short Stays', onClick: () => scrollToSection('book-a-stay') },
                                transportRentals: { image: '/images/2a47542b078d54560485a1e72a5373aa9c3a4a48-800x535.avif', actionLabel: 'Explore Vehicles', onClick: () => scrollToSection('rent-a-car') },
                                wellnessRetreats: { image: '/images/getlstd-property-photo.jpg', actionLabel: 'Discover Retreats', onClick: () => scrollToSection('find-wellness') },
                                longTermRentals: { image: '/images/2ec34ce4ca57aef13fc8b3239a99345e.jpg', actionLabel: 'Search Long-Term', onClick: () => scrollToSection('long-term-stays') },
                                bookFlights: { image: '/images/book_flights_africa.jpg', actionLabel: 'Coming Soon', onClick: () => scrollToSection('book-flights') },
                              };
                              const lifestyleMedia = mediaByKey[category.titleKey] || { image: '/images/383842941.jpg', actionLabel: 'Explore', onClick: () => scrollToSection('home', 'all-listings') };

                              return (
                                <CategoryCard
                                  key={category.titleKey}
                                  title={t.categories[category.titleKey as keyof typeof t.categories]}
                                  description={t.categories[category.descriptionKey as keyof typeof t.categories]}
                                  Icon={category.Icon}
                                  image={lifestyleMedia.image}
                                  indexLabel={`0${idx + 1}`}
                                  actionLabel={lifestyleMedia.actionLabel}
                                  onClick={lifestyleMedia.onClick}
                                />
                              );
                          })}
                          </div>
                      </div>
                  </section>

                  {/* Explore Africa Continental Geographic Hub Discovery */}
                  <div id="explore-africa">
                    <ExploreAfricaMap 
                      onSelectHub={handleSelectHub} 
                      activeFilters={filters} 
                    />
                  </div>
                  
                  {(isLoadingProperties || recentProperties.length > 0) && (
                    <section id="just-listed" className="py-16 lg:py-24 bg-brand-light dark:bg-slate-950 relative z-10">
                    <div className="w-full px-4 sm:px-6 lg:px-10">
                        <div className="flex flex-col items-center mb-14">
                            <div className="w-12 h-1 bg-brand-secondary mb-6"></div>
                            <h2 className="text-4xl md:text-5xl font-black text-center text-brand-dark dark:text-white font-heading">Just Listed</h2>
                            <p className="mt-4 text-slate-500 dark:text-slate-400 font-light text-center max-w-2xl text-lg">Discover the newest properties added to our exclusive collection. Your next investment starts here.</p>
                        </div>
                        <PropertyList 
                            properties={recentProperties}
                            currentUser={currentUser}
                            onSaveToggle={handleSaveToggle}
                            savedPropertyIds={savedPropertyIds}
                            onOpenCalculator={handleOpenCalculator}
                            onOpenTourModal={handleOpenTourModal}
                            onFindSimilar={handleFindSimilar}
                            onOpenDetailModal={handleOpenDetailModal}
                            onToggleCompare={handleToggleCompare}
                            onOpenVRTour={handleOpenVRTour}
                            compareList={compareList}
                            onEdit={handleEditProperty}
                            onDelete={handleDeleteProperty}
                            isLoading={isLoadingProperties}
                            enquiryCounts={computedEnquiryCounts}
                            averageEnquiryCount={averageEnquiryCount}
                        />
                    </div>
                    </section>
                  )}

                  {(isLoadingProperties || featuredProperties.length > 0) && (
                    <section id="featured-listings" className="py-16 lg:py-24 bg-white dark:bg-slate-900">
                    <div className="w-full px-4 sm:px-6 lg:px-10">
                        <div className="flex flex-col items-center mb-14">
                            <div className="w-12 h-1 bg-brand-secondary mb-6"></div>
                            <h2 className="text-4xl md:text-5xl font-black text-center text-brand-dark dark:text-white font-heading">{t.app.featuredListings}</h2>
                            <p className="mt-4 text-slate-500 dark:text-slate-400 font-light text-center max-w-2xl text-lg">Curated selections that represent the pinnacle of luxury, comfort, and value across the continent.</p>
                        </div>
                        <PropertyList 
                        properties={featuredProperties}
                        currentUser={currentUser}
                        onSaveToggle={handleSaveToggle}
                        savedPropertyIds={savedPropertyIds}
                        onOpenCalculator={handleOpenCalculator}
                        onOpenTourModal={handleOpenTourModal}
                        onFindSimilar={handleFindSimilar}
                        onOpenDetailModal={handleOpenDetailModal}
                        onToggleCompare={handleToggleCompare}
                        onOpenVRTour={handleOpenVRTour}
                        compareList={compareList}
                        onEdit={handleEditProperty}
                        onDelete={handleDeleteProperty}
                        isLoading={isLoadingProperties}
                        enquiryCounts={computedEnquiryCounts}
                        averageEnquiryCount={averageEnquiryCount}
                        />
                    </div>
                    </section>
                  )}

                  <section id="all-listings" className="py-16 md:py-24 bg-slate-50 dark:bg-slate-950">
                  <div className="w-full px-4 sm:px-6 lg:px-10">
                      {/* Section Title & Intent Summary */}
                      <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                          <div>
                            <div className="text-xs uppercase tracking-widest text-emerald-600 font-semibold mb-1">
                              {filters.mode === 'invest' ? 'High-Yield Assets & Syndications' : filters.mode === 'rent' ? 'Verified African Rentals' : 'Prime Real Estate For Sale'}
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                              {filters.location ? `Properties in ${filters.location}` : t.app.findYourProperty}
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                              Showing {filteredProperties.length} verified listings across Africa with cadastre and surveyor checks.
                            </p>
                          </div>

                          {/* Quick Tabs: All vs Saved */}
                          <div className="flex items-center gap-2">
                              <button 
                                onClick={() => setActiveTab('all')} 
                                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === 'all' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-100 shadow-xs'}`}
                              >
                                {t.app.allListings} ({filteredProperties.length})
                              </button>
                              <button 
                                onClick={() => setActiveTab('saved')} 
                                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all relative ${activeTab === 'saved' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-100 shadow-xs'}`}
                              >
                                {t.app.savedProperties}
                                {savedPropertyIds.size > 0 && (
                                  <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-900 text-[10px] font-bold">
                                    {savedPropertyIds.size}
                                  </span>
                                )}
                              </button>
                          </div>
                      </div>

                      {/* Top Bar for Results: Mobile filter trigger, Sort & View toggles */}
                      <div className="bg-white dark:bg-slate-900 rounded-xl p-3 sm:p-4 mb-6 flex flex-wrap items-center justify-between gap-3 shadow-sm">
                          {/* Mobile filter button */}
                          <button 
                            type="button"
                            onClick={() => setIsMobileFiltersOpen(true)}
                            className="lg:hidden inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                            Filters & Infrastructure
                          </button>

                          {/* Active filters summary */}
                          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                            <span className="font-semibold text-slate-900 dark:text-white">{activeTab === 'all' ? filteredProperties.length : savedProperties.length}</span> results found
                            {filters.verifiedOnly && <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] bg-emerald-50 text-emerald-700 font-medium">Verified only</span>}
                            {filters.infrastructure.length > 0 && <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] bg-amber-50 text-amber-800 font-medium">{filters.infrastructure.length} infra specs</span>}
                          </div>

                          {/* Right Controls: Sort Order & List/Map Toggle */}
                          <div className="flex items-center gap-3 ml-auto">
                              <div className="flex items-center gap-2">
                                <label htmlFor="sort-select" className="text-xs font-medium text-slate-500 hidden md:inline">Sort by:</label>
                                <select
                                  id="sort-select"
                                  value={sortOrder}
                                  onChange={(e) => setSortOrder(e.target.value as any)}
                                  className="text-xs font-medium bg-slate-100 dark:bg-slate-800 border-0 rounded-lg px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                                >
                                  <option value="recommended">Recommended & Featured</option>
                                  <option value="price_low">Price: Low to High</option>
                                  <option value="price_high">Price: High to Low</option>
                                  <option value="yield_high">Highest Yield / ROI %</option>
                                  <option value="rating">Top Agent Rating</option>
                                </select>
                              </div>

                              <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
                                  <button 
                                      onClick={() => setIsMapView(false)} 
                                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${!isMapView ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
                                  >
                                      List
                                  </button>
                                  <button 
                                      onClick={() => setIsMapView(true)} 
                                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-all flex items-center gap-1 ${isMapView ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
                                  >
                                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                                      Map
                                  </button>
                              </div>

                              <button 
                                  onClick={handleSaveSearch} 
                                  title="Save current search criteria"
                                  className="hidden sm:flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200 hover:text-slate-900 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 transition-colors"
                              >
                                  <BookmarkIcon className="w-4 h-4 text-emerald-600" />
                                  <span>Save</span>
                              </button>
                          </div>
                      </div>

                      {/* Market Price Insight Summary Card */}
                      <MarketPriceInsightCard
                        properties={activeTab === 'all' ? filteredProperties : savedProperties}
                        locationLabel={filters.location || filters.country || filters.region || ''}
                        enquiryCounts={computedEnquiryCounts}
                      />

                      {/* Main 2-Column Content: Sidebar + Cards */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                          {/* Desktop Sidebar (col-span-3) */}
                          <div className="hidden lg:block lg:col-span-3">
                              <BookingStyleFilterSidebar 
                                filters={filters} 
                                onFilterChange={handleFilterChange} 
                                onResetFilters={handleResetFilters} 
                                totalResultsCount={filteredProperties.length} 
                              />
                          </div>

                          {/* Results Column (col-span-9) */}
                          <div className="lg:col-span-9">
                              {isMapView ? (
                                <div className="rounded-xl overflow-hidden bg-white dark:bg-slate-900 p-2 shadow-sm">
                                   <MapInterface 
                                      properties={activeTab === 'all' ? filteredProperties : savedProperties} 
                                      onOpenDetailModal={handleOpenDetailModal}
                                   />
                                </div>
                              ) : activeTab === 'all' ? (
                                  filteredProperties.length > 0 ? (
                                      <PropertyList 
                                          properties={filteredProperties}
                                          currentUser={currentUser}
                                          onSaveToggle={handleSaveToggle}
                                          savedPropertyIds={savedPropertyIds}
                                          onOpenCalculator={handleOpenCalculator}
                                          onOpenTourModal={handleOpenTourModal}
                                          onFindSimilar={handleFindSimilar}
                                          onOpenDetailModal={handleOpenDetailModal}
                                          onToggleCompare={handleToggleCompare}
                                          onOpenVRTour={handleOpenVRTour}
                                          compareList={compareList}
                                          onEdit={handleEditProperty}
                                          onDelete={handleDeleteProperty}
                                          isLoading={isLoadingProperties}
                                          onOpenVerificationModal={handleOpenVerificationModal}
                                          enquiryCounts={computedEnquiryCounts}
                                          averageEnquiryCount={averageEnquiryCount}
                                      />
                                  ) : (
                                      <div className="bg-white dark:bg-slate-900 rounded-xl p-12 text-center shadow-sm">
                                          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                            </svg>
                                          </div>
                                          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">{t.app.noPropertiesFound}</h3>
                                          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 max-w-sm mx-auto">{t.app.adjustFilters}</p>
                                          <button 
                                            onClick={handleResetFilters}
                                            className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                                          >
                                            Reset all filters
                                          </button>
                                      </div>
                                  )
                              ) : (
                                  savedProperties.length > 0 ? (
                                      <PropertyList 
                                          properties={savedProperties}
                                          currentUser={currentUser}
                                          onSaveToggle={handleSaveToggle}
                                          savedPropertyIds={savedPropertyIds}
                                          onOpenCalculator={handleOpenCalculator}
                                          onOpenTourModal={handleOpenTourModal}
                                          onFindSimilar={handleFindSimilar}
                                          onOpenDetailModal={handleOpenDetailModal}
                                          onToggleCompare={handleToggleCompare}
                                          onOpenVRTour={handleOpenVRTour}
                                          compareList={compareList}
                                          onEdit={handleEditProperty}
                                          onDelete={handleDeleteProperty}
                                          isLoading={isLoadingProperties}
                                          onOpenVerificationModal={handleOpenVerificationModal}
                                          enquiryCounts={computedEnquiryCounts}
                                          averageEnquiryCount={averageEnquiryCount}
                                      />
                                  ) : (
                                      <div className="bg-white dark:bg-slate-900 rounded-xl p-12 text-center shadow-sm">
                                          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">{t.app.noSavedProperties}</h3>
                                          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Click the bookmark icon on any property card to save it for easy comparison.</p>
                                          <button 
                                            onClick={() => setActiveTab('all')}
                                            className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                                          >
                                            Browse all properties
                                          </button>
                                      </div>
                                  )
                              )}
                          </div>
                      </div>
                  </div>
                  </section>
                  
                  {currentUser && savedProperties.length > 0 && 
                      <PersonalizedMatches 
                          savedProperties={savedProperties}
                          allProperties={governedProperties}
                          currentUser={currentUser}
                          onSaveToggle={handleSaveToggle}
                          savedPropertyIds={savedPropertyIds}
                          onOpenCalculator={handleOpenCalculator}
                          onOpenTourModal={handleOpenTourModal}
                          onFindSimilar={handleFindSimilar}
                          onOpenDetailModal={handleOpenDetailModal}
                          onToggleCompare={handleToggleCompare}
                          onOpenVRTour={handleOpenVRTour}
                          compareList={compareList}
                          onEdit={handleEditProperty}
                          onDelete={handleDeleteProperty}
                      />
                  }
                  
                  <MarketInsights />

                  {targetPropertyForSimilar && 
                      <RecommendedProperties
                          targetProperty={targetPropertyForSimilar}
                          allProperties={governedProperties}
                          currentUser={currentUser}
                          onSaveToggle={handleSaveToggle}
                          savedPropertyIds={savedPropertyIds}
                          onOpenCalculator={handleOpenCalculator}
                          onOpenTourModal={handleOpenTourModal}
                          onFindSimilar={handleFindSimilar}
                          onOpenDetailModal={handleOpenDetailModal}
                          onToggleCompare={handleToggleCompare}
                          onOpenVRTour={handleOpenVRTour}
                          compareList={compareList}
                          onEdit={handleEditProperty}
                          onDelete={handleDeleteProperty}
                      />
                  }

                  <FinancialServices 
                    onOpenMortgageCalculator={() => {
                      const target = governedProperties.find(p => p.listingType === ListingType.SALE) || governedProperties[0];
                      if (target) handleOpenCalculator(target);
                    }}
                    onExploreRentals={() => {
                      handleFilterChange('mode', 'rent');
                      handleFilterChange('listingType', ListingType.RENT);
                      scrollToSection('home', 'all-listings');
                    }}
                    onOpenProviderServices={(serviceFilter) => handleOpenProviderServices(serviceFilter || 'All')}
                  />
                  <NeighborhoodSection onOpenExplorer={handleOpenNeighborhoodExplorer} />
                  <BlogSection posts={blogPosts} onPostClick={handleBlogClick} isLoading={isLoadingBlog}/>
                  
                  {/* Home Page Closing Call to Action */}
                  <section className="w-full py-20 lg:py-24 bg-[#0B1F1A] text-white">
                      <div className="w-full px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                          <div className="lg:col-span-7">
                              <p className="text-xs font-semibold tracking-widest uppercase text-amber-300 mb-3">
                                  Ready to Transact with Certainty
                              </p>
                              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading tracking-tight text-white" style={{ textWrap: 'balance' }}>
                                  Experience Premium Real Estate Today
                              </h2>
                              <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                                  Join property seekers, diaspora buyers, institutional investors, and accredited agents operating across Africa with verified title checks and transparent market intelligence.
                              </p>

                              <div className="mt-8 pt-8 grid grid-cols-3 gap-6 max-w-lg">
                                  <div>
                                      <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-amber-300">54</p>
                                      <p className="text-xs text-slate-400 mt-1">Continental Markets</p>
                                  </div>
                                  <div>
                                      <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-white">100%</p>
                                      <p className="text-xs text-slate-400 mt-1">Registry Verified</p>
                                  </div>
                                  <div>
                                      <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-emerald-300">24/7</p>
                                      <p className="text-xs text-slate-400 mt-1">Investor Desk</p>
                                  </div>
                              </div>
                          </div>

                          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end justify-center">
                              <button
                                  type="button"
                                  onClick={() => openAuthPage('signup')}
                                  className="inline-flex items-center justify-center gap-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm px-7 py-4 rounded-xl transition-colors w-full sm:w-auto lg:w-72"
                              >
                                  <span className="whitespace-nowrap">Create Free Account</span>
                                  <ArrowRightIcon className="w-4 h-4 shrink-0" />
                              </button>
                              <button
                                  type="button"
                                  onClick={() => scrollToSection('home', 'all-listings')}
                                  className="inline-flex items-center justify-center gap-2.5 bg-white/10 hover:bg-white/15 text-white font-semibold text-sm px-7 py-4 rounded-xl transition-colors w-full sm:w-auto lg:w-72"
                              >
                                  <span className="whitespace-nowrap">Browse Verified Listings</span>
                              </button>
                          </div>
                      </div>
                  </section>
              </>
          );
      }
  };

  const isPublicMaintenanceActive = settings.maintenanceMode && !isSuperAdminLoggedIn && page !== 'auth';
  const isDashboardWorkspace =
    isSuperAdminLoggedIn ||
    ['dashboard', 'seeker-dashboard', 'agent-platform', 'investor-platform'].includes(page) ||
    (page === 'hotel-registration' && hotelRegMode === 'command-center');

  return (
    <GoogleMapsProvider>
    <div className={`font-sans min-h-screen flex flex-col ${theme}`}>
      {gmpQuotaExceeded && (
        <div className="sticky top-0 z-50 bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm flex flex-wrap items-center justify-center gap-3 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
          <button
            type="button"
            onClick={() => setGmpQuotaExceeded(false)}
            className="px-2 py-0.5 rounded bg-amber-200/70 hover:bg-amber-200 text-amber-950 text-xs font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}
      {isSuperAdminLoggedIn && (
        <Suspense fallback={<RouteLoadingFallback />}>
          <SuperAdminDashboard
            onClose={() => setIsSuperAdminLoggedIn(false)}
            allProperties={allProperties}
            publishedStays={publishedStayProfiles}
            tourRequests={tourRequests}
            messages={messages}
            currentUser={currentUser}
            onUpdateProperty={async (updated) => {
              await upsertPublishedProperty(updated, { preserveModerationFlags: true });
              setAllProperties(prev => prev.map(p => p.id === updated.id ? updated : p));
            }}
            onDeleteProperty={handleDeleteProperty}
            onNavigatePublicPage={(target) => {
              setIsSuperAdminLoggedIn(false);
              scrollToSection(target as Page);
            }}
          />
        </Suspense>
      )}

      {settings.announcementBanner.enabled && !isDashboardWorkspace && page !== 'auth' && !settings.maintenanceMode && (
        <div className="bg-[#0B1F1A] text-white border-b border-emerald-900 px-4 sm:px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-center gap-3 text-xs">
          <span className="font-medium text-slate-200">{settings.announcementBanner.text}</span>
          {settings.announcementBanner.ctaLabel && (
            <button
              type="button"
              onClick={() => scrollToSection((settings.announcementBanner.targetPage || 'pricing') as Page)}
              className="px-3 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors whitespace-nowrap"
            >
              {settings.announcementBanner.ctaLabel}
            </button>
          )}
        </div>
      )}

      {isPublicMaintenanceActive ? (
        <main className="flex-grow min-h-screen bg-[#0B1F1A] text-white flex items-center justify-center px-6 py-16">
          <div className="max-w-lg w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center space-y-5">
            <BrandLogo size="lg" className="mx-auto" />
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              {settings.siteName || 'AfriEstate'} · Scheduled Maintenance
            </p>
            <h1 className="text-3xl font-bold font-heading text-white">
              Platform Upgrade in Progress
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {settings.maintenanceMessage}
            </p>
            <button
              type="button"
              onClick={() => openAuthPage('login')}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors"
            >
              Administrator &amp; Partner Sign In
            </button>
          </div>
        </main>
      ) : (
        <>
          {!isDashboardWorkspace && (
            <Header
              currentUser={currentUser}
              notifications={notificationsWithReadStatus}
              readNotificationIds={readNotificationIds}
              onLoginClick={() => openAuthPage('login')}
              onSignUpClick={() => navigateToPage('pricing')}
              onDashboardClick={() => openDashboardPage('dashboard')}
              onListPropertyClick={handleListPropertyClick}
              onNotificationClick={handleNotificationClick}
              onMarkAllNotificationsAsRead={handleMarkAllAsRead}
              onHomeClick={() => scrollToSection('home')}
              onAboutClick={() => scrollToSection('about', 'about')}
              onServicesClick={() => scrollToSection('services', 'services')}
              onContactClick={() => scrollToSection('contact', 'contact')}
              onBuyClick={() => {
                handleFilterChange('mode', 'buy');
                handleFilterChange('listingType', ListingType.SALE);
                scrollToSection('home', 'all-listings');
              }}
              onRentClick={() => {
                handleFilterChange('mode', 'rent');
                handleFilterChange('listingType', ListingType.RENT);
                scrollToSection('home', 'all-listings');
              }}
              onStayClick={() => scrollToSection('book-a-stay')}
              onTransportClick={() => scrollToSection('rent-a-car')}
              onWellnessClick={() => scrollToSection('find-wellness')}
              onFlightsClick={() => scrollToSection('book-flights')}
              onInvestClick={() => {
                handleFilterChange('mode', 'invest');
                handleFilterChange('listingType', ListingType.FOR_INVESTMENT);
                scrollToSection('home', 'all-listings');
              }}
              onSellClick={handleListPropertyClick}
              onDevelopClick={() => {
                handleFilterChange('propertyType', PropertyType.IN_CONSTRUCTION);
                scrollToSection('home', 'all-listings');
              }}
              onExploreClick={() => scrollToSection('home', 'explore-africa')}
              onNeighborhoodsClick={() => handleOpenNeighborhoodExplorer()}
              onFindProClick={() => handleOpenProviderServices('All')}
              onHotelRegisterClick={() => scrollToSection('hotel-registration')}
              onPricingClick={() => scrollToSection('pricing')}
              savedCount={savedPropertyIds.size}
              onSavedClick={() => {
                setActiveTab('saved');
                scrollToSection('home', 'all-listings');
              }}
              canOpenSuperAdmin={isSuperAdminSession}
              onOpenSuperAdmin={() => setIsSuperAdminLoggedIn(true)}
            />
          )}
          <main className="flex-grow">
            <Suspense fallback={<RouteLoadingFallback />}>
              {renderPage()}
            </Suspense>
          </main>
          {page !== 'auth' && !isDashboardWorkspace && (
            <Footer 
              onAboutClick={() => scrollToSection('about', 'about')}
              onContactClick={() => scrollToSection('contact', 'contact')}
              onBlogClick={() => scrollToSection('home', 'blog')}
              onPrivacyPolicyClick={() => scrollToSection('privacy-policy')}
              onDataProtectionClick={() => scrollToSection('data-protection')}
              onPopiaClick={() => scrollToSection('popia')}
              onTermsOfServiceClick={() => setIsTermsOfServiceModalOpen(true)}
              onCareersClick={() => setIsCareersModalOpen(true)}
              onFindAProClick={() => handleOpenProviderServices('All')}
              onPageJump={(target) => scrollToSection(target as Page)}
              onMarketJump={(loc) => {
                handleFilterChange('location', loc);
                setActiveTab('all');
                scrollToSection('home', 'all-listings');
              }}
              onModeJump={(mode) => {
                handleFilterChange('mode', mode);
                handleFilterChange('listingType', mode === 'buy' ? ListingType.SALE : mode === 'rent' ? ListingType.RENT : ListingType.FOR_INVESTMENT);
                setActiveTab('all');
                scrollToSection('home', 'all-listings');
              }}
            />
          )}
          {settings.featureFlags.aiConcierge && <Chatbot />}
        </>
      )}
      
      {selectedProperty && <MortgageCalculator isOpen={isCalculatorOpen} onClose={() => setIsCalculatorOpen(false)} propertyPrice={selectedProperty.price} propertyTitle={selectedProperty.title} />}
      {selectedProperty && <ScheduleTourModal isOpen={isTourModalOpen} onClose={() => setIsTourModalOpen(false)} propertyTitle={selectedProperty.title} propertyId={selectedProperty.id} agentName={selectedProperty.agent.name} onSubmit={handleScheduleTour} />}
      {compareList.length > 0 && page !== 'compare' && (
        <CompareBar
          properties={compareList}
          onCompare={() => scrollToSection('compare')}
          onClear={() => setCompareList([])}
          onRemove={(p) => setCompareList(prev => prev.filter(item => item.id !== p.id))}
        />
      )}
      <CompareModal isOpen={isCompareModalOpen} onClose={() => setIsCompareModalOpen(false)} properties={compareList} />
      {currentUser && (
        <PropertyFormModal
          isOpen={isPropertyFormOpen}
          onClose={() => {
            setIsPropertyFormOpen(false);
            setPropertyFormInitialListingType(undefined);
          }}
          onSave={handleSaveProperty}
          propertyToEdit={propertyToEdit}
          currentUser={currentUser}
          initialListingType={propertyFormInitialListingType}
          existingListingCount={allProperties.filter(p => p.agent.name === currentUser.username).length}
        />
      )}
      {currentUser && (
        <ServiceListingFormModal
          currentUser={currentUser}
          isOpen={isServiceListingFormOpen}
          onClose={() => setIsServiceListingFormOpen(false)}
          onOpenWebPage={(target) => scrollToSection(target)}
          onListingPublished={(publishedProperty, targetRoute) => {
            setAllProperties(prev => [publishedProperty, ...prev.filter(p => p.id !== publishedProperty.id)]);
            if (publishedProperty.status === PropertyStatus.ACTIVE) {
              dispatchInvestmentAlerts(publishedProperty);
            }
            if (targetRoute === 'book-a-stay') {
              setPublishedStayProfiles(getPublishedStayProfiles());
            }
            if (targetRoute) {
              scrollToSection(targetRoute);
            }
          }}
        />
      )}
      {inquiryForResponse && <AIResponseModal isOpen={isAIResponseModalOpen} onClose={() => setIsAIResponseModalOpen(false)} tourRequest={inquiryForResponse} />}
      <AgentContactModal isOpen={isAgentContactModalOpen} onClose={() => setIsAgentContactModalOpen(false)} mode={agentContactMode} agentName={agentContactName} />
      {isVRTourOpen && (
        <Suspense fallback={null}>
          <VRTourModal isOpen={isVRTourOpen} onClose={() => setIsVRTourOpen(false)} url={vrTourUrl} property={vrTourProperty} />
        </Suspense>
      )}
      {selectedProperty && <MessageModal isOpen={isMessageModalOpen} onClose={() => setIsMessageModalOpen(false)} property={selectedProperty} onSend={handleSendMessage} />}
      {agentForReview && <AgentReviewModal isOpen={isReviewModalOpen} onClose={() => setIsReviewModalOpen(false)} agentName={agentForReview.name} onSubmit={handleSubmitReview} />}
      {aiImprovementProperty && <AIImprovementModal isOpen={isAIImprovementModalOpen} onClose={() => setIsAIImprovementModalOpen(false)} property={aiImprovementProperty} />}
      {currentUser?.role === 'investor' && <InvestmentRequestModal isOpen={isInvestmentRequestModalOpen} onClose={() => setIsInvestmentRequestModalOpen(false)} onSendRequest={handleSendInvestmentRequest} />}
      <UpgradeToInvestorModal 
        isOpen={isUpgradeToInvestorModalOpen}
        onClose={() => setIsUpgradeToInvestorModalOpen(false)}
        onConfirm={handleUpgradeAccountRequest}
      />
      <PrivacyPolicyModal isOpen={isPrivacyPolicyModalOpen} onClose={() => setIsPrivacyPolicyModalOpen(false)} />
      <TermsOfServiceModal isOpen={isTermsOfServiceModalOpen} onClose={() => setIsTermsOfServiceModalOpen(false)} />
      <CareersModal 
        isOpen={isCareersModalOpen} 
        onClose={() => setIsCareersModalOpen(false)}
        onApplyClick={handleOpenApplicationModal}
      />
      <ApplicationModal
        isOpen={isApplicationModalOpen}
        onClose={() => setIsApplicationModalOpen(false)}
        jobTitle={applyingForJob}
        onSubmit={handleApplicationSubmit}
      />
      <ServiceRegistrationModal 
        isOpen={isServiceRegistrationModalOpen}
        onClose={() => setIsServiceRegistrationModalOpen(false)}
      />
       {selectedBlogPost && (
          <BlogDetailModal
              isOpen={isBlogDetailModalOpen}
              onClose={() => setIsBlogDetailModalOpen(false)}
              post={selectedBlogPost}
              onContactClick={() => {
                  setIsBlogDetailModalOpen(false);
                  navigateToPage('contact');
              }}
          />
       )}
       <SessionTimeoutModal
            isOpen={isSessionWarningOpen}
            onClose={handleStayLoggedIn}
            onLogout={handleLogout}
            countdown={sessionCountdown}
        />

       {/* Title Deed Verification Modal */}
       <PropertyVerificationModal
         isOpen={isVerificationModalOpen}
         onClose={() => setIsVerificationModalOpen(false)}
         property={verificationProperty}
       />

       {/* Mobile Booking.com Filters Drawer */}
       {isMobileFiltersOpen && (
         <div className="fixed inset-0 z-50 overflow-y-auto lg:hidden">
           <div 
             className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
             onClick={() => setIsMobileFiltersOpen(false)} 
           />
           <div className="relative min-h-full flex items-end justify-center sm:items-center p-0 sm:p-4">
             <div className="relative bg-white rounded-t-2xl sm:rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-4 shadow-2xl">
               <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
                 <h3 className="text-base font-bold text-slate-900">Filters & Infrastructure</h3>
                 <button 
                   onClick={() => setIsMobileFiltersOpen(false)}
                   className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                 >
                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                   </svg>
                 </button>
               </div>
               <BookingStyleFilterSidebar 
                 filters={filters} 
                 onFilterChange={handleFilterChange} 
                 onResetFilters={handleResetFilters} 
                 totalResultsCount={filteredProperties.length} 
               />
               <div className="mt-4 pt-3 border-t border-slate-200">
                 <button 
                   onClick={() => setIsMobileFiltersOpen(false)}
                   className="w-full py-2.5 text-xs font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-xs"
                 >
                   Show {filteredProperties.length} Results
                 </button>
               </div>
             </div>
           </div>
         </div>
       )}
    </div>
    </GoogleMapsProvider>
  );
};

export default App;