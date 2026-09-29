import { Language } from '../types';

export interface LocalizedClinicalEntry {
  mr: string;
  hi: string;
  en?: string;
}

const CONDITIONS_DICT: Record<string, LocalizedClinicalEntry> = {
  'unspecified bovine/caprine malaise': {
    mr: 'अनिर्दिष्ट गुरांचे/शेळ्यांचे आजारपण (Malaise)',
    hi: 'अनिर्दिष्ट गोजातीय/बकरी अस्वस्थता (Malaise)',
  },
  'contagious ecthyma (orf)': {
    mr: 'संशयित संसर्गजन्य एक्थिमा (Orf / तोंडाचे खवले)',
    hi: 'संभावित संक्रामक एक्टिमा (Orf / मुँह के छाले)',
  },
  'orf': {
    mr: 'संसर्गजन्य एक्थिमा (Orf)',
    hi: 'संक्रामक एक्टिमा (Orf)',
  },
  'contagious ecthyma (orf / scabby mouth)': {
    mr: 'संशयित संसर्गजन्य एक्थिमा (Orf / तोंडाचे खवले)',
    hi: 'संभावित संक्रामक एक्टिमा (Orf / मुँह के छाले)',
  },
  'suspected contagious ecthyma (orf / scabby mouth)': {
    mr: 'संशयित संसर्गजन्य एक्थिमा (Orf / तोंडाचे खवले)',
    hi: 'संभावित संक्रामक एक्टिमा (Orf / मुँह के छाले)',
  },
  'goat pox (capripoxvirus)': {
    mr: 'शेळ्यांमधील गोवर (Goat Pox)',
    hi: 'बकरी चेचक (Goat Pox)',
  },
  'suspected goat pox (capripoxvirus)': {
    mr: 'संशयित शेळ्यांमधील गोवर (Goat Pox)',
    hi: 'संभावित बकरी चेचक (Goat Pox)',
  },
  'peste des petits ruminants (ppr)': {
    mr: 'संशयित पीपीआर रोग (PPR - शेळ्यांमधील देवी)',
    hi: 'संभावित पीपीआर रोग (PPR)',
  },
  'suspected peste des petits ruminants (ppr)': {
    mr: 'संशयित पीपीआर रोग (PPR - शेळ्यांमधील देवी)',
    hi: 'संभावित पीपीआर रोग (PPR)',
  },
  'foot and mouth disease (fmd)': {
    mr: 'संशयित लाळ-खुरकूत रोग (FMD)',
    hi: 'संभावित खुरपका-मुंहपका रोग (FMD)',
  },
  'suspected foot and mouth disease (fmd)': {
    mr: 'संशयित लाळ-खुरकूत रोग (FMD)',
    hi: 'संभावित खुरपका-मुंहपका रोग (FMD)',
  },
  'lumpy skin disease (lsd)': {
    mr: 'संशयित लंपी त्वचा रोग (LSD)',
    hi: 'संभावित लंपी त्वचा रोग (LSD)',
  },
  'suspected lumpy skin disease (lsd)': {
    mr: 'संशयित लंपी त्वचा रोग (LSD)',
    hi: 'संभावित लंपी त्वचा रोग (LSD)',
  },
  'suspected interdigital necrobacillosis (foot rot) / sole injury': {
    mr: 'संशयित खूर कुजणे (Foot Rot) / खुराची दुखापत',
    hi: 'संभावित खुर सड़न (Foot Rot) / खुर की चोट',
  },
  'black quarter (bq)': {
    mr: 'संशयित फऱ्या रोग (Black Quarter - BQ)',
    hi: 'संभावित लंगड़ा बुखार (Black Quarter - BQ)',
  },
  'suspected black quarter (bq)': {
    mr: 'संशयित फऱ्या रोग (Black Quarter - BQ)',
    hi: 'संभावित लंगड़ा बुखार (Black Quarter - BQ)',
  },
  'haemorrhagic septicaemia (hs)': {
    mr: 'संशयित घटसर्प (Haemorrhagic Septicaemia - HS)',
    hi: 'संभावित गलघोंटू (Haemorrhagic Septicaemia - HS)',
  },
  'suspected haemorrhagic septicaemia (hs)': {
    mr: 'संशयित घटसर्प (Haemorrhagic Septicaemia - HS)',
    hi: 'संभावित गलघोंटू (Haemorrhagic Septicaemia - HS)',
  },
};

