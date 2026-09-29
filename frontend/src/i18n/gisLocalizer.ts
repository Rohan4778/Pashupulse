import { Language } from '../types';

export const DISTRICT_NAMES_LOCALIZED: Record<string, { mr: string; hi: string }> = {
  ahmednagar: { mr: 'अहमदनगर (अहिल्यानगर)', hi: 'अहमदनगर (अहिल्यानगर)' },
  akola: { mr: 'अकोला', hi: 'अकोला' },
  amravati: { mr: 'अमरावती', hi: 'अमरावती' },
  beed: { mr: 'बीड', hi: 'बीड' },
  bhandara: { mr: 'भंडारा', hi: 'भंडारा' },
  buldhana: { mr: 'बुलढाणा', hi: 'बुलढाणा' },
  chandrapur: { mr: 'चंद्रपूर', hi: 'चंद्रपुर' },
  'chhatrapati sambhajinagar': { mr: 'छत्रपती संभाजीनगर', hi: 'छत्रपति संभाजीनगर' },
  aurangabad: { mr: 'छत्रपती संभाजीनगर', hi: 'छत्रपति संभाजीनगर' },
  dhule: { mr: 'धुळे', hi: 'धुले' },
  gadchiroli: { mr: 'गडचिरोली', hi: 'गढ़चिरौली' },
  gondia: { mr: 'गोंदिया', hi: 'गोंदिया' },
  hingoli: { mr: 'हिंगोली', hi: 'हिंगोली' },
  jalgaon: { mr: 'जळगाव', hi: 'जलगांव' },
  jalna: { mr: 'जालना', hi: 'जालना' },
  kolhapur: { mr: 'कोल्हापूर', hi: 'कोल्हापुर' },
  latur: { mr: 'लातूर', hi: 'लातूर' },
  'mumbai city': { mr: 'मुंबई शहर', hi: 'मुंबई शहर' },
  'mumbai suburban': { mr: 'मुंबई उपनगर', hi: 'मुंबई उपनगर' },
  mumbai: { mr: 'मुंबई', hi: 'मुंबई' },
  nagpur: { mr: 'नागपूर', hi: 'नागपुर' },
  nanded: { mr: 'नांदेड', hi: 'नांदेड़' },
  nandurbar: { mr: 'नंदुरबार', hi: 'नंदुरबार' },
  nashik: { mr: 'नाशिक', hi: 'नासिक' },
  osmanabad: { mr: 'धाराशिव (उस्मानाबाद)', hi: 'धाराशिव (उस्मानाबाद)' },
  dharashiv: { mr: 'धाराशिव (उस्मानाबाद)', hi: 'धाराशिव (उस्मानाबाद)' },
  'osmanabad (dharashiv)': { mr: 'धाराशिव (उस्मानाबाद)', hi: 'धाराशिव (उस्मानाबाद)' },
  palghar: { mr: 'पालघर', hi: 'पालघर' },
  parbhani: { mr: 'परभणी', hi: 'परभणी' },
  pune: { mr: 'पुणे', hi: 'पुणे' },
  raigad: { mr: 'रायगड', hi: 'रायगढ़' },
  ratnagiri: { mr: 'रत्नागिरी', hi: 'रत्नागिरी' },
  sangli: { mr: 'सांगली', hi: 'सांगली' },
  satara: { mr: 'सातारा', hi: 'सतारा' },
  sindhudurg: { mr: 'सिंधुदुर्ग', hi: 'सिंधुदुर्ग' },
  solapur: { mr: 'सोलापूर', hi: 'सोलापुर' },
  thane: { mr: 'ठाणे', hi: 'ठाणे' },
  wardha: { mr: 'वर्धा', hi: 'वर्धा' },
  washim: { mr: 'वाशिम', hi: 'वाशिम' },
  yavatmal: { mr: 'यवतमाळ', hi: 'यवतमाल' },
};

export function localizeDistrictName(name: string, lang: Language): string {
  if (lang === 'en' || !name) return name;
  const key = name.trim().toLowerCase();
  const match = DISTRICT_NAMES_LOCALIZED[key];
  if (match) return match[lang];
  for (const [k, v] of Object.entries(DISTRICT_NAMES_LOCALIZED)) {
    if (key.includes(k) || k.includes(key)) {
      return v[lang];
    }
  }
  return name;
}

