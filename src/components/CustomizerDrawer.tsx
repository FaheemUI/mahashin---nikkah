import { RotateCcw, X } from 'lucide-react';
import { type InvitationData, type Language, type LocalizedText } from '../data/invitation';

interface CustomizerDrawerProps {
  open: boolean;
  language: Language;
  data: InvitationData;
  onClose: () => void;
  onChangeData: (next: InvitationData) => void;
  onResetDefaults: () => void;
  onReplay: () => void;
}

export function CustomizerDrawer({
  open,
  language,
  data,
  onClose,
  onChangeData,
  onResetDefaults,
  onReplay,
}: CustomizerDrawerProps) {
  if (!open) return null;

  const updateLocalized = (
    key: Exclude<keyof InvitationData, 'showBlessing' | 'weddingDateIso'>,
    lang: Language,
    value: string
  ) => {
    const current = data[key] as LocalizedText;
    onChangeData({
      ...data,
      [key]: { ...current, [lang]: value },
    });
  };

  const inputClass =
    'w-full rounded-sm border border-[#CDBB9E] bg-[#FCF9F3] px-3.5 py-2 text-[15px] text-[#3B2516] placeholder:text-[#8E7962] focus:border-[#9A6F3A] focus:outline-none';
  const labelClass = 'mb-1 block text-xs font-semibold text-[#644834]';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={language === 'ta' ? 'அழைப்பிதழைத் திருத்த' : 'Edit Invitation'}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute inset-0 bg-[#1E140D]/45 backdrop-blur-[2px]"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F6EFE2] text-[#3A2416] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#C29A52]/25 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#3A2416]">
              {language === 'ta' ? 'அழைப்பிதழைத் திருத்த' : 'Edit Invitation'}
            </h2>
            <p className="text-xs text-[#6E523D]">
              {language === 'ta'
                ? 'தற்போதைய மொழியின் விவரங்களை மாற்றவும்'
                : 'Editing English text'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#5C412C] hover:bg-[#E7DAC6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <button
            type="button"
            onClick={() => onChangeData({ ...data, showBlessing: !data.showBlessing })}
            className="flex w-full items-center justify-between border-b border-[#C29A52]/20 pb-3 text-left"
          >
            <span className="text-sm font-semibold text-[#3A2416]">
              {language === 'ta' ? 'வாழ்த்து வரியைக் காட்டு' : 'Show top blessing line'}
            </span>
            <span
              className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                data.showBlessing ? 'bg-[#6F4E37]' : 'bg-[#CFC2B0]'
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full bg-[#FAF5EC] transition-transform ${
                  data.showBlessing ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          {data.showBlessing && (
            <div>
              <label className={labelClass} htmlFor="edit-blessing">
                {language === 'ta' ? 'வாழ்த்து வரி' : 'Blessing Line'}
              </label>
              <input
                id="edit-blessing"
                type="text"
                value={data.blessing[language]}
                onChange={(e) => updateLocalized('blessing', language, e.target.value)}
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label className={labelClass} htmlFor="edit-ceremony">
              {language === 'ta' ? 'விழா தலைப்பு' : 'Ceremony Title'}
            </label>
            <input
              id="edit-ceremony"
              type="text"
              value={data.ceremonyTitle[language]}
              onChange={(e) => updateLocalized('ceremonyTitle', language, e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="edit-bride">
                {language === 'ta' ? 'மணமகள் பெயர்' : 'Bride Name'}
              </label>
              <input
                id="edit-bride"
                type="text"
                value={data.brideName[language]}
                onChange={(e) => updateLocalized('brideName', language, e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-groom">
                {language === 'ta' ? 'மணமகன் பெயர்' : 'Groom Name'}
              </label>
              <input
                id="edit-groom"
                type="text"
                value={data.groomName[language]}
                onChange={(e) => updateLocalized('groomName', language, e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-bride-parents">
              {language === 'ta' ? 'மணமகள் பெற்றோர்' : 'Bride Parents'}
            </label>
            <input
              id="edit-bride-parents"
              type="text"
              value={data.brideParents[language]}
              onChange={(e) => updateLocalized('brideParents', language, e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-groom-parents">
              {language === 'ta' ? 'மணமகன் பெற்றோர்' : 'Groom Parents'}
            </label>
            <input
              id="edit-groom-parents"
              type="text"
              value={data.groomParents[language]}
              onChange={(e) => updateLocalized('groomParents', language, e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="edit-datetime">
                {language === 'ta' ? 'தேதி' : 'Date & Time'}
              </label>
              <input
                id="edit-datetime"
                type="datetime-local"
                value={data.weddingDateIso}
                onChange={(e) => onChangeData({ ...data, weddingDateIso: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-time-text">
                {language === 'ta' ? 'நேர உரை' : 'Time Label'}
              </label>
              <input
                id="edit-time-text"
                type="text"
                value={data.timeDisplay[language]}
                onChange={(e) => updateLocalized('timeDisplay', language, e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-venue">
              {language === 'ta' ? 'மண்டபத்தின் பெயர்' : 'Venue Name'}
            </label>
            <input
              id="edit-venue"
              type="text"
              value={data.venueName[language]}
              onChange={(e) => updateLocalized('venueName', language, e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-city">
              {language === 'ta' ? 'நகரம்' : 'City'}
            </label>
            <input
              id="edit-city"
              type="text"
              value={data.venueCity[language]}
              onChange={(e) => updateLocalized('venueCity', language, e.target.value)}
              className={inputClass}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onReplay();
            }}
            className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm border border-[#C29A52]/45 bg-[#FAF4EA] px-4 py-2 text-sm font-semibold text-[#4A3220] hover:bg-[#ECE0CD]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{language === 'ta' ? 'திறப்புக் காட்சியை மீண்டும் காண' : 'Replay Envelope Opening'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-[#C29A52]/25 px-6 py-3.5">
          <button
            type="button"
            onClick={onResetDefaults}
            className="text-xs font-semibold text-[#7A5D44] underline underline-offset-4 hover:text-[#3A2416]"
          >
            {language === 'ta' ? 'மீட்டமைக்க' : 'Reset'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm bg-[#6F4E37] px-5 py-2 text-xs font-semibold text-[#FAF5EC] hover:bg-[#5A3F2B]"
          >
            {language === 'ta' ? 'முடிந்தது' : 'Done'}
          </button>
        </div>
      </aside>
    </div>
  );
}