const CHECKS_DICT: Record<string, LocalizedClinicalEntry> = {
  'check rectal temperature & examine mucosal membranes.': {
    mr: 'गुदद्वाराचे तापमान मोजा आणि श्लेष्मल त्वचेची तपासणी करा.',
    hi: 'गुदा तापमान मापें और श्लेष्मा झिल्ली की जांच करें।',
  },
  'check rectal temperature & examine mucosal membranes': {
    mr: 'गुदद्वाराचे तापमान मोजा आणि श्लेष्मल त्वचेची तपासणी करा.',
    hi: 'गुदा तापमान मापें और श्लेष्मा झिल्ली की जांच करें।',
  },
  'check rectal temperature & examine buccal mucosa for ulcerations.': {
    mr: 'गुदद्वाराचे तापमान मोजा आणि तोंडाच्या आतील भागातील व्रण तपासा.',
    hi: 'गुदा तापमान मापें और मुंह के अंदर छालों की जांच करें।',
  },
  'palpate superficial lymph nodes.': {
    mr: 'बाह्य लिम्फ नोड्सची हाताने तपासणी करा.',
    hi: 'सतही लिम्फ ग्रंथियों का परीक्षण करें।',
  },
  'palpate superficial lymph nodes': {
    mr: 'बाह्य लिम्फ नोड्सची हाताने तपासणी करा.',
    hi: 'सतही लिम्फ ग्रंथियों का परीक्षण करें।',
  },
  'palpate superficial lymph nodes (submandibular & prescapular).': {
    mr: 'मानेखालील व खांद्यावरील लिम्फ नोड्स हाताने तपासा.',
    hi: 'गर्दन और कंधे की लिम्फ ग्रंथियों की जांच करें।',
  },
  'collect laboratory specimen for diagnostic confirmation.': {
    mr: 'निदान निश्चितीसाठी प्रयोगशाळा नमुना संकलित करा.',
    hi: 'सटीक पुष्टि के लिए प्रयोगशाला नमूना एकत्र करें।',
  },
  'collect laboratory specimen for diagnostic confirmation': {
    mr: 'निदान निश्चितीसाठी प्रयोगशाळा नमुना संकलित करा.',
    hi: 'सटीक पुष्टि के लिए प्रयोगशाला नमूना एकत्र करें।',
  },
  'collect sterile scab and nasal swab for pcr confirmation.': {
    mr: 'पीसीआर चाचणीसाठी निर्जंतुक खपल्या व नाकातील स्रावाचा नमुना घ्या.',
    hi: 'पीसीआर पुष्टि हेतु पपड़ी और नाक के स्वैब का नमूना लें।',
  },
  'record rectal temperature, respiratory rate, and heart rate.': {
    mr: 'गुदद्वाराचे तापमान, श्वसन गती व हृदयाचे ठोके नोंदवा.',
    hi: 'तापमान, श्वसन दर एवं हृदय गति दर्ज करें।',
  },
  'inspect ruminal contractions and feed intake.': {
    mr: 'रुमेनच्या (पोटाच्या) हालचाली आणि चारा खाण्याचे प्रमाण तपासा.',
    hi: 'पेट की गतिविधियों और चारा खाने की मात्रा की जांच करें।',
  },
  'inspect buccal mucosa, tongue dorsum, and dental pad for ruptured vesicles.': {
    mr: 'तोंडातील व्रण, जीभ आणि हिरड्यांची बारकाईने तपासणी करा.',
    hi: 'मुंह के अंदर, जीभ और मसूड़ों के छालों की जांच करें।',
  },
  'examine interdigital clefts of all four hooves.': {
    mr: 'चारही पायांच्या खुरांमधील बेचके तपासा.',
    hi: 'चारों पैरों के खुरों के बीच के हिस्से का परीक्षण करें।',
  },
  'collect oral vesicular fluid in buffered transport media for antigen elisa.': {
    mr: 'प्रतिजन ELISA चाचणीसाठी तोंडातील स्राव संकलित करा.',
    hi: 'एंटीजन एलिसा जांच हेतु मुंह के तरल का नमूना लें।',
  },
  'palpate prescapular and precrural superficial lymph nodes.': {
    mr: 'मानेजवळील आणि मांडीजवळील लिम्फ नोड्स हाताने तपासा.',
    hi: 'गर्दन व जांघ की सतही लिम्फ ग्रंथियों की जांच करें।',
  },
  'check for edema in dewlap, brisket, and distal limbs.': {
    mr: 'गळकमळ आणि पायांवर सूज आहे का ते तपासा.',
    hi: 'गलकंबल और पैरों में सूजन की जांच करें।',
  },
  'collect skin scab biopsies for capripoxvirus pcr confirmation.': {
    mr: 'कॅप्रिपॉक्सव्हायरस PCR चाचणीसाठी त्वचेच्या खपल्यांचे नमुने घ्या.',
    hi: 'कैप्रिपॉक्सवायरस पीसीआर पुष्टि हेतु त्वचा की पपड़ी का नमूना एकत्र करें।',
  },
  'examine buccal cavity to rule out systemic peste des petits ruminants (ppr).': {
    mr: 'पीपीआर (PPR) आजाराची शक्यता नाकारण्यासाठी तोंडाच्या आतील भागाची तपासणी करा.',
    hi: 'पीपीआर (PPR) रोग की संभावना जांचने के लिए मुंह के अंदरूनी भाग का परीक्षण करें।',
  },
  'collect sterile scabs for pcr examination.': {
    mr: 'पीसीआर चाचणीसाठी निर्जंतुक खपल्यांचा नमुना घ्या.',
    hi: 'पीसीआर जांच हेतु जीवाणुरहित पपड़ी का नमूना लें।',
  },
  'check rectal temperature; check conjunctiva for discharge.': {
    mr: 'गुदद्वाराचे तापमान मोजा आणि डोळ्यांमधील स्राव तपासा.',
    hi: 'गुदा का तापमान मापें और आंखों के स्राव का परीक्षण करें।',
  },
  'collect nasal and conjunctival swabs for pprv rt-pcr.': {
    mr: 'PPRV RT-PCR चाचणीसाठी नाक व डोळ्यांचा स्वॅब संकलित करा.',
    hi: 'पीपीआरवी आरटी-पीसीआर जांच हेतु नाक और आंख का स्वैब लें।',
  },
  'clean and inspect interdigital space for foreign stones, puncture wounds, or necrotic odor.': {
    mr: 'खुरांमधील बेचके स्वच्छ करून खडे, जखम किंवा दुर्गंधीची तपासणी करा.',
    hi: 'खुरों के बीच सफाई कर पत्थर, चुभन या दुर्गंध की जांच करें।',
  },
  'perform detailed general clinical examination (rectal temp, heart rate, ruminal contractions).': {
    mr: 'सविस्तर क्लिनिकल तपासणी करा (गुदद्वाराचे तापमान, नाडी, रुमेनच्या हालचाली).',
    hi: 'विस्तृत नैदानिक परीक्षण करें (गुदा तापमान, नाड़ी गति, जुगाली की स्थिति)।',
  },
  'collect baseline blood smear / sterile diagnostic swab prior to broad-spectrum medical therapy.': {
    mr: 'औषधोपचारापूर्वी प्राथमिक रक्त नमुना किंवा स्वॅब संकलित करा.',
    hi: 'एंटीबायोटिक शुरू करने से पूर्व प्राथमिक रक्त स्मीयर या स्वैब एकत्र करें।',
  },
};

