import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  BellIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Cog6ToothIcon,
  CreditCardIcon,
  HomeModernIcon,
  KeyIcon,
  MagnifyingGlassIcon,
  MegaphoneIcon,
  PaperAirplaneIcon,
  PlusIcon,
  QuestionMarkCircleIcon,
  SparklesIcon,
  StarIcon,
  TagIcon,
  UserGroupIcon,
  UsersIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { GoogleGenAI } from '../../lib/ai';
import BrandLogo from '../BrandLogo';
import type {
  CommandTab,
  DateHorizon,
  HotelOperatingSystemState,
  HotelOperatingView,
  HotelPropertyAsset,
  HotelReservation,
} from './hotelCommandTypes';
import {
  createInitialPropertyFromContext,
  formatIsoDateOffset,
  loadHotelCommandState,
  persistHotelCommandState,
} from './hotelCommandStorage';
import OverviewAndAnalyticsModule from './modules/OverviewAndAnalyticsModule';
import BookingsAndCalendarModule from './modules/BookingsAndCalendarModule';
import RoomsAndRatesModule from './modules/RoomsAndRatesModule';
import GuestsMessagesReviewsModule from './modules/GuestsMessagesReviewsModule';
import OperationsAndAdminModules from './modules/OperationsAndAdminModules';
import GuestPortalAndOpsView from './modules/GuestPortalAndOpsView';

export interface HotelCommandSeed {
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
}

interface HotelCommandCentreProps {
  initialSeed?: HotelCommandSeed;
  onExitCommandCenter: () => void;
  onAddNewPropertyWizard: () => void;
  onEditListingWizard: () => void;
  onViewLiveStays?: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const SIDEBAR_MODULES: Array<{ id: CommandTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'Overview', label: 'Overview', icon: HomeModernIcon },
  { id: 'Bookings', label: 'Bookings', icon: CalendarDaysIcon },
  { id: 'Calendar', label: 'Calendar', icon: CalendarDaysIcon },
  { id: 'Rooms', label: 'Rooms', icon: KeyIcon },
  { id: 'Rates', label: 'Rates', icon: TagIcon },
  { id: 'Guests', label: 'Guests', icon: UsersIcon },
  { id: 'Messages', label: 'Messages', icon: ChatBubbleLeftRightIcon },
  { id: 'Reviews', label: 'Reviews', icon: StarIcon },
  { id: 'Analytics', label: 'Analytics', icon: ChartBarIcon },
  { id: 'Marketing', label: 'Marketing', icon: MegaphoneIcon },
  { id: 'Payments', label: 'Payments', icon: CreditCardIcon },
  { id: 'Property', label: 'Property', icon: BuildingOffice2Icon },
  { id: 'Team', label: 'Team', icon: UserGroupIcon },
  { id: 'Settings', label: 'Settings', icon: Cog6ToothIcon },
];

