import React, { useState } from 'react';
import {
  ArrowPathIcon,
  ArrowsRightLeftIcon,
  BuildingLibraryIcon,
  DocumentChartBarIcon,
  ExclamationTriangleIcon,
  IdentificationIcon,
  MagnifyingGlassIcon,
  QrCodeIcon,
} from '@heroicons/react/24/outline';
import {
  cancelVisaDirectTransfer,
  createVisaPayoutV3,
  fetchMvisaCashInStatus,
  fetchMvisaMerchantStatus,
  fetchVisaDirectTransactionReport,
  fetchVisaPayoutMetadataV3,
  fetchVisaPayoutStatusV2,
  inquireVisaAliasDirectory,
  queryVisaDirectTransaction,
  requestVisaManagedLiquidityFxQuote,
  reverseVisaDirectTransaction,
  submitVisaDirectAdjustment,
  type VisaBankingCapabilities,
  type VisaDirectApiResponse,
} from '../../lib/banking';

interface VisaDirectOperationsPanelProps {
  capabilities: VisaBankingCapabilities | null;
  onNotify?: (message: string, type?: 'success' | 'info' | 'error') => void;
}

type VisaDirectTab = 'payouts' | 'alias' | 'query' | 'mvisa' | 'lifecycle';

const STATUS_ID_REGEX = /^[A-Za-z0-9._-]{3,80}$/;