const ACTIONS_DICT: Record<string, LocalizedClinicalEntry> = {
  'isolate affected animal to prevent transmission across herd.': {
    mr: 'कळपातील संसर्ग रोखण्यासाठी बाधित जनावरास त्वरित वेगळे (विलगीकरण) करा.',
    hi: 'झुंड में फैलाव रोकने हेतु प्रभावित पशु को तुरंत अलग रखें।',
  },
  'isolate affected animal to prevent transmission across herd': {
    mr: 'कळपातील संसर्ग रोखण्यासाठी बाधित जनावरास त्वरित वेगळे (विलगीकरण) करा.',
    hi: 'झुंड में फैलाव रोकने हेतु प्रभावित पशु को तुरंत अलग रखें।',
  },
  'initiate supportive antipyretic & antibiotic therapy if indicated.': {
    mr: 'आवश्यकतेनुसार ताप कमी करणारे व पूरक औषधोपचार सुरू करा.',
    hi: 'आवश्यकतानुसार बुखार कम करने और सहायक दवाएं शुरू करें।',
  },
  'initiate supportive antipyretic & antibiotic therapy if indicated': {
    mr: 'आवश्यकतेनुसार ताप कमी करणारे व पूरक औषधोपचार सुरू करा.',
    hi: 'आवश्यकतानुसार बुखार कम करने और सहायक दवाएं शुरू करें।',
  },
  'report to local animal health authority if notifiable.': {
    mr: 'अधिसूचित रोग असल्यास स्थानिक पशुसंवर्धन अधिकाऱ्यांना त्वरित कळवा.',
    hi: 'अधिसूचित बीमारी होने पर स्थानीय पशु चिकित्सा अधिकारी को सूचित करें।',
  },
  'report to local animal health authority if notifiable': {
    mr: 'अधिसूचित रोग असल्यास स्थानिक पशुसंवर्धन अधिकाऱ्यांना त्वरित कळवा.',
    hi: 'अधिसूचित बीमारी होने पर स्थानीय पशु चिकित्सा अधिकारी को सूचित करें।',
  },
  'isolate infected goat immediately to prevent transmission across flock.': {
    mr: 'कळपातील संसर्ग रोखण्यासाठी बाधित शेळीस त्वरित वेगळे करा.',
    hi: 'झुंड में फैलाव रोकने हेतु संक्रमित बकरी को तुरंत अलग रखें।',
  },
  'apply topical antiseptic (glycerine-iodine solution) to crusty lesions.': {
    mr: 'जखमांवर ग्लिसरीन-आयोडीनचे जंतुनाशक मिश्रण लावा.',
    hi: 'घावों पर ग्लिसरीन-आयोडीन का एंटीसेप्टिक लेप लगाएं।',
  },
  'administer supportive antipyretic & secondary antibiotic prophylaxis if indicated.': {
    mr: 'लक्षणानुसार ताप कमी करणारे औषध व दुय्यम संसर्ग प्रतिबंधक उपचार सुरू करा.',
    hi: 'आवश्यकतानुसार बुखार कम करने और द्वितीयक संक्रमण रोधी उपचार दें।',
  },
  'provide fresh clean drinking water and shade.': {
    mr: 'स्वच्छ पिण्याचे पाणी आणि सावली उपलब्ध करून द्या.',
    hi: 'ताजा स्वच्छ पीने का पानी और छायादार स्थान प्रदान करें।',
  },
  'isolate animal immediately from the herd.': {
    mr: 'बाधित जनावराला कळपापासून त्वरित वेगळे (विलगीकरणात) ठेवा.',
    hi: 'प्रभावित पशु को तुरंत झुंड से अलग करें।',
  },
  'apply 4% sodium carbonate or mild potassium permanganate wash.': {
    mr: 'पोटॅशियम परमँगनेटच्या सौम्य द्रावणाने किंवा ४% सोडियम कार्बोनेटने तोंड व पाय स्वच्छ धुवा.',
    hi: 'पोटेशियम परमैंगनेट के हल्के घोल या ४% सोडियम कार्बोनेट से घाव साफ करें।',
  },
  'apply mosquito/tick vector repellents in the shed.': {
    mr: 'गोठ्यात डास, माश्या आणि गोचीड प्रतिबंधक फवारणी करा.',
    hi: 'बाड़े में मच्छर, मक्खी और चिचड़ी रोधी कीटनाशक का छिड़काव करें।',
  },
  'strictly quarantine animal to avoid vector transmission.': {
    mr: 'रोग प्रसार रोखण्यासाठी बाधित जनावराला स्वतंत्र गोठ्यात ठेवा.',
    hi: 'संक्रमण रोकने के लिए पशु को कड़े क्वारंटाइन में रखें।',
  },
  'apply topical 5% glycerine-iodine solution to crusty lesions.': {
    mr: 'जखमांवर ५% ग्लिसरीन-आयोडीनचे मिश्रण लावा.',
    hi: 'घावों पर ५% ग्लिसरीन-आयोडीन का लेप लगाएं।',
  },
  'provide soft nutritious mash or gruel feed.': {
    mr: 'जनावरास मऊ व पौष्टिक आहार/पेज द्या.',
    hi: 'पशु को नरम व पौष्टिक दलिया आहार दें।',
  },
  'administer oral rehydration electrolytes to combat dehydration.': {
    mr: 'डिहायड्रेशन रोखण्यासाठी जनावरास ओआरएस (इलेक्ट्रोलाइट) पाणी द्या.',
    hi: 'निर्जलीकरण रोकने के लिए ओरल रिहाइड्रेशन इलेक्ट्रोलाइट्स दें।',
  },
  'keep feet in clean, dry shelter; prepare 5% copper sulphate footbath.': {
    mr: 'जनावराला कोरड्या व स्वच्छ जागेवर ठेवा; ५% कॉपर सल्फेटच्या पाण्याने पाय धुवा.',
    hi: 'पशु को सूखे और साफ स्थान पर रखें; ५% कॉपर सल्फेट के घोल से खुर धोएं।',
  },
  'enforce barrier nursing and shed quarantine pending definitive laboratory diagnosis.': {
    mr: 'निश्चित प्रयोगशाळा निदानापर्यंत जनावरास विलगीकरणात ठेवण्याचे निर्देश द्या.',
    hi: 'सटीक प्रयोगशाला निदान तक पशु को कड़े पृथक्करण में रखें।',
  },
};

