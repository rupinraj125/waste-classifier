// What happens AFTER the bin — the recycling journey, from a Tamil Nadu point of view.
// English + Tamil (other languages fall back to English). Each step: [emoji, title, text].

const DRY_COLLECT = {
  en: ['🚛', 'Collected', 'Give it clean and dry to your corporation or municipality worker on dry-waste day — or sell it at the local old-paper shop (palaya paper kadai).'],
  ta: ['🚛', 'சேகரிப்பு', 'சுத்தமாகவும் உலர்ந்தும் உள்ள நிலையில், உலர் கழிவு நாளில் மாநகராட்சி அல்லது நகராட்சி பணியாளரிடம் கொடுங்கள் — அல்லது அருகிலுள்ள பழைய பேப்பர் கடையில் விற்கலாம்.'],
}
const DRY_SORT = {
  en: ['🏭', 'Sorted', 'It goes to a Material Recovery Facility (MRF), where workers sort it by type and press it into bales.'],
  ta: ['🏭', 'பிரித்தல்', 'இது பொருள் மீட்பு மையத்திற்கு (MRF) செல்கிறது. அங்கு பணியாளர்கள் வகை வாரியாகப் பிரித்து, கட்டுகளாக அழுத்துகிறார்கள்.'],
}
const DRY_RDF = {
  en: ['🔥', 'Nothing wasted', 'Dirty or multi-layer plastic (like chip packets) that can’t be recycled is turned into fuel (RDF) for cement factories in Tamil Nadu, instead of going to a dumpsite.'],
  ta: ['🔥', 'வீணாகாமல்', 'மறுசுழற்சி செய்ய முடியாத அழுக்கான அல்லது பல அடுக்கு பிளாஸ்டிக் (சிப்ஸ் பாக்கெட் போன்றவை) குப்பைமேட்டுக்குச் செல்லாமல், தமிழ்நாட்டின் சிமெண்ட் ஆலைகளுக்கு எரிபொருளாக (RDF) மாற்றப்படுகிறது.'],
}
const DRY_FACT = {
  en: 'Tamil Nadu banned 14 kinds of single-use plastic from 1 January 2019, and the “Meendum Manjappai” campaign brings back the yellow cloth bag.',
  ta: 'தமிழ்நாடு 2019 ஜனவரி 1 முதல் 14 வகையான ஒருமுறை பயன்படுத்தும் பிளாஸ்டிக் பொருட்களைத் தடை செய்தது. “மீண்டும் மஞ்சப்பை” இயக்கம் துணிப் பையை மீண்டும் கொண்டு வருகிறது.',
}
const HAZ_TSDF = {
  en: ['🛡️', 'Safe disposal', 'Whatever can’t be recovered goes to Tamil Nadu’s secure hazardous-waste facility at Gummidipoondi, so it never touches soil or water.'],
  ta: ['🛡️', 'பாதுகாப்பான அகற்றல்', 'மீட்க முடியாதவை கும்மிடிப்பூண்டியில் உள்ள தமிழ்நாட்டின் பாதுகாப்பான அபாயகரக் கழிவு மையத்திற்குச் செல்கின்றன — மண்ணையும் நீரையும் தொடாமல்.'],
}

const dry = (recycled) => ({
  kind: 'recycle', steps: [DRY_COLLECT, DRY_SORT, recycled, DRY_RDF], fact: DRY_FACT,
})