export const VisaDirectOperationsPanel: React.FC<VisaDirectOperationsPanelProps> = ({
  capabilities,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<VisaDirectTab>('alias');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<VisaDirectApiResponse | null>(null);

  // Alias Inquiry state
  const [aliasValue, setAliasValue] = useState('');
  const [aliasType, setAliasType] = useState('01');
  const [aliasGuid, setAliasGuid] = useState('');

  // Transaction Query & Report state
  const [queryMode, setQueryMode] = useState<'query' | 'report'>('query');
  const [acquiringBin, setAcquiringBin] = useState('408999');
  const [transactionIdentifier, setTransactionIdentifier] = useState('');
  const [retrievalReferenceNumber, setRetrievalReferenceNumber] = useState('');
  const [statusIdentifierQuery, setStatusIdentifierQuery] = useState('');
  const [reportStartDate, setReportStartDate] = useState('');
  const [reportEndDate, setReportEndDate] = useState('');
  const [reportingId, setReportingId] = useState('');
  const [reportLimit, setReportLimit] = useState('25');

  // mVisa Status state
  const [mvisaType, setMvisaType] = useState<'mr' | 'cashin'>('mr');
  const [mvisaStatusId, setMvisaStatusId] = useState('');

  // Lifecycle (Adjustment / Cancel / Reverse) state
  const [lifecycleAction, setLifecycleAction] = useState<'adjustment' | 'cancel' | 'reverse'>('adjustment');
  const [lifecycleTxId, setLifecycleTxId] = useState('');
  const [lifecycleStan, setLifecycleStan] = useState('');
  const [lifecycleRrn, setLifecycleRrn] = useState('');
  const [lifecycleAmount, setLifecycleAmount] = useState('');
  const [lifecycleCurrency, setLifecycleCurrency] = useState('USD');
  const [lifecycleReasonCode, setLifecycleReasonCode] = useState('4001');

  // Account & Wallet Payouts (visapayouts) state
  const [payoutSubTab, setPayoutSubTab] = useState<'create' | 'fx' | 'metadata' | 'status'>('create');
  const [payoutMethod, setPayoutMethod] = useState<'B' | 'W'>('B');
  const [payoutClientRef, setPayoutClientRef] = useState('');
  const [payoutAmount, setPayoutAmount] = useState('250.00');
  const [payoutCurrency, setPayoutCurrency] = useState('ZAR');
  const [payoutSettlementCurrency, setPayoutSettlementCurrency] = useState('USD');
  const [payoutQuoteId, setPayoutQuoteId] = useState('');
  const [payoutBeneficiaryName, setPayoutBeneficiaryName] = useState('');
  const [payoutAccountOrWalletId, setPayoutAccountOrWalletId] = useState('');
  const [payoutBankCodeOrProvider, setPayoutBankCodeOrProvider] = useState('');
  const [payoutDestCountry, setPayoutDestCountry] = useState('ZAF');
  const [payoutSourceCountry, setPayoutSourceCountry] = useState('USA');
  const [payoutBeneficiaryType, setPayoutBeneficiaryType] = useState<'I' | 'C'>('I');
  const [fxSourceCurrency, setFxSourceCurrency] = useState('USD');
  const [fxDestCurrency, setFxDestCurrency] = useState('ZAR');
  const [fxSourceAmount, setFxSourceAmount] = useState('1000');
  const [payoutLookupId, setPayoutLookupId] = useState('');

  const liveConfigured = Boolean(capabilities?.visaDirectLiveConfigured);

  const runOperation = async (label: string, fn: () => Promise<VisaDirectApiResponse>) => {
    setErrorMsg(null);
    setResult(null);
    setLoading(true);
    try {
      const response = await fn();
      setResult(response);
      onNotify?.(`${label} completed via Visa Direct API.`, 'success');
    } catch (err: any) {
      const msg = err?.message || `${label} failed.`;
      setErrorMsg(msg);
      onNotify?.(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAliasInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aliasValue.trim() && !aliasGuid.trim()) {
      setErrorMsg('Enter an alias (phone/email/handle) or GUID to query the Visa Alias Directory.');
      return;
    }
    runOperation('Visa Alias Directory Inquiry', () =>
      inquireVisaAliasDirectory({
        ...(aliasValue.trim() ? { alias: aliasValue.trim(), aliasType } : {}),
        ...(aliasGuid.trim() ? { guid: aliasGuid.trim() } : {}),
      })
    );
  };

  const handleTransactionQueryOrReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (queryMode === 'query') {
      if (
        !transactionIdentifier.trim() &&
        !retrievalReferenceNumber.trim() &&
        !statusIdentifierQuery.trim()
      ) {
        setErrorMsg(
          'Enter a Transaction Identifier, Retrieval Reference Number, or Status Identifier.'
        );
        return;
      }
      runOperation('Visa Direct Transaction Query', () =>
        queryVisaDirectTransaction({
          acquiringBIN: acquiringBin.trim() || undefined,
          transactionIdentifier: transactionIdentifier.trim() || undefined,
          retrievalReferenceNumber: retrievalReferenceNumber.trim() || undefined,
          statusIdentifier: statusIdentifierQuery.trim() || undefined,
        })
      );
      return;
    }

    runOperation('Visa Direct Transaction Data Report', () =>
      fetchVisaDirectTransactionReport({
        startDate: reportStartDate.trim() || undefined,
        endDate: reportEndDate.trim() || undefined,
        acquiringBIN: acquiringBin.trim() || undefined,
        reportingId: reportingId.trim() || undefined,
        limit: reportLimit.trim() || undefined,
      })
    );
  };

  const handleMvisaStatus = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = mvisaStatusId.trim();
    if (!STATUS_ID_REGEX.test(cleaned)) {
      setErrorMsg(
        'Status Identifier must be 3–80 alphanumeric, dot, dash, or underscore characters.'
      );
      return;
    }
    if (mvisaType === 'mr') {
      runOperation('mVisa Merchant Payment Status', () => fetchMvisaMerchantStatus(cleaned));
    } else {
      runOperation('mVisa Cash-In Push Payment Status', () => fetchMvisaCashInStatus(cleaned));
    }
  };

  const handleLifecycleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const txId = lifecycleTxId.trim();
    const stan = lifecycleStan.trim();
    const rrn = lifecycleRrn.trim();

    if (lifecycleAction === 'adjustment') {
      if (!txId && !stan && !rrn) {
        setErrorMsg(
          'Provide Transaction Identifier, STAN, or Retrieval Reference Number for an adjustment.'
        );
        return;
      }
      runOperation('Visa Direct Adjustment', () =>
        submitVisaDirectAdjustment({
          ...(txId ? { transactionIdentifier: txId } : {}),
          ...(stan ? { systemsTraceAuditNumber: stan } : {}),
          ...(rrn ? { retrievalReferenceNumber: rrn } : {}),
          ...(acquiringBin.trim() ? { acquiringBin: acquiringBin.trim() } : {}),
          ...(lifecycleAmount.trim() ? { amount: lifecycleAmount.trim() } : {}),
          ...(lifecycleCurrency.trim() ? { transactionCurrencyCode: lifecycleCurrency.trim() } : {}),
          ...(lifecycleReasonCode.trim() ? { reasonCode: lifecycleReasonCode.trim() } : {}),
        })
      );
      return;
    }

    if (lifecycleAction === 'cancel') {
      if (!txId && !stan) {
        setErrorMsg('Provide Transaction Identifier or STAN to cancel a Visa Direct funds transfer.');
        return;
      }
      runOperation('Visa Direct Funds Transfer Cancel', () =>
        cancelVisaDirectTransfer({
          ...(txId ? { transactionIdentifier: txId } : {}),
          ...(stan ? { systemsTraceAuditNumber: stan } : {}),
          ...(rrn ? { retrievalReferenceNumber: rrn } : {}),
          ...(acquiringBin.trim() ? { acquiringBin: acquiringBin.trim() } : {}),
        })
      );
      return;
    }

    if (!txId && !rrn) {
      setErrorMsg(
        'Provide Transaction Identifier or Retrieval Reference Number to reverse a Visa Direct transaction.'
      );
      return;
    }
    runOperation('Visa Direct Reverse Funds Transaction', () =>
      reverseVisaDirectTransaction({
        ...(txId ? { transactionIdentifier: txId } : {}),
        ...(rrn ? { retrievalReferenceNumber: rrn } : {}),
        ...(stan ? { systemsTraceAuditNumber: stan } : {}),
        ...(acquiringBin.trim() ? { acquiringBin: acquiringBin.trim() } : {}),
        ...(lifecycleAmount.trim() ? { amount: lifecycleAmount.trim() } : {}),
        ...(lifecycleCurrency.trim() ? { transactionCurrencyCode: lifecycleCurrency.trim() } : {}),
      })
    );
  };

  const handlePayoutsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (payoutSubTab === 'fx') {
      if (!fxSourceCurrency.trim() || !fxDestCurrency.trim()) {
        setErrorMsg('Provide both source and destination currency codes (e.g. USD -> ZAR).');
        return;
      }
      runOperation('Visa Managed Liquidity FX Quote', () =>
        requestVisaManagedLiquidityFxQuote({
          sourceCurrency: fxSourceCurrency.trim().toUpperCase(),
          destinationCurrency: fxDestCurrency.trim().toUpperCase(),
          ...(fxSourceAmount.trim() ? { sourceAmount: Number(fxSourceAmount) || fxSourceAmount.trim() } : {}),
        })
      );
      return;
    }

    if (payoutSubTab === 'status') {
      const cleaned = payoutLookupId.trim();
      if (!STATUS_ID_REGEX.test(cleaned)) {
        setErrorMsg('Payout ID must be 3–80 alphanumeric, dot, dash, or underscore characters.');
        return;
      }
      runOperation('Visa Account & Wallet v2 Payout Status', () =>
        fetchVisaPayoutStatusV2(cleaned)
      );
      return;
    }

    if (payoutSubTab === 'metadata') {
      if (!payoutDestCountry.trim() || !payoutCurrency.trim()) {
        setErrorMsg('Provide Destination Country (ISO 3, e.g. ZAF) and Currency (e.g. ZAR).');
        return;
      }
      runOperation('Visa Account & Wallet v3 Payout Metadata', () =>
        fetchVisaPayoutMetadataV3({
          payoutMethod,
          destinationCountryCode: payoutDestCountry.trim().toUpperCase(),
          destinationCurrencyCode: payoutCurrency.trim().toUpperCase(),
          ...(payoutSourceCountry.trim()
            ? { sourceCountryCode: payoutSourceCountry.trim().toUpperCase() }
            : {}),
          ...(payoutSettlementCurrency.trim()
            ? { sourceCurrencyCode: payoutSettlementCurrency.trim().toUpperCase() }
            : {}),
          beneficiaryType: payoutBeneficiaryType,
        })
      );
      return;
    }

    const clientRef = payoutClientRef.trim() || `AE-VDP-${Date.now().toString(36).toUpperCase()}`;
    if (!payoutBeneficiaryName.trim() || !payoutAccountOrWalletId.trim()) {
      setErrorMsg(
        payoutMethod === 'B'
          ? 'Enter Beneficiary Name and Destination Bank Account / IBAN.'
          : 'Enter Beneficiary Name and Destination Wallet Identifier.'
      );
      return;
    }

    runOperation('Visa Account & Wallet v3 Payout', () =>
      createVisaPayoutV3({
        clientReferenceId: clientRef,
        payoutMethod,
        transactionDetail: {
          clientReferenceId: clientRef,
          businessApplicationId: 'PP',
          transactionAmount: Number(payoutAmount) || payoutAmount.trim(),
          transactionCurrencyCode: payoutCurrency.trim().toUpperCase(),
          settlementCurrencyCode: payoutSettlementCurrency.trim().toUpperCase(),
          ...(payoutQuoteId.trim() ? { quoteId: payoutQuoteId.trim() } : {}),
        },
        beneficiaryDetail:
          payoutMethod === 'B'
            ? {
                type: payoutBeneficiaryType,
                name: payoutBeneficiaryName.trim(),
                bank: {
                  accountNumber: payoutAccountOrWalletId.trim(),
                  countryCode: payoutDestCountry.trim().toUpperCase(),
                  currencyCode: payoutCurrency.trim().toUpperCase(),
                  ...(payoutBankCodeOrProvider.trim()
                    ? { routingCode: payoutBankCodeOrProvider.trim() }
                    : {}),
                },
              }
            : {
                type: payoutBeneficiaryType,
                name: payoutBeneficiaryName.trim(),
                wallet: {
                  walletId: payoutAccountOrWalletId.trim(),
                  countryCode: payoutDestCountry.trim().toUpperCase(),
                  currencyCode: payoutCurrency.trim().toUpperCase(),
                  ...(payoutBankCodeOrProvider.trim()
                    ? { walletOperatorName: payoutBankCodeOrProvider.trim() }
                    : {}),
                },
              },
      })
    );
  };

  return (
    <div className="mt-4 p-4 sm:p-5 rounded-xl border border-[#1434CB]/25 dark:border-blue-800/50 bg-[#1434CB]/[0.03] dark:bg-blue-950/20 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Visa Direct, Account &amp; Wallet, mVisa &amp; Alias Directory Operations
            </h4>
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                liveConfigured
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                  : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60'
              }`}
            >
              {liveConfigured ? 'X-Pay Sandbox Configured' : 'Requires VISA_DIRECT Credentials'}
            </span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
            Execute live Account &amp; Wallet payouts, Managed Liquidity FX quotes, metadata discovery, Alias Directory lookups, mVisa status checks, queries/reports, adjustments, cancellations, and reversals via server-signed X-Pay requests.
          </p>
        </div>
      </div>

      {/* Operation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'payouts' as VisaDirectTab, label: 'Account & Wallet Payouts', icon: BuildingLibraryIcon },
          { id: 'alias' as VisaDirectTab, label: 'Alias Inquiry', icon: IdentificationIcon },
          { id: 'query' as VisaDirectTab, label: 'Query & Reports', icon: DocumentChartBarIcon },
          { id: 'mvisa' as VisaDirectTab, label: 'mVisa Status', icon: QrCodeIcon },
          { id: 'lifecycle' as VisaDirectTab, label: 'Adjust / Cancel / Reverse', icon: ArrowsRightLeftIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setErrorMsg(null);
                setResult(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors ${
                active
                  ? 'bg-[#1434CB] text-white border-[#1434CB]'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
          <ExclamationTriangleIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tab 0: Account & Wallet Payouts (visapayouts) */}
      {activeTab === 'payouts' && (
        <form onSubmit={handlePayoutsSubmit} className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'create' as const, label: 'Send Payout (v3/payouts)' },
              { id: 'fx' as const, label: 'FX Quote (managedLiquidityFX/v1/quotes)' },
              { id: 'metadata' as const, label: 'Metadata (v3/payouts/metadata)' },
              { id: 'status' as const, label: 'Payout Status (v2/payouts/{payoutId})' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPayoutSubTab(item.id);
                  setErrorMsg(null);
                  setResult(null);
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold border ${
                  payoutSubTab === item.id
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {payoutSubTab === 'create' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Payout Channel
                </label>
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value as 'B' | 'W')}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="B">B — Bank Account</option>
                  <option value="W">W — Digital Wallet</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Beneficiary Name
                </label>
                <input
                  type="text"
                  value={payoutBeneficiaryName}
                  onChange={(e) => setPayoutBeneficiaryName(e.target.value)}
                  placeholder="Full name or entity"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  {payoutMethod === 'B' ? 'Account / IBAN' : 'Wallet Identifier'}
                </label>
                <input
                  type="text"
                  value={payoutAccountOrWalletId}
                  onChange={(e) => setPayoutAccountOrWalletId(e.target.value)}
                  placeholder={payoutMethod === 'B' ? 'Account or IBAN' : 'Mobile / Wallet ID'}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  {payoutMethod === 'B' ? 'Routing / BIC (Optional)' : 'Wallet Operator (Optional)'}
                </label>
                <input
                  type="text"
                  value={payoutBankCodeOrProvider}
                  onChange={(e) => setPayoutBankCodeOrProvider(e.target.value)}
                  placeholder={payoutMethod === 'B' ? 'FIRNZAJJ' : 'M-Pesa / MTN MoMo'}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Amount &amp; Dest Currency
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    placeholder="250.00"
                    className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    maxLength={3}
                    value={payoutCurrency}
                    onChange={(e) => setPayoutCurrency(e.target.value.toUpperCase())}
                    className="w-16 px-2 py-2 text-xs font-mono text-center uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Dest Country &amp; Settle CCY
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={3}
                    value={payoutDestCountry}
                    onChange={(e) => setPayoutDestCountry(e.target.value.toUpperCase())}
                    placeholder="ZAF"
                    className="flex-1 px-3 py-2 text-xs font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    maxLength={3}
                    value={payoutSettlementCurrency}
                    onChange={(e) => setPayoutSettlementCurrency(e.target.value.toUpperCase())}
                    placeholder="USD"
                    className="w-16 px-2 py-2 text-xs font-mono text-center uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Client Ref ID (Optional)
                </label>
                <input
                  type="text"
                  value={payoutClientRef}
                  onChange={(e) => setPayoutClientRef(e.target.value)}
                  placeholder="Auto-generated if blank"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  FX Quote ID (Optional)
                </label>
                <input
                  type="text"
                  value={payoutQuoteId}
                  onChange={(e) => setPayoutQuoteId(e.target.value)}
                  placeholder="From FX Quote"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}

          {payoutSubTab === 'fx' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Source Currency
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={fxSourceCurrency}
                  onChange={(e) => setFxSourceCurrency(e.target.value.toUpperCase())}
                  placeholder="USD"
                  className="w-full px-3 py-2 text-xs font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Destination Currency
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={fxDestCurrency}
                  onChange={(e) => setFxDestCurrency(e.target.value.toUpperCase())}
                  placeholder="ZAR"
                  className="w-full px-3 py-2 text-xs font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Source Amount
                </label>
                <input
                  type="text"
                  value={fxSourceAmount}
                  onChange={(e) => setFxSourceAmount(e.target.value)}
                  placeholder="1000"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}

          {payoutSubTab === 'metadata' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Payout Method
                </label>
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value as 'B' | 'W')}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="B">B — Bank Account</option>
                  <option value="W">W — Wallet</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Dest Country (ISO-3)
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={payoutDestCountry}
                  onChange={(e) => setPayoutDestCountry(e.target.value.toUpperCase())}
                  placeholder="ZAF"
                  className="w-full px-3 py-2 text-xs font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Dest Currency
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={payoutCurrency}
                  onChange={(e) => setPayoutCurrency(e.target.value.toUpperCase())}
                  placeholder="ZAR"
                  className="w-full px-3 py-2 text-xs font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Source Country (ISO-3)
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={payoutSourceCountry}
                  onChange={(e) => setPayoutSourceCountry(e.target.value.toUpperCase())}
                  placeholder="USA"
                  className="w-full px-3 py-2 text-xs font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Beneficiary Type
                </label>
                <select
                  value={payoutBeneficiaryType}
                  onChange={(e) => setPayoutBeneficiaryType(e.target.value as 'I' | 'C')}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="I">I — Individual</option>
                  <option value="C">C — Company</option>
                </select>
              </div>
            </div>
          )}

          {payoutSubTab === 'status' && (
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Payout ID (`payoutId`)
                </label>
                <input
                  type="text"
                  required
                  value={payoutLookupId}
                  onChange={(e) => setPayoutLookupId(e.target.value)}
                  placeholder="e.g. 92476810-3f4a-4e2c-9a88-112233445566"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {payoutSubTab === 'create'
                ? 'POST /visapayouts/v3/payouts'
                : payoutSubTab === 'fx'
                ? 'POST /visapayouts/managedLiquidityFX/v1/quotes'
                : payoutSubTab === 'metadata'
                ? 'GET /visapayouts/v3/payouts/metadata'
                : `GET /visapayouts/v2/payouts/${payoutLookupId.trim() || '{payoutId}'}`}
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1434CB] hover:bg-[#1029a3] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <BuildingLibraryIcon className="w-3.5 h-3.5" />
              <span>
                {loading
                  ? 'Processing...'
                  : payoutSubTab === 'create'
                  ? 'Submit Payout v3'
                  : payoutSubTab === 'fx'
                  ? 'Get Liquidity FX Quote'
                  : payoutSubTab === 'metadata'
                  ? 'Fetch Payout Metadata'
                  : 'Check Payout Status'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 1: Alias Inquiry */}
      {activeTab === 'alias' && (
        <form onSubmit={handleAliasInquiry} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Recipient Alias (Phone / Email / Handle)
            </label>
            <input
              type="text"
              value={aliasValue}
              onChange={(e) => setAliasValue(e.target.value)}
              placeholder="e.g. +27821234567 or recipient@example.com"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Alias Type
            </label>
            <select
              value={aliasType}
              onChange={(e) => setAliasType(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="01">01 — Phone Number</option>
              <option value="02">02 — Email Address</option>
              <option value="03">03 — National ID / Handle</option>
            </select>
          </div>
          <div className="sm:col-span-4">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              GUID (Optional)
            </label>
            <input
              type="text"
              value={aliasGuid}
              onChange={(e) => setAliasGuid(e.target.value)}
              placeholder="Alias GUID"
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              POST /visaaliasdirectory/v1/aliasinquiry
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1434CB] hover:bg-[#1029a3] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <MagnifyingGlassIcon className="w-3.5 h-3.5" />
              <span>{loading ? 'Querying...' : 'Run Alias Inquiry'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Transaction Query & Reporting */}
      {activeTab === 'query' && (
        <form onSubmit={handleTransactionQueryOrReport} className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setQueryMode('query')}
              className={`px-3 py-1 rounded-md text-xs font-semibold border ${
                queryMode === 'query'
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              Transaction Query (`v1/transactionquery`)
            </button>
            <button
              type="button"
              onClick={() => setQueryMode('report')}
              className={`px-3 py-1 rounded-md text-xs font-semibold border ${
                queryMode === 'report'
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              Transaction Data Report (`reports/v1/transactiondata`)
            </button>
          </div>

          {queryMode === 'query' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Acquiring BIN
                </label>
                <input
                  type="text"
                  value={acquiringBin}
                  onChange={(e) => setAcquiringBin(e.target.value)}
                  placeholder="408999"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Transaction Identifier
                </label>
                <input
                  type="text"
                  value={transactionIdentifier}
                  onChange={(e) => setTransactionIdentifier(e.target.value)}
                  placeholder="381228649430015"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Retrieval Ref Number
                </label>
                <input
                  type="text"
                  value={retrievalReferenceNumber}
                  onChange={(e) => setRetrievalReferenceNumber(e.target.value)}
                  placeholder="RRN (12 digits)"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Status Identifier
                </label>
                <input
                  type="text"
                  value={statusIdentifierQuery}
                  onChange={(e) => setStatusIdentifierQuery(e.target.value)}
                  placeholder="Optional status ID"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={reportStartDate}
                  onChange={(e) => setReportStartDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={reportEndDate}
                  onChange={(e) => setReportEndDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Acquiring BIN
                </label>
                <input
                  type="text"
                  value={acquiringBin}
                  onChange={(e) => setAcquiringBin(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Reporting ID
                </label>
                <input
                  type="text"
                  value={reportingId}
                  onChange={(e) => setReportingId(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Limit
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={reportLimit}
                  onChange={(e) => setReportLimit(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {queryMode === 'query'
                ? 'GET /visadirect/v1/transactionquery'
                : 'GET /visadirect/reports/v1/transactiondata'}
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1434CB] hover:bg-[#1029a3] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <MagnifyingGlassIcon className="w-3.5 h-3.5" />
              <span>{loading ? 'Fetching...' : queryMode === 'query' ? 'Query Transaction' : 'Fetch Report'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: mVisa Merchant & Cash-In Status */}
      {activeTab === 'mvisa' && (
        <form onSubmit={handleMvisaStatus} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              mVisa Rail Endpoint
            </label>
            <select
              value={mvisaType}
              onChange={(e) => setMvisaType(e.target.value as 'mr' | 'cashin')}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="mr">Merchant Payment (`/mvisa/v1/mr/&#123;statusIdentifier&#125;`)</option>
              <option value="cashin">Cash-In Push (`/mvisa/v1/cashinpushpayments/&#123;statusIdentifier&#125;`)</option>
            </select>
          </div>
          <div className="sm:col-span-7">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Status Identifier
            </label>
            <input
              type="text"
              required
              value={mvisaStatusId}
              onChange={(e) => setMvisaStatusId(e.target.value)}
              placeholder="e.g. 581122334455667"
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              GET /visadirect/mvisa/v1/{mvisaType === 'mr' ? 'mr' : 'cashinpushpayments'}/
              {mvisaStatusId.trim() || '{statusIdentifier}'}
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1434CB] hover:bg-[#1029a3] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <ArrowPathIcon className="w-3.5 h-3.5" />
              <span>{loading ? 'Checking...' : 'Check mVisa Status'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 4: Adjustment, Cancel Transfer & Reverse Funds Transaction */}
      {activeTab === 'lifecycle' && (
        <form onSubmit={handleLifecycleSubmit} className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'adjustment' as const, label: 'Adjustment (v1/adjustment)' },
              { id: 'cancel' as const, label: 'Cancel Transfer (fundstransfer/cancel)' },
              { id: 'reverse' as const, label: 'Reverse Funds (v1/reversefundstransactions)' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLifecycleAction(item.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold border ${
                  lifecycleAction === item.id
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Transaction Identifier
              </label>
              <input
                type="text"
                value={lifecycleTxId}
                onChange={(e) => setLifecycleTxId(e.target.value)}
                placeholder="381228649430015"
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Systems Trace Audit # (STAN)
              </label>
              <input
                type="text"
                value={lifecycleStan}
                onChange={(e) => setLifecycleStan(e.target.value)}
                placeholder="6-digit STAN"
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Retrieval Reference Number
              </label>
              <input
                type="text"
                value={lifecycleRrn}
                onChange={(e) => setLifecycleRrn(e.target.value)}
                placeholder="12-char RRN"
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            {lifecycleAction !== 'cancel' && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Amount
                  </label>
                  <input
                    type="text"
                    value={lifecycleAmount}
                    onChange={(e) => setLifecycleAmount(e.target.value)}
                    placeholder="e.g. 125.00"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Currency Code
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={lifecycleCurrency}
                    onChange={(e) => setLifecycleCurrency(e.target.value.toUpperCase())}
                    placeholder="USD"
                    className="w-full px-3 py-2 text-xs font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </>
            )}
            {lifecycleAction === 'adjustment' && (
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Adjustment Reason Code
                </label>
                <input
                  type="text"
                  value={lifecycleReasonCode}
                  onChange={(e) => setLifecycleReasonCode(e.target.value)}
                  placeholder="4001"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {lifecycleAction === 'adjustment'
                ? 'POST /visadirect/v1/adjustment'
                : lifecycleAction === 'cancel'
                ? 'POST /visadirect/fundstransfer/cancel'
                : 'POST /visadirect/fundstransfer/v1/reversefundstransactions'}
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1434CB] hover:bg-[#1029a3] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <ArrowsRightLeftIcon className="w-3.5 h-3.5" />
              <span>
                {loading
                  ? 'Submitting...'
                  : lifecycleAction === 'adjustment'
                  ? 'Submit Adjustment'
                  : lifecycleAction === 'cancel'
                  ? 'Cancel Funds Transfer'
                  : 'Reverse Funds Transaction'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Upstream Response Viewer */}
      {result && (
        <div className="p-3.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              Visa Direct Response Received
            </span>
            <span className="font-mono text-slate-500 dark:text-slate-400 truncate max-w-full">
              {result.endpoint}
            </span>
          </div>
          <pre className="text-[11px] font-mono text-slate-800 dark:text-slate-200 overflow-x-auto max-h-56 p-2.5 rounded bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default VisaDirectOperationsPanel;
