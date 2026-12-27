import { useEffect, useState } from 'react';
import { Calendar, CalendarPlus, Check, Download, ExternalLink, X } from 'lucide-react';
import {
  type InvitationData,
  type Language,
  UI_COPY,
  downloadCalendarInvite,
  getGoogleCalendarUrl,
  getLocalizedDateParts,
  getOutlookCalendarUrl,
} from '../data/invitation';

interface SaveTheDateModalProps {
  open: boolean;
  data: InvitationData;
  language: Language;
  onClose: () => void;
}

export function SaveTheDateModal({
  open,
  data,
  language,
  onClose,
}: SaveTheDateModalProps) {
  const copy = UI_COPY[language];
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!open) {
      setDownloaded(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const dateParts = getLocalizedDateParts(data.weddingDateIso, language);
  const googleUrl = getGoogleCalendarUrl(data, language);
  const outlookUrl = getOutlookCalendarUrl(data, language);

  const handleIcsDownload = () => {
    downloadCalendarInvite(data, language);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 3200);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#23160E]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-date-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#C5A05A]/50 bg-[#FAF4EA] shadow-[0_24px_70px_rgba(35,22,14,0.42)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#D8C4A4]/60 px-4 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C49E4D]/20 text-[#8A5D24]">
              <CalendarPlus className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="save-date-title"
                className="text-base font-bold leading-snug text-[#331E11]"
              >
                {copy.saveModalTitle}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#6A4D38]">
                {copy.saveModalSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeMap}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#5A422F] transition-colors hover:bg-[#EBDDCB] hover:text-[#2D1E13]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Event Summary Strip */}
        <div className="mx-4 mt-4 rounded-xl border border-[#C5A05A]/35 bg-[#FFFBF2] px-4 py-3 text-center">
          <p className="text-[13px] font-bold text-[#331E11]">
            {data.groomName[language]} &amp; {data.brideName[language]}
          </p>
          <p className="mt-1 text-[12.5px] font-semibold text-[#8A5D24]">
            {dateParts.weekday}, {dateParts.dayNum} {dateParts.month} {dateParts.year} ·{' '}
            {data.timeDisplay[language]}
          </p>
          <p className="mt-0.5 text-[12px] font-medium text-[#5E402A]">
            {data.venueName[language]}, {data.venueCity[language]}
          </p>
        </div>

        {/* Calendar App Options */}
        <div className="flex flex-col gap-2.5 px-4 py-4">
          <a
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex min-h-[48px] w-full items-center justify-between gap-3 rounded-full bg-[#6F4E37] px-5 py-2.5 text-[13.5px] font-semibold text-[#FAF5EC] shadow-[0_6px_16px_rgba(68,42,16,0.22)] transition-all hover:bg-[#5A3E2A] active:scale-[0.98]"
          >
            <span className="inline-flex items-center gap-2.5">
              <Calendar className="h-4.5 w-4.5 shrink-0" />
              <span>{copy.addToGoogleCalendar}</span>
            </span>
            <ExternalLink className="h-4 w-4 shrink-0 opacity-85" />
          </a>

          <button
            type="button"
            onClick={handleIcsDownload}
            className="inline-flex min-h-[48px] w-full items-center justify-between gap-3 rounded-full border border-[#C5A05A]/65 bg-[#FFFBF2] px-5 py-2.5 text-[13.5px] font-semibold text-[#3B2516] shadow-sm transition-all hover:bg-[#F3E7D4] active:scale-[0.98]"
          >
            <span className="inline-flex items-center gap-2.5">
              {downloaded ? (
                <Check className="h-4.5 w-4.5 shrink-0 text-[#3F6B45]" />
              ) : (
                <Download className="h-4.5 w-4.5 shrink-0 text-[#8A5D24]" />
              )}
              <span>{downloaded ? copy.icsDownloaded : copy.addToAppleCalendar}</span>
            </span>
          </button>

          <a
            href={outlookUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex min-h-[46px] w-full items-center justify-between gap-3 rounded-full border border-[#C5A05A]/45 bg-[#FAF4EA] px-5 py-2.5 text-[13px] font-semibold text-[#4A311E] transition-all hover:bg-[#EFE2CE] active:scale-[0.98]"
          >
            <span className="inline-flex items-center gap-2.5">
              <Calendar className="h-4 w-4 shrink-0 text-[#8A5D24]" />
              <span>{copy.addToOutlookCalendar}</span>
            </span>
            <ExternalLink className="h-4 w-4 shrink-0 text-[#8A5D24]/80" />
          </a>

          <p className="pt-1 text-center text-[11.5px] font-medium text-[#7A5D45]">
            {copy.calendarSavedNote}
          </p>
        </div>
      </div>
    </div>
  );
}
