export type Language = 'ta' | 'en';

export interface LocalizedText {
  ta: string;
  en: string;
}

export interface InvitationData {
  showBlessing: boolean;
  blessing: LocalizedText;
  invitationLead: LocalizedText;
  ceremonyTitle: LocalizedText;
  daughterLead: LocalizedText;
  brideName: LocalizedText;
  brideParents: LocalizedText;
  groomName: LocalizedText;
  groomParents: LocalizedText;
  weddingDateIso: string;
  timeDisplay: LocalizedText;
  venueName: LocalizedText;
  venueCity: LocalizedText;
  mapUrl?: string;
  mapCoords?: string;
}

export const ART_ASSETS = {
  envelopeBase: '/src/assets/images/envelope_ivory_base_1797931179626.jpg',
  envelopeFlap: '/src/assets/images/envelope_ivory_flap_1797931178331.jpg',
  waxSeal: '/src/assets/images/wax_seal_mauve_1797931180114.jpg',
  palaceArchHero: '/src/assets/images/nikkah_palace_sunset_1798322046963.jpg',
  bismillahCalligraphy: '/assets/aistudio/bismillah_transparent.png',
  weddingSong:
    '/assets/aistudio/Nagoor_E_M_hanifa_tamil_songs__Valga_valgave_valgave__muslim_songs__Islam_news_tamil_-_Islam_news_-_Tamil_be4a24fd.mp3',
} as const;

export const DEFAULT_INVITATION: InvitationData = {
  showBlessing: true,
  blessing: {
    ta: 'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ',
    en: 'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ',
  },
  invitationLead: {
    ta: 'இறை அருளுடன்',
    en: 'With Love & Blessings',
  },
  ceremonyTitle: {
    ta: 'திருமண விழா',
    en: 'Wedding Ceremony',
  },
  daughterLead: {
    ta: 'எனது நண்பர்கள் & குடும்பத்தினரை அன்புடன் அழைக்கிறேன்',
    en: 'With joy, I invite my friends & family',
  },
  brideName: {
    ta: 'S. ஷாபிரா பானு',
    en: 'S. Safeera Banu',
  },
  brideParents: {
    ta: '',
    en: '',
  },
  groomName: {
    ta: 'S. முகம்மது மஹாசீன்',
    en: 'S. Mohamed Mahashin',
  },
  groomParents: {
    ta: '',
    en: '',
  },
  weddingDateIso: '2026-12-31T11:00',
  timeDisplay: {
    ta: 'காலை 11:00 மணி',
    en: '11:00 AM',
  },
  venueName: {
    ta: 'ஐனுல் உலூம் சமூதாயக் கூடம்',
    en: 'Ainul Uloom Community Hall',
  },
  venueCity: {
    ta: 'திருவாவடுதுறை',
    en: 'Thiruvavaduthurai',
  },
  mapUrl: 'https://maps.app.goo.gl/kYrs66vim4XKSHvq5',
  mapCoords: '11.0436375,79.5220781',
};

export const UI_COPY = {
  ta: {
    holdHint: 'திறக்க அழுத்திப் பிடிக்கவும்',
    holdingCue: 'திறக்கிறது… தொடர்ந்து பிடிக்கவும்',
    switchLangLabel: 'English',
    switchLangAria: 'Switch language to English',
    invitationTab: 'அழைப்பு',
    dateVenueTab: 'தேதி & இடம்',
    eventsTab: 'நிகழ்வு',
    duaTab: 'துஆ',
    thanksTab: 'நன்றி',
    eventsTitle: 'நிகழ்ச்சி நிரல்',
    duaTitle: 'துஆ',
    transliterationLabel: 'தமிழ் உச்சரிப்பு',
    meaningLabel: 'தமிழ் பொருள்',
    scrollHint: 'கீழே நகர்த்தவும்',
    thanksTitle: 'நன்றி',
    thanksMessage: 'உங்களின் வருகை, அன்பான வாழ்த்துகள் மற்றும் பிரார்த்தனைகளுக்கு மனமார்ந்த நன்றி.',
    thanksClosing: 'அன்புடன்,',
    venueLabel: 'இடம்',
    saveTheDate: 'தேதியைச் சேமிக்க',
    replay: 'மீண்டும் திறக்க',
    openMaps: 'வரைபடம்',
    edit: 'திருத்த',
    soundOn: 'ஒலியை நிறுத்த',
    soundOff: 'ஒலியை இயக்க',
    andSymbol: '&',
    openInGoogleMaps: 'கூகுள் மேப்பில் திறக்க',
    copyMapLink: 'இணைப்பை நகலெடுக்க',
    linkCopied: 'நகலெடுக்கப்பட்டது',
    closeMap: 'மூடுக',
  },
  en: {
    holdHint: 'Press & Hold to Open',
    holdingCue: 'Opening… Keep holding',
    switchLangLabel: 'தமிழ்',
    switchLangAria: 'மொழியை தமிழுக்கு மாற்றவும்',
    invitationTab: 'Invitation',
    dateVenueTab: 'Date & Venue',
    eventsTab: 'Schedule',
    duaTab: 'Dua',
    thanksTab: 'Thanks',
    eventsTitle: 'Event Schedule',
    duaTitle: 'Dua',
    transliterationLabel: 'Transliteration',
    meaningLabel: 'English',
    scrollHint: 'Scroll to explore',
    thanksTitle: 'Thanks',
    thanksMessage: 'Thank you in advance for your presence, warm wishes, and heartfelt prayers.',
    thanksClosing: 'With love,',
    venueLabel: 'Venue',
    saveTheDate: 'Save the Date',
    replay: 'Replay',
    openMaps: 'Map',
    edit: 'Edit',
    soundOn: 'Mute audio',
    soundOff: 'Play audio',
    andSymbol: '&',
    openInGoogleMaps: 'Open in Google Maps',
    copyMapLink: 'Copy Link',
    linkCopied: 'Copied!',
    closeMap: 'Close',
  },
} as const;