const JOURNEYS = {
  plastic: dry({
    en: ['♻️', 'Recycled', 'PET bottles are washed, shredded into flakes and spun into polyester fibre for T-shirts, bags and pillow filling. Hard plastic becomes buckets and pipes.'],
    ta: ['♻️', 'மறுசுழற்சி', 'PET பாட்டில்கள் கழுவப்பட்டு, சிறு துண்டுகளாக நறுக்கப்பட்டு, பாலியெஸ்டர் இழையாக மாற்றப்படுகின்றன — டி-ஷர்ட், பைகள், தலையணை நிரப்பி ஆகியவற்றுக்குப் பயன்படுகிறது. கடினமான பிளாஸ்டிக் வாளிகளாகவும் குழாய்களாகவும் மாறுகிறது.'],
  }),
  glass: dry({
    en: ['♻️', 'Recycled', 'Glass is crushed into “cullet” and melted at glass factories into new bottles and jars — it can be recycled again and again without losing quality.'],
    ta: ['♻️', 'மறுசுழற்சி', 'கண்ணாடி நொறுக்கப்பட்டு, கண்ணாடித் தொழிற்சாலைகளில் உருக்கப்பட்டு புதிய பாட்டில்களும் ஜாடிகளும் ஆகின்றன — தரம் குறையாமல் மீண்டும் மீண்டும் மறுசுழற்சி செய்யலாம்.'],
  }),
  metal: dry({
    en: ['♻️', 'Recycled', 'Cans and scrap metal are melted in furnaces and rolled into new sheets, rods and parts — saving most of the energy needed to make new metal.'],
    ta: ['♻️', 'மறுசுழற்சி', 'டின்களும் பழைய உலோகமும் உலைகளில் உருக்கப்பட்டு புதிய தகடுகள், கம்பிகள், பாகங்களாக மாற்றப்படுகின்றன — புதிய உலோகம் தயாரிக்கத் தேவையான ஆற்றலில் பெரும்பகுதி மிச்சமாகிறது.'],
  }),
  paper: dry({
    en: ['♻️', 'Recycled', 'Paper and cardboard are soaked into pulp at paper mills and pressed into new cardboard boxes, egg trays and paper.'],
    ta: ['♻️', 'மறுசுழற்சி', 'காகிதமும் அட்டையும் காகித ஆலைகளில் கூழாக ஊறவைக்கப்பட்டு, புதிய அட்டைப் பெட்டிகள், முட்டை தட்டுகள், காகிதமாக அழுத்தப்படுகின்றன.'],
  }),
  dry: dry({
    en: ['♻️', 'Recycled', 'Each material goes to its own recycler — plastic, paper, metal and glass are all turned into new products.'],
    ta: ['♻️', 'மறுசுழற்சி', 'ஒவ்வொரு பொருளும் அதற்கான மறுசுழற்சியாளரிடம் செல்கிறது — பிளாஸ்டிக், காகிதம், உலோகம், கண்ணாடி அனைத்தும் புதிய பொருட்களாக மாறுகின்றன.'],
  }),

  wet: {
    kind: 'recycle',
    steps: [
      { en: ['🚛', 'Collected daily', 'Wet waste is collected every day in a separate bin, so it doesn’t rot together with plastic and paper.'],
        ta: ['🚛', 'தினசரி சேகரிப்பு', 'ஈரக் கழிவு தனித் தொட்டியில் தினமும் சேகரிக்கப்படுகிறது — அதனால் பிளாஸ்டிக், காகிதத்துடன் சேர்ந்து அழுகாது.'] },
      { en: ['🌱', 'Composted', 'It goes to a Micro Composting Centre (MCC) run by the local body and becomes compost in about 30–45 days. Some cities, like Chennai, also turn food waste into biogas.'],
        ta: ['🌱', 'உரமாக்கல்', 'உள்ளாட்சி அமைப்பு நடத்தும் நுண் உரமாக்கல் மையத்திற்கு (MCC) சென்று, சுமார் 30–45 நாட்களில் உரமாகிறது. சென்னை போன்ற சில நகரங்களில் உணவுக் கழிவிலிருந்து உயிர்வாயுவும் (biogas) தயாரிக்கப்படுகிறது.'] },
      { en: ['🌾', 'Back to the soil', 'The compost goes to parks, gardens and farms — and is often sold to residents at low cost.'],
        ta: ['🌾', 'மீண்டும் மண்ணுக்கு', 'அந்த உரம் பூங்காக்கள், தோட்டங்கள், விவசாய நிலங்களுக்குச் செல்கிறது — பெரும்பாலும் குடியிருப்பாளர்களுக்குக் குறைந்த விலையிலும் விற்கப்படுகிறது.'] },
      { en: ['🏡', 'Even better: at home', 'Compost it at home in a pot or bin with dry leaves — no truck, no transport.'],
        ta: ['🏡', 'இன்னும் சிறப்பு: வீட்டிலேயே', 'காய்ந்த இலைகளுடன் ஒரு தொட்டி அல்லது பானையில் வீட்டிலேயே உரமாக்கலாம் — லாரியும் தேவையில்லை, போக்குவரத்தும் தேவையில்லை.'] },
    ],
    fact: {
      en: 'About half of what Indian homes throw away is wet waste — composting it is the single biggest way to shrink dumpsites.',
      ta: 'இந்திய வீடுகள் வீசும் கழிவில் சுமார் பாதி ஈரக் கழிவுதான் — அதை உரமாக்குவதே குப்பைமேடுகளைக் குறைக்கும் மிகப்பெரிய வழி.',
    },
  },

  battery: {
    kind: 'recycle',
    steps: [
      { en: ['🚫', 'Never in the dustbin', 'Batteries can leak acid, lead and lithium, and can catch fire inside garbage trucks.'],
        ta: ['🚫', 'குப்பைத் தொட்டியில் வேண்டாம்', 'பேட்டரிகளிலிருந்து அமிலம், ஈயம், லித்தியம் கசியலாம்; குப்பை லாரிகளுக்குள் தீப்பிடிக்கவும் கூடும்.'] },
      { en: ['🏪', 'Give it back', 'Return used batteries to the shop or the brand’s collection point — under India’s Battery Waste Management Rules, 2022, producers must take them back.'],
        ta: ['🏪', 'திருப்பிக் கொடுங்கள்', 'பயன்படுத்திய பேட்டரிகளைக் கடை அல்லது நிறுவனத்தின் சேகரிப்பு மையத்தில் கொடுங்கள் — இந்தியாவின் பேட்டரி கழிவு மேலாண்மை விதிகள், 2022-இன் படி உற்பத்தியாளர்கள் அவற்றைத் திரும்பப் பெற வேண்டும்.'] },
      { en: ['🏭', 'Metals recovered', 'Recyclers authorised by the Tamil Nadu Pollution Control Board (TNPCB) recover lead, lithium, cobalt and nickel to make new batteries.'],
        ta: ['🏭', 'உலோக மீட்பு', 'தமிழ்நாடு மாசு கட்டுப்பாட்டு வாரியம் (TNPCB) அங்கீகரித்த மறுசுழற்சியாளர்கள் ஈயம், லித்தியம், கோபால்ட், நிக்கல் ஆகியவற்றை மீட்டு புதிய பேட்டரிகள் தயாரிக்கிறார்கள்.'] },
      HAZ_TSDF,
    ],
    fact: {
      en: 'Almost all the lead in an old inverter or vehicle battery can be recovered and reused — but only if it reaches an authorised recycler.',
      ta: 'பழைய இன்வர்ட்டர் அல்லது வாகன பேட்டரியில் உள்ள ஈயம் கிட்டத்தட்ட முழுவதையும் மீட்டு மீண்டும் பயன்படுத்தலாம் — அங்கீகரிக்கப்பட்ட மறுசுழற்சியாளரிடம் சென்றால் மட்டும்.',
    },
  },

  ewaste: {
    kind: 'recycle',
    steps: [
      { en: ['🚫', 'Not with regular waste', 'Phones, chargers, cables and bulbs contain lead, mercury and other toxic parts.'],
        ta: ['🚫', 'சாதாரண குப்பையுடன் வேண்டாம்', 'போன், சார்ஜர், கேபிள், பல்புகளில் ஈயம், பாதரசம் போன்ற நச்சுப் பொருட்கள் உள்ளன.'] },
      { en: ['📦', 'Drop it off', 'Give it to an authorised e-waste collection centre, the brand’s take-back scheme, or your corporation’s e-waste collection drive.'],
        ta: ['📦', 'ஒப்படையுங்கள்', 'அங்கீகரிக்கப்பட்ட மின்கழிவு சேகரிப்பு மையம், நிறுவனத்தின் திரும்பப் பெறும் திட்டம், அல்லது மாநகராட்சியின் மின்கழிவு சேகரிப்பு முகாமில் கொடுங்கள்.'] },
      { en: ['🔧', 'Dismantled', 'TNPCB-authorised e-waste recyclers in Tamil Nadu take it apart safely and recover copper, aluminium, gold and silver.'],
        ta: ['🔧', 'பிரித்தெடுத்தல்', 'தமிழ்நாட்டில் TNPCB அங்கீகரித்த மின்கழிவு மறுசுழற்சியாளர்கள் அதைப் பாதுகாப்பாகப் பிரித்து, செம்பு, அலுமினியம், தங்கம், வெள்ளி ஆகியவற்றை மீட்கிறார்கள்.'] },
      HAZ_TSDF,
    ],
    fact: {
      en: 'Burning wires to get the copper out releases toxic smoke — always choose an authorised recycler, never open burning.',
      ta: 'செம்புக்காக கம்பிகளை எரிப்பது நச்சுப் புகையை உருவாக்கும் — எப்போதும் அங்கீகரிக்கப்பட்ட மறுசுழற்சியாளரையே தேர்ந்தெடுங்கள்.',
    },
  },

  textile: {
    kind: 'where',
    steps: [
      { en: ['👕', 'Reuse first', 'Wearable clothes and shoes can go to someone who needs them, or to a donation drive.'],
        ta: ['👕', 'முதலில் மறுபயன்பாடு', 'அணியக்கூடிய ஆடைகளையும் காலணிகளையும் தேவைப்படுபவர்களுக்கோ நன்கொடை முகாமுக்கோ கொடுக்கலாம்.'] },
      { en: ['✂️', 'Give it a new life', 'Old cloth becomes cleaning rags, bags and mats; textile recyclers shred it into fibre for stuffing and new yarn.'],
        ta: ['✂️', 'புது வாழ்க்கை', 'பழைய துணி துடைக்கும் துணி, பைகள், மிதியடிகளாக மாறுகிறது; ஜவுளி மறுசுழற்சியாளர்கள் அதை இழையாக்கி திணிப்புக்கும் புதிய நூலுக்கும் பயன்படுத்துகிறார்கள்.'] },
      { en: ['🗑️', 'Last option', 'Only torn, dirty items should go in the general bin — they end up at a dumpsite.'],
        ta: ['🗑️', 'கடைசி வழி', 'கிழிந்த, அழுக்கான பொருட்கள் மட்டுமே பொதுக் குப்பைத் தொட்டிக்குச் செல்ல வேண்டும் — அவை குப்பைமேட்டில்தான் முடிகின்றன.'] },
    ],
    fact: {
      en: 'Tamil Nadu’s textile hubs like Tiruppur already turn fabric waste into recycled yarn — clean, dry cloth is valuable.',
      ta: 'திருப்பூர் போன்ற தமிழ்நாட்டின் ஜவுளி மையங்கள் துணிக் கழிவை மறுசுழற்சி நூலாக மாற்றுகின்றன — சுத்தமான, உலர்ந்த துணிக்கு மதிப்பு உண்டு.',
    },
  },

  landfill: {
    kind: 'where',
    steps: [
      { en: ['🚛', 'Collected', 'Mixed, non-recyclable waste is collected by your local body as general (reject) waste.'],
        ta: ['🚛', 'சேகரிப்பு', 'கலப்பு, மறுசுழற்சி செய்ய முடியாத கழிவை உள்ளாட்சி அமைப்பு பொதுக் கழிவாகச் சேகரிக்கிறது.'] },
      { en: ['⛰️', 'To the dumpsite', 'It goes to a landfill or dumpsite — in Chennai, to Kodungaiyur or Perungudi. Nothing is recovered from it.'],
        ta: ['⛰️', 'குப்பைமேட்டுக்கு', 'இது குப்பைக் கிடங்கு அல்லது குப்பைமேட்டுக்குச் செல்கிறது — சென்னையில் கொடுங்கையூர் அல்லது பெருங்குடிக்கு. இதிலிருந்து எதுவும் மீட்கப்படுவதில்லை.'] },
      { en: ['🚜', 'Being cleaned up', 'Old dumpsites are now being bio-mined — the waste is dug up and separated into soil, plastic and stones to reclaim the land.'],
        ta: ['🚜', 'சுத்திகரிப்பு', 'பழைய குப்பைமேடுகள் இப்போது உயிரி-அகழ்வு (bio-mining) செய்யப்படுகின்றன — கழிவைத் தோண்டி மண், பிளாஸ்டிக், கற்களாகப் பிரித்து நிலத்தை மீட்கிறார்கள்.'] },
      { en: ['💡', 'Make less of it', 'Every item you recycle or compost instead is one less item for the dumpsite.'],
        ta: ['💡', 'குறைவாக உருவாக்குங்கள்', 'நீங்கள் மறுசுழற்சி அல்லது உரமாக்கும் ஒவ்வொரு பொருளும் குப்பைமேட்டுக்குச் செல்லும் ஒரு பொருள் குறைவு.'] },
    ],
    fact: {
      en: 'India’s Solid Waste Management Rules say every home must separate waste into wet, dry and domestic hazardous — exactly what this app teaches.',
      ta: 'இந்தியாவின் திடக்கழிவு மேலாண்மை விதிகளின்படி ஒவ்வொரு வீடும் கழிவை ஈரம், உலர், வீட்டு அபாயகரம் எனப் பிரிக்க வேண்டும் — இந்த ஆப் கற்றுத் தருவதும் அதுதான்.',
    },
  },
}

