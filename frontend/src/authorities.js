// Who handles each kind of waste in Tamil Nadu — one short line per body, per type.
// Bodies: the local body (collects), Thooimai Mission / Clean Tamil Nadu Company Ltd (CTCL),
// and the Tamil Nadu Pollution Control Board (TNPCB). English + Tamil.

const DRY = ['plastic', 'glass', 'metal', 'paper', 'dry']

const LOCAL = {
  dry: {
    en: 'Collects dry waste on fixed days and sends it to a sorting centre (MRF).',
    ta: 'உலர் கழிவை குறிப்பிட்ட நாட்களில் சேகரித்து பிரிப்பு மையத்துக்கு (MRF) அனுப்புகிறது.',
  },
  wet: {
    en: 'Collects wet waste every day and composts it at Micro Composting Centres.',
    ta: 'ஈரக் கழிவை தினமும் சேகரித்து நுண் உரமாக்கல் மையங்களில் உரமாக்குகிறது.',
  },
  haz: {
    en: 'Not taken with regular garbage — hand it in at special collection drives.',
    ta: 'வழக்கமான குப்பையுடன் எடுக்கப்படாது — சிறப்பு சேகரிப்பு முகாம்களில் கொடுங்கள்.',
  },
  textile: {
    en: 'Takes worn-out cloth as general waste — donate anything still wearable.',
    ta: 'கிழிந்த துணியை பொதுக் கழிவாக எடுக்கிறது — அணியக்கூடியதை நன்கொடையாகக் கொடுங்கள்.',
  },
  landfill: {
    en: 'Collects it as general waste and sends it to the dumpsite.',
    ta: 'பொதுக் கழிவாகச் சேகரித்து குப்பைமேட்டுக்கு அனுப்புகிறது.',
  },
}

const CTCL = {
  dry: {
    en: 'Empanels recyclers and scrap dealers so dry waste is recycled, not dumped.',
    ta: 'உலர் கழிவு கொட்டப்படாமல் மறுசுழற்சியாக, மறுசுழற்சியாளர்களை இணைக்கிறது.',
  },
  wet: {
    en: 'Pushes local composting of wet waste — its Zero Waste to Landfill goal.',
    ta: '“குப்பைக் கிடங்குக்கு பூஜ்ஜியக் கழிவு” இலக்குக்காக ஈரக் கழிவை உள்ளூரில் உரமாக்க ஊக்குவிக்கிறது.',
  },
  haz: {
    en: 'Empanels authorised processors so it reaches safe hands, not the dustbin.',
    ta: 'இது குப்பைத் தொட்டிக்குச் செல்லாமல் பாதுகாப்பாகச் சேர, அங்கீகரிக்கப்பட்ட செயலாக்குநர்களை இணைக்கிறது.',
  },
  textile: {
    en: 'Promotes reuse and recycling so cloth stays out of landfills.',
    ta: 'துணி குப்பைக் கிடங்குக்குச் செல்லாமல் இருக்க மறுபயன்பாடு, மறுசுழற்சியை ஊக்குவிக்கிறது.',
  },
  landfill: {
    en: 'Leads Tamil Nadu’s Zero Waste to Landfill mission to shrink this pile.',
    ta: 'இந்தக் குப்பையைக் குறைக்க தமிழ்நாட்டின் “குப்பைக் கிடங்குக்கு பூஜ்ஜியக் கழிவு” இயக்கத்தை வழிநடத்துகிறது.',
  },
}

const TNPCB = {
  plastic: {
    en: 'Enforces the single-use plastic ban and authorises plastic recyclers.',
    ta: 'ஒருமுறை பயன்பாட்டு பிளாஸ்டிக் தடையை அமல்படுத்தி, பிளாஸ்டிக் மறுசுழற்சியாளர்களுக்கு அனுமதி அளிக்கிறது.',
  },
  dry: {
    en: 'Grants consent to and inspects recycling units and sorting centres.',
    ta: 'மறுசுழற்சி அலகுகளுக்கும் பிரிப்பு மையங்களுக்கும் அனுமதி அளித்து ஆய்வு செய்கிறது.',
  },
  wet: {
    en: 'Authorises and monitors compost and biogas plants.',
    ta: 'உரமாக்கல், உயிர்வாயு ஆலைகளுக்கு அனுமதி அளித்து கண்காணிக்கிறது.',
  },
  battery: {
    en: 'Authorises battery recyclers and monitors the Gummidipoondi hazardous-waste site.',
    ta: 'பேட்டரி மறுசுழற்சியாளர்களுக்கு அனுமதி அளித்து, கும்மிடிப்பூண்டி அபாயகரக் கழிவு மையத்தைக் கண்காணிக்கிறது.',
  },
  ewaste: {
    en: 'Grants consent to and inspects e-waste dismantlers and recyclers.',
    ta: 'மின்கழிவு பிரிப்பாளர்கள், மறுசுழற்சியாளர்களுக்கு அனுமதி அளித்து ஆய்வு செய்கிறது.',
  },
  landfill: {
    en: 'Monitors landfills and dumpsites, and acts on illegal dumping and burning.',
    ta: 'குப்பைக் கிடங்குகளைக் கண்காணித்து, சட்டவிரோதக் கொட்டுதல், எரித்தலுக்கு நடவடிக்கை எடுக்கிறது.',
  },
}

const L = {
  en: { title: 'Who handles it in Tamil Nadu', local: 'Your local body', complain: 'Missed pickup?', call: 'Call', app: 'Use the Swachhata app or your local body office.', dry: 'Dry', wet: 'Wet' },
  ta: { title: 'தமிழ்நாட்டில் இதைக் கையாள்பவர்கள்', local: 'உங்கள் உள்ளாட்சி அமைப்பு', complain: 'சேகரிப்பு தவறியதா?', call: 'அழைக்க', app: 'ஸ்வச்சதா செயலி அல்லது உள்ளாட்சி அலுவலகத்தைத் தொடர்பு கொள்ளவும்.', dry: 'உலர்', wet: 'ஈரம்' },
}

const TA_DAYS = { Monday: 'திங்கள்', Tuesday: 'செவ்வாய்', Wednesday: 'புதன்', Thursday: 'வியாழன்',
  Friday: 'வெள்ளி', Saturday: 'சனி', Sunday: 'ஞாயிறு', Daily: 'தினமும்' }
export const dayName = (d, langCode) =>
  langCode === 'ta-IN' ? String(d).replace(/\b[A-Z][a-z]+\b/g, w => TA_DAYS[w] || w) : d

// journey key (from recycling.js) → the three roles
export function getAuthorities(key, langCode) {
  const lg = langCode === 'ta-IN' ? 'ta' : 'en'
  const group = DRY.includes(key) ? 'dry' : ['battery', 'ewaste'].includes(key) ? 'haz' : key
  const tnpcb = TNPCB[key] || (group === 'dry' ? TNPCB.dry : TNPCB.landfill)
  return {
    lang: lg,
    labels: L[lg],
    rows: [
      { id: 'local', name: L[lg].local, text: LOCAL[group][lg] },
      { id: 'ctcl', name: 'Thooimai Mission · CTCL', logo: '/logos/thooimai-ctcl.png', wide: true,
        full: 'Clean Tamil Nadu Company Limited', text: CTCL[group][lg] },
      { id: 'tnpcb', name: 'TNPCB', logo: '/logos/tnpcb.png',
        full: 'Tamil Nadu Pollution Control Board', url: 'https://tnpcb.gov.in', text: tnpcb[lg] },
    ],
  }
}
