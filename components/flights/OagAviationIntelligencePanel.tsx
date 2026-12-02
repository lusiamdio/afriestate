import React, { useEffect, useState } from 'react';
import {
  ArrowsRightLeftIcon,
  BellAlertIcon,
  BuildingOffice2Icon,
  CalendarIcon,
  GlobeAltIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
} from '@heroicons/react/24/outline';
import {
  getOagAlertsProfile,
  searchOagConnections,
  searchOagFlightInstances,
  searchOagFlightsDirect,
  searchOagMasterCarriers,
  searchOagMasterEquipment,
  searchOagMasterLocations,
  updateOagAlertsProfile,
} from '../../lib/oagFlights';

interface OagAviationIntelligencePanelProps {
  defaultOrigin?: string;
  defaultDestination?: string;
  defaultDate?: string;
}

type OagTab = 'schedules' | 'connections' | 'master-data' | 'alerts';

export const OagAviationIntelligencePanel: React.FC<OagAviationIntelligencePanelProps> = ({
  defaultOrigin = 'CPT',
  defaultDestination = 'LHR',
  defaultDate,
}) => {
  const fallbackDate = defaultDate || new Date().toISOString().split('T')[0];
  const [activeTab, setActiveTab] = useState<OagTab>('schedules');

  // Flight Info state
  const [scheduleMode, setScheduleMode] = useState<'instances' | 'direct'>('instances');
  const [depAirport, setDepAirport] = useState(defaultOrigin);
  const [arrAirport, setArrAirport] = useState(
    defaultDestination.startsWith('ANYWHERE') ? 'LHR' : defaultDestination
  );
  const [depDate, setDepDate] = useState(fallbackDate);
  const [carrierCode, setCarrierCode] = useState('BA');
  const [flightNumber, setFlightNumber] = useState('');
  const [flightContent, setFlightContent] = useState('Status');
  const [flightLoading, setFlightLoading] = useState(false);
  const [flightError, setFlightError] = useState<string | null>(null);
  const [flightRows, setFlightRows] = useState<any[]>([]);

  // Connections state
  const [connOrigin, setConnOrigin] = useState(defaultOrigin);
  const [connDest, setConnDest] = useState(
    defaultDestination.startsWith('ANYWHERE') ? 'JFK' : defaultDestination
  );
  const [connDate, setConnDate] = useState(fallbackDate);
  const [connCarrier, setConnCarrier] = useState('');
  const [connLoading, setConnLoading] = useState(false);
  const [connError, setConnError] = useState<string | null>(null);
  const [connRows, setConnRows] = useState<any[]>([]);

  // Master Data state
  const [masterMode, setMasterMode] = useState<'locations' | 'carriers' | 'equipment'>('locations');
  const [masterQuery, setMasterQuery] = useState('CPT');
  const [masterLoading, setMasterLoading] = useState(false);
  const [masterError, setMasterError] = useState<string | null>(null);
  const [masterRows, setMasterRows] = useState<any[]>([]);

  // Alerts Profile state
  const [alertAccountId, setAlertAccountId] = useState('');
  const [alertProfileJson, setAlertProfileJson] = useState('');
  const [alertLoading, setAlertLoading] = useState(false);
  const [alertSaving, setAlertSaving] = useState(false);
  const [alertError, setAlertError] = useState<string | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  useEffect(() => {
    if (defaultOrigin) {
      setDepAirport(defaultOrigin);
      setConnOrigin(defaultOrigin);
    }
    if (defaultDestination && !defaultDestination.startsWith('ANYWHERE')) {
      setArrAirport(defaultDestination);
      setConnDest(defaultDestination);
    }
    if (defaultDate) {
      setDepDate(defaultDate);
      setConnDate(defaultDate);
    }
  }, [defaultOrigin, defaultDestination, defaultDate]);

  const handleSearchSchedules = async (e: React.FormEvent) => {
    e.preventDefault();
    setFlightLoading(true);
    setFlightError(null);
    try {
      const cleanCarrier = carrierCode.trim().toUpperCase();
      const cleanFlightNum = flightNumber.trim().toUpperCase();
      const useDirect =
        scheduleMode === 'direct' || (!depAirport.trim() && !arrAirport.trim() && cleanCarrier && cleanFlightNum);

      if (useDirect && (!cleanCarrier || !cleanFlightNum)) {
        setFlightError('Enter both IATA Carrier Code (e.g. BA) and Flight Number (e.g. 058) for direct lookup.');
        setFlightLoading(false);
        return;
      }

      const res = useDirect
        ? await searchOagFlightsDirect({
            iataCarrierCode: cleanCarrier,
            flightNumber: cleanFlightNum,
            departureDate: depDate,
            content: flightContent,
            limit: 10,
          })
        : await searchOagFlightInstances({
            departureAirport: depAirport.trim().toUpperCase() || undefined,
            arrivalAirport: arrAirport.trim().toUpperCase() || undefined,
            departureDate: depDate,
            carrierCode: cleanCarrier || undefined,
            flightNumber: cleanFlightNum || undefined,
            limit: 10,
          });

      const list = Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data?.flights)
        ? res.data.flights
        : Array.isArray(res?.data)
        ? res.data
        : res?.data && typeof res.data === 'object' && !Array.isArray(res.data)
        ? [res.data]
        : [];
      setFlightRows(list);
    } catch (err: any) {
      setFlightRows([]);
      setFlightError(err?.message || 'Unable to query OAG Flight Info schedules.');
    } finally {
      setFlightLoading(false);
    }
  };

  const handleSearchConnections = async (e: React.FormEvent) => {
    e.preventDefault();
    setConnLoading(true);
    setConnError(null);
    try {
      const res = await searchOagConnections({
        departureAirport: connOrigin.trim().toUpperCase(),
        arrivalAirport: connDest.trim().toUpperCase(),
        departureDate: connDate,
        carrierCode: connCarrier.trim().toUpperCase() || undefined,
        limit: 10,
      });
      const list = Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data?.connections)
        ? res.data.connections
        : Array.isArray(res?.data)
        ? res.data
        : [];
      setConnRows(list);
    } catch (err: any) {
      setConnRows([]);
      setConnError(err?.message || 'Unable to query OAG Flight Connections.');
    } finally {
      setConnLoading(false);
    }
  };

  const handleSearchMasterData = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = masterQuery.trim();
    if (!q && masterMode !== 'equipment') return;
    setMasterLoading(true);
    setMasterError(null);
    try {
      const res =
        masterMode === 'locations'
          ? await searchOagMasterLocations({ query: q, limit: 1 })
          : masterMode === 'carriers'
          ? await searchOagMasterCarriers({ query: q, limit: 1 })
          : await searchOagMasterEquipment({ query: q || undefined, limit: 1 });
      const list = Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
        ? res.data
        : [];
      setMasterRows(list);
    } catch (err: any) {
      setMasterRows([]);
      setMasterError(err?.message || 'Unable to query OAG Master Data.');
    } finally {
      setMasterLoading(false);
    }
  };

  const handleFetchAlertsProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = alertAccountId.trim();
    if (!cleanId) {
      setAlertError('Enter your OAG Alerts account ID.');
      return;
    }
    setAlertLoading(true);
    setAlertError(null);
    setAlertMessage(null);
    try {
      const res = await getOagAlertsProfile(cleanId);
      setAlertProfileJson(JSON.stringify(res?.data ?? {}, null, 2));
      setAlertMessage('Loaded OAG flight alerts profile.');
    } catch (err: any) {
      setAlertError(err?.message || 'Unable to load OAG Alerts profile.');
    } finally {
      setAlertLoading(false);
    }
  };

  const handleSaveAlertsProfile = async () => {
    const cleanId = alertAccountId.trim();
    if (!cleanId) {
      setAlertError('Enter your OAG Alerts account ID.');
      return;
    }
    let parsed: Record<string, any>;
    try {
      parsed = alertProfileJson.trim() ? JSON.parse(alertProfileJson) : {};
    } catch {
      setAlertError('Profile payload must be valid JSON.');
      return;
    }
    setAlertSaving(true);
    setAlertError(null);
    setAlertMessage(null);
    try {
      const res = await updateOagAlertsProfile(cleanId, parsed);
      setAlertProfileJson(JSON.stringify(res?.data ?? parsed, null, 2));
      setAlertMessage('Updated OAG flight alerts profile.');
    } catch (err: any) {
      setAlertError(err?.message || 'Unable to update OAG Alerts profile.');
    } finally {
      setAlertSaving(false);
    }
  };

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#008F45] flex items-center gap-1.5">
            <GlobeAltIcon className="w-4 h-4" />
            <span>Global Airline Schedules, Connections &amp; Reference Desk</span>
          </p>
          <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white mt-0.5">
            Flight Info, Connections &amp; Master Data
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Look up scheduled flight instances, multi-leg global connections, and official IATA/ICAO airport &amp; airline codes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'schedules', label: 'Flight Info', icon: PaperAirplaneIcon },
              { id: 'connections', label: 'Connections', icon: ArrowsRightLeftIcon },
              { id: 'master-data', label: 'Master Data', icon: BuildingOffice2Icon },
              { id: 'alerts', label: 'Alerts Profile', icon: BellAlertIcon },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#008F45] text-white'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-[#008F45]'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: FLIGHT INFO SCHEDULES & DIRECT LOOKUP */}
      {activeTab === 'schedules' && (
        <div className="space-y-4">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setScheduleMode('instances')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                scheduleMode === 'instances'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Route Schedules (v2)
            </button>
            <button
              type="button"
              onClick={() => setScheduleMode('direct')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                scheduleMode === 'direct'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Direct Flight Status
            </button>
          </div>

          <form onSubmit={handleSearchSchedules} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {scheduleMode === 'instances' ? (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">From (IATA)</label>
                  <input
                    type="text"
                    value={depAirport}
                    onChange={(e) => setDepAirport(e.target.value.toUpperCase())}
                    placeholder="CPT"
                    maxLength={5}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">To (IATA)</label>
                  <input
                    type="text"
                    value={arrAirport}
                    onChange={(e) => setArrAirport(e.target.value.toUpperCase())}
                    placeholder="LHR"
                    maxLength={5}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold uppercase"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Content</label>
                <select
                  value={flightContent}
                  onChange={(e) => setFlightContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  <option value="Status">Status</option>
                  <option value="Status,Seats">Status &amp; Seats</option>
                  <option value="Schedule">Schedule</option>
                </select>
              </div>
            )}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Departure Date</label>
              <div className="relative">
                <CalendarIcon className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={depDate}
                  onChange={(e) => setDepDate(e.target.value)}
                  className="w-full pl-8 pr-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Carrier {scheduleMode === 'direct' ? '(Req.)' : '(Opt.)'}
              </label>
              <input
                type="text"
                value={carrierCode}
                onChange={(e) => setCarrierCode(e.target.value.toUpperCase())}
                placeholder="BA / SA"
                maxLength={5}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Flight # {scheduleMode === 'direct' ? '(Req.)' : '(Opt.)'}
              </label>
              <input
                type="text"
                value={flightNumber}
                onChange={(e) => setFlightNumber(e.target.value)}
                placeholder="058"
                maxLength={6}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={flightLoading}
                className="w-full py-2.5 px-3 rounded-xl bg-[#008F45] hover:bg-[#006B35] text-white text-xs font-bold disabled:opacity-60 flex items-center justify-center gap-1.5"
              >
                <MagnifyingGlassIcon className="w-3.5 h-3.5" />
                <span>{flightLoading ? 'Searching...' : scheduleMode === 'direct' ? 'Lookup Flight' : 'Search Schedules'}</span>
              </button>
            </div>
          </form>

          {flightError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {flightError}
            </div>
          )}

          {flightRows.length > 0 && (
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase text-[10px] font-bold">
                  <tr>
                    <th className="px-3 py-2.5">Flight</th>
                    <th className="px-3 py-2.5">Route</th>
                    <th className="px-3 py-2.5">Departure</th>
                    <th className="px-3 py-2.5">Arrival</th>
                    <th className="px-3 py-2.5">Aircraft</th>
                    <th className="px-3 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {flightRows.slice(0, 12).map((row, idx) => {
                    const carrier = row?.carrierCode?.iata || row?.carrier?.iata || carrierCode || '—';
                    const num = row?.flightNumber || row?.flightDesignator?.flightNumber || '';
                    const depCode = row?.departure?.airport?.iata || row?.departure?.airport?.icao || depAirport;
                    const arrCode = row?.arrival?.airport?.iata || row?.arrival?.airport?.icao || arrAirport;
                    const depTimeRaw =
                      row?.departure?.passengerLocalTime?.scheduled ||
                      row?.departure?.time?.local?.scheduled ||
                      (typeof row?.departure?.time?.local === 'string'
                        ? `${row?.departure?.date?.local ? `${row.departure.date.local} ` : ''}${row.departure.time.local}`
                        : null) ||
                      '—';
                    const arrTimeRaw =
                      row?.arrival?.passengerLocalTime?.scheduled ||
                      row?.arrival?.time?.local?.scheduled ||
                      (typeof row?.arrival?.time?.local === 'string'
                        ? `${row?.arrival?.date?.local ? `${row.arrival.date.local} ` : ''}${row.arrival.time.local}`
                        : null) ||
                      '—';
                    const aircraft =
                      row?.aircraftType?.iata ||
                      row?.equipment?.aircraftCode?.iata ||
                      row?.aircraft?.iata ||
                      '—';
                    const state =
                      row?.statusDetails?.[0]?.flightState ||
                      row?.status ||
                      row?.flightType ||
                      'Scheduled';
                    return (
                      <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-3 py-2.5 font-mono font-bold text-[#008F45]">
                          {carrier} {num}
                        </td>
                        <td className="px-3 py-2.5 font-mono font-semibold">
                          {depCode} → {arrCode}
                        </td>
                        <td className="px-3 py-2.5 font-mono">{String(depTimeRaw)}</td>
                        <td className="px-3 py-2.5 font-mono">{String(arrTimeRaw)}</td>
                        <td className="px-3 py-2.5 font-mono">{String(aircraft)}</td>
                        <td className="px-3 py-2.5 font-semibold">{String(state)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CONNECTIONS */}
      {activeTab === 'connections' && (
        <div className="space-y-4">
          <form onSubmit={handleSearchConnections} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Origin Airport</label>
              <input
                type="text"
                required
                value={connOrigin}
                onChange={(e) => setConnOrigin(e.target.value.toUpperCase())}
                placeholder="CPT"
                maxLength={5}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Destination Airport</label>
              <input
                type="text"
                required
                value={connDest}
                onChange={(e) => setConnDest(e.target.value.toUpperCase())}
                placeholder="JFK"
                maxLength={5}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Travel Date</label>
              <input
                type="date"
                value={connDate}
                onChange={(e) => setConnDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Carrier Filter (Opt.)</label>
              <input
                type="text"
                value={connCarrier}
                onChange={(e) => setConnCarrier(e.target.value.toUpperCase())}
                placeholder="KQ / ET"
                maxLength={8}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono uppercase"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={connLoading}
                className="w-full py-2.5 px-3 rounded-xl bg-[#008F45] hover:bg-[#006B35] text-white text-xs font-bold disabled:opacity-60 flex items-center justify-center gap-1.5"
              >
                <ArrowsRightLeftIcon className="w-3.5 h-3.5" />
                <span>{connLoading ? 'Finding...' : 'Find Connections'}</span>
              </button>
            </div>
          </form>

          {connError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {connError}
            </div>
          )}

          {connRows.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {connRows.slice(0, 10).map((conn, idx) => {
                const numberedLegs = [conn?.leg1, conn?.leg2, conn?.leg3, conn?.leg4].filter(Boolean);
                const legs = Array.isArray(conn?.legs)
                  ? conn.legs
                  : Array.isArray(conn?.segments)
                  ? conn.segments
                  : numberedLegs;
                const elapsedVal = conn?.elapsedTime ?? conn?.totalDuration ?? conn?.journeyTime ?? '';
                const elapsedLabel =
                  typeof elapsedVal === 'number'
                    ? `${Math.floor(elapsedVal / 60)}h ${elapsedVal % 60}m`
                    : String(elapsedVal || '');
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="font-mono text-[#008F45]">
                        {conn?.departure?.airport?.iata || connOrigin} → {conn?.arrival?.airport?.iata || connDest}
                      </span>
                      {elapsedLabel && <span className="text-slate-500 font-mono">{elapsedLabel}</span>}
                    </div>
                    {legs.length > 0 ? (
                      <div className="space-y-1">
                        {legs.map((leg: any, lIdx: number) => (
                          <p key={lIdx} className="text-[11px] font-mono text-slate-700 dark:text-slate-300">
                            Leg {lIdx + 1}:{' '}
                            {leg?.carrier?.iata || leg?.carrierCode?.iata || leg?.marketingCarrier?.iata || '—'}{' '}
                            {leg?.flightNumber || ''} ·{' '}
                            {leg?.departure?.airport?.iata || leg?.departureAirport || '—'}{' '}
                            {leg?.departure?.localTime ? `(${leg.departure.localTime})` : ''} →{' '}
                            {leg?.arrival?.airport?.iata || leg?.arrivalAirport || '—'}{' '}
                            {leg?.arrival?.localTime ? `(${leg.arrival.localTime})` : ''}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <pre className="text-[11px] font-mono text-slate-600 dark:text-slate-300 overflow-x-auto">
                        {JSON.stringify(conn, null, 2).slice(0, 320)}
                      </pre>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MASTER DATA */}
      {activeTab === 'master-data' && (
        <div className="space-y-4">
          <form onSubmit={handleSearchMasterData} className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Dataset</label>
              <select
                value={masterMode}
                onChange={(e) => {
                  const next = e.target.value as 'locations' | 'carriers' | 'equipment';
                  setMasterMode(next);
                  setMasterQuery(next === 'locations' ? 'CPT' : next === 'carriers' ? 'SA' : '789');
                  setMasterRows([]);
                }}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                <option value="locations">Airports &amp; Cities (Locations)</option>
                <option value="carriers">Airlines (Carriers)</option>
                <option value="equipment">Aircraft Equipment</option>
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                {masterMode === 'locations'
                  ? 'IATA / ICAO Code or City Code'
                  : masterMode === 'carriers'
                  ? 'Airline IATA / ICAO Code or Carrier Name'
                  : 'Aircraft IATA / ICAO Code (Opt.)'}
              </label>
              <input
                type="text"
                required={masterMode !== 'equipment'}
                value={masterQuery}
                onChange={(e) => setMasterQuery(e.target.value)}
                placeholder={
                  masterMode === 'locations'
                    ? 'e.g. CPT, NBO, JNB'
                    : masterMode === 'carriers'
                    ? 'e.g. SA, KQ, BA'
                    : 'e.g. 789, 359, B789'
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={masterLoading}
              className="py-2.5 px-4 rounded-xl bg-[#008F45] hover:bg-[#006B35] text-white text-xs font-bold disabled:opacity-60 flex items-center gap-1.5"
            >
              <MagnifyingGlassIcon className="w-3.5 h-3.5" />
              <span>{masterLoading ? 'Looking up...' : 'Query Master Data'}</span>
            </button>
          </form>

          {masterError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {masterError}
            </div>
          )}

          {masterRows.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {masterRows.slice(0, 12).map((item, idx) => {
                const equipLabel = [
                  item?.specification?.iata?.manufacturer?.name,
                  item?.specification?.iata?.model,
                ]
                  .filter(Boolean)
                  .join(' ');
                const title =
                  item?.name ||
                  item?.carrierName ||
                  item?.airportName ||
                  item?.aircraftName ||
                  equipLabel ||
                  'Reference Record';
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-1 text-xs"
                  >
                    <p className="font-bold text-slate-900 dark:text-white">{title}</p>
                    <p className="font-mono text-[#008F45] font-semibold">
                      IATA: {item?.code?.iata || item?.iataCode || item?.iata || '—'} · ICAO:{' '}
                      {item?.code?.icao || item?.icaoCode || item?.icao || '—'}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {[
                        item?.place?.city?.name ||
                          item?.city?.name ||
                          item?.cityName ||
                          item?.category?.iata?.description,
                        item?.place?.country?.name ||
                          item?.domicile?.country?.name ||
                          item?.country?.name ||
                          item?.countryCode ||
                          (item?.engine?.type ? `${item.engine.count || ''}x ${item.engine.type}`.trim() : null),
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ALERTS PROFILE */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          <form onSubmit={handleFetchAlertsProfile} className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                OAG Alerts Account ID
              </label>
              <input
                type="text"
                required
                value={alertAccountId}
                onChange={(e) => setAlertAccountId(e.target.value)}
                placeholder="Enter your OAG alerts accountId"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={alertLoading}
              className="py-2.5 px-4 rounded-xl bg-[#008F45] hover:bg-[#006B35] text-white text-xs font-bold disabled:opacity-60 flex items-center gap-1.5"
            >
              <MagnifyingGlassIcon className="w-3.5 h-3.5" />
              <span>{alertLoading ? 'Loading...' : 'Load Profile'}</span>
            </button>
          </form>

          {alertError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {alertError}
            </div>
          )}

          {alertMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300">
              {alertMessage}
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-[11px] font-semibold text-slate-500">
              Alert Profile Configuration (JSON)
            </label>
            <textarea
              rows={6}
              value={alertProfileJson}
              onChange={(e) => setAlertProfileJson(e.target.value)}
              placeholder='{\n  "webhookUrl": "https://example.com/webhooks/oag"\n}'
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveAlertsProfile}
                disabled={alertSaving || !alertAccountId.trim()}
                className="py-2 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold disabled:opacity-50"
              >
                {alertSaving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default OagAviationIntelligencePanel;