// ── Government process: who is responsible at each stage ──────────────────
const G = {
  ruleSWM: {
    en: ['📜', 'The rule', 'India’s Solid Waste Management Rules make every home separate waste into wet, dry and domestic hazardous, and hand it only to the authorised collector. Burning or dumping waste is not allowed.'],
    ta: ['📜', 'சட்டம்', 'இந்தியாவின் திடக்கழிவு மேலாண்மை விதிகளின்படி ஒவ்வொரு வீடும் கழிவை ஈரம், உலர், வீட்டு அபாயகரம் எனப் பிரித்து, அங்கீகரிக்கப்பட்ட சேகரிப்பாளரிடம் மட்டுமே கொடுக்க வேண்டும். கழிவை எரிப்பதும் கொட்டுவதும் அனுமதிக்கப்படுவதில்லை.'],
  },
  rulePlastic: {
    en: ['📜', 'The rule', 'India’s Solid Waste Management Rules make every home separate waste and hand it only to the authorised collector. The Plastic Waste Management Rules and Tamil Nadu’s ban on 14 single-use plastic items (since 2019) also apply.'],
    ta: ['📜', 'சட்டம்', 'திடக்கழிவு மேலாண்மை விதிகளின்படி ஒவ்வொரு வீடும் கழிவைப் பிரித்து அங்கீகரிக்கப்பட்ட சேகரிப்பாளரிடம் மட்டுமே கொடுக்க வேண்டும். பிளாஸ்டிக் கழிவு மேலாண்மை விதிகளும், 14 ஒருமுறை பயன்பாட்டு பிளாஸ்டிக் பொருட்களுக்கு தமிழ்நாட்டின் தடையும் (2019 முதல்) பொருந்தும்.'],
  },
  ruleBattery: {
    en: ['📜', 'The rule', 'Battery Waste Management Rules, 2022: producers must take back used batteries (Extended Producer Responsibility). Batteries must not go into household waste.'],
    ta: ['📜', 'சட்டம்', 'பேட்டரி கழிவு மேலாண்மை விதிகள், 2022: பயன்படுத்திய பேட்டரிகளை உற்பத்தியாளர்கள் திரும்பப் பெற வேண்டும் (விரிவாக்கப்பட்ட உற்பத்தியாளர் பொறுப்பு). வீட்டுக் குப்பையில் போடக்கூடாது.'],
  },
  ruleEwaste: {
    en: ['📜', 'The rule', 'E-Waste (Management) Rules, 2022: e-waste may only go to registered collectors, dismantlers and recyclers, and producers must arrange take-back.'],
    ta: ['📜', 'சட்டம்', 'மின்கழிவு (மேலாண்மை) விதிகள், 2022: மின்கழிவை பதிவு செய்யப்பட்ட சேகரிப்பாளர், பிரிப்பாளர், மறுசுழற்சியாளரிடம் மட்டுமே கொடுக்க வேண்டும்; உற்பத்தியாளர்கள் திரும்பப் பெறும் ஏற்பாடு செய்ய வேண்டும்.'],
  },
  collectDry: {
    en: ['🏛️', 'Who collects', 'Your local body — the Corporation (e.g. Greater Chennai Corporation), Municipality or Town Panchayat; in villages, the Village Panchayat under Swachh Bharat Mission. Dry waste is picked up on fixed days.'],
    ta: ['🏛️', 'யார் சேகரிக்கிறார்கள்', 'உங்கள் உள்ளாட்சி அமைப்பு — மாநகராட்சி (எ.கா. பெருநகர சென்னை மாநகராட்சி), நகராட்சி அல்லது பேரூராட்சி; கிராமங்களில் தூய்மை இந்தியா இயக்கத்தின் கீழ் ஊராட்சி. உலர் கழிவு குறிப்பிட்ட நாட்களில் சேகரிக்கப்படுகிறது.'],
  },
  collectWet: {
    en: ['🏛️', 'Who collects', 'Your local body — the Corporation, Municipality or Town Panchayat; in villages, the Village Panchayat under Swachh Bharat Mission. Wet waste is picked up every day.'],
    ta: ['🏛️', 'யார் சேகரிக்கிறார்கள்', 'உங்கள் உள்ளாட்சி அமைப்பு — மாநகராட்சி, நகராட்சி அல்லது பேரூராட்சி; கிராமங்களில் தூய்மை இந்தியா இயக்கத்தின் கீழ் ஊராட்சி. ஈரக் கழிவு தினமும் சேகரிக்கப்படுகிறது.'],
  },
  collectMixed: {
    en: ['🏛️', 'Who collects', 'Your local body’s regular door-to-door collection, as general (reject) waste.'],
    ta: ['🏛️', 'யார் சேகரிக்கிறார்கள்', 'உள்ளாட்சி அமைப்பின் வழக்கமான வீடு வீடாகச் சேகரிப்பு — பொதுக் கழிவாக.'],
  },
  collectHaz: {
    en: ['🏪', 'Who collects', 'Not the regular garbage worker. Take it to the shop or brand take-back point, an authorised collection centre, or your corporation’s special e-waste / household-hazardous collection drive.'],
    ta: ['🏪', 'யார் சேகரிக்கிறார்கள்', 'வழக்கமான குப்பை சேகரிப்பாளர் அல்ல. கடை அல்லது நிறுவனத்தின் திரும்பப் பெறும் மையம், அங்கீகரிக்கப்பட்ட சேகரிப்பு மையம், அல்லது மாநகராட்சியின் சிறப்பு மின்கழிவு/வீட்டு அபாயகரக் கழிவு சேகரிப்பு முகாமில் கொடுங்கள்.'],
  },
  whereDry: {
    en: ['🏭', 'Where it’s processed', 'Material Recovery Facilities (MRFs) and resource recovery centres run by the local body, then registered recyclers.'],
    ta: ['🏭', 'எங்கே செயலாக்கப்படுகிறது', 'உள்ளாட்சி அமைப்பு நடத்தும் பொருள் மீட்பு மையங்கள் (MRF), பிறகு பதிவு செய்யப்பட்ட மறுசுழற்சியாளர்கள்.'],
  },
  whereWet: {
    en: ['🏭', 'Where it’s processed', 'Micro Composting Centres and biogas plants run by the local body.'],
    ta: ['🏭', 'எங்கே செயலாக்கப்படுகிறது', 'உள்ளாட்சி அமைப்பு நடத்தும் நுண் உரமாக்கல் மையங்கள், உயிர்வாயு ஆலைகள்.'],
  },
  whereMixed: {
    en: ['🏭', 'Where it goes', 'Sanitary landfills or dumpsites; old dumpsites like Kodungaiyur and Perungudi are being bio-mined.'],
    ta: ['🏭', 'எங்கே செல்கிறது', 'சுகாதாரக் குப்பைக் கிடங்குகள் அல்லது குப்பைமேடுகள்; கொடுங்கையூர், பெருங்குடி போன்ற பழைய குப்பைமேடுகள் உயிரி-அகழ்வு செய்யப்படுகின்றன.'],
  },
  whereHaz: {
    en: ['🏭', 'Where it’s processed', 'TNPCB-authorised recyclers; leftovers go to the secure hazardous-waste facility (TSDF) at Gummidipoondi.'],
    ta: ['🏭', 'எங்கே செயலாக்கப்படுகிறது', 'TNPCB அங்கீகரித்த மறுசுழற்சியாளர்கள்; மீதமுள்ளவை கும்மிடிப்பூண்டி பாதுகாப்பான அபாயகரக் கழிவு மையத்திற்கு (TSDF) செல்கின்றன.'],
  },
  checks: {
    en: ['🔍', 'Who checks', 'The Tamil Nadu Pollution Control Board (TNPCB) authorises and monitors processing and recycling units. Your local body enforces segregation and can fine people for dumping or burning waste.'],
    ta: ['🔍', 'யார் கண்காணிக்கிறார்கள்', 'தமிழ்நாடு மாசு கட்டுப்பாட்டு வாரியம் (TNPCB) செயலாக்க, மறுசுழற்சி மையங்களுக்கு அனுமதி அளித்து கண்காணிக்கிறது. உள்ளாட்சி அமைப்பு பிரித்தலை உறுதிசெய்து, கொட்டுதல் அல்லது எரித்தலுக்கு அபராதம் விதிக்கலாம்.'],
  },
  complain: {
    en: ['📞', 'Missed pickup or a problem?', 'In Chennai, call 1913 or use the Namma Chennai app. Elsewhere, contact your local body office or use the national Swachhata app.'],
    ta: ['📞', 'சேகரிப்பு தவறியதா, பிரச்சனையா?', 'சென்னையில் 1913 அழைக்கவும் அல்லது “நம்ம சென்னை” செயலியைப் பயன்படுத்தவும். மற்ற இடங்களில் உள்ளாட்சி அலுவலகத்தைத் தொடர்பு கொள்ளவும் அல்லது தேசிய “ஸ்வச்சதா” செயலியைப் பயன்படுத்தவும்.'],
  },
}
const GOV = {
  plastic:  [G.rulePlastic, G.collectDry, G.whereDry, G.checks, G.complain],
  glass:    [G.ruleSWM, G.collectDry, G.whereDry, G.checks, G.complain],
  metal:    [G.ruleSWM, G.collectDry, G.whereDry, G.checks, G.complain],
  paper:    [G.ruleSWM, G.collectDry, G.whereDry, G.checks, G.complain],
  dry:      [G.ruleSWM, G.collectDry, G.whereDry, G.checks, G.complain],
  wet:      [G.ruleSWM, G.collectWet, G.whereWet, G.checks, G.complain],
  battery:  [G.ruleBattery, G.collectHaz, G.whereHaz, G.checks, G.complain],
  ewaste:   [G.ruleEwaste, G.collectHaz, G.whereHaz, G.checks, G.complain],
  textile:  [G.ruleSWM, G.collectMixed, G.whereMixed, G.checks, G.complain],
  landfill: [G.ruleSWM, G.collectMixed, G.whereMixed, G.checks, G.complain],
}

