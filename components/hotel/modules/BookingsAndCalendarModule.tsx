import React, { useEffect, useMemo, useState } from 'react';
import type {
  BookingChannel,
  BookingStatus,
  HotelPropertyAsset,
  HotelReservation,
  HotelRoomUnit,
  RoomCategoryName,
} from '../hotelCommandTypes';
import { diffNights, downloadTextDocument, formatIsoDateOffset } from '../hotelCommandStorage';

interface BookingsAndCalendarModuleProps {
  mode: 'Bookings' | 'Calendar';
  activeProperty: HotelPropertyAsset;
  allProperties: HotelPropertyAsset[];
  rooms: HotelRoomUnit[];
  reservations: HotelReservation[];
  openCreateSignal?: number;
  onCreateReservation: (payload: Omit<HotelReservation, 'id' | 'reference' | 'history'>) => void;
  onUpdateReservation: (id: string, patch: Partial<HotelReservation>, logSummary: string) => void;
  onDuplicateReservation: (id: string) => void;
  onBlockRoomPeriod: (roomId: string, kind: 'Out of service' | 'Out of order' | 'Available') => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const ALL_STATUSES: BookingStatus[] = [
  'Inquiry',
  'Pending',
  'Awaiting payment',
  'Confirmed',
  'Checked in',
  'Checked out',
  'Cancelled',
  'No-show',
  'Refunded',
  'On hold',
];

const ALL_CHANNELS: BookingChannel[] = [
  'Direct Website',
  'AfriEstate',
  'Booking.com',
  'Expedia',
  'Airbnb',
  'Agoda',
  'Travel Agent',
  'Corporate Partner',
  'Walk-in',
  'Telephone',
  'Email',
];

const ROOM_CATEGORIES: RoomCategoryName[] = [
  'Standard',
  'Deluxe',
  'Executive',
  'Superior',
  'Family',
  'Suite',
  'Presidential Suite',
  'Accessible Room',
  'Serviced Apartment',
];

const BookingsAndCalendarModule: React.FC<BookingsAndCalendarModuleProps> = ({
  mode,
  activeProperty,
  allProperties,
  rooms,
  reservations,
  openCreateSignal,
  onCreateReservation,
  onUpdateReservation,
  onDuplicateReservation,
  onBlockRoomPeriod,
  onToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [channelFilter, setChannelFilter] = useState<'All' | BookingChannel>('All');
  const [selectedBooking, setSelectedBooking] = useState<HotelReservation | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Calendar controls
  const [calendarView, setCalendarView] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Annual' | 'Category Matrix' | 'Multi-Property' | 'Arrivals'>('Weekly');
  const [calendarStartOffset, setCalendarStartOffset] = useState(0);
  const [syncLoading, setSyncLoading] = useState(false);
  const [draggedBookingId, setDraggedBookingId] = useState<string | null>(null);

  // New Booking Draft Form
  const [draftGuestName, setDraftGuestName] = useState('');
  const [draftEmail, setDraftEmail] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftNationality, setDraftNationality] = useState('South Africa');
  const [draftChannel, setDraftChannel] = useState<BookingChannel>('Direct Website');
  const [draftCategory, setDraftCategory] = useState<RoomCategoryName>('Deluxe');
  const [draftRoomId, setDraftRoomId] = useState<string>('');
  const [draftBookingType, setDraftBookingType] = useState<HotelReservation['bookingType']>('Standard');
  const [draftCheckIn, setDraftCheckIn] = useState(formatIsoDateOffset(0));
  const [draftCheckOut, setDraftCheckOut] = useState(formatIsoDateOffset(2));
  const [draftAdults, setDraftAdults] = useState(2);
  const [draftChildren, setDraftChildren] = useState(0);
  const [draftMeal, setDraftMeal] = useState<HotelReservation['mealPreference']>('Bed & Breakfast');
  const [draftRate, setDraftRate] = useState(2450);
  const [draftSpecial, setDraftSpecial] = useState('');

  const propRooms = useMemo(
    () => rooms.filter((r) => r.propertyId === activeProperty.id),
    [rooms, activeProperty.id]
  );

  const propBookings = useMemo(
    () => reservations.filter((r) => r.propertyId === activeProperty.id),
    [reservations, activeProperty.id]
  );

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return propBookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (channelFilter !== 'All' && b.channel !== channelFilter) return false;
      if (
        q &&
        !b.guestName.toLowerCase().includes(q) &&
        !b.reference.toLowerCase().includes(q) &&
        !(b.assignedRoomNumber || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [propBookings, searchTerm, statusFilter, channelFilter]);

  const currency = activeProperty.baseCurrency || 'ZAR';
  const fmtMoney = (n: number) => `${currency} ${Math.round(n).toLocaleString()}`;

  const calendarDays = useMemo(() => {
    const span = calendarView === 'Daily' ? 1 : calendarView === 'Monthly' ? 14 : 7;
    return Array.from({ length: span }, (_, i) => formatIsoDateOffset(calendarStartOffset + i));
  }, [calendarView, calendarStartOffset]);

  const hasRoomConflict = (roomId: string, checkIn: string, checkOut: string, excludeId?: string) => {
    return propBookings.some(
      (b) =>
        b.id !== excludeId &&
        b.assignedRoomId === roomId &&
        !['Cancelled', 'No-show', 'Refunded', 'Checked out'].includes(b.status) &&
        b.checkInDate < checkOut &&
        b.checkOutDate > checkIn
    );
  };

  const handleOpenCreateForCell = (room?: HotelRoomUnit, dateIso?: string) => {
    if (room) {
      setDraftCategory(room.category);
      setDraftRoomId(room.id);
      setDraftRate(room.baseRate);
    } else if (propRooms[0]) {
      setDraftRoomId(propRooms[0].id);
      setDraftCategory(propRooms[0].category);
      setDraftRate(propRooms[0].baseRate);
    }
    if (dateIso) {
      setDraftCheckIn(dateIso);
      const next = new Date(dateIso);
      next.setDate(next.getDate() + 2);
      setDraftCheckOut(next.toISOString().split('T')[0]);
    }
    setIsCreateOpen(true);
  };

  useEffect(() => {
    if (openCreateSignal && openCreateSignal > 0) {
      handleOpenCreateForCell();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateSignal]);

  const handleDropBookingToCell = (targetRoom: HotelRoomUnit, targetCheckInIso: string) => {
    if (!draggedBookingId) return;
    const bk = propBookings.find((b) => b.id === draggedBookingId);
    setDraggedBookingId(null);
    if (!bk) return;

    const endObj = new Date(targetCheckInIso);
    endObj.setDate(endObj.getDate() + Math.max(1, bk.nights));
    const nextCheckOutIso = endObj.toISOString().split('T')[0];

    if (hasRoomConflict(targetRoom.id, targetCheckInIso, nextCheckOutIso, bk.id)) {
      onToast(
        `Cannot move ${bk.guestName} to Room ${targetRoom.roomNumber} (${targetCheckInIso}) — overlapping reservation.`,
        'error'
      );
      return;
    }

    onUpdateReservation(
      bk.id,
      {
        assignedRoomId: targetRoom.id,
        assignedRoomNumber: targetRoom.roomNumber,
        roomCategory: targetRoom.category,
        checkInDate: targetCheckInIso,
        checkOutDate: nextCheckOutIso,
      },
      `Moved ${bk.reference} to Room ${targetRoom.roomNumber} (${targetCheckInIso} → ${nextCheckOutIso})`
    );
  };

  const handleSubmitNewBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftGuestName.trim()) {
      onToast('Guest full name is required.', 'error');
      return;
    }
    const nights = diffNights(draftCheckIn, draftCheckOut);
    const chosenRoom = propRooms.find((r) => r.id === draftRoomId);
    if (chosenRoom && hasRoomConflict(chosenRoom.id, draftCheckIn, draftCheckOut)) {
      onToast(`Room ${chosenRoom.roomNumber} is already booked on those dates — overbooking prevented.`, 'error');
      return;
    }
    const totalAmount = nights * draftRate;
    const isDup = propBookings.some(
      (b) => b.guestName.toLowerCase() === draftGuestName.trim().toLowerCase() && b.checkInDate === draftCheckIn
    );

    onCreateReservation({
      propertyId: activeProperty.id,
      guestId: `gst_${Date.now()}`,
      guestName: draftGuestName.trim(),
      guestEmail: draftEmail.trim() || 'guest@example.com',
      guestPhone: draftPhone.trim() || '+27 82 000 0000',
      nationality: draftNationality,
      channel: draftChannel,
      roomCategory: chosenRoom?.category || draftCategory,
      assignedRoomId: chosenRoom?.id,
      assignedRoomNumber: chosenRoom?.roomNumber,
      roomCount: 1,
      bookingType: draftBookingType,
      checkInDate: draftCheckIn,
      checkOutDate: draftCheckOut,
      nights,
      adults: draftAdults,
      children: draftChildren,
      status: draftBookingType === 'Walk-in' ? 'Checked in' : 'Confirmed',
      paymentStatus: 'Awaiting Payment',
      ratePlanName: `${draftBookingType} Rate`,
      nightlyRate: draftRate,
      extrasTotal: 0,
      depositAmount: Math.round(totalAmount * 0.5),
      paidAmount: 0,
      totalAmount,
      specialRequests: draftSpecial,
      mealPreference: draftMeal,
      isFlaggedDuplicate: isDup,
      notes: isDup ? 'System flagged possible duplicate reservation.' : 'Created in Hotel Command Centre.',
    });
    setDraftGuestName('');
    setDraftEmail('');
    setDraftPhone('');
    setDraftSpecial('');
    setIsCreateOpen(false);
    if (isDup) {
      onToast('Reservation created with duplicate-booking warning flag.', 'info');
    } else {
      onToast('Reservation confirmed and synced to live calendar inventory.', 'success');
    }
  };

  const handleDownloadDocument = (
    booking: HotelReservation,
    docType: 'Confirmation' | 'Voucher' | 'Registration Form' | 'Tax Invoice' | 'Payment Receipt' | 'Cancellation Notice'
  ) => {
    const content = [
      `${activeProperty.name.toUpperCase()} — ${docType.toUpperCase()}`,
      `Reservation Reference: ${booking.reference}`,
      `Issued: ${new Date().toISOString()}`,
      `------------------------------------------------------------`,
      `Guest: ${booking.guestName} (${booking.nationality})`,
      `Email / Phone: ${booking.guestEmail} / ${booking.guestPhone}`,
      `Room Category: ${booking.roomCategory} · Assigned Unit: ${booking.assignedRoomNumber || 'TBA'}`,
      `Arrival: ${booking.checkInDate} (${activeProperty.checkInTime}) | Departure: ${booking.checkOutDate} (${activeProperty.checkOutTime})`,
      `Nights: ${booking.nights} · Guests: ${booking.adults} Adults, ${booking.children} Children`,
      `Channel: ${booking.channel} · Status: ${booking.status}`,
      `Meal Plan: ${booking.mealPreference}`,
      `------------------------------------------------------------`,
      `Room Charges: ${fmtMoney(booking.nightlyRate * booking.nights)}`,
      `Extras / Folio: ${fmtMoney(booking.extrasTotal)}`,
      `Total Booking Value: ${fmtMoney(booking.totalAmount)}`,
      `Paid to Date: ${fmtMoney(booking.paidAmount)} (${booking.paymentStatus})`,
      `Balance Due: ${fmtMoney(Math.max(0, booking.totalAmount - booking.paidAmount))}`,
      `Tax Number: ${activeProperty.taxNumber}`,
    ].join('\n');

    downloadTextDocument(`${booking.reference}-${docType.toLowerCase().replace(/\s+/g, '-')}.txt`, content);
    onToast(`Downloaded ${docType} for ${booking.reference}.`, 'success');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        {mode === 'Bookings' ? (
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ref, guest, or room..."
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs w-56"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | BookingStatus)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium"
            >
              <option value="All">All Statuses</option>
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value as 'All' | BookingChannel)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium"
            >
              <option value="All">All Channels</option>
              {ALL_CHANNELS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto max-w-full">
              {(['Daily', 'Weekly', 'Monthly', 'Annual', 'Category Matrix', 'Multi-Property', 'Arrivals'] as const).map((cv) => (
                <button
                  key={cv}
                  type="button"
                  onClick={() => setCalendarView(cv)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    calendarView === cv
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cv}
                </button>
              ))}
            </div>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCalendarStartOffset((o) => o - 7)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => setCalendarStartOffset(0)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setCalendarStartOffset((o) => o + 7)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Next
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {mode === 'Calendar' && (
            <button
              type="button"
              disabled={syncLoading}
              onClick={() => {
                setSyncLoading(true);
                setTimeout(() => {
                  setSyncLoading(false);
                  onToast('Calendar & availability synchronized with Booking.com, Expedia, Airbnb & Direct Engine.', 'success');
                }, 400);
              }}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {syncLoading ? 'Syncing OTAs...' : 'Sync OTA Calendars'}
            </button>
          )}
          <button
            type="button"
            onClick={() => handleOpenCreateForCell()}
            className="px-4 py-2 rounded-lg bg-[#0B1628] hover:bg-slate-800 dark:bg-[#C9A35D] dark:text-[#0B1628] text-white text-xs font-semibold whitespace-nowrap"
          >
            + Create Reservation
          </button>
        </div>
      </div>

      {/* BOOKINGS WORKSPACE */}
      {mode === 'Bookings' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500">
                  <th className="py-3 px-4">Reference &amp; Guest</th>
                  <th className="py-3 px-3">Channel &amp; Type</th>
                  <th className="py-3 px-3">Room Assignment</th>
                  <th className="py-3 px-3">Stay Window</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Value / Paid</th>
                  <th className="py-3 px-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                      No reservations match your active filters.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {b.guestName} {b.isVip ? '· VIP' : ''}
                          {b.isFlaggedDuplicate ? ' · Duplicate Alert' : ''}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {b.reference} · {b.nationality}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                        <p>{b.channel}</p>
                        <p className="text-[11px] text-slate-500">{b.bookingType} · {b.mealPreference}</p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {b.assignedRoomNumber ? `Unit ${b.assignedRoomNumber}` : 'Unassigned'}
                        </p>
                        <p className="text-[11px] text-slate-500">{b.roomCategory} ({b.roomCount}x)</p>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        <p>{b.checkInDate} → {b.checkOutDate}</p>
                        <p className="text-[11px] text-slate-500">{b.nights} nights · {b.adults}A {b.children}C</p>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`font-semibold ${
                            b.status === 'Checked in' || b.status === 'Confirmed'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : b.status === 'Cancelled' || b.status === 'No-show'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {b.status}
                        </span>
                        <p className="text-[11px] text-slate-500">{b.paymentStatus}</p>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <p className="font-semibold text-slate-900 dark:text-white">{fmtMoney(b.totalAmount)}</p>
                        <p className="text-[11px] text-slate-500">Paid {fmtMoney(b.paidAmount)}</p>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(b)}
                            className="px-2.5 py-1 rounded bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-[11px] font-semibold"
                          >
                            Manage
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateReservation(b.id)}
                            className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-semibold"
                          >
                            Clone
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CALENDAR WORKSPACE */}
      {mode === 'Calendar' && (
        <div className="space-y-5">
          {calendarView === 'Multi-Property' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {allProperties.map((prop) => {
                const count = reservations.filter((r) => r.propertyId === prop.id && r.status !== 'Cancelled').length;
                return (
                  <div key={prop.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                    <p className="text-xs font-semibold text-[#C9A35D]">{prop.city}, {prop.country}</p>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{prop.name}</h4>
                    <p className="text-xs text-slate-500 mt-1">{prop.totalRooms} total units · {count} active reservations</p>
                  </div>
                );
              })}
            </div>
          ) : calendarView === 'Annual' ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Annual Occupancy &amp; Stop-Sell Pace</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((mo, idx) => {
                  const occ = [72, 76, 81, 68, 64, 59, 66, 74, 79, 85, 89, 94][idx];
                  return (
                    <div key={mo} className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{mo} 2026</p>
                      <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">{occ}%</p>
                      <p className="text-[11px] text-slate-500">Min stay {occ > 85 ? '2n' : '1n'}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : calendarView === 'Category Matrix' ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-semibold text-slate-500">
                    <th className="py-2.5 px-4">Room Category</th>
                    {calendarDays.map((d) => (
                      <th key={d} className="py-2.5 px-2 text-center font-mono">{d.slice(5)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {Array.from(new Set(propRooms.map((r) => r.category))).map((cat) => {
                    const catRooms = propRooms.filter((r) => r.category === cat);
                    return (
                      <tr key={cat}>
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          {cat} ({catRooms.length} units)
                        </td>
                        {calendarDays.map((d) => {
                          const booked = propBookings.filter(
                            (b) =>
                              b.roomCategory === cat &&
                              !['Cancelled', 'No-show', 'Refunded'].includes(b.status) &&
                              b.checkInDate <= d &&
                              b.checkOutDate > d
                          ).length;
                          const ooo = catRooms.filter((r) => r.status === 'Out of order').length;
                          const avail = Math.max(0, catRooms.length - booked - ooo);
                          return (
                            <td key={d} className="py-3 px-2 text-center font-mono tabular-nums">
                              <span className={avail === 0 ? 'text-rose-600 font-bold' : 'text-emerald-700 dark:text-emerald-400 font-semibold'}>
                                {avail} avail
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : calendarView === 'Arrivals' ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Arrivals &amp; Departures Schedule ({calendarDays[0]} → {calendarDays[calendarDays.length - 1]})
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  {
                    propBookings.filter(
                      (b) =>
                        b.status !== 'Cancelled' &&
                        (calendarDays.includes(b.checkInDate) || calendarDays.includes(b.checkOutDate))
                    ).length
                  }{' '}
                  movements
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {propBookings
                  .filter(
                    (b) =>
                      b.status !== 'Cancelled' &&
                      (calendarDays.includes(b.checkInDate) || calendarDays.includes(b.checkOutDate))
                  )
                  .map((b) => (
                    <div key={b.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {b.guestName} · <span className="font-mono">{b.reference}</span>
                        </p>
                        <p className="text-slate-500">
                          {calendarDays.includes(b.checkInDate) ? `Arrival ${b.checkInDate}` : `Departure ${b.checkOutDate}`} ·{' '}
                          {b.assignedRoomNumber ? `Rm ${b.assignedRoomNumber}` : b.roomCategory}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(b)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Open Folio
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            /* Room-by-Room Timeline (Daily / Weekly / Monthly) with Drag-and-Drop */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
                <span>Drag reservation badges across rooms or dates to reassign with automatic overbooking check.</span>
                <span className="font-mono">{propRooms.length} units tracked</span>
              </div>
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-4 w-44">Room · Category</th>
                    {calendarDays.map((d) => (
                      <th key={d} className="py-3 px-2 text-center font-mono">{d.slice(5)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {propRooms.map((room) => (
                    <tr key={room.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white font-mono">Rm {room.roomNumber}</p>
                            <p className="text-[11px] text-slate-500">{room.category} · {room.status}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onBlockRoomPeriod(
                                room.id,
                                room.status === 'Out of service' ? 'Available' : 'Out of service'
                              )
                            }
                            className="text-[10px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white underline"
                          >
                            {room.status === 'Out of service' ? 'Unblock' : 'Block'}
                          </button>
                        </div>
                      </td>
                      {calendarDays.map((d) => {
                        if (room.status === 'Out of order' || room.status === 'Out of service') {
                          return (
                            <td key={d} className="p-1.5 text-center">
                              <div className="rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 py-1.5 px-1 text-[10px] font-semibold">
                                {room.status === 'Out of order' ? 'Maintenance' : 'Blocked'}
                              </div>
                            </td>
                          );
                        }
                        const booking = propBookings.find(
                          (b) =>
                            b.assignedRoomId === room.id &&
                            !['Cancelled', 'No-show', 'Refunded'].includes(b.status) &&
                            b.checkInDate <= d &&
                            b.checkOutDate > d
                        );
                        if (booking) {
                          const isArrival = booking.checkInDate === d;
                          return (
                            <td key={d} className="p-1.5">
                              <button
                                type="button"
                                draggable
                                onDragStart={() => setDraggedBookingId(booking.id)}
                                onDragEnd={() => setDraggedBookingId(null)}
                                onClick={() => setSelectedBooking(booking)}
                                className={`w-full text-left rounded px-2 py-1.5 text-[11px] font-semibold truncate transition-colors cursor-grab active:cursor-grabbing ${
                                  booking.status === 'Checked in'
                                    ? 'bg-[#0B1628] text-white dark:bg-emerald-700'
                                    : booking.status === 'Confirmed'
                                    ? 'bg-[#C9A35D]/25 text-slate-900 dark:text-amber-200 border border-[#C9A35D]/50'
                                    : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                                }`}
                                title={`Drag to move · ${booking.guestName} (${booking.reference})`}
                              >
                                {isArrival ? `→ ${booking.guestName.split(' ')[0]}` : booking.guestName.split(' ')[0]}
                              </button>
                            </td>
                          );
                        }
                        return (
                          <td
                            key={d}
                            onDragOver={(e) => {
                              if (draggedBookingId) e.preventDefault();
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              handleDropBookingToCell(room, d);
                            }}
                            className="p-1.5 text-center"
                          >
                            <button
                              type="button"
                              onClick={() => handleOpenCreateForCell(room, d)}
                              className={`w-full py-1.5 rounded border border-dashed text-[10px] font-mono transition-colors ${
                                draggedBookingId
                                  ? 'border-[#C9A35D] bg-[#C9A35D]/10 text-slate-800 dark:text-amber-200'
                                  : 'border-slate-200 dark:border-slate-800 hover:border-[#C9A35D] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              {fmtMoney(room.baseRate)}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SLIDE-OVER RESERVATION INSPECTOR / EDITOR */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 h-full overflow-y-auto p-6 space-y-5 border-l border-slate-200 dark:border-slate-800">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="text-xs font-mono text-[#C9A35D]">{selectedBooking.reference} · {selectedBooking.channel}</p>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{selectedBooking.guestName}</h3>
                <p className="text-xs text-slate-500">
                  {selectedBooking.guestEmail} · {selectedBooking.guestPhone} · {selectedBooking.nationality}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Status</label>
                <select
                  value={selectedBooking.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as BookingStatus;
                    onUpdateReservation(selectedBooking.id, { status: nextStatus }, `Status changed to ${nextStatus}`);
                    setSelectedBooking({ ...selectedBooking, status: nextStatus });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Assign Room Unit</label>
                <select
                  value={selectedBooking.assignedRoomId || ''}
                  onChange={(e) => {
                    const room = propRooms.find((r) => r.id === e.target.value);
                    if (room && hasRoomConflict(room.id, selectedBooking.checkInDate, selectedBooking.checkOutDate, selectedBooking.id)) {
                      onToast(`Room ${room.roomNumber} has an overlapping booking.`, 'error');
                      return;
                    }
                    onUpdateReservation(
                      selectedBooking.id,
                      {
                        assignedRoomId: room?.id,
                        assignedRoomNumber: room?.roomNumber,
                        roomCategory: room?.category || selectedBooking.roomCategory,
                      },
                      `Moved to Room ${room?.roomNumber || 'Unassigned'}`
                    );
                    setSelectedBooking({
                      ...selectedBooking,
                      assignedRoomId: room?.id,
                      assignedRoomNumber: room?.roomNumber,
                      roomCategory: room?.category || selectedBooking.roomCategory,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                >
                  <option value="">Unassigned</option>
                  {propRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Rm {r.roomNumber} ({r.category}) — {fmtMoney(r.baseRate)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Stay Dates ({selectedBooking.nights} nights)</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedBooking.nights <= 1) return;
                      const d = new Date(selectedBooking.checkOutDate);
                      d.setDate(d.getDate() - 1);
                      const nextOut = d.toISOString().split('T')[0];
                      const nextNights = selectedBooking.nights - 1;
                      const nextTotal = nextNights * selectedBooking.nightlyRate + selectedBooking.extrasTotal;
                      onUpdateReservation(selectedBooking.id, { checkOutDate: nextOut, nights: nextNights, totalAmount: nextTotal }, 'Shortened stay by 1 night');
                      setSelectedBooking({ ...selectedBooking, checkOutDate: nextOut, nights: nextNights, totalAmount: nextTotal });
                    }}
                    className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 font-semibold"
                  >
                    -1 Night
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date(selectedBooking.checkOutDate);
                      d.setDate(d.getDate() + 1);
                      const nextOut = d.toISOString().split('T')[0];
                      if (selectedBooking.assignedRoomId && hasRoomConflict(selectedBooking.assignedRoomId, selectedBooking.checkInDate, nextOut, selectedBooking.id)) {
                        onToast('Cannot extend stay — another reservation follows in this room.', 'error');
                        return;
                      }
                      const nextNights = selectedBooking.nights + 1;
                      const nextTotal = nextNights * selectedBooking.nightlyRate + selectedBooking.extrasTotal;
                      onUpdateReservation(selectedBooking.id, { checkOutDate: nextOut, nights: nextNights, totalAmount: nextTotal }, 'Extended stay by 1 night');
                      setSelectedBooking({ ...selectedBooking, checkOutDate: nextOut, nights: nextNights, totalAmount: nextTotal });
                    }}
                    className="px-2 py-1 rounded bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] font-semibold"
                  >
                    +1 Night
                  </button>
                </div>
              </div>
              <p className="font-mono text-slate-600 dark:text-slate-300">
                {selectedBooking.checkInDate} → {selectedBooking.checkOutDate} · {selectedBooking.mealPreference}
              </p>
              <p className="text-slate-600 dark:text-slate-300">Special Requests: {selectedBooking.specialRequests || 'None'}</p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Booking Documents</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(['Confirmation', 'Voucher', 'Registration Form', 'Tax Invoice', 'Payment Receipt', 'Cancellation Notice'] as const).map((doc) => (
                  <button
                    key={doc}
                    type="button"
                    onClick={() => handleDownloadDocument(selectedBooking, doc)}
                    className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-semibold text-left truncate"
                  >
                    {doc}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Modification History</p>
              <div className="space-y-1.5 text-xs text-slate-500">
                {selectedBooking.history.map((h, i) => (
                  <p key={i} className="font-mono text-[11px]">
                    {h.timestamp} · {h.actor}: {h.action}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE RESERVATION SLIDE-OVER */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <form
            onSubmit={handleSubmitNewBooking}
            className="w-full max-w-lg bg-white dark:bg-slate-900 h-full overflow-y-auto p-6 space-y-4 border-l border-slate-200 dark:border-slate-800"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create Reservation</h3>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Guest Full Name</label>
                <input
                  type="text"
                  required
                  value={draftGuestName}
                  onChange={(e) => setDraftGuestName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Email</label>
                <input
                  type="email"
                  value={draftEmail}
                  onChange={(e) => setDraftEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Phone</label>
                <input
                  type="text"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Nationality</label>
                <input
                  type="text"
                  value={draftNationality}
                  onChange={(e) => setDraftNationality(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Booking Channel</label>
                <select
                  value={draftChannel}
                  onChange={(e) => setDraftChannel(e.target.value as BookingChannel)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {ALL_CHANNELS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Reservation Type</label>
                <select
                  value={draftBookingType}
                  onChange={(e) => setDraftBookingType(e.target.value as HotelReservation['bookingType'])}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {['Standard', 'Group', 'Corporate', 'Long-stay', 'Walk-in', 'Recurring'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Room Category</label>
                <select
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value as RoomCategoryName)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {ROOM_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Specific Room Assignment</label>
                <select
                  value={draftRoomId}
                  onChange={(e) => {
                    const rm = propRooms.find((r) => r.id === e.target.value);
                    setDraftRoomId(e.target.value);
                    if (rm) {
                      setDraftCategory(rm.category);
                      setDraftRate(rm.baseRate);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="">Assign later</option>
                  {propRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Rm {r.roomNumber} · {r.category} ({fmtMoney(r.baseRate)}/nt)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Check-In</label>
                <input
                  type="date"
                  value={draftCheckIn}
                  onChange={(e) => setDraftCheckIn(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Check-Out</label>
                <input
                  type="date"
                  value={draftCheckOut}
                  onChange={(e) => setDraftCheckOut(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Nightly Rate ({currency})</label>
                <input
                  type="number"
                  min={100}
                  value={draftRate}
                  onChange={(e) => setDraftRate(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Meal Preference</label>
                <select
                  value={draftMeal}
                  onChange={(e) => setDraftMeal(e.target.value as HotelReservation['mealPreference'])}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {['Room Only', 'Bed & Breakfast', 'Half Board', 'Full Board', 'All-Inclusive'].map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Adults</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={draftAdults}
                  onChange={(e) => setDraftAdults(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Children</label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={draftChildren}
                  onChange={(e) => setDraftChildren(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Special Requests &amp; Notes</label>
                <textarea
                  rows={2}
                  value={draftSpecial}
                  onChange={(e) => setDraftSpecial(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#0B1628] hover:bg-slate-800 dark:bg-[#C9A35D] dark:text-[#0B1628] text-white text-xs font-bold"
            >
              Confirm Reservation · {fmtMoney(diffNights(draftCheckIn, draftCheckOut) * draftRate)}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default BookingsAndCalendarModule;
