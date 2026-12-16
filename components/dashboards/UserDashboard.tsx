import React, { useState, useMemo, useEffect } from 'react';
import type {
  Property,
  TourRequest,
  User,
  SearchFilters,
  Message,
  PropertyAlert,
  UserDocument,
} from '../../types';
import { ListingType, Currency } from '../../types';
import { CURRENCY_SYMBOLS } from '../../constants';
import {
  BookmarkIcon,
  CalendarIcon,
  ChatBubbleLeftRightIcon,
  TrashIcon,
  BanknotesIcon,
  BellIcon,
  ClipboardDocumentIcon as DocumentDuplicateIcon,
  ArrowUpTrayIcon,
  HeartIcon,
} from '../icons/ActionIcons';
import { DashboardIcon, MoonIcon, SunIcon } from '../icons/AgentDashboardIcons';
import { SearchIcon } from '../icons/SearchIcons';
import { Bars3Icon, XMarkIcon } from '../icons/InvestorDashboardIcons';
import {
  ArrowDownTrayIcon,
  ArrowRightIcon,
  ArrowRightOnRectangleIcon,
  CalculatorIcon,
  CheckCircleIcon,
  Cog6ToothIcon,
  KeyIcon,
  MapPinIcon,
  RocketLaunchIcon,
  ScaleIcon,
  ShieldCheckIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import { validateEmailDetailed, validatePhoneDetailed } from '../../lib/security';
import {
  getPropertyAlerts,
  addPropertyAlert,
  deletePropertyAlert,
  getUserDocuments,
  addUserDocument,
  updateUserDocumentSignature,
  deleteUserDocument,
} from '../../lib/data';
import {
  buildSignedPdfCertificateBlob,
  compareFileHash,
  compareHashStrings,
  signVaultDocument,
  verifyVaultDocumentSignature,
} from '../../lib/documentCrypto';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useToast } from '../../contexts/ToastContext';
import { usePlatformState, type PlatformVerticalTarget } from '../../contexts/PlatformStateContext';
import { WidgetTabGroup } from '../widgets/EmbeddedWidgetToolkit';
import { VisaBankingConnectPanel } from '../payments/VisaBankingConnectPanel';

export type SeekerView =
  | 'overview'
  | 'saved'
  | 'tours'
  | 'searches'
  | 'messages'
  | 'alerts'
  | 'calculators'
  | 'workbench'
  | 'documents'
  | 'payments'
  | 'security';

interface UserDashboardProps {
  user: User;
  allProperties?: Property[];
  savedProperties?: Property[];
  savedPropertyIds?: Set<string>;
  tourRequests: TourRequest[];
  savedSearches: SearchFilters[];
  messages: Message[];
  propertiesToCompare?: Property[];
  onRunSearch: (filters: SearchFilters) => void;
  onDeleteSearch: (filters: SearchFilters) => void;
  onBrowseMarketplace?: () => void;
  onOpenDetailModal?: (property: Property) => void;
  onOpenCalculator?: (property: Property) => void;
  onOpenTourModal?: (property: Property) => void;
  onSaveToggle?: (propertyId: string) => void;
  onToggleCompare?: (property: Property) => void;
  onCompareClick?: () => void;
  onUpgradeAccountRequest?: () => void;
  onListPropertyClick?: () => void;
  onSendMessage?: (property: Property, text: string) => Promise<void> | void;
  onNavigatePlatformPage?: (target: PlatformVerticalTarget) => void;
  onLogout?: () => void;
  onUpdateUser?: (patch: Partial<User>) => Promise<{ user: User; syncedToSupabase: boolean } | void> | void;
  theme?: 'light' | 'dark';
  onThemeToggle?: () => void;
}

const viewMeta: Record<SeekerView, { label: string; group: string }> = {
  overview: { label: 'Seeker Overview', group: 'My Journey' },
  saved: { label: 'Saved Homes', group: 'My Journey' },
  tours: { label: 'Scheduled Viewings', group: 'My Journey' },
  searches: { label: 'Saved Searches', group: 'Search & Comms' },
  messages: { label: 'Agent Conversations', group: 'Search & Comms' },
  alerts: { label: 'Property Alerts', group: 'Search & Comms' },
  calculators: { label: 'Financial & Utility Tools', group: 'Readiness' },
  workbench: { label: 'Ownership & Utilities Workbench', group: 'Readiness' },
  documents: { label: 'Document & KYC Vault', group: 'Readiness' },
  payments: { label: 'Payments & Pre-Approval', group: 'Readiness' },
  security: { label: 'Account & Settings', group: 'Readiness' },
};

const formatSearchFilters = (filters: SearchFilters) => {
  const parts = [];
  if (filters.location) parts.push(filters.location);
  if (filters.listingType && filters.listingType !== ListingType.ALL) parts.push(filters.listingType);
  if (filters.propertyType && filters.propertyType !== 'All Types') parts.push(filters.propertyType);
  if (filters.bedrooms > 0) parts.push(`${filters.bedrooms}+ beds`);
  if (filters.bathrooms > 0) parts.push(`${filters.bathrooms}+ baths`);
  if (filters.amenities?.length > 0) parts.push(`${filters.amenities.length} amenities`);
  return parts.join(' · ') || 'Any property across Africa';
};