export interface EventScheduleItem {
  time: string;
  label: LocalizedText;
}

export const EVENT_SCHEDULE: readonly EventScheduleItem[] = [
  {
    time: '11:00 AM',
    label: {
      ta: 'மணாளருக்கு மாலை சூட்டுதல்',
      en: 'Garlanding the Groom',
    },
  },
  {
    time: '11:30 AM',
    label: {
      ta: 'நிக்காஹ் (திருமணம்)',
      en: 'Nikah (Wedding Ceremony)',
    },
  },
  {
    time: '12:30 PM',
    label: {
      ta: 'விருந்து உபசரிப்பு (Walima)',
      en: 'Wedding Feast (Walima)',
    },
  },
] as const;

export const DUA_CONTENT = {
  arabic: 'بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
  transliteration: {
    ta: 'பாரகல்லாஹு லக, வபாரக அலைக, வஜமஅ பைனகுமா ஃபீ கைர்.',
    en: "Barakallahu laka, wa baraka 'alayka, wa jama'a baynakuma fi khayr",
  },
  meaning: {
    ta: '"அல்லாஹ் உங்களுக்கு அருள் புரிவானாக! உங்கள் மீது தன் அபிவிருத்தியைப் பொழிவானாக! மேலும் உங்கள் இருவரையும் நற்காரியங்களில் ஒன்றிணைப்பானாக!"',
    en: '"May Allah bless you, and shower His blessings upon you, and unite you both in goodness."',
  },
} as const;

export function getLocalizedDateParts(iso: string, lang: Language) {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return {
      weekday: lang === 'ta' ? 'புதன்கிழமை' : 'Wednesday',
      dayNum: '27',
      month: lang === 'ta' ? 'ஜனவரி' : 'January',
      year: '2027',
      fallbackTime: lang === 'ta' ? 'மாலை 6:30 மணி' : '6:30 PM',
    };
  }
  const locale = lang === 'ta' ? 'ta-IN' : 'en-US';
  return {
    weekday: new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(parsed),
    dayNum: String(parsed.getDate()),
    month: new Intl.DateTimeFormat(locale, { month: 'long' }).format(parsed),
    year: String(parsed.getFullYear()),
    fallbackTime: new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
    }).format(parsed),
  };
}

export function downloadCalendarInvite(data: InvitationData) {
  const start = new Date(data.weddingDateIso);
  if (Number.isNaN(start.getTime())) return;
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);

  const toIcsDate = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const escapeText = (val: string) =>
    val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Atelier Vows//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@atelier-vows.local`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(start)}`,
    `DTEND:${toIcsDate(end)}`,
    `SUMMARY:${escapeText(`${data.groomName.en} & ${data.brideName.en} — Wedding Ceremony`)}`,
    `LOCATION:${escapeText(`${data.venueName.en}, ${data.venueCity.en}`)}`,
    `DESCRIPTION:${escapeText(`${data.invitationLead.en} ${data.ceremonyTitle.en} — ${data.groomName.en} & ${data.brideName.en}${data.mapUrl ? `\nMap: ${data.mapUrl}` : ''}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${data.groomName.en}-${data.brideName.en}-wedding.ics`.toLowerCase().replace(/\s+/g, '-');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