const LABELS = {
  en: { recycle: 'How it’s recycled in Tamil Nadu', where: 'Where it goes in Tamil Nadu', fact: 'Tamil Nadu fact', listen: 'Listen',
        tabs: ['What happens to it', 'Government process'], govTitle: 'Government process in Tamil Nadu' },
  ta: { recycle: 'தமிழ்நாட்டில் இது எப்படி மறுசுழற்சி ஆகிறது', where: 'தமிழ்நாட்டில் இது எங்கே செல்கிறது', fact: 'தமிழ்நாடு தகவல்', listen: 'கேளுங்கள்',
        tabs: ['என்ன ஆகிறது', 'அரசு நடைமுறை'], govTitle: 'தமிழ்நாட்டில் அரசு நடைமுறை' },
}

function journeyKey(binType, category = '') {
  const c = String(category).toLowerCase()
  if (binType === 'compost') return 'wet'
  if (binType === 'hazardous') return c.includes('batter') ? 'battery' : 'ewaste'
  if (binType === 'recycle') {
    if (c.includes('plastic')) return 'plastic'
    if (c.includes('glass'))   return 'glass'
    if (c.includes('metal') || c.includes('can') || c.includes('alumin')) return 'metal'
    if (c.includes('paper') || c.includes('cardboard')) return 'paper'
    return 'dry'
  }
  if (['clothes', 'shoes', 'textile'].some(k => c.includes(k))) return 'textile'
  return 'landfill'
}

// → { lang: 'en'|'ta', title, steps: [{icon,title,text}], factLabel, fact, listenLabel } or null
export function getJourney(binType, category, langCode) {
  if (!binType || binType === 'none') return null
  const key = journeyKey(binType, category)
  const j  = JOURNEYS[key]
  const lg = langCode === 'ta-IN' ? 'ta' : 'en'
  const L  = LABELS[lg]
  return {
    lang: lg,
    title: L[j.kind],
    steps: j.steps.map(s => { const [icon, title, text] = s[lg]; return { icon, title, text } }),
    factLabel: L.fact,
    fact: j.fact[lg],
    listenLabel: L.listen,
    tabs: L.tabs,
    govTitle: L.govTitle,
    gov: GOV[key].map(s => { const [icon, title, text] = s[lg]; return { icon, title, text } }),
  }
}

export const journeyScript = (j) =>
  [j.title + '.', ...j.steps.map(s => `${s.title}. ${s.text}`), j.fact].join(' ')

export const govScript = (j) =>
  [j.govTitle + '.', ...j.gov.map(s => `${s.title}. ${s.text}`)].join(' ')