const UserDashboard: React.FC<UserDashboardProps> = (props) => {
  const {
    user,
    allProperties = [],
    savedProperties = [],
    tourRequests,
    savedSearches,
    messages,
    propertiesToCompare = [],
    onRunSearch,
    onDeleteSearch,
    onBrowseMarketplace,
    onOpenDetailModal,
    onOpenCalculator,
    onOpenTourModal,
    onSaveToggle,
    onToggleCompare,
    onCompareClick,
    onUpgradeAccountRequest,
    onListPropertyClick,
    onSendMessage,
    onNavigatePlatformPage,
    onLogout,
    onUpdateUser,
    theme,
    onThemeToggle,
  } = props;
  const { unifiedBookings, sharedJourney } = usePlatformState();

  const [activeView, setActiveView] = useState<SeekerView>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { currency, setCurrency, formatCurrency } = useCurrency();
  const { addToast } = useToast();

  const groupedMessages = useMemo(() => {
    return messages.reduce((acc: Record<string, Message[]>, msg) => {
      if (!acc[msg.propertyId]) {
        acc[msg.propertyId] = [];
      }
      acc[msg.propertyId].push(msg);
      return acc;
    }, {} as Record<string, Message[]>);
  }, [messages]);

  const journeyItems: { id: SeekerView; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: DashboardIcon },
    { id: 'saved', label: 'Saved Homes', icon: HeartIcon, badge: savedProperties.length },
    { id: 'tours', label: 'Scheduled Tours', icon: CalendarIcon, badge: tourRequests.length },
  ];

  const searchItems: { id: SeekerView; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'searches', label: 'Saved Searches', icon: BookmarkIcon, badge: savedSearches.length },
    { id: 'messages', label: 'Agent Messages', icon: ChatBubbleLeftRightIcon, badge: Object.keys(groupedMessages).length },
    { id: 'alerts', label: 'Property Alerts', icon: BellIcon },
  ];

  const readinessItems: { id: SeekerView; label: string; icon: React.ElementType }[] = [
    { id: 'calculators', label: 'Decision & Cost Tools', icon: CalculatorIcon },
    { id: 'workbench', label: 'Ownership Workbench', icon: ScaleIcon },
    { id: 'documents', label: 'Document Vault', icon: DocumentDuplicateIcon },
    { id: 'payments', label: 'Payments & Escrow', icon: BanknotesIcon },
    { id: 'security', label: 'Account & Settings', icon: Cog6ToothIcon },
  ];

  const currentMeta = viewMeta[activeView];

  const handleSelectView = (view: SeekerView) => {
    setActiveView(view);
    setIsSidebarOpen(false);
  };

  const renderGroup = (
    title: string,
    items: { id: SeekerView; label: string; icon: React.ElementType; badge?: number }[]
  ) => (
    <div className="mb-5">
      <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-200/50">
        {title}
      </p>
      <nav className="space-y-0.5">
        {items.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectView(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-white/10 text-amber-300 font-semibold'
                  : 'text-emerald-100/80 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-emerald-300/70'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
                    isActive ? 'bg-amber-400/20 text-amber-200' : 'bg-white/10 text-emerald-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'overview':
        return (
          <SeekerOverview
            user={user}
            savedProperties={savedProperties}
            tourRequests={tourRequests}
            savedSearches={savedSearches}
            messageThreadCount={Object.keys(groupedMessages).length}
            formatCurrency={formatCurrency}
            onNavigate={setActiveView}
            onBrowseMarketplace={onBrowseMarketplace}
            onOpenDetailModal={onOpenDetailModal}
            onUpgradeAccountRequest={onUpgradeAccountRequest}
            unifiedBookingsCount={unifiedBookings.length}
            recentUnifiedBookings={unifiedBookings}
            sharedCity={sharedJourney.destinationCity}
            onNavigatePlatformPage={onNavigatePlatformPage}
          />
        );
      case 'saved':
        return (
          <SavedPropertiesView
            savedProperties={savedProperties}
            propertiesToCompare={propertiesToCompare}
            formatCurrency={formatCurrency}
            onBrowseMarketplace={onBrowseMarketplace}
            onOpenDetailModal={onOpenDetailModal}
            onOpenCalculator={onOpenCalculator}
            onOpenTourModal={onOpenTourModal}
            onSaveToggle={onSaveToggle}
            onToggleCompare={onToggleCompare}
            onCompareClick={onCompareClick}
          />
        );
      case 'tours':
        return <TourRequestsView tourRequests={tourRequests} onBrowseMarketplace={onBrowseMarketplace} />;
      case 'searches':
        return (
          <SavedSearchesView
            savedSearches={savedSearches}
            onRunSearch={onRunSearch}
            onDeleteSearch={onDeleteSearch}
            onBrowseMarketplace={onBrowseMarketplace}
          />
        );
      case 'messages':
        return (
          <MessagesView
            groupedMessages={groupedMessages}
            user={user}
            allProperties={allProperties}
            onSendMessage={onSendMessage}
            onBrowseMarketplace={onBrowseMarketplace}
          />
        );
      case 'alerts':
        return <PropertyAlertsView user={user} addToast={addToast} />;
      case 'calculators':
        return <SeekerCalculatorsView />;
      case 'workbench':
        return <OwnershipWorkbenchView />;
      case 'documents':
        return <DocumentVaultView user={user} addToast={addToast} />;
      case 'payments':
        return <PaymentsView user={user} addToast={addToast} unifiedBookings={unifiedBookings} onNavigatePlatformPage={onNavigatePlatformPage} />;
      case 'security':
        return (
          <AccountAndSettingsView
            user={user}
            currency={currency}
            setCurrency={setCurrency}
            formatCurrency={formatCurrency}
            theme={theme}
            onThemeToggle={onThemeToggle}
            onUpdateUser={onUpdateUser}
            onLogout={onLogout}
            savedSearches={savedSearches}
            tourRequests={tourRequests}
            savedPropertiesCount={savedProperties.length}
            unifiedBookingsCount={unifiedBookings.length}
            addToast={addToast}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-1 min-h-[calc(100vh-8rem)] font-sans relative bg-slate-50 dark:bg-slate-950">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Executive Emerald Sidebar */}
      <div
        className={`fixed lg:sticky lg:top-16 inset-y-0 left-0 z-50 lg:z-30 transform transition-transform duration-200 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 flex-shrink-0 h-screen lg:h-[calc(100vh-4rem)]`}
      >
        <aside className="w-64 bg-[#0B1F1A] text-white flex flex-col h-full border-r border-emerald-950 select-none">
          <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={user.profilePicture || '/images/tersia-kroonstad.webp'}
                referrerPolicy="no-referrer"
                alt={user.fullName || user.username}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fb) {
                    target.dataset.fb = '1';
                    target.src = '/images/tersia-kroonstad.webp';
                  }
                }}
                className="w-9 h-9 rounded-lg object-cover shrink-0 border border-white/15"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {user.fullName || user.username}
                </p>
                <p className="text-[11px] text-amber-300/80 font-medium truncate">
                  Property Seeker
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-md text-emerald-200 hover:bg-white/10"
              aria-label="Close sidebar"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            {renderGroup('My Journey', journeyItems)}
            {renderGroup('Search & Comms', searchItems)}
            {renderGroup('Readiness', readinessItems)}
          </div>

          <div className="p-3 border-t border-white/10 space-y-2">
            {onUpgradeAccountRequest && (
              <button
                type="button"
                onClick={onUpgradeAccountRequest}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-[#C9A35D] text-[#0B1F1A] hover:bg-amber-300 transition-colors"
              >
                <RocketLaunchIcon className="w-4 h-4" />
                <span>Upgrade to Investor</span>
              </button>
            )}
            {onListPropertyClick && (
              <button
                type="button"
                onClick={onListPropertyClick}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-white/10 text-white hover:bg-white/15 transition-colors"
              >
                <span>Host Stay / Service</span>
              </button>
            )}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 transition-colors"
              >
                <ArrowRightOnRectangleIcon className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* Main Full-Page Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-16 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Bars3Icon className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate">
              <span className="hidden sm:inline">{currentMeta.group}</span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>
              <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {currentMeta.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onBrowseMarketplace && (
              <button
                type="button"
                onClick={onBrowseMarketplace}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0F2D25] text-white hover:bg-[#173f34] transition-colors whitespace-nowrap"
              >
                <span>Explore Properties</span>
                <ArrowRightIcon className="w-3.5 h-3.5 text-[#C9A35D]" />
              </button>
            )}
          </div>
        </div>

        <main className="flex-1">{renderContent()}</main>
      </div>
    </div>
  );
};

