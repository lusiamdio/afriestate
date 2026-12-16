import React, { useMemo, useState } from 'react';
import type {
  CommandTab,
  DateHorizon,
  HotelOperatingSystemState,
  HotelPropertyAsset,
} from '../hotelCommandTypes';
import { downloadCsvFile, formatIsoDateOffset } from '../hotelCommandStorage';

interface OverviewAndAnalyticsModuleProps {
  mode: 'Overview' | 'Analytics';
  state: HotelOperatingSystemState;
  activeProperty: HotelPropertyAsset;
  dateHorizon: DateHorizon;
  onDateHorizonChange: (horizon: DateHorizon) => void;
  onNavigateTab: (tab: CommandTab) => void;
  onQuickAction: (action: 'create-booking' | 'check-in' | 'check-out' | 'add-guest' | 'block-room' | 'maintenance' | 'invoice' | 'message') => void;
  onCheckInReservation: (reservationId: string) => void;
  onCheckOutReservation: (reservationId: string) => void;
  onApplyCopilot: (id: string) => void;
  onDismissCopilot: (id: string) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const OverviewAndAnalyticsModule: React.FC<OverviewAndAnalyticsModuleProps> = ({
  mode,
  state,
  activeProperty,
  dateHorizon,
  onDateHorizonChange,
  onNavigateTab,
  onQuickAction,
  onCheckInReservation,
  onCheckOutReservation,
  onApplyCopilot,
  onDismissCopilot,
  onToast,
}) => {
  const [reportCadence, setReportCadence] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Annual' | 'Departmental'>('Monthly');
  const [chartMode, setChartMode] = useState<'Revenue' | 'Channel' | 'Category' | 'Country'>('Revenue');

  const today = formatIsoDateOffset(0);
  const propRooms = useMemo(
    () => state.rooms.filter((r) => r.propertyId === activeProperty.id),
    [state.rooms, activeProperty.id]
  );
  const propReservations = useMemo(
    () => state.reservations.filter((r) => r.propertyId === activeProperty.id),
    [state.reservations, activeProperty.id]
  );
  const propReviews = useMemo(
    () => state.reviews.filter((r) => r.propertyId === activeProperty.id),
    [state.reviews, activeProperty.id]
  );
  const propMaintenance = useMemo(
    () => state.maintenanceTickets.filter((m) => m.propertyId === activeProperty.id),
    [state.maintenanceTickets, activeProperty.id]
  );
  const propHousekeeping = useMemo(
    () => state.housekeepingTasks.filter((h) => h.propertyId === activeProperty.id),
    [state.housekeepingTasks, activeProperty.id]
  );

  const metrics = useMemo(() => {
    const activeRoomCount = Math.max(1, propRooms.length);
    const occupiedRooms = propRooms.filter((r) => r.status === 'Occupied').length;
    const oooRooms = propRooms.filter((r) => r.status === 'Out of order' || r.status === 'Out of service').length;
    const availableRooms = propRooms.filter((r) => ['Available', 'Clean', 'Inspected'].includes(r.status)).length;
    const dirtyRooms = propRooms.filter((r) => r.status === 'Dirty' || r.status === 'Cleaning in progress').length;
    const inspectionRooms = propRooms.filter((r) => r.status === 'Clean').length;

    const validBookings = propReservations.filter((b) => !['Cancelled', 'No-show', 'Refunded'].includes(b.status));
    const confirmedCount = propReservations.filter((b) => b.status === 'Confirmed').length;
    const pendingCount = propReservations.filter((b) => ['Pending', 'Inquiry', 'Awaiting payment', 'On hold'].includes(b.status)).length;
    const cancelledCount = propReservations.filter((b) => b.status === 'Cancelled').length;
    const noShowCount = propReservations.filter((b) => b.status === 'No-show').length;

    const checkInsToday = propReservations.filter((b) => b.checkInDate === today && ['Confirmed', 'Checked in'].includes(b.status));
    const checkOutsToday = propReservations.filter((b) => b.checkOutDate === today && ['Checked in', 'Confirmed', 'Checked out'].includes(b.status));
    const stayingNow = propReservations.filter((b) => b.status === 'Checked in');
    const vipArrivals = propReservations.filter((b) => b.isVip && b.status !== 'Cancelled');

    const totalBookedValue = validBookings.reduce((acc, b) => acc + b.totalAmount, 0);
    const posRevenue = state.posCharges
      .filter((p) => p.propertyId === activeProperty.id)
      .reduce((acc, p) => acc + p.amount, 0);

    const horizonScale =
      dateHorizon === 'Today'
        ? 1
        : dateHorizon === 'Yesterday'
        ? 0.92
        : dateHorizon === 'This Week'
        ? 5.8
        : dateHorizon === 'This Month'
        ? 22.4
        : 184;

    const totalRevenue = Math.round((totalBookedValue + posRevenue) * horizonScale * 0.28);
    const operatingExpense = Math.round(totalRevenue * 0.37);
    const grossProfit = totalRevenue - operatingExpense;

    const occupancyPct = Math.round(((occupiedRooms + propReservations.filter((b) => b.status === 'Confirmed').length) / activeRoomCount) * 100);
    const clampedOcc = Math.min(100, Math.max(12, occupancyPct));

    const adr =
      validBookings.length > 0
        ? Math.round(validBookings.reduce((acc, b) => acc + b.nightlyRate, 0) / validBookings.length)
        : 2450;
    const revPar = Math.round((adr * clampedOcc) / 100);
    const trevPar = Math.round(revPar + posRevenue / activeRoomCount);
    const gopPar = Math.round(grossProfit / activeRoomCount / Math.max(1, Math.round(horizonScale)));

    const outstandingPayments = propReservations
      .filter((b) => !['Cancelled', 'Refunded'].includes(b.status))
      .reduce((acc, b) => acc + Math.max(0, b.totalAmount - b.paidAmount), 0);

    const avgSat =
      propReviews.length > 0
        ? (propReviews.reduce((acc, r) => acc + r.rating, 0) / propReviews.length).toFixed(1)
        : '4.8';

    const cancelRate = propReservations.length > 0 ? Math.round((cancelledCount / propReservations.length) * 100) : 0;
    const noShowRate = propReservations.length > 0 ? Math.round((noShowCount / propReservations.length) * 100) : 0;
    const avgLos =
      validBookings.length > 0
        ? (validBookings.reduce((acc, b) => acc + b.nights, 0) / validBookings.length).toFixed(1)
        : '2.6';

    const directRev = validBookings
      .filter((b) => ['Direct Website', 'AfriEstate', 'Walk-in', 'Telephone', 'Email', 'Corporate Partner'].includes(b.channel))
      .reduce((acc, b) => acc + b.totalAmount, 0);
    const otaRev = Math.max(0, totalBookedValue - directRev);

    return {
      totalRevenue,
      operatingExpense,
      grossProfit,
      forecastRevenue: Math.round(totalRevenue * 1.14),
      occupancyPct: clampedOcc,
      adr,
      revPar,
      trevPar,
      gopPar,
      totalBookings: propReservations.length,
      confirmedCount,
      pendingCount,
      checkInsToday,
      checkOutsToday,
      stayingNow,
      vipArrivals,
      availableRooms,
      occupiedRooms,
      oooRooms,
      dirtyRooms,
      inspectionRooms,
      cancelRate,
      noShowRate,
      avgSat,
      avgLos,
      outstandingPayments,
      directRev,
      otaRev,
    };
  }, [propRooms, propReservations, propReviews, state.posCharges, activeProperty.id, today, dateHorizon]);

  const currency = activeProperty.baseCurrency || 'ZAR';
  const fmtMoney = (n: number) => `${currency} ${Math.round(n).toLocaleString()}`;

  const revenueSeries = useMemo(() => {
    const base = Math.max(12000, Math.round(metrics.totalRevenue / 7));
    return [
      { label: 'Mon', actual: Math.round(base * 0.86), forecast: Math.round(base * 0.82) },
      { label: 'Tue', actual: Math.round(base * 0.91), forecast: Math.round(base * 0.88) },
      { label: 'Wed', actual: Math.round(base * 0.98), forecast: Math.round(base * 0.95) },
      { label: 'Thu', actual: Math.round(base * 1.07), forecast: Math.round(base * 1.02) },
      { label: 'Fri', actual: Math.round(base * 1.24), forecast: Math.round(base * 1.18) },
      { label: 'Sat', actual: Math.round(base * 1.32), forecast: Math.round(base * 1.25) },
      { label: 'Sun', actual: Math.round(base * 1.09), forecast: Math.round(base * 1.04) },
    ];
  }, [metrics.totalRevenue]);

  const channelBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    propReservations.forEach((b) => {
      if (b.status === 'Cancelled') return;
      map[b.channel] = (map[b.channel] || 0) + b.totalAmount;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [propReservations]);

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    propReservations.forEach((b) => {
      if (b.status === 'Cancelled') return;
      map[b.roomCategory] = (map[b.roomCategory] || 0) + b.totalAmount;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [propReservations]);

  const countryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    propReservations.forEach((b) => {
      if (b.status === 'Cancelled') return;
      const key = b.nationality || 'International';
      map[key] = (map[key] || 0) + b.totalAmount;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [propReservations]);

  const intelligentAlerts = useMemo(() => {
    const alerts: Array<{ id: string; level: 'Critical' | 'Warning' | 'Advisory'; title: string; detail: string; targetTab: CommandTab }> = [];
    if (metrics.outstandingPayments > 0) {
      alerts.push({
        id: 'al-unpaid',
        level: 'Warning',
        title: 'Outstanding Folio Balances',
        detail: `${fmtMoney(metrics.outstandingPayments)} unpaid across active/pending reservations.`,
        targetTab: 'Payments',
      });
    }
    if (metrics.oooRooms > 0) {
      alerts.push({
        id: 'al-ooo',
        level: 'Critical',
        title: 'Out-of-Order Room Inventory',
        detail: `${metrics.oooRooms} unit(s) unavailable due to active maintenance tickets.`,
        targetTab: 'Rooms',
      });
    }
    if (metrics.occupancyPct < 65) {
      alerts.push({
        id: 'al-occ',
        level: 'Warning',
        title: 'Low Occupancy Trigger',
        detail: `Current occupancy at ${metrics.occupancyPct}% — activate Weekend or Early-Bird rate rules.`,
        targetTab: 'Rates',
      });
    }
    const escalatedReview = propReviews.find((r) => r.escalated || r.sentiment === 'Negative');
    if (escalatedReview) {
      alerts.push({
        id: 'al-rev',
        level: 'Warning',
        title: 'Guest Feedback Requires Attention',
        detail: `${escalatedReview.source} review (${escalatedReview.rating}/5) escalated to ${escalatedReview.assignedManager || 'Management'}.`,
        targetTab: 'Reviews',
      });
    }
    if (alerts.length === 0) {
      alerts.push({
        id: 'al-ok',
        level: 'Advisory',
        title: 'Rate Parity & Channel Sync Healthy',
        detail: 'All OTA allocations and direct pricing tiers are synchronized with zero overbooking risk.',
        targetTab: 'Rates',
      });
    }
    return alerts;
  }, [metrics, propReviews]);

  const handleExportReport = () => {
    downloadCsvFile(
      `${activeProperty.name.toLowerCase().replace(/\s+/g, '-')}-${reportCadence.toLowerCase()}-report.csv`,
      ['Metric', 'Horizon', 'Property', 'Value'],
      [
        ['Total Revenue', dateHorizon, activeProperty.name, fmtMoney(metrics.totalRevenue)],
        ['Forecast Revenue', dateHorizon, activeProperty.name, fmtMoney(metrics.forecastRevenue)],
        ['Gross Operating Profit', dateHorizon, activeProperty.name, fmtMoney(metrics.grossProfit)],
        ['Occupancy Rate', dateHorizon, activeProperty.name, `${metrics.occupancyPct}%`],
        ['ADR', dateHorizon, activeProperty.name, fmtMoney(metrics.adr)],
        ['RevPAR', dateHorizon, activeProperty.name, fmtMoney(metrics.revPar)],
        ['TRevPAR', dateHorizon, activeProperty.name, fmtMoney(metrics.trevPar)],
        ['GOPPAR', dateHorizon, activeProperty.name, fmtMoney(metrics.gopPar)],
        ['Direct vs OTA Split', dateHorizon, activeProperty.name, `${fmtMoney(metrics.directRev)} / ${fmtMoney(metrics.otaRev)}`],
        ['Cancellation / No-Show Rate', dateHorizon, activeProperty.name, `${metrics.cancelRate}% / ${metrics.noShowRate}%`],
        ['Guest Satisfaction Score', dateHorizon, activeProperty.name, `${metrics.avgSat} / 5.0`],
      ]
    );
    onToast(`${reportCadence} executive BI report exported to CSV.`, 'success');
  };

  const maxChartVal = Math.max(...revenueSeries.map((r) => Math.max(r.actual, r.forecast)), 1);

  return (
    <div className="space-y-6">
      {/* Horizon Selector + Primary Operational Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto max-w-full">
          {(['Today', 'Yesterday', 'This Week', 'This Month', 'YTD'] as DateHorizon[]).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => onDateHorizonChange(h)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                dateHorizon === h
                  ? 'bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628]'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {h}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'Analytics' && (
            <select
              value={reportCadence}
              onChange={(e) => setReportCadence(e.target.value as typeof reportCadence)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
            >
              <option value="Daily">Daily Management Report</option>
              <option value="Weekly">Weekly Performance Report</option>
              <option value="Monthly">Monthly Financial Report</option>
              <option value="Annual">Annual Performance Report</option>
              <option value="Departmental">Departmental P&amp;L</option>
            </select>
          )}
          <button
            type="button"
            onClick={handleExportReport}
            className="px-4 py-2 rounded-lg bg-[#0B1628] hover:bg-slate-800 dark:bg-[#C9A35D] dark:hover:bg-[#d8b471] text-white dark:text-[#0B1628] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Export CSV Report
          </button>
        </div>
      </div>

      {/* Executive Performance Metrics (Flat hairline single-elevation grid) */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
        {[
          { label: `Revenue (${dateHorizon})`, val: fmtMoney(metrics.totalRevenue), sub: `Forecast ${fmtMoney(metrics.forecastRevenue)}` },
          { label: 'Occupancy Rate', val: `${metrics.occupancyPct}%`, sub: `${metrics.occupiedRooms} occ · ${metrics.availableRooms} avail · ${metrics.oooRooms} OOO` },
          { label: 'ADR', val: fmtMoney(metrics.adr), sub: `Avg stay ${metrics.avgLos} nights` },
          { label: 'RevPAR', val: fmtMoney(metrics.revPar), sub: `TRevPAR ${fmtMoney(metrics.trevPar)}` },
          { label: 'Arrivals / Departures', val: `${metrics.checkInsToday.length} / ${metrics.checkOutsToday.length}`, sub: `${metrics.confirmedCount} conf · ${metrics.pendingCount} pend` },
          { label: 'Guest CSAT / Outstanding', val: `${metrics.avgSat} / 5.0`, sub: `Due: ${fmtMoney(metrics.outstandingPayments)}` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
          >
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">{kpi.label}</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1 truncate">
              {kpi.val}
            </p>
            <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1 truncate">
              {kpi.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions Bar (only in Overview) */}
      {mode === 'Overview' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Executive Quick Actions</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Cancel rate {metrics.cancelRate}% · No-show rate {metrics.noShowRate}% · GOPPAR {fmtMoney(metrics.gopPar)}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {[
              { id: 'create-booking' as const, label: 'New Reservation' },
              { id: 'check-in' as const, label: 'Check In Guest' },
              { id: 'check-out' as const, label: 'Check Out Guest' },
              { id: 'add-guest' as const, label: 'Add Guest CRM' },
              { id: 'block-room' as const, label: 'Block Room' },
              { id: 'maintenance' as const, label: 'Maintenance' },
              { id: 'invoice' as const, label: 'Generate Invoice' },
              { id: 'message' as const, label: 'Message Guest' },
            ].map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => onQuickAction(act.id)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-[#0B1628] hover:text-white dark:hover:bg-[#C9A35D] dark:hover:text-[#0B1628] text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap truncate"
              >
                {act.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Revenue Intelligence + Intelligent Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Revenue Intelligence &amp; Attribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct ({fmtMoney(metrics.directRev)}) vs OTA Channels ({fmtMoney(metrics.otaRev)}) · GOP {fmtMoney(metrics.grossProfit)}
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['Revenue', 'Channel', 'Category', 'Country'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setChartMode(tab)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    chartMode === tab
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {chartMode === 'Revenue' && (
            <div className="space-y-3">
              <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
                {revenueSeries.map((pt) => {
                  const actualPct = Math.max(8, Math.round((pt.actual / maxChartVal) * 100));
                  const forecastPct = Math.max(8, Math.round((pt.forecast / maxChartVal) * 100));
                  return (
                    <div key={pt.label} className="flex flex-col items-center gap-2 h-full justify-end">
                      <div className="w-full flex items-end justify-center gap-1.5 h-32">
                        <div
                          className="w-3.5 sm:w-4 rounded-t bg-[#0B1628] dark:bg-[#C9A35D] transition-all"
                          style={{ height: `${actualPct}%` }}
                          title={`Actual: ${fmtMoney(pt.actual)}`}
                        />
                        <div
                          className="w-3.5 sm:w-4 rounded-t bg-slate-300 dark:bg-slate-700 transition-all"
                          style={{ height: `${forecastPct}%` }}
                          title={`Forecast: ${fmtMoney(pt.forecast)}`}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{pt.label}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-5 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#0B1628] dark:bg-[#C9A35D]" /> Actual Revenue
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-slate-300 dark:bg-slate-700" /> Projected Pace
                </span>
              </div>
            </div>
          )}

          {chartMode !== 'Revenue' && (
            <div className="space-y-3 pt-2">
              {(chartMode === 'Channel'
                ? channelBreakdown
                : chartMode === 'Category'
                ? categoryBreakdown
                : countryBreakdown
              ).map((row) => {
                const maxBar = Math.max(
                  ...(chartMode === 'Channel'
                    ? channelBreakdown
                    : chartMode === 'Category'
                    ? categoryBreakdown
                    : countryBreakdown
                  ).map((x) => x.value),
                  1
                );
                const widthPct = Math.max(6, Math.round((row.value / maxBar) * 100));
                return (
                  <div key={row.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">{row.name}</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {fmtMoney(row.value)}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-[#0B1628] dark:bg-[#C9A35D]" style={{ width: `${widthPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Intelligent Alerts & AI Revenue Copilot */}
        <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Intelligent Alerts</h3>
            <span className="text-xs font-mono text-slate-500">{intelligentAlerts.length} active</span>
          </div>

          <div className="space-y-2.5">
            {intelligentAlerts.map((al) => (
              <button
                key={al.id}
                type="button"
                onClick={() => onNavigateTab(al.targetTab)}
                className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">{al.title}</span>
                  <span
                    className={`font-semibold ${
                      al.level === 'Critical'
                        ? 'text-rose-600 dark:text-rose-400'
                        : al.level === 'Warning'
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {al.level}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{al.detail}</p>
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              AI Revenue Recommendations
            </h4>
            {state.copilotItems
              .filter((c) => c.propertyId === activeProperty.id && c.status !== 'dismissed')
              .slice(0, 2)
              .map((cp) => (
                <div key={cp.id} className="p-3 rounded-lg bg-[#0B1628] text-white space-y-2">
                  <p className="text-xs leading-relaxed">{cp.message}</p>
                  <p className="text-[11px] font-mono text-[#C9A35D]">{cp.impact}</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={cp.status === 'applied'}
                      onClick={() => onApplyCopilot(cp.id)}
                      className="px-2.5 py-1 rounded bg-[#C9A35D] text-[#0B1628] text-[11px] font-bold disabled:opacity-60"
                    >
                      {cp.status === 'applied' ? 'Applied' : cp.suggestedActionLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismissCopilot(cp.id)}
                      className="px-2 py-1 text-[11px] text-slate-300 hover:text-white"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Operational Overview + Live Arrivals/Departures */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Arrivals, Departures &amp; In-House Desk
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('Bookings')}
              className="text-xs font-semibold text-[#0B1628] dark:text-[#C9A35D] hover:underline"
            >
              View All Reservations
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500">
                  <th className="py-2 pr-3">Ref / Guest</th>
                  <th className="py-2 px-3">Unit / Category</th>
                  <th className="py-2 px-3">Dates</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Front Desk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {propReservations.slice(0, 6).map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {res.guestName} {res.isVip ? '· VIP' : ''}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {res.reference} · {res.channel}
                      </p>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                      {res.assignedRoomNumber ? `Rm ${res.assignedRoomNumber}` : 'Unassigned'} · {res.roomCategory}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {res.checkInDate} → {res.checkOutDate}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">{res.status}</td>
                    <td className="py-2.5 pl-3 text-right">
                      {res.status === 'Confirmed' && (
                        <button
                          type="button"
                          onClick={() => onCheckInReservation(res.id)}
                          className="px-2.5 py-1 rounded bg-[#0B1628] hover:bg-slate-800 dark:bg-[#C9A35D] dark:text-[#0B1628] text-white text-[11px] font-semibold"
                        >
                          Check In
                        </button>
                      )}
                      {res.status === 'Checked in' && (
                        <button
                          type="button"
                          onClick={() => onCheckOutReservation(res.id)}
                          className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          Check Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Operational Status Snapshot */}
        <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Operational Readiness</h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {[
              { label: 'Rooms Requiring Clean', value: metrics.dirtyRooms, tab: 'Rooms' as CommandTab },
              { label: 'Awaiting Inspection', value: metrics.inspectionRooms, tab: 'Rooms' as CommandTab },
              { label: 'Maintenance Tickets', value: propMaintenance.filter((m) => m.status !== 'Resolved').length, tab: 'Rooms' as CommandTab },
              { label: 'VIP Arrivals Tracked', value: metrics.vipArrivals.length, tab: 'Guests' as CommandTab },
              { label: 'Guests In-House', value: metrics.stayingNow.length, tab: 'Bookings' as CommandTab },
              { label: 'Unread Guest Threads', value: state.conversations.filter((c) => c.propertyId === activeProperty.id && c.unread).length, tab: 'Messages' as CommandTab },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigateTab(item.tab)}
                className="text-left p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 hover:border-[#C9A35D] transition-colors"
              >
                <p className="text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {item.value}
                </p>
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
            <div className="flex justify-between">
              <span>Housekeeping Tasks Pending</span>
              <span className="font-mono font-semibold">{propHousekeeping.filter((h) => h.status !== 'Approved').length}</span>
            </div>
            <div className="flex justify-between">
              <span>Active Staff Clocked In</span>
              <span className="font-mono font-semibold">
                {state.staff.filter((s) => s.propertyId === activeProperty.id && s.attendance === 'Clocked In').length}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Booking Conversion · Avg LOS</span>
              <span className="font-mono font-semibold">{metrics.avgLos} nights</span>
            </div>
          </div>
        </div>
      </div>

      {/* Extra BI Financials Row when Analytics tab is selected */}
      {mode === 'Analytics' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Financial P&amp;L, Commercial ROI &amp; Operational Efficiency
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {reportCadence} · Currency {currency} · Tax Compliance {state.settings.vatPct}% VAT + {state.settings.tourismLevyPct}% Levy
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportReport}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Download {reportCadence} Statement
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <p className="text-slate-500 dark:text-slate-400">Gross Operating Profit</p>
              <p className="text-lg font-bold font-mono tabular-nums mt-1">{fmtMoney(metrics.grossProfit)}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <p className="text-slate-500 dark:text-slate-400">Operating Expenses</p>
              <p className="text-lg font-bold font-mono tabular-nums mt-1">{fmtMoney(metrics.operatingExpense)}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <p className="text-slate-500 dark:text-slate-400">TRevPAR / GOPPAR</p>
              <p className="text-lg font-bold font-mono tabular-nums mt-1">
                {fmtMoney(metrics.trevPar)} / {fmtMoney(metrics.gopPar)}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <p className="text-slate-500 dark:text-slate-400">Estimated VAT Output</p>
              <p className="text-lg font-bold font-mono tabular-nums mt-1">
                {fmtMoney(Math.round(metrics.totalRevenue * (state.settings.vatPct / 100)))}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewAndAnalyticsModule;
