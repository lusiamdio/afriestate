import React, { useMemo, useState } from 'react';
import {
  ArrowDownTrayIcon,
  BuildingOffice2Icon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  CreditCardIcon,
  MegaphoneIcon,
  PlusIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserPlusIcon,
} from '@heroicons/react/24/outline';
import { GoogleGenAI } from '../../../lib/ai';
import type {
  HotelEventBooking,
  HotelMarketingCampaign,
  HotelOperatingSystemState,
  HotelPaymentRecord,
  HotelPosCharge,
  HotelProcurementItem,
  HotelPropertyAsset,
  HotelSettingsConfig,
  HotelStaffMember,
} from '../hotelCommandTypes';
import { downloadCsvFile, downloadTextDocument, formatIsoDateOffset } from '../hotelCommandStorage';

interface OperationsAndAdminModulesProps {
  mode: 'Marketing' | 'Payments' | 'Property' | 'Team' | 'Settings';
  state: HotelOperatingSystemState;
  activeProperty: HotelPropertyAsset;
  onAddCampaign: (campaign: Omit<HotelMarketingCampaign, 'id'>) => void;
  onToggleCampaignStatus: (campaignId: string) => void;
  onRecordPayment: (payment: Omit<HotelPaymentRecord, 'id' | 'timestamp' | 'invoiceNumber'>) => void;
  onPostPosCharge: (charge: Omit<HotelPosCharge, 'id' | 'timestamp' | 'postedToFolio'>) => void;
  onAddEventBooking: (event: Omit<HotelEventBooking, 'id'>) => void;
  onRequestProcurementPo: (itemId: string) => void;
  onSwitchProperty: (propertyId: string) => void;
  onAddProperty: (prop: { name: string; city: string; country: string; rooms: number; currency: string }) => void;
  onAddStaff: (staff: Omit<HotelStaffMember, 'id'>) => void;
  onToggleStaffAttendance: (staffId: string) => void;
  onUpdateSettings: (patch: Partial<HotelSettingsConfig>) => void;
  onToggleIntegration: (integrationId: string) => void;
  onToggleNotification: (key: string) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const DEPARTMENTS: HotelStaffMember['department'][] = [
  'Management',
  'Front Desk',
  'Reservations',
  'Housekeeping',
  'Maintenance',
  'Finance',
  'Sales',
  'Marketing',
  'Food & Beverage',
  'Security',
];

const ROLES: HotelStaffMember['role'][] = [
  'Super Administrator',
  'Hotel Owner',
  'General Manager',
  'Operations Manager',
  'Front Desk Manager',
  'Receptionist',
  'Revenue Manager',
  'Accountant',
  'Housekeeping Supervisor',
  'Housekeeping Staff',
  'Maintenance Technician',
  'Marketing Manager',
];

const OperationsAndAdminModules: React.FC<OperationsAndAdminModulesProps> = ({
  mode,
  state,
  activeProperty,
  onAddCampaign,
  onToggleCampaignStatus,
  onRecordPayment,
  onPostPosCharge,
  onAddEventBooking,
  onRequestProcurementPo,
  onSwitchProperty,
  onAddProperty,
  onAddStaff,
  onToggleStaffAttendance,
  onUpdateSettings,
  onToggleIntegration,
  onToggleNotification,
  onToast,
}) => {
  // Marketing state
  const [campName, setCampName] = useState('');
  const [campChannel, setCampChannel] = useState<HotelMarketingCampaign['channel']>('Promo Code');
  const [campPromo, setCampPromo] = useState('');
  const [campDiscount, setCampDiscount] = useState(10);
  const [aiMarketingCopy, setAiMarketingCopy] = useState('');
  const [aiMarketingBusy, setAiMarketingBusy] = useState(false);

  // Payments & POS state
  const [payBookingRef, setPayBookingRef] = useState(state.reservations[0]?.reference || '');
  const [payKind, setPayKind] = useState<HotelPaymentRecord['kind']>('Balance');
  const [payMethod, setPayMethod] = useState<HotelPaymentRecord['method']>('Credit Card');
  const [payAmount, setPayAmount] = useState(2500);
  const [posBookingRef, setPosBookingRef] = useState(state.reservations[0]?.reference || '');
  const [posDept, setPosDept] = useState<HotelPosCharge['department']>('Restaurant');
  const [posDesc, setPosDesc] = useState('');
  const [posAmount, setPosAmount] = useState(350);

  // Property Hub sub-tabs
  const [propertyTab, setPropertyTab] = useState<
    'Profile' | 'Events' | 'Procurement' | 'Compliance' | 'Portfolio'
  >('Profile');
  const [eventTitle, setEventTitle] = useState('');
  const [eventClient, setEventClient] = useState('');
  const [eventDate, setEventDate] = useState(formatIsoDateOffset(4));
  const [eventGuests, setEventGuests] = useState(30);
  const [eventQuote, setEventQuote] = useState(28000);
  const [newPropName, setNewPropName] = useState('');
  const [newPropCity, setNewPropCity] = useState('');
  const [newPropCountry, setNewPropCountry] = useState('Kenya');
  const [newPropRooms, setNewPropRooms] = useState(40);

  // Team state
  const [teamDeptFilter, setTeamDeptFilter] = useState<'All' | HotelStaffMember['department']>('All');
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<HotelStaffMember['role']>('Receptionist');
  const [staffDept, setStaffDept] = useState<HotelStaffMember['department']>('Front Desk');
  const [staffShift, setStaffShift] = useState('07:00 – 15:30');

  // Settings state
  const [settingsTab, setSettingsTab] = useState<'General' | 'Rules & Tax' | 'Integrations' | 'Security & Audit'>(
    'General'
  );

  const propCampaigns = useMemo(
    () => state.campaigns.filter((c) => c.propertyId === activeProperty.id),
    [state.campaigns, activeProperty.id]
  );
  const propPayments = useMemo(
    () => state.payments.filter((p) => p.propertyId === activeProperty.id),
    [state.payments, activeProperty.id]
  );
  const propPos = useMemo(
    () => state.posCharges.filter((p) => p.propertyId === activeProperty.id),
    [state.posCharges, activeProperty.id]
  );
  const propReservations = useMemo(
    () => state.reservations.filter((r) => r.propertyId === activeProperty.id),
    [state.reservations, activeProperty.id]
  );
  const propEvents = useMemo(
    () => state.events.filter((e) => e.propertyId === activeProperty.id),
    [state.events, activeProperty.id]
  );
  const propProcurement = useMemo(
    () => state.procurement.filter((p) => p.propertyId === activeProperty.id),
    [state.procurement, activeProperty.id]
  );
  const propStaff = useMemo(
    () => state.staff.filter((s) => s.propertyId === activeProperty.id),
    [state.staff, activeProperty.id]
  );

  // =========================================================================
  // TAB 10: MARKETING, PROMOTIONS & DIRECT CONVERSION
  // =========================================================================
  if (mode === 'Marketing') {
    const totalCampaignRev = propCampaigns.reduce((s, c) => s + c.revenueGenerated, 0);
    const totalAdSpend = propCampaigns.reduce((s, c) => s + c.adSpend, 0);
    const blendedRoas = totalAdSpend > 0 ? (totalCampaignRev / totalAdSpend).toFixed(1) : '0.0';

    const generateCampaignCopy = async () => {
      setAiMarketingBusy(true);
      try {
        const ai = new GoogleGenAI({});
        const res = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `Create a crisp 3-line direct booking promotional email & WhatsApp message for "${activeProperty.name}" (${activeProperty.city}, ${activeProperty.country}) featuring promo code "${campPromo || 'DIRECT12'}" with ${campDiscount}% direct savings and complimentary flexible check-in.`,
        });
        if (res.text?.trim()) {
          setAiMarketingCopy(res.text.trim());
          onToast('AI campaign copy generated.', 'success');
          setAiMarketingBusy(false);
          return;
        }
      } catch {
        // Fallback below
      }
      setAiMarketingCopy(
        `Exclusive Direct Privilege at ${activeProperty.name}: Reserve your ${activeProperty.city} suite using code ${campPromo || 'DIRECT12'} for ${campDiscount}% savings, priority room selection, and flexible cancellation.`
      );
      onToast('Direct campaign copy generated.', 'info');
      setAiMarketingBusy(false);
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
              Direct Booking Marketing & Promo Engine
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Promo codes, abandoned-cart recovery, corporate outreach & direct ROAS optimization
            </p>
          </div>
          <button
            type="button"
            disabled={aiMarketingBusy}
            onClick={generateCampaignCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
          >
            <SparklesIcon className="w-4 h-4" />
            <span>{aiMarketingBusy ? 'Drafting Copy...' : 'AI Campaign Copy'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Active Campaigns', value: String(propCampaigns.filter((c) => c.status === 'Active').length) },
            { label: 'Attributed Revenue', value: `${activeProperty.baseCurrency} ${totalCampaignRev.toLocaleString()}` },
            { label: 'Marketing Investment', value: `${activeProperty.baseCurrency} ${totalAdSpend.toLocaleString()}` },
            { label: 'Blended Direct ROAS', value: `${blendedRoas}x` },
          ].map((k) => (
            <div key={k.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-500">{k.label}</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">{k.value}</p>
            </div>
          ))}
        </div>

        {aiMarketingCopy && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#C9A35D]">Generated Direct Offer Copy</p>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(aiMarketingCopy).catch(() => {});
                  onToast('Campaign copy copied to clipboard.', 'success');
                }}
                className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:underline"
              >
                Copy text
              </button>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">{aiMarketingCopy}</p>
          </div>
        )}

        {/* Create Campaign Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Launch Promo Code or Recovery Campaign</h3>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              type="text"
              value={campName}
              onChange={(e) => setCampName(e.target.value)}
              placeholder="Campaign title (e.g. Executive Autumn Direct)"
              className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <select
              value={campChannel}
              onChange={(e) => setCampChannel(e.target.value as HotelMarketingCampaign['channel'])}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            >
              <option value="Promo Code">Promo Code</option>
              <option value="Abandoned Recovery">Abandoned Recovery</option>
              <option value="Email">Email Broadcast</option>
              <option value="WhatsApp">WhatsApp VIP</option>
              <option value="SMS">SMS Flash Offer</option>
            </select>
            <input
              type="text"
              value={campPromo}
              onChange={(e) => setCampPromo(e.target.value.toUpperCase())}
              placeholder="CODE (e.g. VIP15)"
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
            />
            <button
              type="button"
              onClick={() => {
                if (!campName.trim()) {
                  onToast('Enter a campaign title.', 'error');
                  return;
                }
                onAddCampaign({
                  propertyId: activeProperty.id,
                  name: campName.trim(),
                  channel: campChannel,
                  targetSegment: 'Direct Website & Returning Guests',
                  promoCode: campPromo.trim() || 'DIRECT10',
                  discountPct: campDiscount,
                  status: 'Active',
                  reach: 1200,
                  openRatePct: 48.0,
                  ctrPct: 12.4,
                  conversions: 0,
                  revenueGenerated: 0,
                  adSpend: 2500,
                });
                setCampName('');
                setCampPromo('');
              }}
              className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
            >
              <MegaphoneIcon className="w-4 h-4" />
              <span>Launch</span>
            </button>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>Discount %:</span>
            <input
              type="number"
              min={1}
              max={60}
              value={campDiscount}
              onChange={(e) => setCampDiscount(Number(e.target.value) || 10)}
              className="w-20 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
            />
          </div>
        </div>

        {/* Campaigns Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Campaign</th>
                  <th className="py-3 px-3">Channel / Code</th>
                  <th className="py-3 px-3 text-right">Open / CTR</th>
                  <th className="py-3 px-3 text-right">Bookings</th>
                  <th className="py-3 px-3 text-right">Revenue</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {propCampaigns.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{c.name}</p>
                      <p className="text-[11px] text-slate-500">{c.targetSegment}</p>
                    </td>
                    <td className="py-3 px-3">
                      <span>{c.channel}</span>
                      {c.promoCode && (
                        <span className="ml-2 font-mono font-bold text-[#C9A35D]">{c.promoCode} (-{c.discountPct}%)</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {c.openRatePct}% / {c.ctrPct}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{c.conversions}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold tabular-nums">
                      {activeProperty.baseCurrency} {c.revenueGenerated.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleCampaignStatus(c.id)}
                        className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        {c.status}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TAB 11: PAYMENTS, HOTEL POS FOLIO & SHIFT RECONCILIATION
  // =========================================================================
  if (mode === 'Payments') {
    const settledTotal = propPayments
      .filter((p) => p.status === 'Settled')
      .reduce((s, p) => s + p.amount, 0);
    const overdueTotal = propPayments
      .filter((p) => p.status === 'Overdue' || p.status === 'Pending')
      .reduce((s, p) => s + p.amount, 0);
    const posTotal = propPos.reduce((s, c) => s + c.amount, 0);

    const exportLedgerCsv = () => {
      downloadCsvFile(
        `${activeProperty.name.toLowerCase().replace(/\s+/g, '-')}-ledger.csv`,
        ['Invoice', 'Timestamp', 'Booking Ref', 'Guest', 'Type', 'Method', 'Amount', 'Tax', 'Status'],
        propPayments.map((p) => [
          p.invoiceNumber,
          p.timestamp,
          p.bookingRef,
          p.guestName,
          p.kind,
          p.method,
          p.amount,
          p.taxAmount,
          p.status,
        ])
      );
      onToast('Payment & tax ledger exported to CSV.', 'success');
    };

    const downloadReceipt = (pay: HotelPaymentRecord) => {
      const content = [
        `${activeProperty.name} — TAX INVOICE / SETTLEMENT RECEIPT`,
        `Tax Reg: ${activeProperty.taxNumber} | Reg: ${activeProperty.registrationNumber}`,
        `Invoice #: ${pay.invoiceNumber}`,
        `Date/Time: ${pay.timestamp}`,
        `Booking Reference: ${pay.bookingRef}`,
        `Guest: ${pay.guestName}`,
        `Transaction Type: ${pay.kind}`,
        `Payment Method: ${pay.method}`,
        `Amount: ${activeProperty.baseCurrency} ${pay.amount.toLocaleString()} (incl. Tax ${activeProperty.baseCurrency} ${pay.taxAmount.toLocaleString()})`,
        `Status: ${pay.status}`,
      ].join('\n');
      downloadTextDocument(`${pay.invoiceNumber}.txt`, content);
      onToast(`Downloaded ${pay.invoiceNumber}.txt`, 'success');
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
              Guest Folios, Payments & Shift Reconciliation
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Collect balances, record refunds, post F&amp;B / Spa / Laundry POS charges directly to guest folios
            </p>
          </div>
          <button
            type="button"
            onClick={exportLedgerCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            <span>Export Financial Ledger CSV</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Settled Collections', value: `${activeProperty.baseCurrency} ${settledTotal.toLocaleString()}` },
            { label: 'Open / Overdue Balances', value: `${activeProperty.baseCurrency} ${overdueTotal.toLocaleString()}` },
            { label: 'Hotel POS Folio Revenue', value: `${activeProperty.baseCurrency} ${posTotal.toLocaleString()}` },
            { label: 'VAT / Tax Rate', value: `${state.settings.vatPct}% (+${state.settings.tourismLevyPct}% Levy)` },
          ].map((k) => (
            <div key={k.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-500">{k.label}</p>
              <p className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">{k.value}</p>
            </div>
          ))}
        </div>

        {/* Dual Action Forms: Record Payment + Post Hotel POS Charge */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <CreditCardIcon className="w-4 h-4 text-[#C9A35D]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Collect / Record Settlement</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <select
                value={payBookingRef}
                onChange={(e) => setPayBookingRef(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                {propReservations.map((r) => (
                  <option key={r.id} value={r.reference}>
                    {r.reference} · {r.guestName}
                  </option>
                ))}
              </select>
              <select
                value={payKind}
                onChange={(e) => setPayKind(e.target.value as HotelPaymentRecord['kind'])}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option value="Deposit">Deposit</option>
                <option value="Balance">Balance</option>
                <option value="Full Settlement">Full Settlement</option>
                <option value="Refund">Refund</option>
                <option value="Reversal">Reversal</option>
              </select>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as HotelPaymentRecord['method'])}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="EFT / Bank Transfer">EFT / Bank Transfer</option>
                <option value="Mobile Money">Mobile Money</option>
                <option value="Digital Wallet">Digital Wallet</option>
                <option value="Cash">Cash</option>
                <option value="Corporate Account">Corporate Account</option>
              </select>
              <input
                type="number"
                min={1}
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value) || 0)}
                placeholder="Amount"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const target = propReservations.find((r) => r.reference === payBookingRef);
                if (!target || payAmount <= 0) {
                  onToast('Select a valid reservation and positive amount.', 'error');
                  return;
                }
                const taxPart = Math.round((payAmount * state.settings.vatPct) / (100 + state.settings.vatPct));
                onRecordPayment({
                  propertyId: activeProperty.id,
                  bookingRef: target.reference,
                  guestName: target.guestName,
                  kind: payKind,
                  method: payMethod,
                  amount: payAmount,
                  taxAmount: taxPart,
                  status: payKind === 'Refund' || payKind === 'Reversal' ? 'Refunded' : 'Settled',
                });
              }}
              className="px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
            >
              Post Payment to Ledger
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Post Hotel POS Charge to Guest Folio</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <select
                value={posBookingRef}
                onChange={(e) => setPosBookingRef(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                {propReservations.map((r) => (
                  <option key={r.id} value={r.reference}>
                    {r.reference} · Rm {r.assignedRoomNumber || 'TBA'} ({r.guestName})
                  </option>
                ))}
              </select>
              <select
                value={posDept}
                onChange={(e) => setPosDept(e.target.value as HotelPosCharge['department'])}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option value="Restaurant">Restaurant</option>
                <option value="Bar">Bar & Lounge</option>
                <option value="Spa">Spa & Hydrotherapy</option>
                <option value="Laundry">Laundry & Pressing</option>
                <option value="Room Service">Room Service</option>
                <option value="Minibar">Minibar Restock</option>
                <option value="Transfer">Airport Chauffeur</option>
              </select>
              <input
                type="text"
                value={posDesc}
                onChange={(e) => setPosDesc(e.target.value)}
                placeholder="Charge item description"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                type="number"
                min={1}
                value={posAmount}
                onChange={(e) => setPosAmount(Number(e.target.value) || 0)}
                placeholder="Charge amount"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const target = propReservations.find((r) => r.reference === posBookingRef);
                if (!target || posAmount <= 0) {
                  onToast('Select a guest folio and positive charge amount.', 'error');
                  return;
                }
                onPostPosCharge({
                  propertyId: activeProperty.id,
                  bookingRef: target.reference,
                  roomNumber: target.assignedRoomNumber || 'TBA',
                  department: posDept,
                  description: posDesc.trim() || `${posDept} folio charge`,
                  amount: posAmount,
                });
                setPosDesc('');
              }}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Add Charge to Guest Bill
            </button>
          </div>
        </div>

        {/* Payment Ledger */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Invoice</th>
                  <th className="py-3 px-3">Guest / Ref</th>
                  <th className="py-3 px-3">Kind · Method</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Document</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {propPayments.map((pay) => (
                  <tr key={pay.id}>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900 dark:text-white">
                      {pay.invoiceNumber}
                      <p className="text-[11px] font-normal text-slate-500">{pay.timestamp}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold">{pay.guestName}</p>
                      <p className="text-[11px] font-mono text-slate-500">{pay.bookingRef}</p>
                    </td>
                    <td className="py-3 px-3">
                      {pay.kind} · <span className="text-slate-500">{pay.method}</span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold tabular-nums">
                      {activeProperty.baseCurrency} {pay.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`font-semibold ${
                          pay.status === 'Settled'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : pay.status === 'Overdue'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-300'
                        }`}
                      >
                        {pay.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => downloadReceipt(pay)}
                        className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Tax Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TAB 12: PROPERTY MANAGEMENT, EVENTS, PROCUREMENT, COMPLIANCE & PORTFOLIO
  // =========================================================================
  if (mode === 'Property') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
              Property Operations, Events, Procurement & Portfolio
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Facilities infrastructure, conference & banqueting, par inventory, statutory compliance, ESG & multi-property owner portal
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['Profile', 'Events', 'Procurement', 'Compliance', 'Portfolio'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPropertyTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  propertyTab === t
                    ? 'bg-[#0B1628] text-white border-[#0B1628] dark:bg-[#C9A35D] dark:text-[#0B1628] dark:border-[#C9A35D]'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {propertyTab === 'Profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <BuildingOffice2Icon className="w-5 h-5 text-[#C9A35D]" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{activeProperty.name}</h3>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-slate-500">Category & Stars</p>
                  <p className="font-semibold mt-0.5">
                    {activeProperty.category} · {activeProperty.starRating}★
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Location</p>
                  <p className="font-semibold mt-0.5">
                    {activeProperty.city}, {activeProperty.country}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Structure</p>
                  <p className="font-semibold font-mono tabular-nums mt-0.5">
                    {activeProperty.buildings} Bldg · {activeProperty.floors} Floors · {activeProperty.totalRooms} Rooms
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Check-In / Out</p>
                  <p className="font-semibold font-mono tabular-nums mt-0.5">
                    {activeProperty.checkInTime} / {activeProperty.checkOutTime}
                  </p>
                </div>
              </div>
              <div className="text-xs">
                <p className="text-slate-500 mb-1.5">Property Amenities</p>
                <div className="flex flex-wrap gap-1.5">
                  {activeProperty.amenities.map((a) => (
                    <span
                      key={a}
                      className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Hotel Venues, Facilities & Energy Telemetry
              </h3>
              <div className="space-y-2">
                {activeProperty.facilities.map((fac) => (
                  <div
                    key={fac.name}
                    className="flex items-center justify-between p-3 rounded-lg bg-[#F6F7F9] dark:bg-slate-800/70 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{fac.name}</p>
                      <p className="text-slate-500">
                        {fac.type} · Capacity {fac.capacity}
                      </p>
                    </div>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">{fac.status}</span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <p className="text-slate-500">Solar Share</p>
                  <p className="text-lg font-bold font-mono tabular-nums">{activeProperty.sustainability.solarSharePct}%</p>
                </div>
                <div>
                  <p className="text-slate-500">Today Energy</p>
                  <p className="text-lg font-bold font-mono tabular-nums">
                    {activeProperty.sustainability.energyKwhToday} kWh
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Waste Diverted</p>
                  <p className="text-lg font-bold font-mono tabular-nums">
                    {activeProperty.sustainability.wasteDivertedPct}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {propertyTab === 'Events' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-6 gap-3 text-xs">
              <input
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="Event or conference title"
                className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                type="text"
                value={eventClient}
                onChange={(e) => setEventClient(e.target.value)}
                placeholder="Corporate / Organiser name"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
              <input
                type="number"
                value={eventQuote}
                onChange={(e) => setEventQuote(Number(e.target.value) || 0)}
                placeholder="Quote"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  if (!eventTitle.trim()) {
                    onToast('Enter an event title.', 'error');
                    return;
                  }
                  onAddEventBooking({
                    propertyId: activeProperty.id,
                    title: eventTitle.trim(),
                    clientName: eventClient.trim() || 'Corporate Client',
                    hallName: activeProperty.facilities.find((f) => f.type === 'Conference')?.name || 'Main Ballroom',
                    eventDate,
                    attendees: eventGuests,
                    cateringPackage: 'Full Delegate Catering',
                    quotedAmount: eventQuote,
                    status: 'Confirmed',
                  });
                  setEventTitle('');
                  setEventClient('');
                }}
                className="px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] font-semibold"
              >
                Book Hall
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {propEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      <span className="font-mono">{ev.eventDate}</span> · <span>{ev.hallName}</span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{ev.title}</h4>
                    <p className="text-xs text-slate-500">
                      {ev.clientName} · {ev.attendees} delegates · {ev.cateringPackage}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold tabular-nums text-sm">
                      {activeProperty.baseCurrency} {ev.quotedAmount.toLocaleString()}
                    </p>
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{ev.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {propertyTab === 'Procurement' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[620px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Inventory Item</th>
                    <th className="py-3 px-3">Supplier</th>
                    <th className="py-3 px-3 text-right">Stock / Par</th>
                    <th className="py-3 px-3 text-right">Unit Cost</th>
                    <th className="py-3 px-4 text-right">Purchase Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {propProcurement.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900 dark:text-white">{item.itemName}</p>
                        <p className="text-[11px] text-slate-500">{item.category}</p>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{item.supplier}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        {item.stockLevel} / {item.parLevel}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        {activeProperty.baseCurrency} {item.unitCost.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onRequestProcurementPo(item.id)}
                          className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          {item.status === 'PO Requested' ? 'PO Sent' : 'Restock PO'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {propertyTab === 'Compliance' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeProperty.complianceDocs.map((doc) => (
              <div
                key={doc.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <ShieldCheckIcon className="w-4 h-4 text-[#C9A35D]" />
                  <span
                    className={`font-semibold ${
                      doc.status === 'Valid' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-300'
                    }`}
                  >
                    {doc.status}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">{doc.title}</h4>
                <p className="text-xs text-slate-500">{doc.authority}</p>
                <p className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  Expires: {doc.expiryDate}
                </p>
              </div>
            ))}
          </div>
        )}

        {propertyTab === 'Portfolio' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
              <input
                type="text"
                value={newPropName}
                onChange={(e) => setNewPropName(e.target.value)}
                placeholder="New property name"
                className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                type="text"
                value={newPropCity}
                onChange={(e) => setNewPropCity(e.target.value)}
                placeholder="City"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                type="text"
                value={newPropCountry}
                onChange={(e) => setNewPropCountry(e.target.value)}
                placeholder="Country"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newPropName.trim() || !newPropCity.trim()) {
                    onToast('Enter hotel name and city.', 'error');
                    return;
                  }
                  onAddProperty({
                    name: newPropName.trim(),
                    city: newPropCity.trim(),
                    country: newPropCountry.trim() || 'South Africa',
                    rooms: newPropRooms,
                    currency: activeProperty.baseCurrency,
                  });
                  setNewPropName('');
                  setNewPropCity('');
                }}
                className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] font-semibold"
              >
                <PlusIcon className="w-4 h-4" />
                <span>Add Asset</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {state.properties.map((p) => {
                const isActive = p.id === activeProperty.id;
                const resCount = state.reservations.filter((r) => r.propertyId === p.id).length;
                const revSum = state.reservations
                  .filter((r) => r.propertyId === p.id && r.status !== 'Cancelled')
                  .reduce((s, r) => s + r.totalAmount, 0);
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border p-5 space-y-3 ${
                      isActive
                        ? 'bg-[#0B1628] text-white border-[#0B1628]'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-sm">{p.name}</h4>
                        <p className={`text-xs ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                          {p.city}, {p.country} · {p.totalRooms} rooms
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#C9A35D]">{p.status}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                      <div>
                        <p className={isActive ? 'text-slate-400' : 'text-slate-500'}>Bookings</p>
                        <p className="font-bold text-base">{resCount}</p>
                      </div>
                      <div>
                        <p className={isActive ? 'text-slate-400' : 'text-slate-500'}>Booked Rev</p>
                        <p className="font-bold text-base">
                          {p.baseCurrency} {revSum.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSwitchProperty(p.id)}
                      className={`w-full py-2 rounded-lg text-xs font-semibold ${
                        isActive
                          ? 'bg-[#C9A35D] text-[#0B1628]'
                          : 'border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isActive ? 'Active Command Workspace' : 'Switch to Property'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // TAB 13: TEAM, DEPARTMENTS, ROLES & ATTENDANCE
  // =========================================================================
  if (mode === 'Team') {
    const visibleStaff = propStaff.filter(
      (s) => teamDeptFilter === 'All' || s.department === teamDeptFilter
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
              Staff Directory, RBAC Roles & Attendance
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              10 hotel departments, 12 access roles, live shift clock-in status, and productivity telemetry
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono tabular-nums">
              Clocked In: {propStaff.filter((s) => s.attendance === 'Clocked In').length}/{propStaff.length}
            </span>
          </div>
        </div>

        {/* Add Staff Member */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-6 gap-3 text-xs">
          <input
            type="text"
            value={staffName}
            onChange={(e) => setStaffName(e.target.value)}
            placeholder="Full name"
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          />
          <input
            type="email"
            value={staffEmail}
            onChange={(e) => setStaffEmail(e.target.value)}
            placeholder="Work email"
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          />
          <select
            value={staffRole}
            onChange={(e) => setStaffRole(e.target.value as HotelStaffMember['role'])}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <select
            value={staffDept}
            onChange={(e) => setStaffDept(e.target.value as HotelStaffMember['department'])}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          >
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={staffShift}
            onChange={(e) => setStaffShift(e.target.value)}
            placeholder="Shift hours"
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
          />
          <button
            type="button"
            onClick={() => {
              if (!staffName.trim() || !staffEmail.trim()) {
                onToast('Enter staff name and work email.', 'error');
                return;
              }
              onAddStaff({
                propertyId: activeProperty.id,
                name: staffName.trim(),
                email: staffEmail.trim(),
                phone: '+27 82 000 0000',
                role: staffRole,
                department: staffDept,
                shift: staffShift,
                attendance: 'Scheduled',
                tasksCompleted: 0,
                satisfactionRating: 4.8,
              });
              setStaffName('');
              setStaffEmail('');
            }}
            className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] font-semibold"
          >
            <UserPlusIcon className="w-4 h-4" />
            <span>Add Staff</span>
          </button>
        </div>

        {/* Department Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...DEPARTMENTS] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setTeamDeptFilter(d)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                teamDeptFilter === d
                  ? 'bg-[#0B1628] text-white border-[#0B1628] dark:bg-[#C9A35D] dark:text-[#0B1628] dark:border-[#C9A35D]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Team Member</th>
                  <th className="py-3 px-3">Role & Dept</th>
                  <th className="py-3 px-3">Shift</th>
                  <th className="py-3 px-3 text-right">Tasks</th>
                  <th className="py-3 px-4 text-right">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {visibleStaff.map((member) => (
                  <tr key={member.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{member.name}</p>
                      <p className="text-[11px] text-slate-500">{member.email}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium">{member.role}</p>
                      <p className="text-[11px] text-slate-500">{member.department}</p>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <ClockIcon className="w-3.5 h-3.5" />
                        {member.shift}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold">
                      {member.tasksCompleted}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleStaffAttendance(member.id)}
                        className={`px-2.5 py-1 rounded border text-xs font-semibold ${
                          member.attendance === 'Clocked In'
                            ? 'border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {member.attendance}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TAB 14: SYSTEM SETTINGS, INTEGRATIONS, SECURITY & AUDIT LOGS
  // =========================================================================
  const s = state.settings;
  const exportBackupJson = () => {
    downloadTextDocument(
      `hotel-os-backup-${formatIsoDateOffset(0)}.json`,
      JSON.stringify(state, null, 2),
      'application/json;charset=utf-8;'
    );
    onToast('Full property OS state exported to JSON backup.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
            Command Centre Settings, Integrations & Security
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure localization, tax & booking policies, OTA/Payment/IoT bridges, MFA/SSO, and export audit logs
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['General', 'Rules & Tax', 'Integrations', 'Security & Audit'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSettingsTab(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                settingsTab === t
                  ? 'bg-[#0B1628] text-white border-[#0B1628] dark:bg-[#C9A35D] dark:text-[#0B1628] dark:border-[#C9A35D]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {settingsTab === 'General' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Brand & Regional Localization</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-500 block mb-1">Workspace Property Title</label>
                <input
                  type="text"
                  value={s.platformName}
                  onChange={(e) => onUpdateSettings({ platformName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="text-slate-500 block mb-1">Base Currency</label>
                <select
                  value={s.baseCurrency}
                  onChange={(e) => onUpdateSettings({ baseCurrency: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="ZAR">ZAR (South African Rand)</option>
                  <option value="USD">USD (US Dollar)</option>
                  <option value="KES">KES (Kenyan Shilling)</option>
                  <option value="NGN">NGN (Nigerian Naira)</option>
                  <option value="EUR">EUR (Euro)</option>
                  <option value="GBP">GBP (British Pound)</option>
                </select>
              </div>
              <div>
                <label className="text-slate-500 block mb-1">Timezone</label>
                <input
                  type="text"
                  value={s.timezone}
                  onChange={(e) => onUpdateSettings({ timezone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="text-slate-500 block mb-1">Default Language</label>
                <input
                  type="text"
                  value={s.language}
                  onChange={(e) => onUpdateSettings({ language: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Operational Alert Subscriptions</h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {Object.entries(s.notifications).map(([key, enabled]) => (
                <label key={key} className="flex items-center justify-between py-2.5 cursor-pointer">
                  <span className="text-slate-700 dark:text-slate-300">{key}</span>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => onToggleNotification(key)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {settingsTab === 'Rules & Tax' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="text-slate-500 block mb-1">Default Check-In Time</label>
            <input
              type="text"
              value={s.defaultCheckIn}
              onChange={(e) => onUpdateSettings({ defaultCheckIn: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
            />
          </div>
          <div>
            <label className="text-slate-500 block mb-1">Default Check-Out Time</label>
            <input
              type="text"
              value={s.defaultCheckOut}
              onChange={(e) => onUpdateSettings({ defaultCheckOut: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
            />
          </div>
          <div>
            <label className="text-slate-500 block mb-1">Required Deposit %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={s.depositRequiredPct}
              onChange={(e) => onUpdateSettings({ depositRequiredPct: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
            />
          </div>
          <div>
            <label className="text-slate-500 block mb-1">VAT / Sales Tax %</label>
            <input
              type="number"
              min={0}
              max={30}
              value={s.vatPct}
              onChange={(e) => onUpdateSettings({ vatPct: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
            />
          </div>
          <div>
            <label className="text-slate-500 block mb-1">Tourism Levy %</label>
            <input
              type="number"
              min={0}
              max={15}
              value={s.tourismLevyPct}
              onChange={(e) => onUpdateSettings({ tourismLevyPct: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
            />
          </div>
          <div>
            <label className="text-slate-500 block mb-1">Invoice Number Prefix</label>
            <input
              type="text"
              value={s.invoicePrefix}
              onChange={(e) => onUpdateSettings({ invoicePrefix: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
            />
          </div>
        </div>
      )}

      {settingsTab === 'Integrations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {s.integrations.map((intg) => (
            <div
              key={intg.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 text-xs"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-slate-400">{intg.category}</span>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{intg.name}</h4>
                </div>
                {intg.connected && <CheckCircleIcon className="w-4 h-4 text-emerald-600 shrink-0" />}
              </div>
              <p className="text-[11px] font-mono text-slate-500">Sync: {intg.lastSync}</p>
              <button
                type="button"
                onClick={() => onToggleIntegration(intg.id)}
                className={`w-full py-1.5 rounded-lg font-semibold ${
                  intg.connected
                    ? 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    : 'bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628]'
                }`}
              >
                {intg.connected ? 'Disconnect' : 'Connect'}
              </button>
            </div>
          ))}
        </div>
      )}

      {settingsTab === 'Security & Audit' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={s.mfaEnforced}
                  onChange={(e) => onUpdateSettings({ mfaEnforced: e.target.checked })}
                  className="h-4 w-4 rounded"
                />
                <span>Enforce MFA across Finance & GM Roles</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={s.ssoEnabled}
                  onChange={(e) => onUpdateSettings({ ssoEnabled: e.target.checked })}
                  className="h-4 w-4 rounded"
                />
                <span>Enterprise SSO SAML 2.0</span>
              </label>
            </div>
            <button
              type="button"
              onClick={exportBackupJson}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] font-semibold"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              <span>Export Full OS Backup JSON</span>
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Immutable Command Audit Trail</h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs max-h-64 overflow-y-auto">
              {state.auditLogs.map((log) => (
                <div key={log.id} className="py-2 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">{log.module}</span>
                    <span className="text-slate-500 mx-2">·</span>
                    <span className="text-slate-600 dark:text-slate-300">{log.summary}</span>
                  </div>
                  <div className="text-right font-mono text-[11px] text-slate-400 shrink-0">
                    {log.actor} · {log.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OperationsAndAdminModules;
