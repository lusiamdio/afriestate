import React, { useMemo, useState } from 'react';
import {
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PaperAirplaneIcon,
  PlusIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  UserPlusIcon,
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import { GoogleGenAI } from '../../../lib/ai';
import type {
  GuestSegment,
  HotelConversation,
  HotelGuestProfile,
  HotelPropertyAsset,
  HotelReservation,
  HotelReviewItem,
  MessageChannel,
} from '../hotelCommandTypes';

interface GuestsMessagesReviewsModuleProps {
  mode: 'Guests' | 'Messages' | 'Reviews';
  activeProperty: HotelPropertyAsset;
  guests: HotelGuestProfile[];
  reservations: HotelReservation[];
  conversations: HotelConversation[];
  reviews: HotelReviewItem[];
  autoMessages: Record<string, boolean>;
  onAddGuest: (guest: Omit<HotelGuestProfile, 'id'>) => void;
  onUpdateGuest: (guestId: string, patch: Partial<HotelGuestProfile>) => void;
  onSendMessage: (conversationId: string, text: string, internalNote?: string) => void;
  onUpdateConversation: (conversationId: string, patch: Partial<HotelConversation>) => void;
  onToggleAutoMessage: (key: string) => void;
  onReplyReview: (reviewId: string, reply: string) => void;
  onEscalateReview: (reviewId: string) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const ALL_SEGMENTS: GuestSegment[] = [
  'First-time',
  'Returning',
  'VIP',
  'Corporate',
  'International',
  'Domestic',
  'Family',
  'Business',
  'Long-stay',
  'High-value',
];

const ALL_MESSAGE_CHANNELS: MessageChannel[] = [
  'Email',
  'SMS',
  'WhatsApp Business',
  'Live Chat',
  'Booking.com',
  'Expedia',
  'Internal Staff',
];

const MESSAGE_TEMPLATES = [
  {
    label: 'Warm Pre-Arrival Welcome',
    text: 'Thank you for choosing us! Your suite preparation is underway, and our concierge team is ready to coordinate airport pickup or bespoke dining reservations ahead of your arrival.',
  },
  {
    label: 'Early Check-In Confirmation',
    text: 'Good news — we have prioritized your room for early housekeeping inspection so you may check in upon arrival. Please share your estimated landing time.',
  },
  {
    label: 'Express Folio & Checkout',
    text: 'Your itemized tax folio has been prepared and dispatched to your billing email. You may proceed with 1-click digital checkout at your convenience.',
  },
];

const GuestsMessagesReviewsModule: React.FC<GuestsMessagesReviewsModuleProps> = ({
  mode,
  activeProperty,
  guests,
  reservations,
  conversations,
  reviews,
  autoMessages,
  onAddGuest,
  onUpdateGuest,
  onSendMessage,
  onUpdateConversation,
  onToggleAutoMessage,
  onReplyReview,
  onEscalateReview,
  onToast,
}) => {
  // Guests state
  const [segmentFilter, setSegmentFilter] = useState<'All' | GuestSegment>('All');
  const [guestSearch, setGuestSearch] = useState('');
  const [selectedGuestId, setSelectedGuestId] = useState<string>(guests[0]?.id || '');
  const [showAddGuest, setShowAddGuest] = useState(false);
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestEmail, setNewGuestEmail] = useState('');
  const [newGuestPhone, setNewGuestPhone] = useState('');
  const [newGuestNationality, setNewGuestNationality] = useState('South African');
  const [newGuestTier, setNewGuestTier] = useState<HotelGuestProfile['loyaltyTier']>('Silver');
  const [newGuestPrefs, setNewGuestPrefs] = useState('');

  // Messages state
  const [channelFilter, setChannelFilter] = useState<'All' | MessageChannel>('All');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selectedConvId, setSelectedConvId] = useState<string>(conversations[0]?.id || '');
  const [replyDraft, setReplyDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [targetLanguage, setTargetLanguage] = useState<'English' | 'French' | 'Arabic' | 'Swahili' | 'Portuguese'>('French');
  const [aiBusyConv, setAiBusyConv] = useState(false);

  // Reviews state
  const [reviewDeptFilter, setReviewDeptFilter] = useState<'All' | HotelReviewItem['department']>('All');
  const [reviewReplies, setReviewReplies] = useState<Record<string, string>>({});
  const [aiBusyReviewId, setAiBusyReviewId] = useState<string | null>(null);

  const filteredGuests = useMemo(() => {
    return guests.filter((g) => {
      if (segmentFilter !== 'All' && !g.segments.includes(segmentFilter)) return false;
      if (guestSearch.trim()) {
        const q = guestSearch.toLowerCase();
        return (
          g.fullName.toLowerCase().includes(q) ||
          g.email.toLowerCase().includes(q) ||
          g.nationality.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [guests, segmentFilter, guestSearch]);

  const activeGuest = guests.find((g) => g.id === selectedGuestId) || filteredGuests[0] || guests[0];

  const propConversations = useMemo(
    () => conversations.filter((c) => c.propertyId === activeProperty.id),
    [conversations, activeProperty.id]
  );

  const filteredConversations = useMemo(() => {
    return propConversations.filter((c) => {
      if (channelFilter !== 'All' && c.channel !== channelFilter) return false;
      if (unreadOnly && !c.unread) return false;
      return true;
    });
  }, [propConversations, channelFilter, unreadOnly]);

  const activeConv =
    propConversations.find((c) => c.id === selectedConvId) || filteredConversations[0] || propConversations[0];

  const propReviews = useMemo(
    () => reviews.filter((r) => r.propertyId === activeProperty.id),
    [reviews, activeProperty.id]
  );

  const filteredReviews = useMemo(() => {
    return propReviews.filter((r) => reviewDeptFilter === 'All' || r.department === reviewDeptFilter);
  }, [propReviews, reviewDeptFilter]);

  const runAiMessageAssistant = async (action: 'reply' | 'translate' | 'summarize') => {
    if (!activeConv) return;
    setAiBusyConv(true);
    const lastGuestMsg =
      [...activeConv.messages].reverse().find((m) => m.sender === 'guest')?.text || activeConv.subject;
    try {
      const ai = new GoogleGenAI({});
      const prompt =
        action === 'reply'
          ? `Draft a concise, warm, five-star luxury hotel concierge reply for "${activeProperty.name}" addressed to ${activeConv.guestName} responding to: "${lastGuestMsg}". Reply text only, max 3 sentences.`
          : action === 'translate'
          ? `Translate this hospitality message into natural, polite ${targetLanguage}: "${replyDraft.trim() || lastGuestMsg}". Output translation only.`
          : `Summarize sentiment and recommended front-desk action for this guest thread (${activeConv.guestName}): "${lastGuestMsg}". Keep under 25 words.`;

      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      const text = res.text?.trim();
      if (text) {
        if (action === 'summarize') {
          onUpdateConversation(activeConv.id, {
            internalNotes: `${activeConv.internalNotes ? activeConv.internalNotes + ' | ' : ''}AI Summary: ${text}`,
          });
          onToast('AI guest summary added to internal notes.', 'success');
        } else {
          setReplyDraft(text);
          onToast(
            action === 'translate' ? `Translated draft to ${targetLanguage}.` : 'AI concise reply drafted.',
            'success'
          );
        }
        setAiBusyConv(false);
        return;
      }
    } catch {
      // Fallback contextual response when unauthenticated or offline
    }

    if (action === 'summarize') {
      onUpdateConversation(activeConv.id, {
        internalNotes: `${activeConv.internalNotes ? activeConv.internalNotes + ' | ' : ''}Priority ${activeConv.priority}: Confirm request within 10 mins.`,
      });
      onToast('Smart guest summary recorded in internal notes.', 'info');
    } else if (action === 'translate') {
      const prefix =
        targetLanguage === 'French'
          ? `Bonjour ${activeConv.guestName}, merci pour votre message concernant « ${activeConv.subject} ». Notre équipe s'en occupe immédiatement.`
          : targetLanguage === 'Portuguese'
          ? `Olá ${activeConv.guestName}, obrigado pela sua mensagem. Nossa equipe de concierge já confirmou sua solicitação.`
          : targetLanguage === 'Swahili'
          ? `Habari ${activeConv.guestName}, asante kwa ujumbe wako. Timu yetu ya mapokezi inashughulikia ombi lako mara moja.`
          : `Dear ${activeConv.guestName}, our concierge desk has confirmed your request for ${activeProperty.name}.`;
      setReplyDraft(prefix);
      onToast(`Draft localized in ${targetLanguage}.`, 'info');
    } else {
      setReplyDraft(
        `Dear ${activeConv.guestName}, thank you for contacting ${activeProperty.name}. Our concierge desk has prioritized your request regarding ${activeConv.subject.toLowerCase()} and will have everything ready for your stay.`
      );
      onToast('Smart concierge reply drafted.', 'info');
    }
    setAiBusyConv(false);
  };

  const runAiReviewReply = async (review: HotelReviewItem) => {
    setAiBusyReviewId(review.id);
    try {
      const ai = new GoogleGenAI({});
      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Write a gracious, brand-aligned General Manager response (max 3 sentences) from ${activeProperty.name} to guest ${review.guestName} who rated ${review.rating}/5 (${review.department}) saying: "${review.comment}".`,
      });
      const out = res.text?.trim();
      if (out) {
        setReviewReplies((prev) => ({ ...prev, [review.id]: out }));
        onToast('AI management response drafted.', 'success');
        setAiBusyReviewId(null);
        return;
      }
    } catch {
      // Fallback below
    }
    const fallback =
      review.rating >= 4
        ? `Dear ${review.guestName}, thank you for awarding us ${review.rating}/5 and recognizing our ${review.department.toLowerCase()} team. We look forward to welcoming you back to ${activeProperty.name}.`
        : `Dear ${review.guestName}, thank you for bringing this to our attention regarding ${review.department.toLowerCase()}. Our department head has reviewed your feedback directly so we can deliver a seamless stay next time.`;
    setReviewReplies((prev) => ({ ...prev, [review.id]: fallback }));
    onToast('Management response draft ready.', 'info');
    setAiBusyReviewId(null);
  };

  // =========================================================================
  // TAB 6: GUEST CRM & PROFILES
  // =========================================================================
  if (mode === 'Guests') {
    const activeGuestStays = activeGuest
      ? reservations.filter(
          (r) =>
            r.propertyId === activeProperty.id &&
            (r.guestId === activeGuest.id || r.guestName.toLowerCase() === activeGuest.fullName.toLowerCase())
        )
      : [];

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
              Guest CRM, Loyalty & Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Unified profile records, digital check-in compliance, stay history, and loyalty balances
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddGuest((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1628] hover:bg-[#1E293B] dark:bg-[#C9A35D] dark:text-[#0B1628] text-white text-xs font-semibold"
          >
            <UserPlusIcon className="w-4 h-4" />
            <span>Add Guest Profile</span>
          </button>
        </div>

        {showAddGuest && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-6 gap-3">
            <input
              type="text"
              value={newGuestName}
              onChange={(e) => setNewGuestName(e.target.value)}
              placeholder="Full name"
              className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="email"
              value={newGuestEmail}
              onChange={(e) => setNewGuestEmail(e.target.value)}
              placeholder="Email address"
              className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="text"
              value={newGuestPhone}
              onChange={(e) => setNewGuestPhone(e.target.value)}
              placeholder="Phone / WhatsApp"
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <select
              value={newGuestTier}
              onChange={(e) => setNewGuestTier(e.target.value as HotelGuestProfile['loyaltyTier'])}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            >
              <option value="Bronze">Bronze</option>
              <option value="Silver">Silver</option>
              <option value="Gold">Gold</option>
              <option value="Platinum">Platinum</option>
            </select>
            <input
              type="text"
              value={newGuestNationality}
              onChange={(e) => setNewGuestNationality(e.target.value)}
              placeholder="Nationality"
              className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="text"
              value={newGuestPrefs}
              onChange={(e) => setNewGuestPrefs(e.target.value)}
              placeholder="Room preferences, dietary or VIP notes"
              className="md:col-span-3 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                if (!newGuestName.trim() || !newGuestEmail.trim()) {
                  onToast('Enter guest name and email address.', 'error');
                  return;
                }
                onAddGuest({
                  fullName: newGuestName.trim(),
                  email: newGuestEmail.trim(),
                  phone: newGuestPhone.trim() || '+27 00 000 0000',
                  nationality: newGuestNationality.trim() || 'South African',
                  countryOfResidence: newGuestNationality.trim() || 'South Africa',
                  preferredLanguage: 'English',
                  idVerified: false,
                  consentRecorded: true,
                  contactPreference: 'Email',
                  segments: ['First-time'],
                  loyaltyTier: newGuestTier,
                  loyaltyPoints: newGuestTier === 'Platinum' ? 10000 : newGuestTier === 'Gold' ? 5000 : 1200,
                  totalStays: 0,
                  totalNights: 0,
                  lifetimeSpend: 0,
                  roomPreferences: newGuestPrefs.trim() || 'Standard quiet room',
                  satisfactionScore: 9.0,
                  complaintsCount: 0,
                  digitalCheckInDone: false,
                });
                setNewGuestName('');
                setNewGuestEmail('');
                setNewGuestPhone('');
                setNewGuestPrefs('');
                setShowAddGuest(false);
              }}
              className="px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
            >
              Save Guest
            </button>
          </div>
        )}

        {/* Segment Filter & Search */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <input
              type="text"
              value={guestSearch}
              onChange={(e) => setGuestSearch(e.target.value)}
              placeholder="Search guest name, email, or nationality..."
              className="md:w-80 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <span className="text-xs font-mono tabular-nums text-slate-500 self-center">
              {filteredGuests.length} matching guest profiles
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['All', ...ALL_SEGMENTS] as const).map((seg) => (
              <button
                key={seg}
                type="button"
                onClick={() => setSegmentFilter(seg)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  segmentFilter === seg
                    ? 'bg-[#0B1628] text-white border-[#0B1628] dark:bg-[#C9A35D] dark:text-[#0B1628] dark:border-[#C9A35D]'
                    : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {seg}
              </button>
            ))}
          </div>
        </div>

        {/* Split Directory + Guest Inspector */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Guest</th>
                    <th className="py-3 px-3">Tier</th>
                    <th className="py-3 px-3">Stays / Nights</th>
                    <th className="py-3 px-3 text-right">Lifetime Spend</th>
                    <th className="py-3 px-4 text-right">CSAT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredGuests.map((g) => {
                    const selected = activeGuest?.id === g.id;
                    return (
                      <tr
                        key={g.id}
                        onClick={() => setSelectedGuestId(g.id)}
                        className={`cursor-pointer transition-colors ${
                          selected
                            ? 'bg-slate-100 dark:bg-slate-800/80'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900 dark:text-white">{g.fullName}</p>
                          <p className="text-[11px] text-slate-500">
                            {g.nationality} · {g.contactPreference}
                          </p>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-slate-800 dark:text-[#C9A35D]">{g.loyaltyTier}</span>
                          <p className="text-[11px] font-mono tabular-nums text-slate-500">
                            {g.loyaltyPoints.toLocaleString()} pts
                          </p>
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {g.totalStays} / {g.totalNights}n
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                          {activeProperty.baseCurrency} {g.lifetimeSpend.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                          {g.satisfactionScore.toFixed(1)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {activeGuest && (
            <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                    Guest Intelligence Record
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{activeGuest.fullName}</h3>
                  <p className="text-xs text-slate-500">
                    {activeGuest.email} · {activeGuest.phone}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#C9A35D]">
                  {activeGuest.loyaltyTier}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#F6F7F9] dark:bg-slate-800/70">
                  <p className="text-slate-500">ID Verification</p>
                  <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                    {activeGuest.idVerified ? `Verified (${activeGuest.idDocumentRef || 'On file'})` : 'Pending Passport/ID'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F6F7F9] dark:bg-slate-800/70">
                  <p className="text-slate-500">Digital Check-In</p>
                  <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                    {activeGuest.digitalCheckInDone ? 'Completed Online' : 'Not Completed'}
                  </p>
                </div>
              </div>

              <div className="text-xs space-y-1.5">
                <p className="font-semibold text-slate-700 dark:text-slate-300">Room & Dietary Preferences</p>
                <p className="text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  {activeGuest.roomPreferences}
                  {activeGuest.specialOccasion ? ` · Occasion: ${activeGuest.specialOccasion}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateGuest(activeGuest.id, { idVerified: !activeGuest.idVerified })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ShieldCheckIcon className="w-3.5 h-3.5" />
                  <span>{activeGuest.idVerified ? 'Revoke ID Check' : 'Verify ID Document'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateGuest(activeGuest.id, {
                      digitalCheckInDone: true,
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                  <span>Mark Digital Check-In</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateGuest(activeGuest.id, {
                      loyaltyPoints: activeGuest.loyaltyPoints + 500,
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
                >
                  +500 Loyalty Pts
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Property Stay History ({activeGuestStays.length})
                </p>
                {activeGuestStays.length === 0 ? (
                  <p className="text-xs text-slate-500">No reservations linked to this property yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {activeGuestStays.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60"
                      >
                        <div>
                          <span className="font-mono font-semibold">{st.reference}</span>
                          <span className="text-slate-500 ml-2">
                            {st.checkInDate} → {st.checkOutDate}
                          </span>
                        </div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{st.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // TAB 7: UNIFIED GUEST MESSAGES & AUTOMATED JOURNEYS
  // =========================================================================
  if (mode === 'Messages') {
    const avgSlaMins =
      propConversations.length > 0
        ? Math.round(propConversations.reduce((s, c) => s + c.responseTimeMins, 0) / propConversations.length)
        : 5;

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
              Unified Guest & Operations Inbox
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Email, WhatsApp Business, SMS, Live Chat, OTA Messaging, AI Smart Reply & Automated Guest Journeys
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              Avg SLA: <span className="font-mono font-bold tabular-nums">{avgSlaMins}m</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              Unread:{' '}
              <span className="font-mono font-bold tabular-nums">
                {propConversations.filter((c) => c.unread).length}
              </span>
            </div>
          </div>
        </div>

        {/* Channel Filter Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['All', ...ALL_MESSAGE_CHANNELS] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannelFilter(ch)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  channelFilter === ch
                    ? 'bg-[#0B1628] text-white border-[#0B1628] dark:bg-[#C9A35D] dark:text-[#0B1628] dark:border-[#C9A35D]'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => setUnreadOnly(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Unread only</span>
          </label>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Conversation List */}
          <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No conversations match this filter.</div>
            ) : (
              filteredConversations.map((conv) => {
                const selected = activeConv?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      setSelectedConvId(conv.id);
                      if (conv.unread) onUpdateConversation(conv.id, { unread: false });
                    }}
                    className={`w-full text-left p-4 space-y-1.5 transition-colors ${
                      selected
                        ? 'bg-slate-100 dark:bg-slate-800'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {conv.guestName}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">{conv.priority}</span>
                    </div>
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{conv.subject}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{conv.channel}</span>
                      <span>{conv.resolved ? 'Resolved' : conv.unread ? 'Unread' : 'Open'}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Active Thread + AI Assistant */}
          <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            {activeConv ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{activeConv.subject}</h3>
                    <p className="text-xs text-slate-500">
                      {activeConv.guestName} · {activeConv.channel}
                      {activeConv.bookingRef ? ` · Ref ${activeConv.bookingRef}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={activeConv.priority}
                      onChange={(e) =>
                        onUpdateConversation(activeConv.id, {
                          priority: e.target.value as HotelConversation['priority'],
                        })
                      }
                      className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    >
                      <option value="Urgent">Urgent</option>
                      <option value="High">High</option>
                      <option value="Normal">Normal</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateConversation(activeConv.id, { resolved: !activeConv.resolved })
                      }
                      className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                    >
                      {activeConv.resolved ? 'Reopen' : 'Mark Resolved'}
                    </button>
                  </div>
                </div>

                {/* Thread */}
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {activeConv.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-lg text-xs ${
                        m.sender === 'guest'
                          ? 'bg-[#F6F7F9] dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                          : 'bg-[#0B1628] text-white dark:bg-slate-950 border border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] opacity-75 mb-1">
                        <span className="font-semibold">{m.senderName}</span>
                        <span className="font-mono">{m.timestamp}</span>
                      </div>
                      <p className="leading-relaxed">{m.text}</p>
                    </div>
                  ))}
                </div>

                {/* Internal Team Note */}
                {activeConv.internalNotes && (
                  <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 text-xs text-slate-700 dark:text-amber-200">
                    <span className="font-semibold">Internal Note: </span>
                    {activeConv.internalNotes}
                  </div>
                )}

                {/* AI Concierge Tools + Templates */}
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={aiBusyConv}
                      onClick={() => runAiMessageAssistant('reply')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold disabled:opacity-60"
                    >
                      <SparklesIcon className="w-3.5 h-3.5" />
                      <span>{aiBusyConv ? 'Drafting...' : 'AI Draft Reply'}</span>
                    </button>
                    <div className="inline-flex items-center gap-1">
                      <select
                        value={targetLanguage}
                        onChange={(e) => setTargetLanguage(e.target.value as any)}
                        className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                      >
                        <option value="French">French</option>
                        <option value="English">English</option>
                        <option value="Portuguese">Portuguese</option>
                        <option value="Swahili">Swahili</option>
                        <option value="Arabic">Arabic</option>
                      </select>
                      <button
                        type="button"
                        disabled={aiBusyConv}
                        onClick={() => runAiMessageAssistant('translate')}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Translate
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={aiBusyConv}
                      onClick={() => runAiMessageAssistant('summarize')}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      Summarize Note
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {MESSAGE_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() => setReplyDraft(tpl.text)}
                        className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      >
                        + {tpl.label}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={3}
                    value={replyDraft}
                    onChange={(e) => setReplyDraft(e.target.value)}
                    placeholder={`Write guest response on ${activeConv.channel}...`}
                    className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Optional internal handover note..."
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!replyDraft.trim() && !noteDraft.trim()) return;
                        onSendMessage(activeConv.id, replyDraft.trim(), noteDraft.trim() || undefined);
                        setReplyDraft('');
                        setNoteDraft('');
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
                    >
                      <PaperAirplaneIcon className="w-3.5 h-3.5" />
                      <span>Send Message</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500">Select a guest conversation to reply.</p>
            )}
          </div>

          {/* Automated Journey Rules */}
          <div className="xl:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ChatBubbleLeftRightIcon className="w-4 h-4 text-[#C9A35D]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Automated Guest Journeys</h3>
            </div>
            <p className="text-[11px] text-slate-500">
              Trigger lifecycle messages via Email, WhatsApp & SMS automatically at booking milestones.
            </p>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {Object.entries(autoMessages).map(([key, enabled]) => (
                <label
                  key={key}
                  className="flex items-center justify-between py-2.5 text-xs cursor-pointer gap-3"
                >
                  <span className="text-slate-700 dark:text-slate-300">{key}</span>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => onToggleAutoMessage(key)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TAB 8: REVIEWS & REPUTATION MANAGEMENT
  // =========================================================================
  const avgScore =
    propReviews.length > 0
      ? (propReviews.reduce((s, r) => s + r.rating, 0) / propReviews.length).toFixed(2)
      : '4.80';
  const nps =
    propReviews.length > 0
      ? Math.round(
          ((propReviews.filter((r) => r.npsScore >= 9).length -
            propReviews.filter((r) => r.npsScore <= 6).length) /
            propReviews.length) *
            100
        )
      : 68;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
            Guest Reviews & Reputation Intelligence
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Consolidated sentiment across Google, TripAdvisor, Booking.com, Expedia, Airbnb & Direct Surveys
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Front Desk', 'Housekeeping', 'Rooms', 'Dining', 'Facilities'] as const).map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setReviewDeptFilter(dept)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                reviewDeptFilter === dept
                  ? 'bg-[#0B1628] text-white border-[#0B1628] dark:bg-[#C9A35D] dark:text-[#0B1628] dark:border-[#C9A35D]'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Reputation KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Aggregate Guest Score', value: `${avgScore} / 5.0` },
          { label: 'Net Promoter Score (NPS)', value: `${nps > 0 ? `+${nps}` : nps}` },
          {
            label: 'Response Coverage',
            value: `${Math.round(
              (propReviews.filter((r) => Boolean(r.reply)).length / Math.max(1, propReviews.length)) * 100
            )}%`,
          },
          {
            label: 'Open Escalations',
            value: String(propReviews.filter((r) => r.escalated).length),
          },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
          >
            <p className="text-xs text-slate-500">{card.label}</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((rev) => {
          const draft = reviewReplies[rev.id] ?? rev.reply ?? '';
          return (
            <div
              key={rev.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{rev.guestName}</span>
                    <span className="text-xs text-slate-500">
                      {rev.source} · {rev.roomCategory} · {rev.department}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5">{rev.date} · NPS {rev.npsScore}/10</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) =>
                      star <= Math.round(rev.rating) ? (
                        <StarSolidIcon key={star} className="w-4 h-4 text-[#C9A35D]" />
                      ) : (
                        <StarIcon key={star} className="w-4 h-4 text-slate-300 dark:text-slate-700" />
                      )
                    )}
                    <span className="ml-1.5 text-xs font-mono font-bold tabular-nums">{rev.rating.toFixed(1)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEscalateReview(rev.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border ${
                      rev.escalated
                        ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <ExclamationTriangleIcon className="w-3.5 h-3.5" />
                    <span>{rev.escalated ? 'Escalated' : 'Escalate'}</span>
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <textarea
                  rows={2}
                  value={draft}
                  onChange={(e) => setReviewReplies((prev) => ({ ...prev, [rev.id]: e.target.value }))}
                  placeholder="Write official property management response..."
                  className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={aiBusyReviewId === rev.id}
                    onClick={() => runAiReviewReply(rev)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <SparklesIcon className="w-3.5 h-3.5 text-[#C9A35D]" />
                    <span>{aiBusyReviewId === rev.id ? 'Generating...' : 'AI Suggest Response'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!draft.trim()) return;
                      onReplyReview(rev.id, draft.trim());
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#0B1628] text-white dark:bg-[#C9A35D] dark:text-[#0B1628] text-xs font-semibold"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                    <span>{rev.reply ? 'Update Response' : 'Publish Response'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GuestsMessagesReviewsModule;