const SeekerOverview: React.FC<{
  user: User;
  savedProperties: Property[];
  tourRequests: TourRequest[];
  savedSearches: SearchFilters[];
  messageThreadCount: number;
  formatCurrency: (val: number) => string;
  onNavigate: (view: SeekerView) => void;
  onBrowseMarketplace?: () => void;
  onOpenDetailModal?: (property: Property) => void;
  onUpgradeAccountRequest?: () => void;
  unifiedBookingsCount: number;
  recentUnifiedBookings: ReturnType<typeof usePlatformState>['unifiedBookings'];
  sharedCity: string;
  onNavigatePlatformPage?: (target: PlatformVerticalTarget) => void;
}> = ({
  user,
  savedProperties,
  tourRequests,
  savedSearches,
  messageThreadCount,
  formatCurrency,
  onNavigate,
  onBrowseMarketplace,
  onOpenDetailModal,
  onUpgradeAccountRequest,
  unifiedBookingsCount,
  recentUnifiedBookings,
  sharedCity,
  onNavigatePlatformPage,
}) => {
  const kpis = [
    { label: 'Saved Homes', value: String(savedProperties.length), sub: 'Shortlisted residences', icon: HeartIcon, view: 'saved' as SeekerView },
    { label: 'Scheduled Tours', value: String(tourRequests.length), sub: 'Upcoming viewings', icon: CalendarIcon, view: 'tours' as SeekerView },
    { label: 'Saved Searches', value: String(savedSearches.length), sub: 'Tracked market filters', icon: BookmarkIcon, view: 'searches' as SeekerView },
    { label: 'Platform Bookings', value: String(unifiedBookingsCount || messageThreadCount), sub: unifiedBookingsCount > 0 ? 'Flights, stays, transport & spa' : 'Direct enquiries', icon: BanknotesIcon, view: (unifiedBookingsCount > 0 ? 'payments' : 'messages') as SeekerView },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Welcome back, {(user.fullName || user.username).split(' ')[0]}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track your saved residences, viewing appointments, saved search criteria, and pre-approval documents.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onUpgradeAccountRequest && (
            <button
              type="button"
              onClick={onUpgradeAccountRequest}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Switch to Investor Tier
            </button>
          )}
          {onBrowseMarketplace && (
            <button
              type="button"
              onClick={onBrowseMarketplace}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F2D25] text-white hover:bg-[#173f34] transition-colors whitespace-nowrap"
            >
              Browse Marketplace
            </button>
          )}
        </div>
      </div>

      {/* Unified KPI Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onNavigate(kpi.view)}
            className="p-5 flex items-start justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {kpi.label}
              </p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2 font-mono tabular-nums tracking-tight">
                {kpi.value}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{kpi.sub}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
              <kpi.icon className="w-5 h-5" />
            </div>
          </button>
        ))}
      </div>

      {/* Main Split: Shortlisted Residences + Upcoming Tours */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Shortlisted Properties
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Quick access to properties you saved across Africa
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('saved')}
              className="text-xs font-semibold text-[#0F2D25] dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              View All ({savedProperties.length}) &rarr;
            </button>
          </div>

          {savedProperties.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedProperties.slice(0, 4).map((prop) => (
                <button
                  key={prop.id}
                  type="button"
                  onClick={() => onOpenDetailModal?.(prop)}
                  className="text-left group rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-colors bg-slate-50/50 dark:bg-slate-950/50"
                >
                  <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={prop.images?.[0] || '/images/383842941.jpg'}
                      alt={prop.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {prop.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {prop.address.city} · {prop.propertyType}
                    </p>
                    <p className="text-sm font-bold text-[#0F2D25] dark:text-amber-300 font-mono tabular-nums mt-2">
                      {formatCurrency(prop.price)}
                      {prop.listingType === ListingType.RENT ? '/mo' : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl px-4">
              <HeartIcon className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-3">
                No shortlisted properties yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                Tap the heart button on any verified listing to build your private comparison shortlist.
              </p>
              {onBrowseMarketplace && (
                <button
                  type="button"
                  onClick={onBrowseMarketplace}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#0F2D25] text-white text-xs font-semibold hover:bg-[#173f34]"
                >
                  Explore Verified Homes
                </button>
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
                Upcoming Viewings
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('tours')}
                className="text-xs font-semibold text-[#0F2D25] dark:text-emerald-400 hover:underline"
              >
                All
              </button>
            </div>
            {tourRequests.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {tourRequests.slice(0, 4).map((r) => (
                  <div key={r.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {r.propertyTitle}
                    </p>
                    <div className="flex items-center justify-between mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">
                        {r.date} · {r.time}
                      </span>
                      <span className="font-semibold text-amber-700 dark:text-amber-300">
                        {r.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No viewings booked yet. Request a private tour from any listing page.
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <ShieldCheckIcon className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Buyer &amp; Renter Readiness</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Prepare KYC documents, proof of funds, or lease references in advance for priority agent scheduling.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('documents')}
              className="w-full py-2 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
            >
              Open Document Vault &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Unified Cross-Platform Travel & Vertical Bookings */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Cross-Platform Travel &amp; Reservations
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Active itinerary hub: <span className="font-semibold text-slate-800 dark:text-slate-200">{sharedCity || 'Cape Town'}</span> · Shared across Flights, Short Stays, Transport &amp; Wellness
            </p>
          </div>
          {onNavigatePlatformPage && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigatePlatformPage('book-flights')}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                Flights
              </button>
              <button
                type="button"
                onClick={() => onNavigatePlatformPage('book-a-stay')}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                Short Stays
              </button>
              <button
                type="button"
                onClick={() => onNavigatePlatformPage('rent-a-car')}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                Transport
              </button>
              <button
                type="button"
                onClick={() => onNavigatePlatformPage('find-wellness')}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                Wellness
              </button>
            </div>
          )}
        </div>

        {recentUnifiedBookings.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentUnifiedBookings.slice(0, 5).map((item) => (
              <div key={item.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {item.subtitle} · <span className="font-mono tabular-nums">{item.startDate}</span> · Ref{' '}
                    <span className="font-mono">{item.reference}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {item.status}
                  </span>
                  {item.amountZar > 0 && (
                    <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      R {item.amountZar.toLocaleString()}
                    </span>
                  )}
                  {onNavigatePlatformPage && (
                    <button
                      type="button"
                      onClick={() => onNavigatePlatformPage(item.targetPage)}
                      className="text-xs font-semibold text-[#0F2D25] dark:text-[#C9A35D] hover:underline"
                    >
                      Open &rarr;
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Any flight, short-term stay, executive vehicle rental, or wellness appointment you book will appear here automatically.
          </p>
        )}
      </div>
    </div>
  );
};

const SavedPropertiesView: React.FC<{
  savedProperties: Property[];
  propertiesToCompare: Property[];
  formatCurrency: (v: number) => string;
  onBrowseMarketplace?: () => void;
  onOpenDetailModal?: (property: Property) => void;
  onOpenCalculator?: (property: Property) => void;
  onOpenTourModal?: (property: Property) => void;
  onSaveToggle?: (propertyId: string) => void;
  onToggleCompare?: (property: Property) => void;
  onCompareClick?: () => void;
}> = ({
  savedProperties,
  propertiesToCompare,
  formatCurrency,
  onBrowseMarketplace,
  onOpenDetailModal,
  onOpenCalculator,
  onOpenTourModal,
  onSaveToggle,
  onToggleCompare,
  onCompareClick,
}) => (
  <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Saved Homes ({savedProperties.length})
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Compare homes side-by-side, model financing, or book private inspections.
        </p>
      </div>
      {onCompareClick && propertiesToCompare.length >= 2 && (
        <button
          type="button"
          onClick={onCompareClick}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F2D25] text-white hover:bg-[#173f34] transition-colors whitespace-nowrap"
        >
          <ScaleIcon className="w-4 h-4 text-[#C9A35D]" />
          Compare Selected ({propertiesToCompare.length})
        </button>
      )}
    </div>

    {savedProperties.length > 0 ? (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {savedProperties.map((property) => {
          const isCompared = propertiesToCompare.some((c) => c.id === property.id);
          return (
            <div
              key={property.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] relative bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <img
                  src={property.images?.[0] || '/images/383842941.jpg'}
                  alt={property.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-base text-slate-900 dark:text-white truncate">
                      {property.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1 truncate">
                      <MapPinIcon className="w-3.5 h-3.5 shrink-0" />
                      {property.address.city}, {property.country || 'South Africa'}
                    </p>
                  </div>
                  <p className="font-mono tabular-nums text-sm font-bold text-[#0F2D25] dark:text-amber-300 whitespace-nowrap">
                    {formatCurrency(property.price)}
                    {property.listingType === ListingType.RENT ? '/mo' : ''}
                  </p>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-mono tabular-nums">
                  {property.details?.beds ?? 0} bd · {property.details?.baths ?? 0} ba · {(property.details?.area ?? 0).toLocaleString()} sq ft · {property.propertyType}
                </p>

                <div className="mt-auto pt-4 flex flex-wrap items-center gap-2">
                  {onOpenDetailModal && (
                    <button
                      type="button"
                      onClick={() => onOpenDetailModal(property)}
                      className="flex-1 px-3 py-2 rounded-lg bg-[#0F2D25] text-white text-xs font-semibold hover:bg-[#173f34] transition-colors whitespace-nowrap"
                    >
                      Inspect
                    </button>
                  )}
                  {onOpenTourModal && (
                    <button
                      type="button"
                      onClick={() => onOpenTourModal(property)}
                      className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      Book Tour
                    </button>
                  )}
                  {onOpenCalculator && (
                    <button
                      type="button"
                      onClick={() => onOpenCalculator(property)}
                      title="Mortgage Calculator"
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <CalculatorIcon className="w-4 h-4" />
                    </button>
                  )}
                  {onToggleCompare && (
                    <button
                      type="button"
                      onClick={() => onToggleCompare(property)}
                      title={isCompared ? 'Remove from comparison' : 'Add to comparison'}
                      className={`p-2 rounded-lg border transition-colors ${
                        isCompared
                          ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/50 dark:border-amber-700 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <ScaleIcon className="w-4 h-4" />
                    </button>
                  )}
                  {onSaveToggle && (
                    <button
                      type="button"
                      onClick={() => onSaveToggle(property.id)}
                      title="Remove from saved"
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    ) : (
      <EmptyState
        icon={HeartIcon}
        title="No Saved Homes"
        message="Properties you bookmark across the AfriEstate marketplace will appear here for comparison and private scheduling."
        actionLabel={onBrowseMarketplace ? 'Browse Marketplace' : undefined}
        onAction={onBrowseMarketplace}
      />
    )}
  </div>
);

const TourRequestsView: React.FC<{
  tourRequests: TourRequest[];
  onBrowseMarketplace?: () => void;
}> = ({ tourRequests, onBrowseMarketplace }) => (
  <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
    <div>
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
        Scheduled Viewings ({tourRequests.length})
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        Confirmed and pending in-person or virtual property tours.
      </p>
    </div>

    {tourRequests.length > 0 ? (
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">Property</th>
                <th className="py-3 px-4 font-semibold">Requested Date</th>
                <th className="py-3 px-4 font-semibold">Time</th>
                <th className="py-3 px-4 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {tourRequests.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                    {r.propertyTitle}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                    {r.date}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                    {r.time}
                  </td>
                  <td className="py-3 px-4 text-right text-xs font-semibold text-amber-700 dark:text-amber-300">
                    {r.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    ) : (
      <EmptyState
        icon={CalendarIcon}
        title="No Tour Requests"
        message="When you schedule a private tour for a property, your appointment status and timing will appear here."
        actionLabel={onBrowseMarketplace ? 'Explore Properties' : undefined}
        onAction={onBrowseMarketplace}
      />
    )}
  </div>
);

const SavedSearchesView: React.FC<{
  savedSearches: SearchFilters[];
  onRunSearch: (f: SearchFilters) => void;
  onDeleteSearch: (f: SearchFilters) => void;
  onBrowseMarketplace?: () => void;
}> = ({ savedSearches, onRunSearch, onDeleteSearch, onBrowseMarketplace }) => (
  <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
    <div>
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
        Saved Searches ({savedSearches?.length || 0})
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        Re-run saved regional and infrastructure filters directly on the marketplace.
      </p>
    </div>

    {savedSearches && savedSearches.length > 0 ? (
      <div className="space-y-3">
        {savedSearches.map((search, index) => (
          <div
            key={index}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0F2D25] dark:text-[#C9A35D] shrink-0">
                <BookmarkIcon className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                {formatSearchFilters(search)}
              </p>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <button
                type="button"
                onClick={() => onRunSearch(search)}
                className="bg-[#0F2D25] hover:bg-[#173f34] text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1.5"
              >
                <SearchIcon className="w-3.5 h-3.5 text-[#C9A35D]" />
                Run Search
              </button>
              <button
                type="button"
                onClick={() => onDeleteSearch(search)}
                className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 p-2 rounded-lg transition-colors"
                title="Delete saved search"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    ) : (
      <EmptyState
        icon={BookmarkIcon}
        title="No Saved Searches"
        message='Perform a search in the marketplace and click "Save this Search" to track matching homes.'
        actionLabel={onBrowseMarketplace ? 'Start Searching' : undefined}
        onAction={onBrowseMarketplace}
      />
    )}
  </div>
);

const MessagesView: React.FC<{
  groupedMessages: Record<string, Message[]>;
  user: User;
  allProperties: Property[];
  onSendMessage?: (property: Property, text: string) => Promise<void> | void;
  onBrowseMarketplace?: () => void;
}> = ({ groupedMessages, user, allProperties, onSendMessage, onBrowseMarketplace }) => {
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const handleReplySubmit = async (e: React.FormEvent, propertyId: string, propertyTitle: string, msgs: Message[]) => {
    e.preventDefault();
    const text = (replyDrafts[propertyId] || '').trim();
    if (!text || !onSendMessage) return;

    const matchedProperty =
      allProperties.find((p) => p.id === propertyId) ||
      ({
        id: propertyId,
        title: propertyTitle,
        agent: {
          name: msgs.find((m) => m.senderUsername !== user.username)?.senderUsername || msgs[0]?.receiverUsername || 'AfriEstate Advisor',
        },
      } as Property);

    await onSendMessage(matchedProperty, text);
    setReplyDrafts((prev) => ({ ...prev, [propertyId]: '' }));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Agent Conversations
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Direct messages with listing advisors and property managers.
        </p>
      </div>

      {Object.keys(groupedMessages).length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Object.entries(groupedMessages).map(([propertyId, msgs]) => (
            <div
              key={propertyId}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col"
            >
              <h3 className="font-semibold text-base text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
                {msgs[0].propertyTitle}
              </h3>
              <div className="space-y-3 max-h-72 overflow-y-auto py-4 pr-1 flex-1">
                {msgs.map((msg) => {
                  const isMine = msg.senderUsername === user.username;
                  return (
                    <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`px-3.5 py-2.5 rounded-xl max-w-sm text-xs ${
                          isMine
                            ? 'bg-[#0F2D25] text-white'
                            : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                        <p className="text-[10px] opacity-70 mt-1 text-right font-mono tabular-nums">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {onSendMessage && (
                <form
                  onSubmit={(e) => handleReplySubmit(e, propertyId, msgs[0].propertyTitle, msgs)}
                  className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={replyDrafts[propertyId] || ''}
                    onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [propertyId]: e.target.value }))}
                    placeholder="Write a follow-up message..."
                    className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0F2D25] text-white hover:bg-[#173f34] transition-colors whitespace-nowrap"
                  >
                    Send
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ChatBubbleLeftRightIcon}
          title="No Messages Yet"
          message="Inquiries and replies exchanged with listing agents will appear here."
          actionLabel={onBrowseMarketplace ? 'Browse Listings' : undefined}
          onAction={onBrowseMarketplace}
        />
      )}
    </div>
  );
};

const PropertyAlertsView: React.FC<{
  user: User;
  addToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}> = ({ user, addToast }) => {
  const [alerts, setAlerts] = useState<PropertyAlert[]>([]);
  const [newAlertName, setNewAlertName] = useState('');

  useEffect(() => {
    const fetchAlerts = async () => {
      const data = await getPropertyAlerts(user.username);
      setAlerts(Array.isArray(data) ? (data as PropertyAlert[]) : []);
    };
    fetchAlerts();
  }, [user.username]);

  const handleAddAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlertName.trim()) return;
    const newAlert = await addPropertyAlert(user.username, { name: newAlertName.trim(), criteria: {} });
    setAlerts((prev) => [newAlert, ...prev]);
    setNewAlertName('');
    addToast('Property alert created.', 'success');
  };

  const handleDeleteAlert = async (id: string) => {
    await deletePropertyAlert(user.username, id);
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Property Alerts ({alerts.length})
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Receive alerts as soon as matching verified homes hit the market.
        </p>
      </div>

      <form
        onSubmit={handleAddAlert}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <input
          type="text"
          value={newAlertName}
          onChange={(e) => setNewAlertName(e.target.value)}
          placeholder="e.g., 3-bed Solar Villa in Sea Point under R6M"
          className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
          required
        />
        <button
          type="submit"
          className="bg-[#0F2D25] hover:bg-[#173f34] text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap"
        >
          Create Alert
        </button>
      </form>

      {alerts.length > 0 ? (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <BellIcon className="w-5 h-5 text-[#0F2D25] dark:text-[#C9A35D] shrink-0" />
                <p className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">
                  {alert.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteAlert(alert.id)}
                className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 p-2 rounded-lg shrink-0"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BellIcon}
          title="No Property Alerts"
          message="Create a named alert above to monitor new properties matching your criteria."
        />
      )}
    </div>
  );
};

const DocumentVaultView: React.FC<{
  user: User;
  addToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}> = ({ user, addToast }) => {
  const [docs, setDocs] = useState<UserDocument[]>([]);
  const [busyDocId, setBusyDocId] = useState<string | null>(null);
  const [activeToolDocId, setActiveToolDocId] = useState<string | null>(null);
  const [expectedHashInput, setExpectedHashInput] = useState<string>('');
  const [hashCompareResult, setHashCompareResult] = useState<
    Record<string, { match: boolean; message: string; actualHash?: string }>
  >({});
  const [verifyResult, setVerifyResult] = useState<
    Record<string, { valid: boolean; message: string }>
  >({});

  useEffect(() => {
    const fetchDocs = async () => {
      const data = await getUserDocuments(user.username);
      setDocs(Array.isArray(data) ? (data as UserDocument[]) : []);
    };
    fetchDocs();
  }, [user.username]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const newDoc = await addUserDocument(user.username, file);
        setDocs((prev) => [newDoc, ...prev]);
        addToast(
          newDoc.sha256Hash
            ? `Uploaded "${file.name}" · SHA-256 fingerprint computed (${newDoc.sha256Hash.slice(0, 12)}...).`
            : `Uploaded "${file.name}" to your private vault.`,
          'success'
        );
      } catch (err: any) {
        addToast(err?.message || 'Unable to upload document to private storage.', 'error');
      } finally {
        e.target.value = '';
      }
    }
  };

  const handleSignDocument = async (doc: UserDocument) => {
    setBusyDocId(doc.id);
    try {
      const sigMeta = await signVaultDocument({
        username: user.username,
        signerDisplayName: user.fullName || user.username,
        docName: doc.name,
        existingSha256Hash: doc.sha256Hash,
        existingFileSize: doc.fileSize,
      });
      await updateUserDocumentSignature(user.username, doc.id, sigMeta);
      setDocs((prev) =>
        prev.map((d) => (d.id === doc.id ? { ...d, ...sigMeta } : d))
      );
      setVerifyResult((prev) => ({
        ...prev,
        [doc.id]: {
          valid: true,
          message: `Signed with ECDSA P-256 (${sigMeta.signatureRef}) and anchored to SHA-256 digest.`,
        },
      }));
      addToast(`Signed "${doc.name}" (${sigMeta.signatureRef}).`, 'success');
    } catch {
      addToast('Could not generate cryptographic document signature.', 'error');
    } finally {
      setBusyDocId(null);
    }
  };

  const handleDownloadSignedPdf = (doc: UserDocument) => {
    if (!doc.signatureHex || !doc.sha256Hash || !doc.signedAt || !doc.signedBy) return;
    const blob = buildSignedPdfCertificateBlob({
      docName: doc.name,
      sha256Hash: doc.sha256Hash,
      signatureHex: doc.signatureHex,
      signedBy: doc.signedBy,
      signedAt: doc.signedAt,
      signatureRef: doc.signatureRef || 'AE-SIG-CERT',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.name.replace(/\.[^.]+$/, '')}-signed-certificate.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    addToast(`Downloaded signed PDF certificate for "${doc.name}".`, 'info');
  };

  const handleVerifySignature = async (doc: UserDocument, againstFile?: File) => {
    setBusyDocId(doc.id);
    try {
      const check = await verifyVaultDocumentSignature({
        docName: doc.name,
        sha256Hash: doc.sha256Hash,
        signatureHex: doc.signatureHex,
        publicKeyJwk: doc.publicKeyJwk,
        signedBy: doc.signedBy,
        signedAt: doc.signedAt,
        verifyAgainstFile: againstFile,
      });
      setVerifyResult((prev) => ({
        ...prev,
        [doc.id]: { valid: check.valid, message: check.reason },
      }));
      addToast(check.reason, check.valid ? 'success' : 'error');
    } finally {
      setBusyDocId(null);
    }
  };

  const handleCompareChecksum = (doc: UserDocument) => {
    if (!doc.sha256Hash) {
      setHashCompareResult((prev) => ({
        ...prev,
        [doc.id]: {
          match: false,
          message: 'No baseline SHA-256 hash stored for this legacy file. Re-upload to compute hash.',
        },
      }));
      return;
    }
    const cmp = compareHashStrings(doc.sha256Hash, expectedHashInput);
    if (!cmp.validFormat) {
      setHashCompareResult((prev) => ({
        ...prev,
        [doc.id]: {
          match: false,
          message: 'Enter a valid 64-character SHA-256 hexadecimal checksum to compare.',
        },
      }));
      return;
    }
    setHashCompareResult((prev) => ({
      ...prev,
      [doc.id]: {
        match: cmp.match,
        actualHash: cmp.actual,
        message: cmp.match
          ? 'Hashes match exactly (64-hex SHA-256). Document is unmodified.'
          : 'Hash mismatch detected. Provided checksum does not match this vault document.',
      },
    }));
  };

  const handleCompareFile = async (doc: UserDocument, file: File) => {
    if (!doc.sha256Hash) {
      setHashCompareResult((prev) => ({
        ...prev,
        [doc.id]: {
          match: false,
          message: 'No baseline SHA-256 hash stored for this document.',
        },
      }));
      return;
    }
    const cmp = await compareFileHash(doc.sha256Hash, file);
    setHashCompareResult((prev) => ({
      ...prev,
      [doc.id]: {
        match: cmp.match,
        actualHash: cmp.actual,
        message: cmp.match
          ? `File "${cmp.fileName}" SHA-256 matches vault record identically (zero tampering).`
          : `Mismatch: "${cmp.fileName}" SHA-256 (${cmp.actual.slice(0, 12)}...) differs from vault record.`,
      },
    }));
  };

  const handleDeleteDoc = async (id: string) => {
    await deleteUserDocument(user.username, id);
    setDocs((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Document &amp; KYC Vault
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Securely organize ID documents, lease agreements, and proof of funds with native SHA-256 hashing, PDF signing, and signature verification.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          Every uploaded file is fingerprinted with SHA-256 inside your vault for lease signing, signature verification, and tamper checks.
        </p>
        <label
          htmlFor="doc-upload"
          className="bg-[#0F2D25] hover:bg-[#173f34] text-white text-xs font-semibold px-4 py-2.5 rounded-lg cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
        >
          <ArrowUpTrayIcon className="w-4 h-4 text-[#C9A35D]" />
          Upload Document
        </label>
        <input type="file" id="doc-upload" className="hidden" onChange={handleFileChange} />
      </div>

      {docs.length > 0 ? (
        <div className="space-y-3">
          {docs.map((doc) => {
            const isExpanded = activeToolDocId === doc.id;
            const vStatus = verifyResult[doc.id];
            const hStatus = hashCompareResult[doc.id];
            return (
              <div
                key={doc.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <DocumentDuplicateIcon className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">
                          {doc.name}
                        </p>
                        {doc.signatureRef ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60">
                            Signed · {doc.signatureRef}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            Unsigned
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 break-all">
                        {doc.sha256Hash
                          ? `SHA-256: ${doc.sha256Hash}`
                          : 'SHA-256: computed on sign or re-upload'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!doc.signatureHex ? (
                      <button
                        type="button"
                        disabled={busyDocId === doc.id}
                        onClick={() => handleSignDocument(doc)}
                        className="px-3 py-1.5 rounded-lg bg-[#0F2D25] hover:bg-[#173f34] text-white text-xs font-semibold transition-colors disabled:opacity-60"
                      >
                        {busyDocId === doc.id ? 'Signing...' : 'Sign PDF / Doc'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDownloadSignedPdf(doc)}
                        className="px-3 py-1.5 rounded-lg bg-[#0F2D25] hover:bg-[#173f34] text-white text-xs font-semibold transition-colors"
                      >
                        Signed PDF
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busyDocId === doc.id}
                      onClick={() => handleVerifySignature(doc)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      Verify Signature
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveToolDocId(isExpanded ? null : doc.id);
                        setExpectedHashInput('');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      {isExpanded ? 'Hide Integrity' : 'Hash Compare'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteDoc(doc.id)}
                      className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 p-2 rounded-lg shrink-0"
                      aria-label={`Delete ${doc.name}`}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {vStatus && (
                  <p
                    className={`text-xs font-medium px-3 py-2 rounded-lg ${
                      vStatus.valid
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                    }`}
                  >
                    {vStatus.message}
                  </p>
                )}

                {isExpanded && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Compare Against Expected SHA-256 Checksum
                        </p>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={expectedHashInput}
                            onChange={(e) => setExpectedHashInput(e.target.value)}
                            placeholder="Paste 64-character SHA-256 hash"
                            className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleCompareChecksum(doc)}
                            className="px-3 py-2 rounded-lg bg-slate-900 dark:bg-[#C9A35D] text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap"
                          >
                            Compare
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Verify &amp; Compare Physical File Copy
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                            Select File for Hash Compare
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleCompareFile(doc, file);
                                  if (doc.signatureHex) {
                                    handleVerifySignature(doc, file);
                                  }
                                }
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {doc.signedBy && doc.signedAt && (
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              Signer: {doc.signedBy} · {new Date(doc.signedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {hStatus && (
                      <p
                        className={`text-xs font-medium px-3 py-2 rounded-lg ${
                          hStatus.match
                            ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                        }`}
                      >
                        {hStatus.message}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={DocumentDuplicateIcon}
          title="Document Vault is Empty"
          message="Upload proof of income, ID verification, lease PDFs, or bank pre-approval documents when ready."
        />
      )}
    </div>
  );
};

const SeekerCalculatorsView: React.FC = () => (
  <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
    <div>
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
        Financial &amp; Household Decision Tools
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        Evaluate mortgages, compare buying vs renting, split shared rent, and project household insurance, power, and water bills.
      </p>
    </div>

    <WidgetTabGroup
      title="Buying, Leasing & Shortlist Decision Suite"
      subtitle="Compare homes side-by-side, score your shortlist, calculate monthly mortgage repayments, and test rent-vs-buy timelines."
      toolIds={['mortgage', 'rent-vs-buy', 'property-decider', 'property-comparison']}
    />

    <WidgetTabGroup
      title="Living Costs, Utilities & Shared Rent Estimators"
      subtitle="Split shared leases fairly and forecast monthly energy, water, and homeowner or contents insurance."
      toolIds={['rent-splitter', 'energy-cost', 'water-usage', 'home-insurance']}
    />
  </div>
);

const OwnershipWorkbenchView: React.FC = () => (
  <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
    <div>
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
        Ownership &amp; Utilities Workbench
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        Full financial modelling, shortlist scoring, insurance estimation, shared lease splitting, and utility forecasting in one place.
      </p>
    </div>

    <WidgetTabGroup
      title="Interactive Financial, Ownership & Utilities Workbench"
      subtitle="Run mortgage amortisation, rent-vs-buy breakevens, home insurance quotes, shared lease splits, and household energy or water projections directly inside AfriEstate."
      toolIds={[
        'mortgage',
        'rent-vs-buy',
        'property-decider',
        'property-comparison',
        'home-insurance',
        'rent-splitter',
        'energy-cost',
        'water-usage',
      ]}
    />
  </div>
);

const SETTINGS_COUNTRIES = [
  'South Africa',
  'Kenya',
  'Nigeria',
  'Ghana',
  'Morocco',
  'Egypt',
  'Mauritius',
  'Rwanda',
  'Botswana',
  'Namibia',
  'Tanzania',
  'United Kingdom',
  'United States',
  'Other',
];

interface SeekerAccountPrefs {
  alertCadence: 'instant' | 'daily' | 'weekly';
  tourReminders: boolean;
  messageNotifications: boolean;
  marketInsights: boolean;
}

const DEFAULT_ACCOUNT_PREFS: SeekerAccountPrefs = {
  alertCadence: 'instant',
  tourReminders: true,
  messageNotifications: true,
  marketInsights: false,
};

const prefsStorageKey = (username: string) =>
  `afriestate_seeker_settings_${username.toLowerCase().trim() || 'default'}`;

const readAccountPrefs = (username: string): SeekerAccountPrefs => {
  try {
    const raw = localStorage.getItem(prefsStorageKey(username));
    if (!raw) return DEFAULT_ACCOUNT_PREFS;
    return { ...DEFAULT_ACCOUNT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_ACCOUNT_PREFS;
  }
};

const resizeAvatarToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });

const AccountAndSettingsView: React.FC<{
  user: User;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatCurrency: (val: number) => string;
  theme?: 'light' | 'dark';
  onThemeToggle?: () => void;
  onUpdateUser?: (patch: Partial<User>) => Promise<{ user: User; syncedToSupabase: boolean } | void> | void;
  onLogout?: () => void;
  savedSearches: SearchFilters[];
  tourRequests: TourRequest[];
  savedPropertiesCount: number;
  unifiedBookingsCount: number;
  addToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}> = ({
  user,
  currency,
  setCurrency,
  formatCurrency,
  theme = 'light',
  onThemeToggle,
  onUpdateUser,
  onLogout,
  savedSearches,
  tourRequests,
  savedPropertiesCount,
  unifiedBookingsCount,
  addToast,
}) => {
  const [fullName, setFullName] = useState(user.fullName || '');
  const [emailInput, setEmailInput] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [country, setCountry] = useState(user.country || 'South Africa');
  const [locationPreference, setLocationPreference] = useState(user.locationPreference || '');
  const [budgetMin, setBudgetMin] = useState(user.budgetMin ? String(user.budgetMin) : '');
  const [budgetMax, setBudgetMax] = useState(user.budgetMax ? String(user.budgetMax) : '');
  const [profilePicture, setProfilePicture] = useState(user.profilePicture || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [prefs, setPrefs] = useState<SeekerAccountPrefs>(() => readAccountPrefs(user.username));
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(Boolean(user.has2FAEnabled));

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [showAuditTools, setShowAuditTools] = useState(false);

  useEffect(() => {
    setFullName(user.fullName || '');
    setEmailInput(user.email || '');
    setPhone(user.phone || '');
    setCountry(user.country || 'South Africa');
    setLocationPreference(user.locationPreference || '');
    setBudgetMin(user.budgetMin ? String(user.budgetMin) : '');
    setBudgetMax(user.budgetMax ? String(user.budgetMax) : '');
    setProfilePicture(user.profilePicture || '');
    setTwoFactorEnabled(Boolean(user.has2FAEnabled));
    setPrefs(readAccountPrefs(user.username));
  }, [user]);

  const phoneValidation = phone.trim() ? validatePhoneDetailed(phone) : null;
  const emailValidation = emailInput.trim() ? validateEmailDetailed(emailInput) : null;

  const passwordChecks = {
    length: newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[!@#$%^&*]/.test(newPassword),
  };
  const passwordStrong = Object.values(passwordChecks).every(Boolean);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('Please select a JPG, PNG, or WebP image.', 'error');
      return;
    }
    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      setProfilePicture(dataUrl);
      if (onUpdateUser) {
        await onUpdateUser({ profilePicture: dataUrl });
        addToast('Profile photo updated.', 'success');
      }
    } catch (err: any) {
      addToast(err?.message || 'Unable to process profile photo.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setProfilePicture('');
    if (onUpdateUser) {
      await onUpdateUser({ profilePicture: '' });
      addToast('Profile photo removed.', 'info');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = fullName.trim();
    if (cleanedName.length < 2) {
      addToast('Full name must be at least 2 characters.', 'error');
      return;
    }
    if (phone.trim()) {
      const pCheck = validatePhoneDetailed(phone);
      if (!pCheck.valid) {
        addToast(pCheck.reason || 'Please enter a valid phone number.', 'error');
        return;
      }
    }
    const minVal = budgetMin.trim() ? Number(budgetMin) : undefined;
    const maxVal = budgetMax.trim() ? Number(budgetMax) : undefined;
    if (minVal !== undefined && (!Number.isFinite(minVal) || minVal < 0)) {
      addToast('Minimum budget must be a valid positive number.', 'error');
      return;
    }
    if (maxVal !== undefined && (!Number.isFinite(maxVal) || maxVal < 0)) {
      addToast('Maximum budget must be a valid positive number.', 'error');
      return;
    }
    if (minVal !== undefined && maxVal !== undefined && minVal > maxVal) {
      addToast('Minimum budget cannot exceed maximum budget.', 'error');
      return;
    }

    setSavingProfile(true);
    try {
      if (emailInput.trim().toLowerCase() !== (user.email || '').trim().toLowerCase()) {
        const eCheck = validateEmailDetailed(emailInput);
        if (!eCheck.valid) {
          addToast(eCheck.reason || 'Please enter a valid email address.', 'error');
          setSavingProfile(false);
          return;
        }
        const { error: emailErr } = await supabase.auth.updateUser({ email: eCheck.normalized });
        if (emailErr) {
          addToast(emailErr.message || 'Unable to request email change.', 'error');
        } else {
          addToast(`Confirmation link sent to ${eCheck.normalized} to verify your new email.`, 'info');
        }
      }

      if (onUpdateUser) {
        const res = await onUpdateUser({
          fullName: cleanedName,
          phone: phoneValidation?.valid ? phoneValidation.normalized : phone.trim() || undefined,
          country,
          locationPreference: locationPreference.trim() || undefined,
          budgetMin: minVal,
          budgetMax: maxVal,
          profilePicture: profilePicture || undefined,
        });
        addToast(
          res && res.syncedToSupabase
            ? 'Profile changes saved to your account.'
            : 'Profile changes saved locally for your session.',
          'success'
        );
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResetProfileForm = () => {
    setFullName(user.fullName || '');
    setEmailInput(user.email || '');
    setPhone(user.phone || '');
    setCountry(user.country || 'South Africa');
    setLocationPreference(user.locationPreference || '');
    setBudgetMin(user.budgetMin ? String(user.budgetMin) : '');
    setBudgetMax(user.budgetMax ? String(user.budgetMax) : '');
    setProfilePicture(user.profilePicture || '');
    addToast('Reverted unsaved profile edits.', 'info');
  };

  const updatePref = (patch: Partial<SeekerAccountPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(prefsStorageKey(user.username), JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
    addToast('Notification preference updated.', 'success');
  };

  const handleToggle2FA = async () => {
    const nextVal = !twoFactorEnabled;
    setTwoFactorEnabled(nextVal);
    if (onUpdateUser) {
      await onUpdateUser({ has2FAEnabled: nextVal });
    }
    addToast(
      nextVal
        ? 'Two-factor session verification preference enabled.'
        : 'Two-factor session verification preference disabled.',
      'info'
    );
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordStrong) {
      addToast('New password must include 8+ chars, uppercase, lowercase, number, and symbol.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('Password confirmation does not match.', 'error');
      return;
    }
    setUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        addToast(error.message || 'Could not update password.', 'error');
        return;
      }
      setNewPassword('');
      setConfirmPassword('');
      addToast('Account password updated successfully.', 'success');
    } catch {
      addToast('Unable to update password right now. Ensure you are signed in.', 'error');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleExportAccountSnapshot = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        username: user.username,
        fullName,
        email: user.email,
        role: user.role,
        phone: phone || null,
        country,
        locationPreference: locationPreference || null,
        budgetRange: {
          min: budgetMin ? Number(budgetMin) : null,
          max: budgetMax ? Number(budgetMax) : null,
          currency,
        },
        kycStatus: user.kycStatus || (user.isVerified ? 'Approved' : 'Pending'),
        has2FAEnabled: twoFactorEnabled,
      },
      preferences: {
        currency,
        theme,
        notifications: prefs,
      },
      activitySummary: {
        savedPropertiesCount,
        savedSearchesCount: savedSearches.length,
        scheduledToursCount: tourRequests.length,
        platformBookingsCount: unifiedBookingsCount,
      },
      savedSearches,
      tourRequests,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `afriestate-account-${user.username.replace(/[^a-zA-Z0-9._-]/g, '_')}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    addToast('Account & settings snapshot exported.', 'success');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
      {/* Page Header with Quick Logout */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Account &amp; Settings
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your profile details, search budget, workspace preferences, password security, and active session.
          </p>
        </div>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowRightOnRectangleIcon className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        )}
      </div>

      {/* Section 1: Profile Editing Tools */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={profilePicture || '/images/tersia-kroonstad.webp'}
              alt={fullName || user.username}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.fb) {
                  target.dataset.fb = '1';
                  target.src = '/images/tersia-kroonstad.webp';
                }
              }}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0 space-y-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserCircleIcon className="w-5 h-5 text-[#0F2D25] dark:text-[#C9A35D] shrink-0" />
                <span className="truncate">{fullName || user.username}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user.email || user.username} · {user.role === 'user' ? 'Property Seeker' : user.role} · KYC{' '}
                {user.kycStatus || (user.isVerified ? 'Approved' : 'Pending')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label
              htmlFor="account-avatar-upload"
              className="cursor-pointer px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
            >
              Change Photo
              <input
                id="account-avatar-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleAvatarUpload}
              />
            </label>
            {profilePicture && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors whitespace-nowrap"
              >
                Remove Photo
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="profile-full-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Full Name
            </label>
            <input
              id="profile-full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F2D25] dark:focus:ring-[#C9A35D]"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="name@domain.com"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F2D25] dark:focus:ring-[#C9A35D]"
            />
            {emailValidation && emailInput.trim() !== (user.email || '').trim() && (
              <p
                className={`mt-1 text-xs ${
                  emailValidation.valid ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {emailValidation.valid
                  ? 'Saving will send a confirmation link to this new email.'
                  : emailValidation.reason}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="profile-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+27 82 123 4567"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F2D25] dark:focus:ring-[#C9A35D]"
            />
            {phoneValidation && (
              <p
                className={`mt-1 text-xs ${
                  phoneValidation.valid ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {phoneValidation.valid
                  ? `${phoneValidation.countryHint || 'Phone verified'} · ${phoneValidation.digitsCount} digits`
                  : phoneValidation.reason}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="profile-country" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Country / Primary Market
            </label>
            <select
              id="profile-country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F2D25] dark:focus:ring-[#C9A35D]"
            >
              {SETTINGS_COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="profile-location-pref" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Preferred City / Suburb
            </label>
            <input
              id="profile-location-pref"
              type="text"
              value={locationPreference}
              onChange={(e) => setLocationPreference(e.target.value)}
              placeholder="e.g. Cape Town, Sandton, Westlands"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F2D25] dark:focus:ring-[#C9A35D]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="profile-budget-min" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Min Budget (USD)
              </label>
              <input
                id="profile-budget-min"
                type="number"
                min={0}
                step={1000}
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                placeholder="50000"
                className="w-full px-3 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F2D25] dark:focus:ring-[#C9A35D]"
              />
            </div>
            <div>
              <label htmlFor="profile-budget-max" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Max Budget (USD)
              </label>
              <input
                id="profile-budget-max"
                type="number"
                min={0}
                step={1000}
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                placeholder="450000"
                className="w-full px-3 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F2D25] dark:focus:ring-[#C9A35D]"
              />
            </div>
            {(budgetMin || budgetMax) && (
              <p className="col-span-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Display range: {budgetMin ? formatCurrency(Number(budgetMin)) : 'Any'} –{' '}
                {budgetMax ? formatCurrency(Number(budgetMax)) : 'Any'} ({currency})
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={handleResetProfileForm}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 rounded-lg bg-[#0F2D25] hover:bg-[#173f34] disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {savingProfile ? 'Saving Profile...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>

      {/* Section 2: Workspace, Currency, Theme & Notification Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Workspace &amp; Display Settings
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Customize currency conversion, interface appearance, and notification delivery.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Display Currency</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Converts property prices and budgets across your dashboard
                </p>
              </div>
              <select
                aria-label="Preferred Display Currency"
                value={currency}
                onChange={(e) => {
                  const next = e.target.value as Currency;
                  setCurrency(next);
                  onUpdateUser?.({ currency: next });
                  addToast(`Display currency switched to ${next}.`, 'success');
                }}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {Object.keys(CURRENCY_SYMBOLS).map((c) => (
                  <option key={c} value={c}>
                    {c} ({CURRENCY_SYMBOLS[c as Currency]})
                  </option>
                ))}
              </select>
            </div>

            {onThemeToggle && (
              <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Interface Theme</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Current appearance: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onThemeToggle}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap"
                >
                  {theme === 'dark' ? <SunIcon className="w-4 h-4 text-amber-400" /> : <MoonIcon className="w-4 h-4" />}
                  <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Property Alert Digest</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  How often matching listing alerts are sent
                </p>
              </div>
              <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(['instant', 'daily', 'weekly'] as const).map((cadence) => (
                  <button
                    key={cadence}
                    type="button"
                    onClick={() => updatePref({ alertCadence: cadence })}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-colors whitespace-nowrap ${
                      prefs.alertCadence === cadence
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {cadence}
                  </button>
                ))}
              </div>
            </div>

            {[
              {
                key: 'tourReminders' as const,
                title: 'Viewing & Tour Reminders',
                desc: 'Receive confirmation updates and 24-hour reminders for scheduled property tours',
              },
              {
                key: 'messageNotifications' as const,
                title: 'Direct Agent Message Alerts',
                desc: 'Notify when agents reply to property or lease inquiries',
              },
              {
                key: 'marketInsights' as const,
                title: 'Regional Market Reports',
                desc: 'Monthly yield benchmarks and suburb price updates',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-4 py-1.5 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs[item.key]}
                  onChange={(e) => updatePref({ [item.key]: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0F2D25] focus:ring-[#0F2D25]"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Section 3: Password Update & Session Controls */}
        <div className="space-y-6">
          <form
            onSubmit={handleChangePassword}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <KeyIcon className="w-5 h-5 text-[#0F2D25] dark:text-[#C9A35D]" />
                  <span>Password &amp; Sign-In Security</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Update your AfriEstate password or configure extra session protection.
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggle2FA}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  twoFactorEnabled
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                2FA {twoFactorEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="settings-new-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  New Password
                </label>
                <input
                  id="settings-new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F2D25]"
                />
              </div>
              <div>
                <label htmlFor="settings-confirm-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Confirm New Password
                </label>
                <input
                  id="settings-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F2D25]"
                />
              </div>
            </div>

            {newPassword && (
              <div className="flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                {[
                  { label: '8+ chars', ok: passwordChecks.length },
                  { label: 'Uppercase', ok: passwordChecks.uppercase },
                  { label: 'Lowercase', ok: passwordChecks.lowercase },
                  { label: 'Number', ok: passwordChecks.number },
                  { label: 'Symbol', ok: passwordChecks.special },
                ].map((rule) => (
                  <span
                    key={rule.label}
                    className={`inline-flex items-center gap-1 ${
                      rule.ok ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : ''
                    }`}
                  >
                    <CheckCircleIcon className="w-3.5 h-3.5" />
                    {rule.label}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowAuditTools((prev) => !prev)}
                className="text-xs font-semibold text-[#0F2D25] dark:text-[#C9A35D] hover:underline"
              >
                {showAuditTools ? 'Hide Password & Breach Audit' : 'Run Password Strength & Breach Check'}
              </button>
              <button
                type="submit"
                disabled={updatingPassword || !newPassword}
                className="px-4 py-2 rounded-lg bg-[#0F2D25] hover:bg-[#173f34] disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {updatingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>

          {/* Session & Account Actions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheckIcon className="w-5 h-5 text-[#0F2D25] dark:text-[#C9A35D]" />
                <span>Session &amp; Data Controls</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Signed in as <span className="font-semibold text-slate-700 dark:text-slate-200">{user.email || user.username}</span> ·{' '}
                <span className="font-mono tabular-nums">{savedPropertiesCount}</span> saved homes ·{' '}
                <span className="font-mono tabular-nums">{tourRequests.length}</span> tours
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportAccountSnapshot}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
              >
                <ArrowDownTrayIcon className="w-4 h-4" />
                <span>Export Account Data (JSON)</span>
              </button>

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <ArrowRightOnRectangleIcon className="w-4 h-4" />
                  <span>Log Out of AfriEstate</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {showAuditTools && (
        <WidgetTabGroup
          title="Password Strength &amp; Breach Exposure Audit"
          subtitle="Test candidate passwords locally and check if your email has appeared in any historical breach."
          toolIds={['password-strength', 'breach-checker']}
        />
      )}
    </div>
  );
};

const PaymentsView: React.FC<{
  user: User;
  addToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  unifiedBookings: ReturnType<typeof usePlatformState>['unifiedBookings'];
  onNavigatePlatformPage?: (target: PlatformVerticalTarget) => void;
}> = ({ user, addToast, unifiedBookings, onNavigatePlatformPage }) => {
  const [savedCards, setSavedCards] = useState<{ id: string; brand: string; last4: string; expiry: string }[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [cardLabel, setCardLabel] = useState('Visa Corporate');
  const [last4, setLast4] = useState('');
  const [expiry, setExpiry] = useState('08/29');

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = last4.replace(/\D/g, '').slice(-4);
    if (digits.length !== 4) {
      addToast('Enter the last 4 digits of your payment card.', 'error');
      return;
    }
    setSavedCards((prev) => [
      ...prev,
      { id: `card_${Date.now()}`, brand: cardLabel, last4: digits, expiry },
    ]);
    setLast4('');
    setShowAddForm(false);
    addToast('Payment method added to your seeker profile.', 'success');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Payments, Banking &amp; Escrow Readiness
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Connect banking &amp; Visa payout accounts to receive payments, manage deposit cards, and review booking settlements.
        </p>
      </div>

      <VisaBankingConnectPanel
        user={user}
        roleLabel="Seeker / Host Account"
        defaultCategories={['short-stay', 'car-hire']}
        onNotify={addToast}
      />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Payment Methods</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Used for verified short-stay reservations and refundable viewing holds
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="bg-[#0F2D25] hover:bg-[#173f34] text-white font-semibold px-4 py-2 rounded-lg text-xs transition-colors"
          >
            {showAddForm ? 'Cancel' : 'Add Payment Method'}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleSaveCard} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
            <select
              value={cardLabel}
              onChange={(e) => setCardLabel(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
            >
              <option value="Visa">Visa</option>
              <option value="Mastercard">Mastercard</option>
              <option value="EFT Reference">Instant EFT Account</option>
            </select>
            <input
              type="text"
              maxLength={4}
              value={last4}
              onChange={(e) => setLast4(e.target.value)}
              placeholder="Last 4 digits (e.g. 4242)"
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono"
            />
            <input
              type="text"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              placeholder="MM/YY"
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
            >
              Save Method
            </button>
          </form>
        )}

        {savedCards.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {savedCards.map((card) => (
              <div key={card.id} className="py-3 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {card.brand} ending in <span className="font-mono tabular-nums">{card.last4}</span> · Exp {card.expiry}
                </span>
                <button
                  type="button"
                  onClick={() => setSavedCards((prev) => prev.filter((c) => c.id !== card.id))}
                  className="text-xs text-rose-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">No payment methods saved yet.</p>
        )}

        <hr className="border-slate-200 dark:border-slate-800" />
        <div className="space-y-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
              Transaction &amp; Booking Settlement History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Synchronized short-stay, aviation, vehicle hire, and wellness settlements across AfriEstate.
            </p>
          </div>
          {unifiedBookings.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {unifiedBookings.map((booking) => (
                <div key={booking.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{booking.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Ref <span className="font-mono">{booking.reference}</span> · {booking.city} ·{' '}
                      <span className="font-mono tabular-nums">{booking.startDate}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {booking.status}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                      {booking.amountZar > 0 ? `R ${booking.amountZar.toLocaleString()}` : 'Off-Platform'}
                    </span>
                    {onNavigatePlatformPage && (
                      <button
                        type="button"
                        onClick={() => onNavigatePlatformPage(booking.targetPage)}
                        className="text-xs font-semibold text-[#0F2D25] dark:text-[#C9A35D] hover:underline"
                      >
                        View
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Completed booking settlements and refundable deposit records will appear here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

const EmptyState: React.FC<{
  icon: React.ElementType;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon: Icon, title, message, actionLabel, onAction }) => (
  <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 px-6">
    <Icon className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mt-4">{title}</h3>
    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-md mx-auto">{message}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F2D25] text-white hover:bg-[#173f34] transition-colors"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default UserDashboard;