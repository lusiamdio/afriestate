import React, { useMemo, useState } from 'react';
import type {
  HotelHousekeepingTask,
  HotelMaintenanceTicket,
  HotelPropertyAsset,
  HotelRatePlan,
  HotelRoomUnit,
  RatePlanCategory,
  RoomCategoryName,
  RoomOperationalStatus,
} from '../hotelCommandTypes';

interface RoomsAndRatesModuleProps {
  mode: 'Rooms' | 'Rates';
  activeProperty: HotelPropertyAsset;
  rooms: HotelRoomUnit[];
  ratePlans: HotelRatePlan[];
  housekeepingTasks: HotelHousekeepingTask[];
  maintenanceTickets: HotelMaintenanceTicket[];
  onCreateRoom: (room: Omit<HotelRoomUnit, 'id'>) => void;
  onUpdateRoomStatus: (roomId: string, status: RoomOperationalStatus) => void;
  onToggleSmartRoom: (roomId: string, patch: Partial<HotelRoomUnit['smartRoom']>) => void;
  onUpdateHousekeeping: (taskId: string, status: HotelHousekeepingTask['status']) => void;
  onCreateMaintenanceTicket: (ticket: Omit<HotelMaintenanceTicket, 'id' | 'createdAt'>) => void;
  onUpdateMaintenanceStatus: (ticketId: string, status: HotelMaintenanceTicket['status']) => void;
  onCreateRatePlan: (plan: Omit<HotelRatePlan, 'id'>) => void;
  onUpdateRatePlan: (planId: string, patch: Partial<HotelRatePlan>) => void;
  onSyncOtaRates: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const ALL_ROOM_STATUSES: RoomOperationalStatus[] = [
  'Available',
  'Occupied',
  'Reserved',
  'Dirty',
  'Cleaning in progress',
  'Clean',
  'Inspected',
  'Out of service',
  'Out of order',
  'Maintenance required',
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

const RATE_PLAN_TYPES: RatePlanCategory[] = [
  'Standard',
  'Flexible',
  'Non-refundable',
  'Corporate',
  'Government',
  'Long-stay',
  'Weekend',
  'Seasonal',
  'Promotional',
  'Group',
  'Early-bird',
  'Last-minute',
];

const RoomsAndRatesModule: React.FC<RoomsAndRatesModuleProps> = ({
  mode,
  activeProperty,
  rooms,
  ratePlans,
  housekeepingTasks,
  maintenanceTickets,
  onCreateRoom,
  onUpdateRoomStatus,
  onToggleSmartRoom,
  onUpdateHousekeeping,
  onCreateMaintenanceTicket,
  onUpdateMaintenanceStatus,
  onCreateRatePlan,
  onUpdateRatePlan,
  onSyncOtaRates,
  onToast,
}) => {
  const [roomsSubTab, setRoomsSubTab] = useState<'Inventory' | 'Housekeeping' | 'Maintenance' | 'Smart IoT'>('Inventory');
  const [statusFilter, setStatusFilter] = useState<'All' | RoomOperationalStatus>('All');
  const [newRoomNum, setNewRoomNum] = useState('');
  const [newRoomCat, setNewRoomCat] = useState<RoomCategoryName>('Deluxe');
  const [newRoomFloor, setNewRoomFloor] = useState(2);
  const [newRoomRate, setNewRoomRate] = useState(2450);

  const [mntLoc, setMntLoc] = useState('');
  const [mntCat, setMntCat] = useState<HotelMaintenanceTicket['category']>('HVAC');
  const [mntDesc, setMntDesc] = useState('');
  const [mntTech, setMntTech] = useState('Jabulani K.');
  const [mntPriority, setMntPriority] = useState<HotelMaintenanceTicket['priority']>('High');
  const [mntCost, setMntCost] = useState(650);

  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanType, setNewPlanType] = useState<RatePlanCategory>('Weekend');
  const [newPlanCategory, setNewPlanCategory] = useState<RoomCategoryName>('Deluxe');
  const [newPlanRate, setNewPlanRate] = useState(2650);

  const propRooms = useMemo(() => rooms.filter((r) => r.propertyId === activeProperty.id), [rooms, activeProperty.id]);
  const propRates = useMemo(() => ratePlans.filter((p) => p.propertyId === activeProperty.id), [ratePlans, activeProperty.id]);
  const propHk = useMemo(() => housekeepingTasks.filter((t) => t.propertyId === activeProperty.id), [housekeepingTasks, activeProperty.id]);
  const propMnt = useMemo(() => maintenanceTickets.filter((m) => m.propertyId === activeProperty.id), [maintenanceTickets, activeProperty.id]);

  const currency = activeProperty.baseCurrency || 'ZAR';
  const fmtMoney = (n: number) => `${currency} ${Math.round(n).toLocaleString()}`;

  const filteredRooms = useMemo(
    () => propRooms.filter((r) => statusFilter === 'All' || r.status === statusFilter),
    [propRooms, statusFilter]
  );

  if (mode === 'Rates') {
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Dynamic Revenue Engine &amp; Channel Manager Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage 12 rate plan types, min/max stay guardrails, blackout stop-sell rules, competitor rate parity, and OTA synchronization.
            </p>
          </div>
          <button
            type="button"
            onClick={onSyncOtaRates}
            className="px-4 py-2 rounded-lg bg-[#0B1628] hover:bg-slate-800 dark:bg-[#C9A35D] dark:text-[#0B1628] text-white text-xs font-semibold whitespace-nowrap"
          >
            Push Rates to All OTAs
          </button>
        </div>

        {/* Add Rate Plan Row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newPlanName.trim()) {
              onToast('Enter a rate plan title.', 'error');
              return;
            }
            onCreateRatePlan({
              propertyId: activeProperty.id,
              name: newPlanName.trim(),
              type: newPlanType,
              roomCategory: newPlanCategory,
              baseRate: newPlanRate,
              dynamicRate: Math.round(newPlanRate * 1.05),
              minRate: Math.round(newPlanRate * 0.75),
              maxRate: Math.round(newPlanRate * 1.5),
              minStay: newPlanType === 'Long-stay' ? 14 : newPlanType === 'Weekend' ? 2 : 1,
              maxStay: 30,
              advanceDays: newPlanType === 'Early-bird' ? 14 : 0,
              cancellationRule: activeProperty.cancellationPolicy,
              stopSell: false,
              checkInRestrictedDays: [],
              channels: ['Direct Website', 'AfriEstate', 'Booking.com', 'Expedia'],
              autoDynamicEnabled: true,
              competitorAvgRate: Math.round(newPlanRate * 1.02),
            });
            setNewPlanName('');
            onToast(`Rate plan "${newPlanName.trim()}" published.`, 'success');
          }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
        >
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">New Rate Plan Name</label>
            <input
              type="text"
              value={newPlanName}
              onChange={(e) => setNewPlanName(e.target.value)}
              placeholder="e.g. Executive Corporate Q4"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Plan Type</label>
            <select
              value={newPlanType}
              onChange={(e) => setNewPlanType(e.target.value as RatePlanCategory)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            >
              {RATE_PLAN_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Category &amp; Base ({currency})</label>
            <div className="flex gap-1.5">
              <select
                value={newPlanCategory}
                onChange={(e) => setNewPlanCategory(e.target.value as RoomCategoryName)}
                className="w-1/2 px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                {ROOM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="number"
                min={200}
                value={newPlanRate}
                onChange={(e) => setNewPlanRate(Number(e.target.value))}
                className="w-1/2 px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] font-semibold"
          >
            + Add Rate Plan
          </button>
        </form>

        {/* Rate Plans Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[840px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4">Rate Plan / Category</th>
                <th className="py-3 px-3 text-right">Base Rate</th>
                <th className="py-3 px-3 text-right">AI Dynamic</th>
                <th className="py-3 px-3 text-right">Competitor Avg</th>
                <th className="py-3 px-3">Min / Max Stay</th>
                <th className="py-3 px-3">Dynamic Yield</th>
                <th className="py-3 px-4 text-right">Stop-Sell Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {propRates.map((rp) => {
                const diffPct = Math.round(((rp.dynamicRate - rp.competitorAvgRate) / Math.max(1, rp.competitorAvgRate)) * 100);
                return (
                  <tr key={rp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{rp.name}</p>
                      <p className="text-[11px] text-slate-500">{rp.type} · {rp.roomCategory} · {rp.channels.length} channels</p>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold">
                      {fmtMoney(rp.baseRate)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => onUpdateRatePlan(rp.id, { dynamicRate: Math.max(rp.minRate, rp.dynamicRate - 100) })}
                          className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700"
                        >
                          -
                        </button>
                        <span className="font-bold text-slate-900 dark:text-white">{fmtMoney(rp.dynamicRate)}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateRatePlan(rp.id, { dynamicRate: Math.min(rp.maxRate, rp.dynamicRate + 100) })}
                          className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {fmtMoney(rp.competitorAvgRate)}{' '}
                      <span className={diffPct > 5 ? 'text-amber-600' : 'text-emerald-600'}>
                        ({diffPct >= 0 ? `+${diffPct}%` : `${diffPct}%`})
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums">
                      {rp.minStay}n – {rp.maxStay}n
                    </td>
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => onUpdateRatePlan(rp.id, { autoDynamicEnabled: !rp.autoDynamicEnabled })}
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                          rp.autoDynamicEnabled
                            ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {rp.autoDynamicEnabled ? 'Auto-Pricing On' : 'Manual Fixed'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onUpdateRatePlan(rp.id, { stopSell: !rp.stopSell })}
                        className={`px-3 py-1 rounded text-[11px] font-semibold ${
                          rp.stopSell
                            ? 'bg-rose-600 text-white'
                            : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {rp.stopSell ? 'Stop-Sell Active' : 'Open for Sale'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ROOMS WORKSPACE
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          {(['Inventory', 'Housekeeping', 'Maintenance', 'Smart IoT'] as const).map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setRoomsSubTab(sub)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                roomsSubTab === sub
                  ? 'bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628]'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {roomsSubTab === 'Inventory' && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | RoomOperationalStatus)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <option value="All">All Room Statuses ({propRooms.length})</option>
            {ALL_ROOM_STATUSES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        )}
      </div>

      {roomsSubTab === 'Inventory' && (
        <div className="space-y-5">
          {/* Add Room Unit Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newRoomNum.trim()) {
                onToast('Enter a room number.', 'error');
                return;
              }
              onCreateRoom({
                propertyId: activeProperty.id,
                roomNumber: newRoomNum.trim(),
                floor: newRoomFloor,
                building: 'Main Wing',
                category: newRoomCat,
                bedConfig: newRoomCat === 'Family' ? '2 Queen Beds' : 'King Bed',
                maxAdults: 2,
                maxChildren: 1,
                sizeSqm: 38,
                baseRate: newRoomRate,
                status: 'Available',
                amenities: ['Climate Control', 'Smart TV', 'Fibre Wi-Fi'],
                minibarItems: [{ item: 'Mineral Water', qty: 2, price: 45 }],
                smartRoom: { lockStatus: 'Locked', tempCelsius: 22, lightsOn: false, occupiedSensor: false, energyWatts: 40 },
              });
              setNewRoomNum('');
              onToast(`Room ${newRoomNum.trim()} added to property inventory.`, 'success');
            }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 items-end text-xs"
          >
            <div>
              <label className="block font-semibold mb-1">Room Number</label>
              <input
                type="text"
                value={newRoomNum}
                onChange={(e) => setNewRoomNum(e.target.value)}
                placeholder="e.g. 502"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={newRoomCat}
                onChange={(e) => setNewRoomCat(e.target.value as RoomCategoryName)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                {ROOM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Floor</label>
              <input
                type="number"
                min={1}
                max={40}
                value={newRoomFloor}
                onChange={(e) => setNewRoomFloor(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Base Rate ({currency})</label>
              <input
                type="number"
                min={250}
                value={newRoomRate}
                onChange={(e) => setNewRoomRate(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] font-semibold"
            >
              + Add Room
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRooms.map((room) => (
              <div
                key={room.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                      Room {room.roomNumber} · Floor {room.floor}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {room.category} · {room.bedConfig} · {room.sizeSqm}m²
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-900 dark:text-[#C9A35D]">
                    {fmtMoney(room.baseRate)}
                  </span>
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Attendant: {room.assignedHousekeeper || 'Unassigned'} · Lock: {room.smartRoom.lockStatus}
                </div>

                <select
                  value={room.status}
                  onChange={(e) => onUpdateRoomStatus(room.id, e.target.value as RoomOperationalStatus)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                >
                  {ALL_ROOM_STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {roomsSubTab === 'Housekeeping' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4">Room</th>
                <th className="py-3 px-3">Task Type</th>
                <th className="py-3 px-3">Staff Assigned</th>
                <th className="py-3 px-3">Checklist</th>
                <th className="py-3 px-3">Due</th>
                <th className="py-3 px-4 text-right">Workflow State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {propHk.map((hk) => (
                <tr key={hk.id}>
                  <td className="py-3 px-4 font-mono font-bold">Rm {hk.roomNumber}</td>
                  <td className="py-3 px-3">{hk.taskType} · {hk.priority}</td>
                  <td className="py-3 px-3">{hk.assignee}</td>
                  <td className="py-3 px-3 font-mono">{hk.checklistCompleted}/{hk.checklistTotal} items</td>
                  <td className="py-3 px-3 font-mono">{hk.dueTime}</td>
                  <td className="py-3 px-4 text-right">
                    <select
                      value={hk.status}
                      onChange={(e) => onUpdateHousekeeping(hk.id, e.target.value as HotelHousekeepingTask['status'])}
                      className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                    >
                      {['Pending', 'In Progress', 'Awaiting Inspection', 'Approved'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {roomsSubTab === 'Maintenance' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!mntLoc.trim() || !mntDesc.trim()) {
                onToast('Location and issue description are required.', 'error');
                return;
              }
              onCreateMaintenanceTicket({
                propertyId: activeProperty.id,
                locationLabel: mntLoc.trim(),
                category: mntCat,
                description: mntDesc.trim(),
                technician: mntTech,
                priority: mntPriority,
                status: 'Open',
                estimatedCost: mntCost,
              });
              setMntLoc('');
              setMntDesc('');
              onToast('Maintenance work order created.', 'success');
            }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end text-xs"
          >
            <div>
              <label className="block font-semibold mb-1">Room / Zone</label>
              <input
                type="text"
                value={mntLoc}
                onChange={(e) => setMntLoc(e.target.value)}
                placeholder="e.g. Room 302"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={mntCat}
                onChange={(e) => setMntCat(e.target.value as HotelMaintenanceTicket['category'])}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                {['HVAC', 'Plumbing', 'Electrical', 'Smart Lock / IoT', 'Structural', 'Appliance'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Issue Description</label>
              <input
                type="text"
                value={mntDesc}
                onChange={(e) => setMntDesc(e.target.value)}
                placeholder="Describe technical fault..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Priority &amp; Est. Cost</label>
              <div className="flex gap-1.5">
                <select
                  value={mntPriority}
                  onChange={(e) => setMntPriority(e.target.value as HotelMaintenanceTicket['priority'])}
                  className="w-1/2 px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {['Critical', 'High', 'Medium', 'Low'].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={mntCost}
                  onChange={(e) => setMntCost(Number(e.target.value))}
                  className="w-1/2 px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] font-semibold"
            >
              + Log Ticket
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {propMnt.map((t) => (
              <div key={t.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">{t.locationLabel} · {t.category}</span>
                  <span className={t.priority === 'Critical' ? 'text-rose-600 font-bold' : 'text-amber-600 font-semibold'}>
                    {t.priority}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{t.description}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Tech: {t.technician} · Est {fmtMoney(t.estimatedCost)}</span>
                  <select
                    value={t.status}
                    onChange={(e) => onUpdateMaintenanceStatus(t.id, e.target.value as HotelMaintenanceTicket['status'])}
                    className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                  >
                    {['Open', 'In Progress', 'Resolved', 'Preventative Scheduled'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {roomsSubTab === 'Smart IoT' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {propRooms.map((r) => (
            <div key={r.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold font-mono text-sm">Rm {r.roomNumber} · {r.category}</span>
                <span className="font-mono text-slate-500">{r.smartRoom.energyWatts}W</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onToggleSmartRoom(r.id, {
                      lockStatus: r.smartRoom.lockStatus === 'Locked' ? 'Digital Key Active' : 'Locked',
                    })
                  }
                  className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-left"
                >
                  Lock: {r.smartRoom.lockStatus}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onToggleSmartRoom(r.id, {
                      lightsOn: !r.smartRoom.lightsOn,
                      energyWatts: !r.smartRoom.lightsOn ? 520 : 40,
                    })
                  }
                  className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-left"
                >
                  Lights: {r.smartRoom.lightsOn ? 'On' : 'Eco Off'}
                </button>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span>HVAC Setpoint: <strong className="font-mono">{r.smartRoom.tempCelsius}°C</strong></span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleSmartRoom(r.id, { tempCelsius: Math.max(17, r.smartRoom.tempCelsius - 1) })}
                    className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 font-mono"
                  >
                    -1°
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSmartRoom(r.id, { tempCelsius: Math.min(26, r.smartRoom.tempCelsius + 1) })}
                    className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 font-mono"
                  >
                    +1°
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RoomsAndRatesModule;