const HotelCommandCentre: React.FC<HotelCommandCentreProps> = ({
  initialSeed,
  onExitCommandCenter,
  onAddNewPropertyWizard,
  onEditListingWizard,
  onViewLiveStays,
  onToast,
}) => {
  const [osState, setOsState] = useState<HotelOperatingSystemState>(() =>
    loadHotelCommandState(initialSeed)
  );
  const [activeTab, setActiveTab] = useState<CommandTab>('Overview');
  const [operatingView, setOperatingView] = useState<HotelOperatingView>('command');
  const [dateHorizon, setDateHorizon] = useState<DateHorizon>('Today');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [alertsDrawerOpen, setAlertsDrawerOpen] = useState(false);
  const [helpDrawerOpen, setHelpDrawerOpen] = useState(false);
  const [copilotDrawerOpen, setCopilotDrawerOpen] = useState(false);
  const [copilotPrompt, setCopilotPrompt] = useState('');
  const [copilotBusy, setCopilotBusy] = useState(false);
  const [createBookingSignal, setCreateBookingSignal] = useState(0);
  const [copilotChat, setCopilotChat] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: 'Hospitality Copilot online. Ask me for yield adjustments, arrival readiness briefings, or guest communication drafts.',
    },
  ]);

  useEffect(() => {
    persistHotelCommandState(osState);
  }, [osState]);

  const activeProperty = useMemo(
    () => osState.properties.find((p) => p.id === osState.activePropertyId) || osState.properties[0],
    [osState.properties, osState.activePropertyId]
  );

  const appendAudit = (
    prev: HotelOperatingSystemState,
    moduleName: string,
    summary: string
  ): HotelOperatingSystemState['auditLogs'] => [
    {
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actor: activeProperty.managerName || 'Operations Director',
      module: moduleName,
      summary,
    },
    ...prev.auditLogs.slice(0, 49),
  ];

  const propRooms = useMemo(
    () => osState.rooms.filter((r) => r.propertyId === activeProperty.id),
    [osState.rooms, activeProperty.id]
  );
  const propReservations = useMemo(
    () => osState.reservations.filter((r) => r.propertyId === activeProperty.id),
    [osState.reservations, activeProperty.id]
  );
  const propRatePlans = useMemo(
    () => osState.ratePlans.filter((r) => r.propertyId === activeProperty.id),
    [osState.ratePlans, activeProperty.id]
  );
  const propHousekeeping = useMemo(
    () => osState.housekeepingTasks.filter((h) => h.propertyId === activeProperty.id),
    [osState.housekeepingTasks, activeProperty.id]
  );
  const propMaintenance = useMemo(
    () => osState.maintenanceTickets.filter((m) => m.propertyId === activeProperty.id),
    [osState.maintenanceTickets, activeProperty.id]
  );

  const unreadMessagesCount = useMemo(
    () => osState.conversations.filter((c) => c.propertyId === activeProperty.id && c.unread).length,
    [osState.conversations, activeProperty.id]
  );

  const openAlertsCount = useMemo(
    () =>
      propMaintenance.filter((m) => m.status !== 'Resolved').length +
      osState.copilotItems.filter((c) => c.propertyId === activeProperty.id && c.status === 'active').length,
    [propMaintenance, osState.copilotItems, activeProperty.id]
  );

  // Global search results
  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;
    const matchedRes = propReservations
      .filter(
        (r) =>
          r.guestName.toLowerCase().includes(q) ||
          r.reference.toLowerCase().includes(q) ||
          (r.assignedRoomNumber || '').toLowerCase().includes(q)
      )
      .slice(0, 4);
    const matchedRooms = propRooms
      .filter((r) => r.roomNumber.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedGuests = osState.guests
      .filter((g) => g.fullName.toLowerCase().includes(q) || g.email.toLowerCase().includes(q))
      .slice(0, 4);
    return { matchedRes, matchedRooms, matchedGuests };
  }, [globalSearch, propReservations, propRooms, osState.guests]);

  // Core handlers
  const handleCheckInReservation = (reservationId: string) => {
    setOsState((prev) => {
      const target = prev.reservations.find((r) => r.id === reservationId);
      if (!target) return prev;
      return {
        ...prev,
        reservations: prev.reservations.map((r) =>
          r.id === reservationId
            ? {
                ...r,
                status: 'Checked in',
                history: [
                  { timestamp: formatIsoDateOffset(0), actor: 'Front Desk', action: 'Checked in guest' },
                  ...r.history,
                ],
              }
            : r
        ),
        rooms: target.assignedRoomId
          ? prev.rooms.map((rm) =>
              rm.id === target.assignedRoomId
                ? {
                    ...rm,
                    status: 'Occupied',
                    smartRoom: { ...rm.smartRoom, lockStatus: 'Digital Key Active', occupiedSensor: true },
                  }
                : rm
            )
          : prev.rooms,
        auditLogs: appendAudit(prev, 'Front Desk', `Checked in ${target.guestName} (${target.reference})`),
      };
    });
    onToast('Guest checked in and room digital key activated.', 'success');
  };

  const handleCheckOutReservation = (reservationId: string) => {
    setOsState((prev) => {
      const target = prev.reservations.find((r) => r.id === reservationId);
      if (!target) return prev;
      return {
        ...prev,
        reservations: prev.reservations.map((r) =>
          r.id === reservationId
            ? {
                ...r,
                status: 'Checked out',
                history: [
                  { timestamp: formatIsoDateOffset(0), actor: 'Front Desk', action: 'Checked out guest' },
                  ...r.history,
                ],
              }
            : r
        ),
        rooms: target.assignedRoomId
          ? prev.rooms.map((rm) =>
              rm.id === target.assignedRoomId
                ? {
                    ...rm,
                    status: 'Dirty',
                    smartRoom: { ...rm.smartRoom, lockStatus: 'Locked', occupiedSensor: false, lightsOn: false },
                  }
                : rm
            )
          : prev.rooms,
        auditLogs: appendAudit(prev, 'Front Desk', `Checked out ${target.guestName}; room queued for housekeeping`),
      };
    });
    onToast('Guest checked out and housekeeping turnaround queued.', 'success');
  };

  const handleAddProperty = (payload: {
    name: string;
    city: string;
    country: string;
    rooms: number;
    currency: string;
  }) => {
    const newId = `prop_${Date.now()}`;
    const seeded = createInitialPropertyFromContext({
      hotelName: payload.name,
      city: payload.city,
      country: payload.country,
      totalRoomsCount: payload.rooms,
      baseCurrency: payload.currency,
    });
    const newProp: HotelPropertyAsset = {
      ...seeded.properties[0],
      id: newId,
      name: payload.name,
      city: payload.city,
      country: payload.country,
      totalRooms: payload.rooms,
      baseCurrency: payload.currency,
      status: 'Verification',
    };
    const remappedRooms = seeded.rooms.map((rm, idx) => ({
      ...rm,
      id: `room_${newId}_${idx + 1}`,
      propertyId: newId,
    }));
    const remappedPlans = seeded.ratePlans.map((rp, idx) => ({
      ...rp,
      id: `rp_${newId}_${idx + 1}`,
      propertyId: newId,
    }));
    const remappedStaff = seeded.staff.map((st, idx) => ({
      ...st,
      id: `stf_${newId}_${idx + 1}`,
      propertyId: newId,
    }));
    setOsState((prev) => ({
      ...prev,
      properties: [...prev.properties, newProp],
      activePropertyId: newId,
      rooms: [...prev.rooms, ...remappedRooms],
      ratePlans: [...prev.ratePlans, ...remappedPlans],
      staff: [...prev.staff, ...remappedStaff],
      auditLogs: appendAudit(prev, 'Portfolio', `Added property "${payload.name}" (${payload.city})`),
    }));
    onToast(`Added ${payload.name} to portfolio and switched workspace.`, 'success');
  };

  const askCopilot = async () => {
    const q = copilotPrompt.trim();
    if (!q || copilotBusy) return;
    setCopilotChat((prev) => [...prev, { role: 'user', text: q }]);
    setCopilotPrompt('');
    setCopilotBusy(true);

    const occupiedCount = propRooms.filter((r) => r.status === 'Occupied').length;
    const contextBrief = `Property: ${activeProperty.name} (${activeProperty.city}, ${activeProperty.country}). Rooms: ${propRooms.length} tracked units (${occupiedCount} occupied). Reservations: ${propReservations.length}. Currency: ${activeProperty.baseCurrency}.`;

    try {
      const ai = new GoogleGenAI({});
      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are an executive Hospitality Operations & Revenue Copilot for "${activeProperty.name}". Live snapshot: ${contextBrief}\nUser request: "${q}"\nProvide a crisp, actionable 2-4 sentence executive answer.`,
      });
      if (res.text?.trim()) {
        setCopilotChat((prev) => [...prev, { role: 'assistant', text: res.text.trim() }]);
        setCopilotBusy(false);
        return;
      }
    } catch {
      // Fallback contextual guidance
    }

    const occPct = Math.round((occupiedCount / Math.max(1, propRooms.length)) * 100);
    setCopilotChat((prev) => [
      ...prev,
      {
        role: 'assistant',
        text: `${activeProperty.name} is operating at ${occPct}% tracked unit occupancy with ${propReservations.length} active reservations. Recommend raising flexible Suite rates +6% ahead of peak weekend arrivals and dispatching priority housekeeping to Dirty departures before 13:30.`,
      },
    ]);
    setCopilotBusy(false);
  };

  const currentIdx = SIDEBAR_MODULES.findIndex((m) => m.id === activeTab);

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
        />
      )}

      {/* Left Midnight Navy Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#0B1628] text-white border-r border-slate-800/80 flex flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'
        } ${mobileNavOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand + Property Switcher */}
        <div className="p-4 border-b border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo size="sm" />
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#C9A35D]">
                    Hospitality OS
                  </p>
                  <p className="text-xs font-bold text-white truncate">Hotel Command Centre</p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1 text-slate-400 hover:text-white"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {!sidebarCollapsed && (
            <select
              value={activeProperty.id}
              onChange={(e) => {
                setOsState((prev) => ({ ...prev, activePropertyId: e.target.value }));
                onToast('Switched active property workspace.', 'info');
              }}
              aria-label="Select Active Hotel Property"
              className="w-full px-2.5 py-2 rounded-lg bg-[#1E293B] border border-white/10 text-xs font-medium text-white truncate"
            >
              {osState.properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.city})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* 14 Core Navigation Modules */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {SIDEBAR_MODULES.map((item) => {
            const Icon = item.icon;
            const active = operatingView === 'command' && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => {
                  setOperatingView('command');
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#C9A35D] text-[#0B1628] font-bold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!sidebarCollapsed && item.id === 'Messages' && unreadMessagesCount > 0 && (
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      active ? 'bg-[#0B1628] text-white' : 'bg-white/15 text-[#C9A35D]'
                    }`}
                  >
                    {unreadMessagesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-white/10 space-y-1.5">
          {!sidebarCollapsed && (
            <>
              <button
                type="button"
                onClick={onAddNewPropertyWizard}
                className="w-full py-2 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#C9A35D] flex items-center justify-center gap-1.5"
              >
                <PlusIcon className="w-3.5 h-3.5" />
                <span>Add Property Wizard</span>
              </button>
              {onViewLiveStays && (
                <button
                  type="button"
                  onClick={onViewLiveStays}
                  className="w-full py-1.5 px-3 rounded-lg text-[11px] text-slate-300 hover:text-white text-center"
                >
                  View Public Stays Marketplace
                </button>
              )}
            </>
          )}
          <button
            type="button"
            onClick={onExitCommandCenter}
            className="w-full py-2 px-3 rounded-lg text-xs text-slate-300 hover:bg-white/10 hover:text-white flex items-center justify-center gap-1.5"
          >
            <ArrowRightOnRectangleIcon className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Exit Command Centre</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Global Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left controls: Mobile Toggle, Sidebar Collapse, Experience Switcher */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700"
                aria-label="Open Navigation"
              >
                <Bars3Icon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSidebarCollapsed((c) => !c)}
                className="hidden lg:inline-flex p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? <ChevronRightIcon className="w-4 h-4" /> : <ChevronLeftIcon className="w-4 h-4" />}
              </button>

              {/* 3 Interconnected Operating Experiences (Section 18) */}
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-[#F6F7F9] dark:bg-slate-800 text-xs">
                {[
                  { id: 'command' as const, label: 'Command Centre' },
                  { id: 'operations' as const, label: 'Operations' },
                  { id: 'guest-portal' as const, label: 'Guest Portal' },
                ].map((exp) => (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setOperatingView(exp.id)}
                    className={`px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                      operatingView === exp.id
                        ? 'bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628]'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {exp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right controls: Global Search, Horizon, Quick-Create, Alerts, Help, AI Copilot */}
            <div className="flex flex-wrap items-center gap-2 relative">
              {/* Global Search */}
              <div className="relative">
                <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search guest, ref, room..."
                  className="w-44 sm:w-60 pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                {searchResults && (
                  <div className="absolute right-0 mt-1.5 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-3 z-50 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400">
                      <span>Instant Results</span>
                      <button type="button" onClick={() => setGlobalSearch('')} className="hover:text-slate-700">
                        Close
                      </button>
                    </div>
                    {searchResults.matchedRes.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setOperatingView('command');
                          setActiveTab('Bookings');
                          setGlobalSearch('');
                        }}
                        className="w-full text-left p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex justify-between"
                      >
                        <span className="font-semibold">{r.guestName}</span>
                        <span className="font-mono text-slate-500">{r.reference}</span>
                      </button>
                    ))}
                    {searchResults.matchedRooms.map((rm) => (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => {
                          setOperatingView('command');
                          setActiveTab('Rooms');
                          setGlobalSearch('');
                        }}
                        className="w-full text-left p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex justify-between"
                      >
                        <span className="font-semibold">Room {rm.roomNumber} · {rm.category}</span>
                        <span className="text-slate-500">{rm.status}</span>
                      </button>
                    ))}
                    {searchResults.matchedGuests.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setOperatingView('command');
                          setActiveTab('Guests');
                          setGlobalSearch('');
                        }}
                        className="w-full text-left p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex justify-between"
                      >
                        <span className="font-semibold">{g.fullName}</span>
                        <span className="text-[#C9A35D]">{g.loyaltyTier}</span>
                      </button>
                    ))}
                    {searchResults.matchedRes.length === 0 &&
                      searchResults.matchedRooms.length === 0 &&
                      searchResults.matchedGuests.length === 0 && (
                        <p className="text-slate-500 py-2 text-center">No matching reservations, rooms, or guests.</p>
                      )}
                  </div>
                )}
              </div>

              {/* Date Horizon */}
              <select
                value={dateHorizon}
                onChange={(e) => setDateHorizon(e.target.value as DateHorizon)}
                aria-label="Date Horizon"
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium"
              >
                <option value="Today">Today</option>
                <option value="Yesterday">Yesterday</option>
                <option value="This Week">This Week</option>
                <option value="This Month">This Month</option>
                <option value="YTD">YTD</option>
              </select>

              {/* Quick Create Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setQuickCreateOpen((v) => !v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
                >
                  <PlusIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Quick Create</span>
                </button>
                {quickCreateOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-1.5 z-50 text-xs">
                    {[
                      { label: 'New Reservation', tab: 'Bookings' as CommandTab },
                      { label: 'Assign / Inspect Room', tab: 'Rooms' as CommandTab },
                      { label: 'Adjust Dynamic Rates', tab: 'Rates' as CommandTab },
                      { label: 'Post POS / Payment', tab: 'Payments' as CommandTab },
                      { label: 'Edit Onboarding Wizard', tab: null },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setQuickCreateOpen(false);
                          if (opt.tab) {
                            setOperatingView('command');
                            setActiveTab(opt.tab);
                            if (opt.label === 'New Reservation') {
                              setCreateBookingSignal((n) => n + 1);
                            }
                          } else {
                            onEditListingWizard();
                          }
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Notifications */}
              <button
                type="button"
                onClick={() => setAlertsDrawerOpen(true)}
                className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                aria-label="Operational Alerts"
              >
                <BellIcon className="w-4 h-4" />
                {openAlertsCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 rounded-full bg-[#C9A35D] text-[#0B1628] text-[10px] font-mono font-bold flex items-center justify-center">
                    {openAlertsCount}
                  </span>
                )}
              </button>

              {/* Help Drawer */}
              <button
                type="button"
                onClick={() => setHelpDrawerOpen(true)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                aria-label="Command Centre Help"
              >
                <QuestionMarkCircleIcon className="w-4 h-4" />
              </button>

              {/* AI Hotel Copilot Drawer Button */}
              <button
                type="button"
                onClick={() => setCopilotDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                <SparklesIcon className="w-4 h-4 text-[#C9A35D]" />
                <span className="hidden md:inline">AI Copilot</span>
              </button>
            </div>
          </div>
        </header>

        {/* Active Workspace Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Sub-header Navigation Context */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#C9A35D]">
                {activeProperty.name} · {activeProperty.city}, {activeProperty.country}
              </p>
              <h1 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 dark:text-white mt-0.5">
                {operatingView === 'command'
                  ? activeTab
                  : operatingView === 'operations'
                  ? 'Operations Centre'
                  : 'Guest Experience Portal'}
              </h1>
            </div>

            {operatingView === 'command' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (currentIdx > 0) setActiveTab(SIDEBAR_MODULES[currentIdx - 1].id);
                  }}
                  disabled={currentIdx <= 0}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold disabled:opacity-40"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (currentIdx < SIDEBAR_MODULES.length - 1) {
                      setActiveTab(SIDEBAR_MODULES[currentIdx + 1].id);
                    } else {
                      setActiveTab('Overview');
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
                >
                  {currentIdx < SIDEBAR_MODULES.length - 1 ? 'Next Module' : 'Return to Overview'}
                </button>
              </div>
            )}
          </div>

          {/* Render Active Experience & Module */}
          {operatingView !== 'command' ? (
            <GuestPortalAndOpsView
              experience={operatingView}
              state={osState}
              activeProperty={activeProperty}
              onCheckInReservation={handleCheckInReservation}
              onCheckOutReservation={handleCheckOutReservation}
              onUpdateRoomStatus={(roomId, status) => {
                setOsState((prev) => ({
                  ...prev,
                  rooms: prev.rooms.map((rm) => (rm.id === roomId ? { ...rm, status } : rm)),
                  auditLogs: appendAudit(prev, 'Rooms', `Updated room status to ${status}`),
                }));
                onToast(`Room status updated to ${status}.`, 'success');
              }}
              onUpdateHousekeeping={(taskId, status) => {
                setOsState((prev) => ({
                  ...prev,
                  housekeepingTasks: prev.housekeepingTasks.map((hk) =>
                    hk.id === taskId ? { ...hk, status } : hk
                  ),
                }));
              }}
              onToggleSmartRoom={(roomId, patch) => {
                setOsState((prev) => ({
                  ...prev,
                  rooms: prev.rooms.map((rm) =>
                    rm.id === roomId ? { ...rm, smartRoom: { ...rm.smartRoom, ...patch } } : rm
                  ),
                }));
              }}
              onUpdateMaintenanceStatus={(ticketId, status) => {
                setOsState((prev) => ({
                  ...prev,
                  maintenanceTickets: prev.maintenanceTickets.map((t) =>
                    t.id === ticketId ? { ...t, status } : t
                  ),
                }));
                onToast(`Ticket status changed to ${status}.`, 'success');
              }}
              onPostPosCharge={(charge) => {
                setOsState((prev) => ({
                  ...prev,
                  posCharges: [
                    {
                      ...charge,
                      id: `pos_${Date.now()}`,
                      timestamp: formatIsoDateOffset(0),
                      postedToFolio: true,
                    },
                    ...prev.posCharges,
                  ],
                  reservations: prev.reservations.map((r) =>
                    r.reference === charge.bookingRef
                      ? {
                          ...r,
                          extrasTotal: r.extrasTotal + charge.amount,
                          totalAmount: r.totalAmount + charge.amount,
                        }
                      : r
                  ),
                  auditLogs: appendAudit(
                    prev,
                    'POS Folio',
                    `Posted ${charge.department} (${charge.amount}) to ${charge.bookingRef}`
                  ),
                }));
                onToast(`Posted ${charge.department} charge to folio ${charge.bookingRef}.`, 'success');
              }}
              onUpdateGuestDigitalCheckIn={(guestId, done) => {
                setOsState((prev) => ({
                  ...prev,
                  guests: prev.guests.map((g) => (g.id === guestId ? { ...g, digitalCheckInDone: done } : g)),
                }));
              }}
              onToast={onToast}
            />
          ) : activeTab === 'Overview' || activeTab === 'Analytics' ? (
            <OverviewAndAnalyticsModule
              mode={activeTab}
              state={osState}
              activeProperty={activeProperty}
              dateHorizon={dateHorizon}
              onDateHorizonChange={setDateHorizon}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onQuickAction={(action) => {
                if (action === 'create-booking') {
                  setActiveTab('Bookings');
                  setCreateBookingSignal((n) => n + 1);
                } else if (action === 'check-in' || action === 'check-out') {
                  setActiveTab('Bookings');
                } else if (action === 'add-guest') {
                  setActiveTab('Guests');
                } else if (action === 'block-room' || action === 'maintenance') {
                  setActiveTab('Rooms');
                } else if (action === 'invoice') {
                  setActiveTab('Payments');
                } else if (action === 'message') {
                  setActiveTab('Messages');
                }
              }}
              onCheckInReservation={handleCheckInReservation}
              onCheckOutReservation={handleCheckOutReservation}
              onApplyCopilot={(id) => {
                setOsState((prev) => ({
                  ...prev,
                  copilotItems: prev.copilotItems.map((c) => (c.id === id ? { ...c, status: 'applied' } : c)),
                  auditLogs: appendAudit(prev, 'Revenue Copilot', `Applied pricing/occupancy recommendation ${id}`),
                }));
                onToast('AI Copilot recommendation applied.', 'success');
              }}
              onDismissCopilot={(id) => {
                setOsState((prev) => ({
                  ...prev,
                  copilotItems: prev.copilotItems.map((c) => (c.id === id ? { ...c, status: 'dismissed' } : c)),
                }));
              }}
              onToast={onToast}
            />
          ) : activeTab === 'Bookings' || activeTab === 'Calendar' ? (
            <BookingsAndCalendarModule
              mode={activeTab}
              activeProperty={activeProperty}
              allProperties={osState.properties}
              rooms={propRooms}
              reservations={propReservations}
              openCreateSignal={createBookingSignal}
              onCreateReservation={(payload) => {
                const refNum = `AFR-${Math.floor(2610 + Math.random() * 7000)}`;
                const created: HotelReservation = {
                  ...payload,
                  id: `res_${Date.now()}`,
                  reference: refNum,
                  history: [{ timestamp: formatIsoDateOffset(0), actor: 'Command Centre', action: 'Reservation created' }],
                };
                setOsState((prev) => ({
                  ...prev,
                  reservations: [created, ...prev.reservations],
                  auditLogs: appendAudit(prev, 'Bookings', `Created booking ${refNum} for ${payload.guestName}`),
                }));
                onToast(`Reservation ${refNum} created.`, 'success');
              }}
              onUpdateReservation={(id, patch, logSummary) => {
                setOsState((prev) => ({
                  ...prev,
                  reservations: prev.reservations.map((r) =>
                    r.id === id
                      ? {
                          ...r,
                          ...patch,
                          history: [
                            { timestamp: formatIsoDateOffset(0), actor: 'Command Centre', action: logSummary },
                            ...r.history,
                          ],
                        }
                      : r
                  ),
                  auditLogs: appendAudit(prev, 'Bookings', logSummary),
                }));
                onToast(logSummary, 'success');
              }}
              onDuplicateReservation={(id) => {
                setOsState((prev) => {
                  const src = prev.reservations.find((r) => r.id === id);
                  if (!src) return prev;
                  const refNum = `AFR-${Math.floor(2610 + Math.random() * 7000)}`;
                  const clone: HotelReservation = {
                    ...src,
                    id: `res_${Date.now()}`,
                    reference: refNum,
                    status: 'Pending',
                    isFlaggedDuplicate: true,
                    history: [
                      { timestamp: formatIsoDateOffset(0), actor: 'Command Centre', action: `Cloned from ${src.reference}` },
                    ],
                  };
                  return {
                    ...prev,
                    reservations: [clone, ...prev.reservations],
                    auditLogs: appendAudit(prev, 'Bookings', `Duplicated reservation ${src.reference} -> ${refNum}`),
                  };
                });
                onToast('Reservation duplicated as Pending.', 'info');
              }}
              onBlockRoomPeriod={(roomId, kind) => {
                setOsState((prev) => ({
                  ...prev,
                  rooms: prev.rooms.map((rm) => (rm.id === roomId ? { ...rm, status: kind } : rm)),
                  auditLogs: appendAudit(prev, 'Calendar', `Set unit status to ${kind}`),
                }));
                onToast(`Room status updated to ${kind}.`, 'success');
              }}
              onToast={onToast}
            />
          ) : activeTab === 'Rooms' || activeTab === 'Rates' ? (
            <RoomsAndRatesModule
              mode={activeTab}
              activeProperty={activeProperty}
              rooms={propRooms}
              ratePlans={propRatePlans}
              housekeepingTasks={propHousekeeping}
              maintenanceTickets={propMaintenance}
              onCreateRoom={(room) => {
                setOsState((prev) => ({
                  ...prev,
                  rooms: [...prev.rooms, { ...room, id: `room_${Date.now()}` }],
                  auditLogs: appendAudit(prev, 'Rooms', `Added Room ${room.roomNumber} (${room.category})`),
                }));
                onToast(`Room ${room.roomNumber} added to inventory.`, 'success');
              }}
              onUpdateRoomStatus={(roomId, status) => {
                setOsState((prev) => ({
                  ...prev,
                  rooms: prev.rooms.map((rm) => (rm.id === roomId ? { ...rm, status } : rm)),
                  auditLogs: appendAudit(prev, 'Rooms', `Room status changed to ${status}`),
                }));
                onToast(`Room status updated to ${status}.`, 'success');
              }}
              onToggleSmartRoom={(roomId, patch) => {
                setOsState((prev) => ({
                  ...prev,
                  rooms: prev.rooms.map((rm) =>
                    rm.id === roomId ? { ...rm, smartRoom: { ...rm.smartRoom, ...patch } } : rm
                  ),
                }));
              }}
              onUpdateHousekeeping={(taskId, status) => {
                setOsState((prev) => ({
                  ...prev,
                  housekeepingTasks: prev.housekeepingTasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
                }));
                onToast(`Housekeeping task marked ${status}.`, 'success');
              }}
              onCreateMaintenanceTicket={(ticket) => {
                setOsState((prev) => ({
                  ...prev,
                  maintenanceTickets: [
                    { ...ticket, id: `mnt_${Date.now()}`, createdAt: formatIsoDateOffset(0) },
                    ...prev.maintenanceTickets,
                  ],
                  auditLogs: appendAudit(prev, 'Maintenance', `Logged ticket for ${ticket.locationLabel}`),
                }));
                onToast('Maintenance work order created.', 'success');
              }}
              onUpdateMaintenanceStatus={(ticketId, status) => {
                setOsState((prev) => ({
                  ...prev,
                  maintenanceTickets: prev.maintenanceTickets.map((t) =>
                    t.id === ticketId ? { ...t, status } : t
                  ),
                }));
                onToast(`Work order marked ${status}.`, 'success');
              }}
              onCreateRatePlan={(plan) => {
                setOsState((prev) => ({
                  ...prev,
                  ratePlans: [...prev.ratePlans, { ...plan, id: `rp_${Date.now()}` }],
                  auditLogs: appendAudit(prev, 'Rates', `Created rate plan "${plan.name}"`),
                }));
                onToast(`Rate plan "${plan.name}" created.`, 'success');
              }}
              onUpdateRatePlan={(planId, patch) => {
                setOsState((prev) => ({
                  ...prev,
                  ratePlans: prev.ratePlans.map((rp) => (rp.id === planId ? { ...rp, ...patch } : rp)),
                }));
              }}
              onSyncOtaRates={() => {
                setOsState((prev) => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    integrations: prev.settings.integrations.map((intg) =>
                      intg.category === 'OTA' && intg.connected ? { ...intg, lastSync: 'Just now' } : intg
                    ),
                  },
                  auditLogs: appendAudit(prev, 'Channel Manager', 'Pushed dynamic rates & availability across all connected OTAs'),
                }));
                onToast('Rates & room inventory synced to Booking.com, Expedia & AfriEstate.', 'success');
              }}
              onToast={onToast}
            />
          ) : activeTab === 'Guests' || activeTab === 'Messages' || activeTab === 'Reviews' ? (
            <GuestsMessagesReviewsModule
              mode={activeTab}
              activeProperty={activeProperty}
              guests={osState.guests}
              reservations={propReservations}
              conversations={osState.conversations}
              reviews={osState.reviews}
              autoMessages={osState.settings.autoMessages}
              onAddGuest={(guest) => {
                setOsState((prev) => ({
                  ...prev,
                  guests: [{ ...guest, id: `gst_${Date.now()}` }, ...prev.guests],
                  auditLogs: appendAudit(prev, 'Guests', `Added CRM profile for ${guest.fullName}`),
                }));
                onToast(`Added ${guest.fullName} to Guest CRM.`, 'success');
              }}
              onUpdateGuest={(guestId, patch) => {
                setOsState((prev) => ({
                  ...prev,
                  guests: prev.guests.map((g) => (g.id === guestId ? { ...g, ...patch } : g)),
                }));
                onToast('Guest profile updated.', 'success');
              }}
              onSendMessage={(conversationId, text, internalNote) => {
                setOsState((prev) => ({
                  ...prev,
                  conversations: prev.conversations.map((c) => {
                    if (c.id !== conversationId) return c;
                    return {
                      ...c,
                      unread: false,
                      internalNotes: internalNote
                        ? `${c.internalNotes ? c.internalNotes + ' | ' : ''}${internalNote}`
                        : c.internalNotes,
                      messages: text
                        ? [
                            ...c.messages,
                            {
                              id: `msg_${Date.now()}`,
                              sender: 'staff',
                              senderName: activeProperty.managerName || 'Concierge Desk',
                              text,
                              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                            },
                          ]
                        : c.messages,
                    };
                  }),
                  auditLogs: appendAudit(prev, 'Messages', `Sent guest reply on conversation ${conversationId}`),
                }));
                onToast('Guest message dispatched.', 'success');
              }}
              onUpdateConversation={(conversationId, patch) => {
                setOsState((prev) => ({
                  ...prev,
                  conversations: prev.conversations.map((c) =>
                    c.id === conversationId ? { ...c, ...patch } : c
                  ),
                }));
              }}
              onToggleAutoMessage={(key) => {
                setOsState((prev) => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    autoMessages: {
                      ...prev.settings.autoMessages,
                      [key]: !prev.settings.autoMessages[key],
                    },
                  },
                }));
              }}
              onReplyReview={(reviewId, reply) => {
                setOsState((prev) => ({
                  ...prev,
                  reviews: prev.reviews.map((r) => (r.id === reviewId ? { ...r, reply } : r)),
                  auditLogs: appendAudit(prev, 'Reviews', `Published management reply to review ${reviewId}`),
                }));
                onToast('Review reply published.', 'success');
              }}
              onEscalateReview={(reviewId) => {
                setOsState((prev) => ({
                  ...prev,
                  reviews: prev.reviews.map((r) =>
                    r.id === reviewId ? { ...r, escalated: !r.escalated, assignedManager: 'General Manager' } : r
                  ),
                }));
                onToast('Escalation flag updated.', 'info');
              }}
              onToast={onToast}
            />
          ) : (
            <OperationsAndAdminModules
              mode={activeTab}
              state={osState}
              activeProperty={activeProperty}
              onAddCampaign={(campaign) => {
                setOsState((prev) => ({
                  ...prev,
                  campaigns: [{ ...campaign, id: `cmpg_${Date.now()}` }, ...prev.campaigns],
                  auditLogs: appendAudit(prev, 'Marketing', `Launched campaign "${campaign.name}"`),
                }));
                onToast(`Campaign "${campaign.name}" launched.`, 'success');
              }}
              onToggleCampaignStatus={(campaignId) => {
                setOsState((prev) => ({
                  ...prev,
                  campaigns: prev.campaigns.map((c) =>
                    c.id === campaignId ? { ...c, status: c.status === 'Active' ? 'Draft' : 'Active' } : c
                  ),
                }));
              }}
              onRecordPayment={(payment) => {
                const invNum = `${osState.settings.invoicePrefix}-${Math.floor(2700 + Math.random() * 6000)}`;
                setOsState((prev) => ({
                  ...prev,
                  payments: [
                    {
                      ...payment,
                      id: `pay_${Date.now()}`,
                      timestamp: formatIsoDateOffset(0),
                      invoiceNumber: invNum,
                    },
                    ...prev.payments,
                  ],
                  reservations: prev.reservations.map((r) => {
                    if (r.reference !== payment.bookingRef) return r;
                    const delta = payment.kind === 'Refund' || payment.kind === 'Reversal' ? -payment.amount : payment.amount;
                    const newPaid = Math.max(0, r.paidAmount + delta);
                    return {
                      ...r,
                      paidAmount: newPaid,
                      paymentStatus: newPaid >= r.totalAmount ? 'Paid' : newPaid > 0 ? 'Partial' : 'Awaiting Payment',
                    };
                  }),
                  auditLogs: appendAudit(prev, 'Payments', `Recorded ${payment.kind} ${payment.amount} (${invNum})`),
                }));
                onToast(`Recorded ${payment.kind} (${invNum}).`, 'success');
              }}
              onPostPosCharge={(charge) => {
                setOsState((prev) => ({
                  ...prev,
                  posCharges: [
                    {
                      ...charge,
                      id: `pos_${Date.now()}`,
                      timestamp: formatIsoDateOffset(0),
                      postedToFolio: true,
                    },
                    ...prev.posCharges,
                  ],
                  reservations: prev.reservations.map((r) =>
                    r.reference === charge.bookingRef
                      ? {
                          ...r,
                          extrasTotal: r.extrasTotal + charge.amount,
                          totalAmount: r.totalAmount + charge.amount,
                        }
                      : r
                  ),
                  auditLogs: appendAudit(prev, 'POS Folio', `Added ${charge.department} (${charge.amount}) to ${charge.bookingRef}`),
                }));
                onToast(`POS charge added to ${charge.bookingRef}.`, 'success');
              }}
              onAddEventBooking={(event) => {
                setOsState((prev) => ({
                  ...prev,
                  events: [{ ...event, id: `evt_${Date.now()}` }, ...prev.events],
                  auditLogs: appendAudit(prev, 'Events', `Booked hall for "${event.title}"`),
                }));
                onToast(`Booked "${event.title}".`, 'success');
              }}
              onRequestProcurementPo={(itemId) => {
                setOsState((prev) => ({
                  ...prev,
                  procurement: prev.procurement.map((p) =>
                    p.id === itemId ? { ...p, status: 'PO Requested', stockLevel: p.parLevel } : p
                  ),
                  auditLogs: appendAudit(prev, 'Procurement', `Dispatched supplier PO for item ${itemId}`),
                }));
                onToast('Supplier restock Purchase Order requested.', 'success');
              }}
              onSwitchProperty={(propertyId) => {
                setOsState((prev) => ({ ...prev, activePropertyId: propertyId }));
                onToast('Switched active property workspace.', 'info');
              }}
              onAddProperty={handleAddProperty}
              onAddStaff={(staff) => {
                setOsState((prev) => ({
                  ...prev,
                  staff: [...prev.staff, { ...staff, id: `stf_${Date.now()}` }],
                  auditLogs: appendAudit(prev, 'Team', `Added ${staff.name} (${staff.role})`),
                }));
                onToast(`Added ${staff.name} to roster.`, 'success');
              }}
              onToggleStaffAttendance={(staffId) => {
                setOsState((prev) => ({
                  ...prev,
                  staff: prev.staff.map((st) =>
                    st.id === staffId
                      ? { ...st, attendance: st.attendance === 'Clocked In' ? 'Off Duty' : 'Clocked In' }
                      : st
                  ),
                }));
              }}
              onUpdateSettings={(patch) => {
                setOsState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, ...patch },
                }));
              }}
              onToggleIntegration={(integrationId) => {
                setOsState((prev) => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    integrations: prev.settings.integrations.map((intg) =>
                      intg.id === integrationId
                        ? { ...intg, connected: !intg.connected, lastSync: !intg.connected ? 'Just now' : 'Disconnected' }
                        : intg
                    ),
                  },
                }));
                onToast('Integration connection state updated.', 'info');
              }}
              onToggleNotification={(key) => {
                setOsState((prev) => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    notifications: {
                      ...prev.settings.notifications,
                      [key]: !prev.settings.notifications[key],
                    },
                  },
                }));
              }}
              onToast={onToast}
            />
          )}
        </main>
      </div>

      {/* Operational Alerts Drawer */}
      {alertsDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full border-l border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-base font-bold">Live Command Alerts</h3>
                <button type="button" onClick={() => setAlertsDrawerOpen(false)}>
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
              {propMaintenance
                .filter((m) => m.status !== 'Resolved')
                .map((m) => (
                  <div
                    key={m.id}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                  >
                    <p className="font-bold text-rose-600 dark:text-rose-400">
                      Engineering ({m.priority}) · {m.locationLabel}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">{m.description}</p>
                  </div>
                ))}
              {osState.copilotItems
                .filter((c) => c.propertyId === activeProperty.id && c.status === 'active')
                .map((c) => (
                  <div
                    key={c.id}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1"
                  >
                    <p className="font-bold text-[#C9A35D]">{c.category} Advisory</p>
                    <p className="text-slate-700 dark:text-slate-200">{c.message}</p>
                    <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">{c.impact}</p>
                  </div>
                ))}
            </div>
            <button
              type="button"
              onClick={() => setAlertsDrawerOpen(false)}
              className="w-full py-2.5 rounded-lg bg-[#0B1628] text-white text-xs font-semibold"
            >
              Close Alerts
            </button>
          </div>
        </div>
      )}

      {/* Help Drawer */}
      {helpDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full border-l border-slate-200 dark:border-slate-800 p-6 space-y-4 overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold">Hospitality Operating System Guide</h3>
              <button type="button" onClick={() => setHelpDrawerOpen(false)}>
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                <strong>3 Operating Modes:</strong> Switch seamlessly between <em>Command Centre</em> (GM &amp; Revenue
                management across 14 modules), <em>Operations</em> (Front Desk arrivals, Housekeeping &amp; Engineering),
                and <em>Guest Portal</em> (Digital Check-in, BLE Mobile Key &amp; In-Stay Folio).
              </p>
              <p>
                <strong>Overbooking Guard:</strong> Every room allocation on the Calendar &amp; Reservations workspace checks
                unit overlap and maintenance blocks before confirming dates.
              </p>
              <p>
                <strong>Exports:</strong> Financial P&amp;L, Payment Ledgers, Guest Folios, and Full OS State JSON backups
                export directly from Analytics, Bookings, Payments, and Settings.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* AI Hotel Copilot Chat Drawer */}
      {copilotDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50">
          <div className="w-full max-w-md bg-[#0B1628] text-white h-full border-l border-white/10 p-6 flex flex-col justify-between">
            <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <SparklesIcon className="w-5 h-5 text-[#C9A35D]" />
                  <h3 className="text-base font-bold">AI Hospitality Copilot</h3>
                </div>
                <button type="button" onClick={() => setCopilotDrawerOpen(false)}>
                  <XMarkIcon className="w-5 h-5 text-slate-400 hover:text-white" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {copilotChat.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#C9A35D] text-[#0B1628] font-medium ml-6'
                        : 'bg-white/10 text-slate-100 mr-4'
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  'How do we lift weekend RevPAR?',
                  'Summarize today arrival readiness',
                  'Recommend upsell offers for VIPs',
                ].map((quick) => (
                  <button
                    key={quick}
                    type="button"
                    onClick={() => setCopilotPrompt(quick)}
                    className="px-2 py-1 rounded bg-white/10 hover:bg-white/15 text-[11px] text-slate-200"
                  >
                    {quick}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={copilotPrompt}
                  onChange={(e) => setCopilotPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') askCopilot();
                  }}
                  placeholder="Ask Copilot about ADR, arrivals, guests..."
                  className="flex-1 px-3 py-2 rounded-lg bg-[#1E293B] border border-white/10 text-xs text-white"
                />
                <button
                  type="button"
                  disabled={copilotBusy}
                  onClick={askCopilot}
                  className="px-3.5 py-2 rounded-lg bg-[#C9A35D] text-[#0B1628] font-semibold text-xs disabled:opacity-50"
                >
                  <PaperAirplaneIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelCommandCentre;