export function localizeQuarantineStatus(status: string | undefined | null, lang: Language): string {
  if (!status || lang === 'en') return status || 'Normal';
  const s = status.trim().toLowerCase();
  if (s.includes('active') || s.includes('enforced')) {
    return lang === 'mr' ? 'सक्रिय क्वारंटाईन लागू' : 'सक्रिय क्वारंटाइन लागू';
  }
  if (s.includes('watch')) {
    return lang === 'mr' ? 'कडक देखरेख' : 'सख्त निगरानी';
  }
  if (s.includes('normal')) {
    return lang === 'mr' ? 'सर्वसाधारण स्थिती' : 'सामान्य स्थिति';
  }
  return status;
}

export function localizeRiskLevelBadge(level: 'high' | 'medium' | 'low' | string, lang: Language): string {
  if (lang === 'en') {
    switch (level.toLowerCase()) {
      case 'high':
        return 'High Risk';
      case 'medium':
        return 'Under Watch';
      case 'low':
      default:
        return 'Normal';
    }
  }
  switch (level.toLowerCase()) {
    case 'critical':
      return 'अतिगंभीर';
    case 'high':
      return lang === 'mr' ? 'उच्च जोखीम' : 'उच्च जोखिम';
    case 'medium':
      return lang === 'mr' ? 'देखरेखीखाली' : 'निगरानी में';
    case 'low':
    default:
      return 'सामान्य';
  }
}