const WARNINGS_DICT: Record<string, LocalizedClinicalEntry> = {
  'biosecurity alert: follow strict personal protective equipment protocols.': {
    mr: 'जैवसुरक्षा इशारा: वैयक्तिक सुरक्षा उपकरणांचे (PPE) काटेकोरपणे पालन करा.',
    hi: 'जैव सुरक्षा चेतावनी: व्यक्तिगत सुरक्षा उपकरणों (PPE) के नियमों का पालन करें।',
  },
  'caution: orf is zoonotic. wear protective gloves when examining oral lesions.': {
    mr: 'सावधान: ऑर्फ हा मानवामध्ये पसरू शकणारा संसर्गजन्य रोग आहे. तपासणी करताना संरक्षक हातमोजे वापरा.',
    hi: 'चेतावनी: ऑर्फ जूनोटिक बीमारी है। घावों की जांच करते समय सुरक्षात्मक दस्ताने पहनें।',
  },
  'caution: orf (parapoxvirus) is zoonotic to humans. wear disposable gloves when touching lesions.': {
    mr: 'सावधान: ऑर्फ (Orf / Parapoxvirus) हा मानवामध्ये पसरू शकणारा संसर्गजन्य रोग आहे. तपासणी करताना हातमोजे वापरा.',
    hi: 'चेतावनी: ऑर्फ (Orf / Parapoxvirus) जूनोटिक बीमारी है जो इंसानों में फैल सकती है। छूते समय डिस्पोजेबल दस्ताने पहनें।',
  },
};

