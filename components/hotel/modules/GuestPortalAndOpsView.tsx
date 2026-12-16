import React, { useMemo, useState } from 'react';
import {
  CheckCircleIcon,
  DevicePhoneMobileIcon,
  KeyIcon,
  ShoppingBagIcon,
  SparklesIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';
import type {
  HotelOperatingSystemState,
  HotelPosCharge,
  HotelPropertyAsset,
  HotelRoomUnit,
  RoomOperationalStatus,
} from '../hotelCommandTypes';
import { formatIsoDateOffset } from '../hotelCommandStorage';

interface GuestPortalAndOpsViewProps {
  experience: 'operations' | 'guest-portal';
  state: HotelOperatingSystemState;
  activeProperty: HotelPropertyAsset;
  onCheckInReservation: (reservationId: string) => void;
  onCheckOutReservation: (reservationId: string) => void;
  onUpdateRoomStatus: (roomId: string, status: RoomOperationalStatus) => void;
  onUpdateHousekeeping: (taskId: string, status: 'Pending' | 'In Progress' | 'Awaiting Inspection' | 'Approved') => void;
  onToggleSmartRoom: (roomId: string, patch: Partial<HotelRoomUnit['smartRoom']>) => void;
  onUpdateMaintenanceStatus: (ticketId: string, status: 'Open' | 'In Progress' | 'Resolved' | 'Preventative Scheduled') => void;
  onPostPosCharge: (charge: Omit<HotelPosCharge, 'id' | 'timestamp' | 'postedToFolio'>) => void;
  onUpdateGuestDigitalCheckIn: (guestId: string, done: boolean) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const GuestPortalAndOpsView: React.FC<GuestPortalAndOpsViewProps> = ({
  experience,
  state,
  activeProperty,
  onCheckInReservation,
  onCheckOutReservation,
  onUpdateRoomStatus,
  onUpdateHousekeeping,
  onToggleSmartRoom,
  onUpdateMaintenanceStatus,
  onPostPosCharge,
  onUpdateGuestDigitalCheckIn,
  onToast,
}) => {
  const today = formatIsoDateOffset(0);
  const propRooms = useMemo(
    () => state.rooms.filter((r) => r.propertyId === activeProperty.id),
    [state.rooms, activeProperty.id]
  );
  const propReservations = useMemo(
    () => state.reservations.filter((r) => r.propertyId === activeProperty.id),
    [state.reservations, activeProperty.id]
  );
  const propHousekeeping = useMemo(
    () => state.housekeepingTasks.filter((h) => h.propertyId === activeProperty.id),
    [state.housekeepingTasks, activeProperty.id]
  );
  const propMaintenance = useMemo(
    () => state.maintenanceTickets.filter((m) => m.propertyId === activeProperty.id),
    [state.maintenanceTickets, activeProperty.id]
  );

  // Guest Experience interactive state
  const [selectedPortalResId, setSelectedPortalResId] = useState<string>(
    propReservations.find((r) => r.status === 'Checked in' || r.status === 'Confirmed')?.id ||
      propReservations[0]?.id ||
      ''
  );
  const [customRequestNote, setCustomRequestNote] = useState('');

  if (experience === 'operations') {
    const todayArrivals = propReservations.filter(
      (r) => r.checkInDate === today && r.status !== 'Cancelled'
    );
    const todayDepartures = propReservations.filter(
      (r) => r.checkOutDate === today && r.status !== 'Cancelled'
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#C9A35D]">
              Operations Centre · Front Desk, Housekeeping & Engineering
            </p>
            <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white mt-0.5">
              Live Floor Dispatch & Turnaround Console
            </h2>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-mono tabular-nums">
            <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              Arrivals Today: {todayArrivals.length}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              Departures Today: {todayDepartures.length}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              Dirty Rooms: {propRooms.filter((r) => r.status === 'Dirty').length}
            </span>
          </div>
        </div>

        {/* Front Desk Arrivals & Departures */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Front Desk Arrival Queue</h3>
            {todayArrivals.length === 0 ? (
              <p className="text-xs text-slate-500">All scheduled arrivals processed.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {todayArrivals.map((res) => (
                  <div key={res.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {res.guestName} · <span className="font-mono">{res.reference}</span>
                      </p>
                      <p className="text-slate-500">
                        {res.roomCategory} · Rm {res.assignedRoomNumber || 'TBA'} · {res.specialRequests || 'Standard arrival'}
                      </p>
                    </div>
                    {res.status !== 'Checked in' ? (
                      <button
                        type="button"
                        onClick={() => onCheckInReservation(res.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] font-semibold shrink-0"
                      >
                        Check In
                      </button>
                    ) : (
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Checked In</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Departures & Express Check-Out</h3>
            {todayDepartures.length === 0 ? (
              <p className="text-xs text-slate-500">No departures remaining for {today}.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {todayDepartures.map((res) => (
                  <div key={res.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {res.guestName} · Rm {res.assignedRoomNumber || 'TBA'}
                      </p>
                      <p className="text-slate-500">
                        Balance: {activeProperty.baseCurrency}{' '}
                        {Math.max(0, res.totalAmount - res.paidAmount).toLocaleString()}
                      </p>
                    </div>
                    {res.status !== 'Checked out' ? (
                      <button
                        type="button"
                        onClick={() => onCheckOutReservation(res.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
                      >
                        Check Out & Mark Dirty
                      </button>
                    ) : (
                      <span className="text-slate-500 font-semibold">Departed</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Housekeeping + Engineering Dispatch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Housekeeping Room Turnaround Board</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {propHousekeeping.map((hk) => (
                <div
                  key={hk.id}
                  className="p-3.5 rounded-lg bg-[#F6F7F9] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sm">Room {hk.roomNumber}</span>
                    <span className="font-semibold text-[#C9A35D]">{hk.status}</span>
                  </div>
                  <p className="text-slate-500">
                    {hk.taskType} · {hk.assignee} · Due {hk.dueTime}
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateHousekeeping(hk.id, 'In Progress');
                        onUpdateRoomStatus(hk.roomId, 'Cleaning in progress');
                      }}
                      className="flex-1 py-1 rounded border border-slate-200 dark:border-slate-700 font-medium"
                    >
                      Start Clean
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateHousekeeping(hk.id, 'Approved');
                        onUpdateRoomStatus(hk.roomId, 'Inspected');
                      }}
                      className="flex-1 py-1 rounded bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] font-semibold"
                    >
                      Inspect Ready
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <WrenchScrewdriverIcon className="w-4 h-4 text-[#C9A35D]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Maintenance Work Orders</h3>
            </div>
            <div className="space-y-2.5">
              {propMaintenance.map((tk) => (
                <div
                  key={tk.id}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{tk.locationLabel} · {tk.category}</span>
                    <span className="font-mono text-slate-500">{tk.priority}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{tk.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Tech: {tk.technician}</span>
                    {tk.status !== 'Resolved' ? (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateMaintenanceStatus(tk.id, 'Resolved');
                          if (tk.roomId) onUpdateRoomStatus(tk.roomId, 'Clean');
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-700 text-white font-semibold"
                      >
                        Mark Resolved
                      </button>
                    ) : (
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Resolved</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // EXPERIENCE 3: GUEST EXPERIENCE PORTAL (DIGITAL CHECK-IN, KEY, POS, FOLIO)
  // =========================================================================
  const portalRes = propReservations.find((r) => r.id === selectedPortalResId) || propReservations[0];
  const portalGuest = portalRes
    ? state.guests.find((g) => g.id === portalRes.guestId || g.fullName === portalRes.guestName)
    : undefined;
  const portalRoom = portalRes?.assignedRoomId
    ? propRooms.find((rm) => rm.id === portalRes.assignedRoomId)
    : undefined;
  const portalCharges = portalRes
    ? state.posCharges.filter((c) => c.propertyId === activeProperty.id && c.bookingRef === portalRes.reference)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C9A35D]">
            Guest Experience Centre · Live Concierge & Mobile Key
          </p>
          <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white mt-0.5">
            In-Stay Digital Guest Companion
          </h2>
        </div>
        <select
          value={portalRes?.id || ''}
          onChange={(e) => setSelectedPortalResId(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
        >
          {propReservations.map((r) => (
            <option key={r.id} value={r.id}>
              Preview as Guest: {r.guestName} ({r.reference})
            </option>
          ))}
        </select>
      </div>

      {portalRes ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Guest Welcome Card & Mobile Key */}
          <div className="lg:col-span-5 bg-[#0B1628] text-white rounded-xl p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#C9A35D]">{activeProperty.name}</p>
                <h3 className="text-xl font-bold font-heading mt-1">Welcome, {portalRes.guestName}</h3>
                <p className="text-xs text-slate-300 mt-1">
                  {portalRes.roomCategory} · Room {portalRes.assignedRoomNumber || 'Assigning'} · Ref{' '}
                  <span className="font-mono">{portalRes.reference}</span>
                </p>
              </div>
              <DevicePhoneMobileIcon className="w-6 h-6 text-[#C9A35D]" />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-white/5 border border-white/10 rounded-xl p-4">
              <div>
                <p className="text-slate-400">Check-In</p>
                <p className="font-mono font-semibold mt-0.5">{portalRes.checkInDate}</p>
              </div>
              <div>
                <p className="text-slate-400">Check-Out</p>
                <p className="font-mono font-semibold mt-0.5">{portalRes.checkOutDate}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  if (portalGuest) onUpdateGuestDigitalCheckIn(portalGuest.id, true);
                  if (portalRes.status === 'Confirmed') onCheckInReservation(portalRes.id);
                  onToast('Digital registration & ID verification completed.', 'success');
                }}
                className="w-full py-2.5 rounded-lg bg-[#C9A35D] text-[#0B1628] text-xs font-bold flex items-center justify-center gap-2"
              >
                <CheckCircleIcon className="w-4 h-4" />
                <span>
                  {portalGuest?.digitalCheckInDone ? 'Digital Check-In Verified' : 'Complete 1-Tap Digital Check-In'}
                </span>
              </button>

              {portalRoom && (
                <button
                  type="button"
                  onClick={() => {
                    const unlocked = portalRoom.smartRoom.lockStatus === 'Unlocked';
                    onToggleSmartRoom(portalRoom.id, {
                      lockStatus: unlocked ? 'Digital Key Active' : 'Unlocked',
                    });
                    onToast(
                      unlocked
                        ? `Room ${portalRoom.roomNumber} locked via Mobile Key.`
                        : `Room ${portalRoom.roomNumber} unlocked via BLE Mobile Key.`,
                      'success'
                    );
                  }}
                  className="w-full py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <KeyIcon className="w-4 h-4 text-[#C9A35D]" />
                  <span>
                    Mobile Key ({portalRoom.roomNumber}): {portalRoom.smartRoom.lockStatus}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Room Service, Housekeeping Request & Live Guest Bill */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <ShoppingBagIcon className="w-4 h-4 text-[#C9A35D]" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Instant Room Service & Concierge Ordering (Posts to Folio)
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {[
                  { dept: 'Room Service' as const, label: 'Artisanal Breakfast Tray', price: 320 },
                  { dept: 'Spa' as const, label: '60-Min Deep Tissue Spa', price: 950 },
                  { dept: 'Transfer' as const, label: 'Private Airport Transfer', price: 680 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() =>
                      onPostPosCharge({
                        propertyId: activeProperty.id,
                        bookingRef: portalRes.reference,
                        roomNumber: portalRes.assignedRoomNumber || 'TBA',
                        department: opt.dept,
                        description: `Guest App Order: ${opt.label}`,
                        amount: opt.price,
                      })
                    }
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 text-left hover:bg-slate-50 dark:hover:bg-slate-800 space-y-1"
                  >
                    <p className="font-semibold text-slate-900 dark:text-white">{opt.label}</p>
                    <p className="font-mono text-[#C9A35D] font-bold">
                      + {activeProperty.baseCurrency} {opt.price}
                    </p>
                  </button>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={customRequestNote}
                  onChange={(e) => setCustomRequestNote(e.target.value)}
                  placeholder="Request extra pillows, housekeeping time, or wake-up call..."
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!customRequestNote.trim()) return;
                    onToast(`Guest request sent to housekeeping/concierge: "${customRequestNote.trim()}"`, 'success');
                    setCustomRequestNote('');
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
                >
                  <SparklesIcon className="w-3.5 h-3.5" />
                  <span>Send Request</span>
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Live Guest Folio Summary</h3>
                <span className="font-mono font-bold text-base tabular-nums">
                  {activeProperty.baseCurrency} {portalRes.totalAmount.toLocaleString()}
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <div className="py-2 flex justify-between">
                  <span>
                    Accommodation ({portalRes.nights} nights × {activeProperty.baseCurrency}{' '}
                    {portalRes.nightlyRate.toLocaleString()})
                  </span>
                  <span className="font-mono tabular-nums">
                    {activeProperty.baseCurrency} {(portalRes.nights * portalRes.nightlyRate).toLocaleString()}
                  </span>
                </div>
                {portalCharges.map((chg) => (
                  <div key={chg.id} className="py-2 flex justify-between text-slate-600 dark:text-slate-300">
                    <span>
                      {chg.department}: {chg.description}
                    </span>
                    <span className="font-mono tabular-nums">
                      {activeProperty.baseCurrency} {chg.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
                <div className="py-2 flex justify-between font-bold text-slate-900 dark:text-white">
                  <span>Outstanding Balance Due</span>
                  <span className="font-mono tabular-nums">
                    {activeProperty.baseCurrency} {Math.max(0, portalRes.totalAmount - portalRes.paidAmount).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
          Create a reservation to preview the live Guest Experience Centre.
        </div>
      )}
    </div>
  );
};

export default GuestPortalAndOpsView;
