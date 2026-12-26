import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MapPin, X } from 'lucide-react';
import { type InvitationData, type Language, UI_COPY } from '../data/invitation';

interface VenueMapModalProps {
  open: boolean;
  data: InvitationData;
  language: Language;
  onClose: () => void;
}

export function VenueMapModal({
  open,
  data,
  language,
  onClose,
}: VenueMapModalProps) {
  const copy = UI_COPY[language];
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const fallbackQuery = encodeURIComponent(`${data.venueName.en}, ${data.venueCity.en}`);
  const coords = data.mapCoords || '11.0436375,79.5220781';
  const embedUrl = data.mapCoords
    ? `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${coords}!6i16`
    : `https://maps.google.com/maps?q=${fallbackQuery}&z=16&output=embed`;
  const externalUrl =
    data.mapUrl || `https://www.google.com/maps/search/?api=1&query=${fallbackQuery}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(externalUrl);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = externalUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#23160E]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="venue-map-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] overflow-hidden rounded-xl border border-[#C5A05A]/50 bg-[#FAF4EA] shadow-[0_24px_70px_rgba(35,22,14,0.42)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#D8C4A4]/60 px-4 py-3.5">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C49E4D]/18 text-[#8A5D24]">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="venue-map-title"
                className="text-sm font-bold leading-snug text-[#331E11]"
              >
                {data.venueName[language]}
              </h2>
              <p className="text-xs font-medium text-[#6A4D38]">
                {data.venueCity[language]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeMap}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#5A422F] transition-colors hover:bg-[#EBDDCB] hover:text-[#2D1E13]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Embedded Interactive Google Map */}
        <div className="relative aspect-[4/3] w-full bg-[#ECE1D2]">
          <iframe
            src={embedUrl}
            title={`${data.venueName[language]}, ${data.venueCity[language]}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 border-t border-[#D8C4A4]/60 px-4 py-3.5 sm:flex-row">
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#6F4E37] px-4 py-2 text-xs font-semibold text-[#FAF5EC] transition-colors hover:bg-[#5A3E2A]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">{copy.openInGoogleMaps}</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#C5A05A]/60 bg-[#FAF4EA] px-4 py-2 text-xs font-semibold text-[#4A311E] transition-colors hover:bg-[#F0E4D2]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#3F6B45]" />
                <span className="whitespace-nowrap">{copy.linkCopied}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#8A5D24]" />
                <span className="whitespace-nowrap">{copy.copyMapLink}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