const DISCLAIMER_DEFAULT: LocalizedClinicalEntry = {
  mr: 'AI-सहाय्यित पशुवैद्यकीय सिंड्रोमिक मूल्यमापन. अंतिम निदान व उपचाराचा निर्णय अधिकृत पशुवैद्यकीय तपासणीवरच अवलंबून असेल.',
  hi: 'AI-सहायित पशु चिकित्सा सिंड्रोमिक मूल्यांकन। अंतिम निदान और उपचार का निर्णय आधिकारिक पशु चिकित्सक की जांच पर निर्भर है।',
  en: 'AI-assisted veterinary syndromic assessment. Final diagnosis and treatment decisions require official veterinary evaluation.',
};

/**
 * Localizes a suspected condition name.
 */
export function localizeCondition(condition: string | undefined | null, lang: Language): string {
  if (!condition) return '';
  if (lang === 'en') return condition;
  const key = condition.trim().toLowerCase();
  const match = CONDITIONS_DICT[key];
  if (match && match[lang]) return match[lang];

  // Try substring matches
  for (const [dictKey, entry] of Object.entries(CONDITIONS_DICT)) {
    if (key.includes(dictKey) || dictKey.includes(key)) {
      if (entry[lang]) return entry[lang];
    }
  }
  return condition;
}

