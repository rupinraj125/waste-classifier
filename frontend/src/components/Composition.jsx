import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { RECYCLABILITY } from '../constants.js'

// Typical make-up of each kind of item (approx. % by weight) — and, for every
// part, what it is and what happens to it. English + Tamil.
// Each part: [percent, colour, enLabel, enNote, taLabel, taNote]
const MAKEUP = {
  plastic: [
    [85, '#4f8ef7', 'Plastic itself', 'PET, HDPE or PP — shredded and melted into new plastic or polyester fibre.', 'பிளாஸ்டிக்', 'PET, HDPE அல்லது PP — நறுக்கி உருக்கி புதிய பிளாஸ்டிக் அல்லது இழையாக மாற்றப்படுகிறது.'],
    [10, '#7aadff', 'Colour & additives', 'Dyes and softeners — why clear plastic is worth more than coloured.', 'நிறம் & சேர்க்கைகள்', 'சாயங்கள், மென்மையாக்கிகள் — அதனால்தான் நிறமற்ற பிளாஸ்டிக்கு அதிக மதிப்பு.'],
    [5, '#94a3b8', 'Cap, label & glue', 'Often a different material — sorted out at the recycling centre.', 'மூடி, லேபிள், பசை', 'பெரும்பாலும் வேறு பொருள் — மறுசுழற்சி மையத்தில் பிரிக்கப்படுகிறது.'],
  ],
  glass: [
    [72, '#8b5cf6', 'Silica (sand)', 'The main glass-former — melts straight back into new glass.', 'சிலிக்கா (மணல்)', 'கண்ணாடியின் முக்கியப் பொருள் — மீண்டும் உருகி புதிய கண்ணாடியாகிறது.'],
    [14, '#a78bfa', 'Soda ash', 'Lowers the melting point, so recycling glass saves fuel.', 'சோடா சாம்பல்', 'உருகும் வெப்பநிலையைக் குறைக்கிறது — மறுசுழற்சியில் எரிபொருள் மிச்சம்.'],
    [14, '#94a3b8', 'Lime & others', 'Makes glass hard and water-proof.', 'சுண்ணாம்பு & பிற', 'கண்ணாடியைக் கடினமாகவும் நீர் புகாததாகவும் ஆக்குகிறது.'],
  ],
  metal: [
    [95, '#64748b', 'Metal (aluminium or steel)', 'Melted and reused again and again — it never wears out.', 'உலோகம் (அலுமினியம்/எஃகு)', 'உருக்கி மீண்டும் மீண்டும் பயன்படுத்தலாம் — தேய்வதே இல்லை.'],
    [4, '#94a3b8', 'Paint & inner coating', 'Burns off in the furnace.', 'வண்ணம் & உள் பூச்சு', 'உலையில் எரிந்து போகிறது.'],
    [1, '#cbd5e1', 'Leftover food or drink', 'Rinse it out — residue lowers the scrap value.', 'மீதமுள்ள உணவு/பானம்', 'கழுவிவிடுங்கள் — மீதம் இருந்தால் மதிப்பு குறையும்.'],
  ],
  cardboard: [
    [80, '#d97706', 'Wood fibres', 'Soaked into pulp and made into new boxes — up to 5–7 times.', 'மர இழைகள்', 'கூழாக்கி புதிய பெட்டிகளாக — 5–7 முறை வரை.'],
    [15, '#f59e0b', 'Lignin & fillers', 'Natural wood binder that gives the brown colour.', 'லிக்னின் & நிரப்பிகள்', 'பழுப்பு நிறம் தரும் இயற்கை மரப் பிணைப்பு.'],
    [5, '#94a3b8', 'Tape, glue & ink', 'Removed during pulping — peel off plastic tape if you can.', 'டேப், பசை, மை', 'கூழாக்கும்போது நீக்கப்படும் — முடிந்தால் பிளாஸ்டிக் டேப்பை உரித்துவிடுங்கள்.'],
  ],
  paper: [
    [85, '#d97706', 'Wood fibres', 'Pulped into new paper, egg trays or tissue.', 'மர இழைகள்', 'கூழாக்கி புதிய காகிதம், முட்டை தட்டு, டிஷ்யூவாக.'],
    [10, '#f59e0b', 'Clay & chalk fillers', 'Make paper smooth and white.', 'களிமண் & சுண்ணக் கலவை', 'காகிதத்தை மென்மையாகவும் வெண்மையாகவும் ஆக்குகிறது.'],
    [5, '#94a3b8', 'Ink & coating', 'Washed out in de-inking. Oily or wet paper can’t be recycled.', 'மை & பூச்சு', 'மை நீக்கும்போது கழுவப்படுகிறது. எண்ணெய்/ஈரக் காகிதம் மறுசுழற்சி ஆகாது.'],
  ],
  wet: [
    [75, '#22c55e', 'Water', 'Evaporates while composting — why wet waste is so heavy.', 'நீர்', 'உரமாக்கும்போது ஆவியாகிறது — அதனால்தான் ஈரக் கழிவு கனமாக இருக்கிறது.'],
    [22, '#4ade80', 'Organic matter', 'Starch, protein and fibre — microbes turn it into compost.', 'கரிமப் பொருள்', 'மாவுச்சத்து, புரதம், நார் — நுண்ணுயிர்கள் உரமாக மாற்றுகின்றன.'],
    [3, '#94a3b8', 'Nutrients', 'Nitrogen, phosphorus and potassium — food for plants.', 'ஊட்டச்சத்துகள்', 'நைட்ரஜன், பாஸ்பரஸ், பொட்டாசியம் — செடிகளுக்கு உணவு.'],
  ],
  vegetation: [
    [60, '#22c55e', 'Water', 'Dries out as it composts.', 'நீர்', 'உரமாகும்போது காய்ந்துவிடுகிறது.'],
    [35, '#4ade80', 'Plant fibre', 'Slow to break down — chop it small to compost faster.', 'தாவர நார்', 'மெதுவாக மட்கும் — சிறிதாக நறுக்கினால் விரைவில் உரமாகும்.'],
    [5, '#94a3b8', 'Nutrients', 'Return to the soil as compost.', 'ஊட்டச்சத்துகள்', 'உரமாக மீண்டும் மண்ணுக்குச் செல்கின்றன.'],
  ],
  battery: [
    [55, '#ef4444', 'Metals', 'Lead, lithium, nickel, zinc — valuable, recovered by authorised recyclers.', 'உலோகங்கள்', 'ஈயம், லித்தியம், நிக்கல், துத்தநாகம் — அங்கீகரிக்கப்பட்ட மறுசுழற்சியாளர்கள் மீட்கிறார்கள்.'],
    [20, '#f87171', 'Electrolyte', 'Acid or chemicals — toxic if it leaks into soil or water.', 'மின்பகுளி', 'அமிலம்/ரசாயனம் — மண்ணில் அல்லது நீரில் கசிந்தால் நச்சு.'],
    [25, '#94a3b8', 'Case & separators', 'Steel or plastic shell — recycled separately.', 'உறை & பிரிப்பான்கள்', 'எஃகு அல்லது பிளாஸ்டிக் உறை — தனியாக மறுசுழற்சி.'],
  ],
  electronics: [
    [50, '#fbbf24', 'Metals', 'Copper, iron, aluminium and tiny amounts of gold and silver — recovered and reused.', 'உலோகங்கள்', 'செம்பு, இரும்பு, அலுமினியம், சிறிதளவு தங்கம், வெள்ளி — மீட்டு மீண்டும் பயன்படுகிறது.'],
    [30, '#4f8ef7', 'Plastics', 'Casings and cable covers — recycled or used as fuel.', 'பிளாஸ்டிக்', 'உறைகள், கேபிள் உறைகள் — மறுசுழற்சி அல்லது எரிபொருள்.'],
    [20, '#94a3b8', 'Glass & circuit boards', 'Boards hold lead and precious metals — need expert recycling.', 'கண்ணாடி & மின்சுற்றுப் பலகை', 'பலகைகளில் ஈயமும் விலைமதிப்புள்ள உலோகங்களும் — நிபுணர் மறுசுழற்சி தேவை.'],
  ],
  textile: [
    [90, '#8b5cf6', 'Fibres (cotton / polyester)', 'Reused as clothes or rags, or shredded into new yarn.', 'இழைகள் (பருத்தி/பாலியெஸ்டர்)', 'மீண்டும் ஆடை/துணியாக, அல்லது புதிய நூலாக.'],
    [7, '#a78bfa', 'Dyes & finishes', 'Colour and treatments — mixed colours lower the value.', 'சாயங்கள் & பூச்சுகள்', 'நிறம், சிகிச்சைகள் — கலந்த நிறங்கள் மதிப்பைக் குறைக்கும்.'],
    [3, '#94a3b8', 'Buttons, zips & thread', 'Cut off before shredding.', 'பொத்தான், ஜிப், நூல்', 'நறுக்குவதற்கு முன் வெட்டி எடுக்கப்படுகின்றன.'],
  ],
  shoes: [
    [50, '#f97316', 'Rubber & foam', 'Soles — can be ground into mats and playground flooring.', 'ரப்பர் & நுரை', 'அடிப்பகுதி — தரை விரிப்பு, விளையாட்டுத் தளமாக அரைக்கலாம்.'],
    [35, '#fb923c', 'Fabric or leather', 'The upper part — reusable if the shoe is still wearable.', 'துணி அல்லது தோல்', 'மேல் பகுதி — அணியக்கூடியதாக இருந்தால் மறுபயன்பாடு.'],
    [15, '#94a3b8', 'Glue & metal parts', 'Hold it all together — the reason shoes are hard to recycle.', 'பசை & உலோகப் பாகங்கள்', 'எல்லாவற்றையும் இணைக்கிறது — காலணி மறுசுழற்சி கடினமாவதற்குக் காரணம்.'],
  ],
  furniture: [
    [70, '#a16207', 'Wood or board', 'Can be repaired, reused or chipped for fuel.', 'மரம் அல்லது பலகை', 'சரிசெய்து, மறுபயன்படுத்தி, அல்லது எரிபொருளாக்கலாம்.'],
    [15, '#64748b', 'Metal fittings', 'Screws and frames — sold as scrap.', 'உலோகப் பொருத்திகள்', 'திருகுகள், சட்டங்கள் — பழைய இரும்பாக விற்கலாம்.'],
    [15, '#94a3b8', 'Foam, fabric & polish', 'Hard to separate — mostly ends up as waste.', 'நுரை, துணி, மெருகு', 'பிரிப்பது கடினம் — பெரும்பாலும் கழிவாகிறது.'],
  ],
  mixed: [
    [70, '#64748b', 'Mixed materials', 'Stuck together, so they can’t be separated for recycling.', 'கலப்புப் பொருட்கள்', 'ஒட்டிக்கொண்டிருப்பதால் மறுசுழற்சிக்குப் பிரிக்க முடியாது.'],
    [20, '#94a3b8', 'Food & dirt', 'Spoils anything recyclable it touches — keep wet and dry apart.', 'உணவு & அழுக்கு', 'தொடும் மறுசுழற்சிப் பொருளையும் கெடுக்கும் — ஈரத்தையும் உலர்ந்ததையும் தனியாக வையுங்கள்.'],
    [10, '#cbd5e1', 'Other', 'Small bits of plastic, cloth or metal.', 'பிற', 'சிறு பிளாஸ்டிக், துணி, உலோகத் துண்டுகள்.'],
  ],
}
const ALIAS = {
  biological: 'wet', food: 'wet', compost: 'wet', organic: 'wet',
  clothes: 'textile', trash: 'mixed', other: 'mixed', landfill: 'mixed',
}
const REC_ALIAS = {
  wet: 'biological', food: 'biological', compost: 'biological', organic: 'biological',
  textile: 'clothes', ewaste: 'electronics', 'e-waste': 'electronics', mixed: 'trash', landfill: 'trash', furniture: 'other',
}
const TITLE = {
  en: ['What it’s made of', 'recyclable', 'Tap a part'],
  ta: ['இது எதனால் ஆனது', 'மறுசுழற்சி', 'விவரத்துக்குத் தட்டவும்'],
}