export const GIS_UI_STRINGS = {
  pageTitle: {
    en: 'Maharashtra Disease Surveillance & Risk GIS',
    mr: 'महाराष्ट्र रोग पाळत व जोखीम GIS',
    hi: 'महाराष्ट्र रोग निगरानी एवं जोखिम GIS',
  },
  livePostGisFeed: {
    en: 'Live PostGIS Feed',
    mr: 'थेट PostGIS फीड',
    hi: 'लाइव PostGIS फीड',
  },
  pageSubtitle: {
    en: 'Real-time epidemiological monitoring & geofenced containment across 36 administrative districts',
    mr: '३६ प्रशासकीय जिल्ह्यांमध्ये रिअल-टाइम साथीचे रोग नियंत्रण व भौगोलिक सीमांकन',
    hi: '३६ प्रशासनिक जिलों में वास्तविक समय महामारी निगरानी एवं भू-सीमांकन',
  },
  focusedOn: {
    en: 'Focused on:',
    mr: 'लक्ष केंद्रित:',
    hi: 'केंद्रित:',
  },
  clearFocus: {
    en: 'Clear map focus',
    mr: 'फोकस काढा',
    hi: 'फोकस हटाएं',
  },
  districtsMonitored: {
    en: 'Districts Monitored',
    mr: 'निरीक्षणाखालील जिल्हे',
    hi: 'निगरानी अधीन जिले',
  },
  boundaryActive: {
    en: '100% Boundary Geometry Active',
    mr: '१००% सीमा भूमिती सक्रिय',
    hi: '100% सीमा ज्यामिति सक्रिय',
  },
  outbreakContainments: {
    en: 'Outbreak Containments',
    mr: 'साथीचे नियंत्रण क्षेत्र',
    hi: 'प्रकोप रोकथाम क्षेत्र',
  },
  containmentZonesSubtitle: {
    en: 'Satara & Pune Ring Containment',
    mr: 'सातारा व पुणे कडेकोट नियंत्रण',
    hi: 'सतारा व पुणे घेराबंदी नियंत्रण',
  },
  highAlertSurveillance: {
    en: 'High Alert Surveillance',
    mr: 'हाय अलर्ट पाळत',
    hi: 'हाई अलर्ट निगरानी',
  },
  immediateTriage: {
    en: 'Immediate Triage Priority',
    mr: 'तातडीचे ट्रायज प्राधान्य',
    hi: 'तत्काल ट्राइएज प्राथमिकता',
  },
  avgVaccination: {
    en: 'Avg Ring Vaccination',
    mr: 'सरासरी रिंग लसीकरण',
    hi: 'औसत रिंग टीकाकरण',
  },
  targetHerd: {
    en: 'Target 90% Herd Barrier',
    mr: 'लक्ष्य: ९०% हर्ड इम्युनिटी',
    hi: 'लक्ष्य: 90% हर्ड इम्युनिटी',
  },
  searchPlaceholder: {
    en: 'Search district by name (e.g. Satara, Pune, Nagpur)...',
    mr: 'जिल्ह्याच्या नावाने शोधा (उदा. सातारा, पुणे, नागपूर)...',
    hi: 'जिले के नाम से खोजें (उदा. सतारा, पुणे, नागपुर)...',
  },
  allZones: {
    en: 'All Zones',
    mr: 'सर्व क्षेत्रे',
    hi: 'सभी क्षेत्र',
  },
  highRisk: {
    en: 'High Risk',
    mr: 'उच्च जोखीम',
    hi: 'उच्च जोखिम',
  },
  underWatch: {
    en: 'Under Watch',
    mr: 'देखरेखीखाली',
    hi: 'निगरानी में',
  },
  normal: {
    en: 'Normal',
    mr: 'सामान्य',
    hi: 'सामान्य',
  },
  zoneCount: {
    en: (filtered: number, total: number) => `(${filtered} of ${total} administrative zones)`,
    mr: (filtered: number, total: number) => `(${total} पैकी ${filtered} प्रशासकीय क्षेत्रे)`,
    hi: (filtered: number, total: number) => `(${total} में से ${filtered} प्रशासनिक क्षेत्र)`,
  },
  tableHeaders: {
    district: { en: 'District', mr: 'जिल्हा', hi: 'जिला' },
    riskLevel: { en: 'Risk Level', mr: 'जोखीम पातळी', hi: 'जोखिम स्तर' },
    riskScore: { en: 'Risk Score', mr: 'जोखीम गुणांक', hi: 'जोखिम स्कोर' },
    activeCases: { en: 'Active Cases', mr: 'सक्रिय केसेस', hi: 'सक्रिय मामले' },
    dominantDisease: { en: 'Dominant Disease', mr: 'प्रमुख आजार', hi: 'प्रमुख रोग' },
    containmentStatus: { en: 'Containment / Status', mr: 'नियंत्रण स्थिती', hi: 'रोकथाम / स्थिति' },
    actions: { en: 'Actions', mr: 'कृती', hi: 'कार्रवाई' },
  },
  viewOnMap: {
    en: 'View on Map',
    mr: 'नकाशावर पहा',
    hi: 'मानचित्र पर देखें',
  },
  // Map Component Specific Strings
  mapTitle: {
    en: 'Geographic Disease Risk',
    mr: 'भौगोलिक रोग जोखीम',
    hi: 'भौगोलिक रोग जोखिम',
  },
  liveGis: {
    en: 'Live GIS',
    mr: 'थेट GIS',
    hi: 'लाइव GIS',
  },
  mapSubtitle: {
    en: 'Live surveillance intelligence across Maharashtra',
    mr: 'संपूर्ण महाराष्ट्रात थेट रोग पाळत माहिती',
    hi: 'संपूर्ण महाराष्ट्र में लाइव रोग निगरानी आसूचना',
  },
  layers: {
    epidemic: { en: 'Disease Risk', mr: 'रोग जोखीम', hi: 'रोग जोखिम' },
    vaccine: { en: 'Vaccine Density', mr: 'लसीकरण घनता', hi: 'टीकाकरण घनत्व' },
    vector: { en: 'Vector Index', mr: 'वाहक निर्देशांक', hi: 'वाहक सूचकांक' },
  },
  caseMarkersToggle: {
    en: (count: number) => `Case Markers (${count})`,
    mr: (count: number) => `केस मार्कर (${count})`,
    hi: (count: number) => `मामला मार्कर (${count})`,
  },
  perimetersToggle: {
    en: 'Perimeters',
    mr: 'नियंत्रण परिमिती',
    hi: 'रोकथाम परिधि',
  },
  resetView: {
    en: 'Reset view to Maharashtra outline',
    mr: 'महाराष्ट्र नकाशा रीसेट करा',
    hi: 'महाराष्ट्र मानचित्र रीसेट करें',
  },
  toggleFullscreen: {
    en: 'Toggle Fullscreen',
    mr: 'पूर्ण स्क्रीन टॉगल करा',
    hi: 'पूर्ण स्क्रीन टॉगल करें',
  },
  choropleth: {
    en: 'CHOROPLETH',
    mr: 'कोरोप्लेथ नकाशा',
    hi: 'कोरोप्लेथ मानचित्र',
  },
  legends: {
    critical: { en: 'Critical (90-100)', mr: 'अतिगंभीर (९०-१००)', hi: 'अतिगंभीर (90-100)' },
    highRisk: { en: 'High Risk (70-89)', mr: 'उच्च जोखीम (७०-८९)', hi: 'उच्च जोखिम (70-89)' },
    underWatch: { en: 'Under Watch (40-69)', mr: 'देखरेखीखाली (४०-६९)', hi: 'निगरानी में (40-69)' },
    normal: { en: 'Normal (0-39)', mr: 'सामान्य (०-३९)', hi: 'सामान्य (0-39)' },
    routine: { en: 'Neutral / Routine', mr: 'नियमित पाळत', hi: 'नियमित निगरानी' },
    vaccineHigh: { en: '≥ 90% High Coverage', mr: '≥ ९०% उच्च लसीकरण', hi: '≥ 90% उच्च कवरेज' },
    vaccineAdequate: { en: '80% - 89% Adequate', mr: '८०% - ८९% समाधानकारक', hi: '80% - 89% पर्याप्त' },
    vaccineModerate: { en: '70% - 79% Moderate', mr: '७०% - ७९% मध्यम', hi: '70% - 79% मध्यम' },
    vaccineGap: { en: '< 70% Overdue Gap', mr: '< ७०% लसीकरण अंतर', hi: '< 70% टीकाकरण अंतराल' },
    vectorHigh: { en: 'High Vector Index', mr: 'उच्च वाहक निर्देशांक', hi: 'उच्च वाहक सूचकांक' },
    vectorModerate: { en: 'Moderate Vector Index', mr: 'मध्यम वाहक निर्देशांक', hi: 'मध्यम वाहक सूचकांक' },
    vectorLow: { en: 'Low Environmental Risk', mr: 'कमी पर्यावरणीय जोखीम', hi: 'कम पर्यावरणीय जोखिम' },
    reportMarker: {
      en: (count: number) => `Report Marker (${count})`,
      mr: (count: number) => `अहवाल मार्कर (${count})`,
      hi: (count: number) => `रिपोर्ट मार्कर (${count})`,
    },
  },
  telemetry: {
    districtTelemetry: { en: 'District Telemetry', mr: 'जिल्हा विश्लेषण (Telemetry)', hi: 'जिला विश्लेषण (Telemetry)' },
    score: { en: 'Score:', mr: 'गुणांक:', hi: 'स्कोर:' },
    activeCases: { en: 'Active Cases', mr: 'सक्रिय केसेस', hi: 'सक्रिय मामले' },
    vaccination: { en: 'Vaccination', mr: 'लसीकरण', hi: 'टीकाकरण' },
    dominantDisease: { en: 'Dominant Disease:', mr: 'प्रमुख आजार:', hi: 'प्रमुख रोग:' },
    quarantineStatus: { en: 'Quarantine Status:', mr: 'क्वारंटाईन स्थिती:', hi: 'क्वारंटाइन स्थिति:' },
    deployment: { en: 'Deployment:', mr: 'तैनाती:', hi: 'तैनाती:' },
    hotspots: { en: 'Identified Cluster Hotspots:', mr: 'ओळखलेले क्लस्टर हॉटस्पॉट:', hi: 'चिह्नित क्लस्टर हॉटस्पॉट:' },
    viewRiskIntel: { en: 'View Risk Intelligence', mr: 'जोखीम विश्लेषण पहा', hi: 'जोखिम आसूचना देखें' },
    viewCases: { en: 'View Cases', mr: 'केसेस पहा', hi: 'मामले देखें' },
    advisories: { en: 'Advisories', mr: 'मार्गदर्शक सूचना', hi: 'परामर्श निर्देश' },
    routine: { en: 'Routine', mr: 'नियमित', hi: 'नियमित' },
  },
  footer: {
    layerPrefix: { en: 'Layer:', mr: 'थर:', hi: 'लेयर:' },
    districtsGeoJson: {
      en: '36 Administrative Districts',
      mr: '३६ प्रशासकीय जिल्हे',
      hi: '३६ प्रशासनिक जिले',
    },
    boundaries: {
      en: 'Boundaries: Survey of India / OSM ODbL • Basemap: OpenStreetMap',
      mr: 'सीमा: सर्व्हे ऑफ इंडिया / OSM ODbL • बेस मॅप: OpenStreetMap',
      hi: 'सीमाएं: सर्वे ऑफ इंडिया / OSM ODbL • बेस मैप: OpenStreetMap',
    },
  },
};