/**
 * Localizes clinical reasoning or overall assessment.
 */
export function localizeReason(reason: string, lang: Language, aiModel?: string): string {
  if (!reason || lang === 'en') return reason;

  // Check if it's the standard AI reason
  const aiMatch = reason.match(/AI-assisted syndromic assessment\s*(?:\(([^)]+)\))?/i);
  if (aiMatch) {
    const model = aiMatch[1] || aiModel || 'gemini-3.5-flash-lite';
    return lang === 'mr'
      ? `AI-सहाय्यित सिंड्रोमिक मूल्यमापन (${model})`
      : `AI-सहायित सिंड्रोमिक मूल्यांकन (${model})`;
  }

  // Check if it's the rule-based reason
  const ruleMatch = reason.match(/Rule-based triage assessment.*?(\d+)\/100/i);
  if (ruleMatch) {
    const score = ruleMatch[1];
    return lang === 'mr'
      ? `नियम-आधारित ट्रायज मूल्यमापन (धोका गुण: ${score}/100)`
      : `नियम-आधारित ट्राइएज मूल्यांकन (जोखिम स्कोर: ${score}/100)`;
  }

  const key = reason.trim().toLowerCase();

  if (key.includes('non-specific syndromic signs reported') || key.includes('on-site clinical evaluation required')) {
    return lang === 'mr'
      ? 'अनिर्दिष्ट सिंड्रोमिक लक्षणे नोंदवली आहेत. प्रत्यक्ष क्लिनिकल तपासणी आवश्यक आहे.'
      : 'गैर-विशिष्ट सिंड्रोमिक लक्षण दर्ज। मौके पर नैदानिक जांच आवश्यक है।';
  }

  if (key.includes('papules and crusty scabs localized around lips and nostrils')) {
    return lang === 'mr'
      ? 'शेळ्या-मेंढ्यांच्या ओठांभोवती आणि नाकाजवळ पॅप्युल्स व खरुजासारख्या खपल्या, जे पॅरापॉक्सव्हायरसशी जुळतात.'
      : 'बकरियों के होंठों और नथुनों के आसपास पपड़ीदार दाने, जो पैरापॉक्सवायरस के लक्षणों से मेल खाते हैं।';
  }

  if (key.includes('pyrexia accompanied by oral vesicular lesions')) {
    return lang === 'mr'
      ? 'दुभत्या जनावरांमध्ये तोंडातील फोड व पायांच्या खुरांमधील जखमांसह तीव्र ताप. (पशुवैद्यकीय तपासणी आवश्यक)'
      : 'खुर वाले पशुओं में मुंह के छाले व खुरों में घाव के साथ तेज बुखार। (पशु चिकित्सा पुष्टि आवश्यक)';
  }

  if (key.includes('cutaneous circumscribed nodular eruptions accompanied by pyrexia')) {
    return lang === 'mr'
      ? 'गुरांमध्ये अंगावर गाठी (गाठीदार पुरळ) आणि तीव्र ताप. (पशुवैद्यकीय तपासणी आवश्यक)'
      : 'गोवंश में त्वचा पर गांठें और तेज बुखार की स्थिति। (पशु चिकित्सा पुष्टि आवश्यक)';
  }

  if (key.includes('crusty papules and proliferative scabs localized around lips')) {
    return lang === 'mr'
      ? 'शेळ्या-मेंढ्यांच्या ओठांभोवती आणि नाकाजवळ खरुजासारख्या खपल्या. (पशुवैद्यकीय तपासणी आवश्यक)'
      : 'भेड़-बकरियों के होंठों और थूथन के पास पपड़ीदार घाव। (पशु चिकित्सा पुष्टि आवश्यक)';
  }

  if (key.includes('pyrexia with catarrhal discharge')) {
    return lang === 'mr'
      ? 'शेळ्या-मेंढ्यांमध्ये ताप, नाकातून स्राव, तोंडातील व्रण आणि जुलाब. (पशुवैद्यकीय तपासणी आवश्यक)'
      : 'बकरियों में बुखार, नाक से स्राव, मुंह में घाव एवं दस्त की स्थिति। (पशु चिकित्सा पुष्टि आवश्यक)';
  }

  return reason;
}