export default function Composition({ category, lang }) {
  const [open, setOpen] = useState(-1)
  const c = String(category || '').toLowerCase()
  const parts = MAKEUP[c] || MAKEUP[ALIAS[c]] || MAKEUP.mixed
  const rec = RECYCLABILITY[c] || RECYCLABILITY[REC_ALIAS[c]] || RECYCLABILITY.trash
  const ta = lang === 'ta-IN'
  const [title, recLabel, hint] = TITLE[ta ? 'ta' : 'en']

  return (
    <section className="card comp" lang={ta ? 'ta' : 'en'}>
      <div className="comp-head">
        <span className="comp-title">{title}</span>
        <span className="comp-rec" style={{ color: rec.color }}>{rec.score}% {recLabel}</span>
      </div>

      <div className="comp-bar" role="img" aria-label={parts.map(p => `${ta ? p[4] : p[2]} ${p[0]}%`).join(', ')}>
        {parts.map((p, i) => (
          <motion.span key={i} initial={{ width: 0 }} animate={{ width: `${p[0]}%` }}
            transition={{ duration: .7, delay: .1 + i * .08, ease: 'easeOut' }}
            style={{ background: p[1] }} />
        ))}
      </div>

      <div className="comp-legend">
        {parts.map((p, i) => (
          <button key={i} className={open === i ? 'on' : ''} onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            <span className="comp-dot" style={{ background: p[1] }} />
            {ta ? p[4] : p[2]} <b>{p[0]}%</b>
          </button>
        ))}
      </div>
      {open >= 0
        ? <p className="comp-note">{ta ? parts[open][5] : parts[open][3]}</p>
        : <p className="comp-hint">{hint}</p>}
    </section>
  )
}