/**
 * Localizes a recommended check item.
 */
export function localizeCheck(check: string, lang: Language): string {
  if (!check || lang === 'en') return check;
  const key = check.trim().toLowerCase();
  const match = CHECKS_DICT[key];
  if (match && match[lang]) return match[lang];

  for (const [dictKey, entry] of Object.entries(CHECKS_DICT)) {
    if (key.includes(dictKey) || dictKey.includes(key)) {
      if (entry[lang]) return entry[lang];
    }
  }
  return check;
}

/**
 * Localizes a suggested action item.
 */
export function localizeAction(action: string, lang: Language): string {
  if (!action || lang === 'en') return action;
  const key = action.trim().toLowerCase();
  const match = ACTIONS_DICT[key];
  if (match && match[lang]) return match[lang];

  for (const [dictKey, entry] of Object.entries(ACTIONS_DICT)) {
    if (key.includes(dictKey) || dictKey.includes(key)) {
      if (entry[lang]) return entry[lang];
    }
  }
  return action;
}

/**
 * Localizes a zoonotic warning.
 */
export function localizeZoonotic(warning: string | undefined | null, lang: Language): string | undefined {
  if (!warning) return undefined;
  if (lang === 'en') return warning;
  const key = warning.trim().toLowerCase();
  const match = WARNINGS_DICT[key];
  if (match && match[lang]) return match[lang];

  for (const [dictKey, entry] of Object.entries(WARNINGS_DICT)) {
    if (key.includes(dictKey) || dictKey.includes(key)) {
      if (entry[lang]) return entry[lang];
    }
  }
  return warning;
}

/**
 * Localizes disclaimer text.
 */
export function localizeDisclaimer(disclaimer: string | undefined | null, lang: Language): string {
  if (lang === 'en') {
    return disclaimer || DISCLAIMER_DEFAULT.en!;
  }
  return DISCLAIMER_DEFAULT[lang];
}

/**
 * Localizes a likelihood badge label.
 */
export function localizeLikelihood(likelihood: 'High' | 'Moderate' | 'Low' | string, lang: Language): string {
  if (lang === 'en') return likelihood;
  switch (likelihood.toLowerCase()) {
    case 'high':
      return 'उच्च';
    case 'moderate':
      return 'मध्यम';
    case 'low':
      return lang === 'mr' ? 'कमी' : 'कम';
    default:
      return likelihood;
  }
}
