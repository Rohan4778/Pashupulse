import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Syringe,
  Stethoscope,
  Activity,
  Award,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import {
  calculateBiosecurityScore,
  BiosecurityAnswers,
  BiosecurityAssessmentResult,
} from '../../../services/riskEngine';

interface QuestionDef {
  id: keyof BiosecurityAnswers;
  number: number;
  category: string;
  question: {
    en: string;
    mr: string;
    hi: string;
  };
  subtitle: {
    en: string;
    mr: string;
    hi: string;
  };
  options: {
    points: number;
    label: {
      en: string;
      mr: string;
      hi: string;
    };
    desc: {
      en: string;
      mr: string;
      hi: string;
    };
  }[];
}

const QUESTIONS: QuestionDef[] = [
  {
    id: 'q1_vaccination',
    number: 1,
    category: 'Herd Health',
    question: {
      en: '1. Are your animals vaccinated?',
      mr: '१. आपल्या सर्व जनावरांचे नियमित लसीकरण झाले आहे का?',
      hi: '१. क्या आपके सभी पशुओं का नियमित टीकाकरण हुआ है?',
    },
    subtitle: {
      en: 'FMD, HS, BQ, Anthrax, and PPR seasonal vaccinations',
      mr: 'लाळ-खुरकूत, फऱ्या, घटसर्प आणि शेळी-मेंढी पीपीआर लसीकरण',
      hi: 'खुरपका-मुंहपका (FMD), गलघोंटू, लंगड़ा बुखार और पीपीआर टीके',
    },
    options: [
      {
        points: 10,
        label: {
          en: 'Yes, fully up to date according to government calendar',
          mr: 'होय, सरकारी वेळापत्रकानुसार सर्व जनावरांचे लसीकरण पूर्ण आहे',
          hi: 'हाँ, सरकारी कैलेंडर के अनुसार सभी पशुओं का टीकाकरण पूर्ण है',
        },
        desc: {
          en: 'All eligible animals have received annual and booster vaccines',
          mr: 'सर्व पात्र जनावरांना वेळेवर बूस्टर डोस मिळाले आहेत',
          hi: 'सभी पात्र पशुओं को समय पर बूस्टर खुराक मिली है',
        },
      },
      {
        points: 5,
        label: {
          en: 'Partially vaccinated (Some animals or vaccines missed)',
          mr: 'काही जनावरांचे झाले आहे, काही जनावरांचे बाकी आहे',
          hi: 'कुछ पशुओं का हुआ है, कुछ टीके छूटे हुए हैं',
        },
        desc: {
          en: 'Only selective animals or sporadic campaigns attended',
          mr: 'फक्त निवडक जनावरांचे किंवा काही मोसमातच लसीकरण केले',
          hi: 'केवल चुनिंदा पशुओं का या कभी-कभार ही टीकाकरण करवाया',
        },
      },
      {
        points: 0,
        label: {
          en: 'No / Rarely vaccinated',
          mr: 'नाही / लसीकरण झालेले नाही किंवा माहिती नाही',
          hi: 'नहीं / टीकाकरण नहीं हुआ है या जानकारी नहीं है',
        },
        desc: {
          en: 'Animals have not received standard preventive vaccines',
          mr: 'जनावरांना प्रतिबंधक लस दिलेली नाही',
          hi: 'पशुओं को कोई निवारक टीका नहीं लगाया गया है',
        },
      },
    ],
  },
  {
    id: 'q2_cleaningFrequency',
    number: 2,
    category: 'Sanitation',
    question: {
      en: '2. How often is the farm/shed cleaned?',
      mr: '२. जनावरांचा गोठा किंवा शेड किती वेळा स्वच्छ केले जाते?',
      hi: '२. पशुओं का बाड़ा या शेड कितनी बार साफ किया जाता है?',
    },
    subtitle: {
      en: 'Manure removal, floor washing, and lime disinfectant application',
      mr: 'शेण काढणे, गोठा धुणे आणि चुना/जंतुनाशक पावडर फवारणी',
      hi: 'गोबर हटाना, फर्श धोना और चूना/कीटाणुनाशक का छिड़काव',
    },
    options: [
      {
        points: 10,
        label: {
          en: 'Daily with water and disinfectant/lime',
          mr: 'दररोज स्वच्छ करून चुना किंवा जंतुनाशक वापरले जाते',
          hi: 'प्रतिदिन साफ करके चूना या कीटाणुनाशक डाला जाता है',
        },
        desc: {
          en: 'Strict daily dung clearing, dry bedding, and periodic spraying',
          mr: 'रोज शेण उचलणे, कोरडी जागा आणि वेळोवेळी फवारणी',
          hi: 'दैनिक गोबर सफाई, सूखा फर्श और समय पर छिड़काव',
        },
      },
      {
        points: 6,
        label: {
          en: '2–3 times a week',
          mr: 'आठवड्यातून २ ते ३ वेळा स्वच्छता केली जाते',
          hi: 'सप्ताह में २ से ३ बार सफाई की जाती है',
        },
        desc: {
          en: 'Regular cleaning without consistent chemical disinfection',
          mr: 'नियमित सफाई होते पण जंतुनाशक क्वचितच वापरले जाते',
          hi: 'नियमित सफाई होती है पर कीटाणुनाशक कभी-कभार ही डलता है',
        },
      },
      {
        points: 2,
        label: {
          en: 'Once a week or rarely when soiled',
          mr: 'आठवड्यातून एकदा किंवा घाण साचल्यावरच केली जाते',
          hi: 'सप्ताह में एक बार या अत्यधिक गंदगी होने पर ही सफाई',
        },
        desc: {
          en: 'Damp floor and accumulation of dung creates pathogen risks',
          mr: 'ओलसर जमीन आणि शेण साचल्याने जंतू वाढण्याची शक्यता',
          hi: 'गीला फर्श और गोबर इकट्ठा रहने से बैक्टीरिया का खतरा',
        },
      },
    ],
  },
  {
    id: 'q3_isolateSick',
    number: 3,
    category: 'Infection Control',
    question: {
      en: '3. Do you isolate sick animals?',
      mr: '३. आजारी पडलेल्या जनावरांना इतर निरोगी जनावरांपासून वेगळे (Isolate) करता का?',
      hi: '३. क्या आप बीमार पशुओं को स्वस्थ पशुओं से तुरंत अलग (Isolate) करते हैं?',
    },
    subtitle: {
      en: 'Separating livestock showing fever, salivation, or coughing',
      mr: 'ताप, लाळ गळणे, पुरळ किंवा खोकला दिसताच त्वरित वेगळा गोठा करणे',
      hi: 'बुखार, लार गिरना, छाले या खांसी दिखते ही अलग रखना',
    },
    options: [
      {
        points: 10,
        label: {
          en: 'Yes, immediately in a dedicated separate quarantine area',
          mr: 'होय, लक्षणे दिसताच ताबडतोब वेगळ्या जागेत बांधतो',
          hi: 'हाँ, लक्षण दिखते ही तुरंत अलग सुरक्षित बाड़े में बांधते हैं',
        },
        desc: {
          en: 'Separate feeder, water trough, and no contact with healthy stock',
          mr: 'पाणी आणि चाऱ्याची वेगळी सोय, निरोगी जनावरांशी संपर्क नाही',
          hi: 'दाना-पानी अलग और स्वस्थ पशुओं से कोई सीधा संपर्क नहीं',
        },
      },
      {
        points: 5,
        label: {
          en: 'Sometimes, only if the disease is visibly severe',
          mr: 'कधीकधी, आजार जास्त गंभीर वाटल्यासच वेगळे करतो',
          hi: 'कभी-कभी, अत्यधिक गंभीर स्थिति होने पर ही अलग करते हैं',
        },
        desc: {
          en: 'Tied nearby with potential aerosol or feeder cross-contamination',
          mr: 'जवळच बांधल्यामुळे हवेतून किंवा चाऱ्यातून संसर्ग होण्याचा धोका असतो',
          hi: 'पास में बंधे रहने से संक्रमण फैलने की संभावना रहती है',
        },
      },
      {
        points: 0,
        label: {
          en: 'No, kept together with the rest of the herd',
          mr: 'नाही, सर्व जनावरे एकाच जागेत एकत्र बांधलेली असतात',
          hi: 'नहीं, सभी पशु एक साथ एक ही स्थान पर बंधे रहते हैं',
        },
        desc: {
          en: 'High epidemic risk of contagious pathogen spreading through herd',
          mr: 'इतर सर्व जनावरांना संसर्ग होण्याचा मोठा धोका निर्माण होतो',
          hi: 'पूरे झुंड में छुआछूत की बीमारी फैलने का गंभीर खतरा',
        },
      },
    ],
  },
  {
    id: 'q4_outsideAnimals',
    number: 4,
    category: 'Biosecurity Boundary',
    question: {
      en: '4. Do you buy animals from outside farms?',
      mr: '४. आपण इतर बाहेरील फार्म किंवा जनावरांच्या बाजारातून जनावरे खरेदी करता का?',
      hi: '४. क्या आप बाहरी फार्म या पशु मेलों/बाजारों से पशु खरीदते हैं?',
    },
    subtitle: {
      en: 'Introducing unknown health status livestock from cattle markets',
      mr: 'आठवडे बाजार किंवा अनोळखी व्यापाऱ्यांकडून जनावरे आणणे',
      hi: 'पशु मंडी या अनजान व्यापारियों से नए पशु लाना',
    },
    options: [
      {
        points: 10,
        label: {
          en: 'Never / Only certified disease-free farms with health cards',
          mr: 'कधीच नाही / फक्त पशुवैद्यकीय आरोग्य प्रमाणपत्र तपासूनच घेतो',
          hi: 'कभी नहीं / केवल पशु चिकित्सक के स्वास्थ्य प्रमाण-पत्र के साथ',
        },
        desc: {
          en: 'Closed herd policy or verified vaccinated pedigree stock',
          mr: 'गोठ्यात बाहेरील संसर्ग येण्याचा धोका पूर्णपणे नियंत्रित',
          hi: 'बाहरी संक्रमण आने का जोखिम पूरी तरह नियंत्रित',
        },
      },
      {
        points: 5,
        label: {
          en: 'Occasionally from local village markets after checking health',
          mr: 'कधीकधी स्थानिक बाजारातून जनावराची शारीरिक पाहणी करून घेतो',
          hi: 'कभी-कभार स्थानीय बाजार से शारीरिक जांच परख कर लाते हैं',
        },
        desc: {
          en: 'Moderate risk if latent incubating infections are present',
          mr: 'लक्षणे लगेच न दिसल्यास गुप्त आजाराचा धोका संभवतो',
          hi: 'तुरंत लक्षण न दिखने वाली बीमारियों का मध्यम खतरा',
        },
      },
      {
        points: 0,
        label: {
          en: 'Frequently from various unverified livestock markets/traders',
          mr: 'नेहमी विविध बाजार किंवा व्यापाऱ्यांकडून जनावरे आणतो',
          hi: 'अक्सर बिना जांच के विभिन्न पशु बाजारों या व्यापारियों से लाते हैं',
        },
        desc: {
          en: 'High probability of introducing novel infectious pathogens',
          mr: 'गोठ्यात नवीन घातक आजारांचे जंतू शिरण्याचा मोठा धोका',
          hi: 'फार्म में नए संक्रामक कीटाणु प्रवेश करने का अत्यधिक खतरा',
        },
      },
    ],
  },
  {
    id: 'q5_transportFrequency',
    number: 5,
    category: 'Movement & Trade',
    question: {
      en: '5. Do you frequently transport or sell animals?',
      mr: '५. आपण जनावरांची सतत वाहतूक (Transport) किंवा विक्री करता का?',
      hi: '५. क्या आप पशुओं का बार-बार परिवहन (Transport) या क्रय-विक्रय करते हैं?',
    },
    subtitle: {
      en: 'Vehicle movement, inter-district livestock travel, and trade hubs',
      mr: 'जनावरांची वाहनातून ने-आण, जत्रा, प्रदर्शने किंवा बाजार भेटी',
      hi: 'गाड़ियों में पशुओं की आवाजाही, मेले, हाट या बाजार',
    },
    options: [
      {
        points: 10,
        label: {
          en: 'Rarely / Using sanitized vehicles with transit fitness checks',
          mr: 'क्वचितच / वाहतुकीपूर्वी वाहन निर्जंतुक करून आरोग्य तपासणी केली जाते',
          hi: 'बहुत कम / परिवहन से पहले गाड़ी को कीटाणुरहित और जांच कराकर',
        },
        desc: {
          en: 'Minimizes exposure to contaminated transit vehicles and hubs',
          mr: 'प्रवासादरम्यान इतर आजारी जनावरांचा संसर्ग टाळला जातो',
          hi: 'यात्रा के दौरान अन्य बीमारियों के संपर्क से बचाव',
        },
      },
      {
        points: 5,
        label: {
          en: 'Seasonal transport for breeding or fair participation',
          mr: 'मोसमानुसार किंवा जत्रा/प्रदर्शनासाठी अधूनमधून ने-आण होते',
          hi: 'मौसमी या मेलों-प्रदर्शनी के लिए कभी-कभार परिवहन',
        },
        desc: {
          en: 'Requires vigilance on return from crowded livestock clusters',
          mr: 'गर्दीच्या ठिकाणाहून परत आल्यावर विशेष लक्ष ठेवणे आवश्यक असते',
          hi: 'भीड़भाड़ से लौटने पर विशेष निगरानी की आवश्यकता',
        },
      },
      {
        points: 0,
        label: {
          en: 'Frequent transport in shared unwashed commercial trucks',
          mr: 'इतर जनावरांच्या सामायिक वाहनांमधून सतत वाहतूक होते',
          hi: 'साझा बिना धुली गाड़ियों में लगातार पशुओं का आवागमन',
        },
        desc: {
          en: 'Major vector for state-level viral disease dissemination',
          mr: 'वाहनातील घाणीमुळे लाळ-खुरकूत व इतर विषाणू वेगाने पसरतात',
          hi: 'वाहनों की गंदगी से घातक विषाणु तेजी से फैलते हैं',
        },
      },
    ],
  },
  {
    id: 'q6_quarantineNew',
    number: 6,
    category: 'Quarantine Protocols',
    question: {
      en: '6. Are new animals quarantined before joining the herd?',
      mr: '६. नवीन आणलेले जनावर गोठ्यात सोडण्यापूर्वी काही दिवस वेगळे (Quarantine) ठेवता का?',
      hi: '६. क्या नए लाए गए पशु को पुराने झुंड में मिलाने से पहले अलग (Quarantine) रखते हैं?',
    },
    subtitle: {
      en: 'Holding period of 14–21 days to observe latent incubation symptoms',
      mr: 'नवीन जनावरांना १४ ते २१ दिवस वेगळे ठेवून आजाराची लक्षणे तपासणे',
      hi: 'नए पशु को १४ से २१ दिन अलग रखकर लक्षणों पर नजर रखना',
    },
    options: [
      {
        points: 10,
        label: {
          en: 'Yes, strictly for at least 14–21 days in a separate area',
          mr: 'होय, किमान १४ ते २१ दिवस पूर्णपणे वेगळे ठेवून तपासणी करतो',
          hi: 'हाँ, कम से कम १४ से २१ दिन बिल्कुल अलग रखकर निगरानी करते हैं',
        },
        desc: {
          en: 'Standard biosecurity protocol prevents silent outbreak introduction',
          mr: 'शास्त्रीय पद्धतीनुसार गोठ्यातील सर्व जनावरे सुरक्षित राहतात',
          hi: 'वैज्ञानिक पद्धति जिससे पहले से मौजूद पशु पूरी तरह सुरक्षित रहते हैं',
        },
      },
      {
        points: 5,
        label: {
          en: 'Yes, but only for 2–4 days before mixing',
          mr: 'होय, पण फक्त २ ते ४ दिवसच वेगळे ठेवले जाते',
          hi: 'हाँ, लेकिन केवल २ से ४ दिन ही अलग रखते हैं',
        },
        desc: {
          en: 'Insufficient time for diseases with long incubation periods',
          mr: 'काही आजारांची लक्षणे दिसायला १०-१५ दिवस लागतात, त्यामुळे धोका राहतो',
          hi: 'कुछ बीमारियों के लक्षण दिखने में समय लगता है, अतः जोखिम बना रहता है',
        },
      },
      {
        points: 0,
        label: {
          en: 'No, introduced immediately into the main shed/herd',
          mr: 'नाही, आणल्याबरोबर लगेच इतर जनावरांमध्ये सोडले जाते',
          hi: 'नहीं, लाते ही तुरंत मुख्य बाड़े में अन्य पशुओं के साथ मिला देते हैं',
        },
        desc: {
          en: 'Extremely high risk of wiping out entire healthy herd',
          mr: 'एका नवीन जनावरामुळे सर्व निरोगी जनावरे आजारी पडू शकतात',
          hi: 'एक नए पशु के कारण पूरे स्वस्थ झुंड में बीमारी फैलने का भारी खतरा',
        },
      },
    ],
  },
  {
    id: 'q7_wasteDisposal',
    number: 7,
    category: 'Waste Management',
    question: {
      en: '7. How do you dispose of dead animal waste?',
      mr: '७. दगावलेल्या जनावरांची विल्हेवाट आपण कशी लावता?',
      hi: '७. मृत पशुओं के अवशेष या शव का निस्तारण आप कैसे करते हैं?',
    },
    subtitle: {
      en: 'Safe burial with quicklime vs open dumping',
      mr: 'खोल खड्ड्यात चुना टाकून पुरणे किंवा उघड्यावर टाकणे',
      hi: 'गहरे गड्ढे में चूना डालकर दफनाना या खुले में छोड़ना',
    },
    options: [
      {
        points: 10,
        label: {
          en: 'Deep burial (6+ feet) covered with quicklime away from water bodies',
          mr: 'पाण्याच्या स्रोतापासून दूर खोल खड्ड्यात (६ फूट) चुना टाकून पुरले जाते',
          hi: 'जल स्रोतों से दूर गहरे गड्ढे (६ फीट) में चूना डालकर वैज्ञानिक रूप से दफनाना',
        },
        desc: {
          en: 'Prevents scavenging dogs, flies, and water contamination from spreading Anthrax/HS',
          mr: 'कुत्रे, गिधाडे व माश्या आजार पसरवत नाहीत आणि पाणी दूषित होत नाही',
          hi: 'कुत्ते, मक्खियां बीमारी नहीं फैलाते और भूजल भी शुद्ध रहता है',
        },
      },
      {
        points: 5,
        label: {
          en: 'Shallow pit burial or designated village carcass shed',
          mr: 'उथळ खड्ड्यात पुरणे किंवा गावाबाहेरील जागेत टाकणे',
          hi: 'उथले गड्ढे में दफनाना या गांव के बाहर तय स्थान पर',
        },
        desc: {
          en: 'Moderate environmental risk if scavenging animals uncover remains',
          mr: 'जनावरांचे अवशेष उघडे पडल्यास संसर्ग पसरू शकतो',
          hi: 'जंगली जानवर गड्ढा खोद दें तो संक्रमण का खतरा रहता है',
        },
      },
      {
        points: 0,
        label: {
          en: 'Left in open fields, forests, or near streams/canals',
          mr: 'उघड्या शेतात, नाल्याकाठी किंवा जंगलात टाकून दिले जाते',
          hi: 'खुले खेत, नाले के किनारे या जंगल में छोड़ दिया जाता है',
        },
        desc: {
          en: 'Critical biosafety hazard causing severe multi-village outbreaks',
          mr: 'अतिशय धोकादायक, यामुळे संपूर्ण परिसरात साथीचे आजार पसरतात',
          hi: 'अत्यंत घातक, इससे पूरे क्षेत्र में महामारी फैल सकती है',
        },
      },
    ],
  },
  {
    id: 'q8_visitorsVehicles',
    number: 8,
    category: 'Exposure Vectors',
    question: {
      en: '8. Do visitors or vehicles enter the farm area?',
      mr: '८. गोठ्यामध्ये बाहेरील व्यक्ती, व्यापारी किंवा वाहने थेट प्रवेश करतात का?',
      hi: '८. क्या बाड़े में बाहरी लोग, व्यापारी या गाड़ियां सीधे प्रवेश करती हैं?',
    },
    subtitle: {
      en: 'Movement of milk collection vans, livestock buyers, and outsiders',
      mr: 'दूध संकलन गाड्या, जनावरांचे व्यापारी आणि पाहुण्यांची ये-जा',
      hi: 'दूध वाहन, पशु व्यापारी और अन्य बाहरी लोगों की आवाजाही',
    },
    options: [
      {
        points: 10,
        label: {
          en: 'Strict entry control; footwear disinfection / vehicle tyre spray in place',
          mr: 'कडक निर्बंध आहेत; पादत्राणे बदलणे आणि वाहने गोठ्याबाहेरच थांबवली जातात',
          hi: 'सख्त नियंत्रण; जूते बदलना और गाड़ियां बाड़े के बाहर ही रोकी जाती हैं',
        },
        desc: {
          en: 'Prevents mechanical transmission of pathogens on shoes and tires',
          mr: 'वाहनांच्या चाकांमधून आणि चपलांमधून जंतू गोठ्यात येत नाहीत',
          hi: 'टायरों और जूतों के जरिए बीमारी के कीटाणु बाड़े में नहीं आते',
        },
      },
      {
        points: 5,
        label: {
          en: 'Only known local buyers enter; vehicles parked outside',
          mr: 'फक्त ओळखीचे लोक येतात; वाहने गोठ्याबाहेर लावली जातात',
          hi: 'केवल परिचित लोग आते हैं; गाड़ियां बाहर खड़ी की जाती हैं',
        },
        desc: {
          en: 'Moderate risk if visitors have visited infected neighboring farms',
          mr: 'इतर गोठ्यातून येणाऱ्या व्यक्तींमुळे थोडा धोका संभवतो',
          hi: 'अन्य बीमार फार्म से आने वाले लोगों से संक्रमण का आंशिक खतरा',
        },
      },
      {
        points: 0,
        label: {
          en: 'Unrestricted entry for all traders, visitors, and commercial trucks',
          mr: 'कोणीही व्यापारी किंवा वाहने गोठ्यात थेट आतपर्यंत येतात',
          hi: 'कोई भी व्यापारी, आगंतुक या गाड़ी सीधे पशुओं के पास तक आ सकती है',
        },
        desc: {
          en: 'Direct fomite vector introducing viral Foot & Mouth pathogens',
          mr: 'लाळ-खुरकूतसारखे आजार माणसांच्या संपर्कातून वेगाने गोठ्यात येतात',
          hi: 'मुंहपका-खुरपका जैसी बीमारियां सीधे बाहर से बाड़े में पहुंच जाती हैं',
        },
      },
    ],
  },
  {
    id: 'q9_sharedFeedWater',
    number: 9,
    category: 'Feed & Water Safety',
    question: {
      en: '9. Is feed or water shared with other farms?',
      mr: '९. जनावरांचा चारा किंवा पिण्याचे पाणी इतर गोठ्यांशी सामायिक (Shared) आहे का?',
      hi: '९. क्या पशुओं का चारा या पीने का पानी अन्य फार्मों के साथ साझा (Shared) है?',
    },
    subtitle: {
      en: 'Communal village ponds, shared grazing pastures, and fodder trade',
      mr: 'गावातील सामायिक पाण्याचे तळे, सामूहिक कुरण किंवा उघड्यावर चारा खाणे',
      hi: 'गांव का साझा तालाब, सामूहिक चरागाह या खुला चारा',
    },
    options: [
      {
        points: 10,
        label: {
          en: 'Strictly dedicated, closed clean on-farm water and tested fodder',
          mr: 'गोठ्यातच स्वतंत्र पिण्याच्या पाण्याची आणि सुरक्षित चाऱ्याची सोय आहे',
          hi: 'बाड़े में ही निजी स्वच्छ पानी और सुरक्षित चारे की व्यवस्था है',
        },
        desc: {
          en: 'Zero risk of waterborne cross-infection from infected village cattle',
          mr: 'इतर जनावरांच्या लाळेतून किंवा विष्ठेतून होणारा आजार पूर्णपणे टळतो',
          hi: 'अन्य बीमार पशुओं की लार या गंदगी से पानी दूषित होने का कोई खतरा नहीं',
        },
      },
      {
        points: 4,
        label: {
          en: 'Dedicated home water, but occasional shared community grazing',
          mr: 'पाणी गोठ्यात स्वतंत्र आहे, पण चरण्यासाठी जनावरे रानात एकत्र जातात',
          hi: 'पानी निजी है, लेकिन चराने के लिए सामूहिक जमीन पर जाते हैं',
        },
        desc: {
          en: 'Grazing pastures carry risk of tick vectors and pasture contamination',
          mr: 'कुरणावर इतर जनावरांच्या संपर्कातून गोचीड आणि जंतू पसरू शकतात',
          hi: 'चरागाह में चिचड़ी (Ticks) और अन्य कीटाणुओं का खतरा रहता है',
        },
      },
      {
        points: 0,
        label: {
          en: 'Common village pond/canal drinking water and open shared grazing',
          mr: 'गावातील सार्वजनिक तळे/ओढा आणि सर्व जनावरे एकत्र पाणी पितात',
          hi: 'गांव का सार्वजनिक तालाब/नहर जहां सभी पशु एक साथ पानी पीते हैं',
        },
        desc: {
          en: 'Primary mode of rapid mass transmission for waterborne epidemic pathogens',
          mr: 'पाण्यातून एकाच वेळी संपूर्ण गावातील जनावरांना संसर्ग होण्याचा मोठा धोका',
          hi: 'जल जनित महामारियों के पूरे गांव में फैलने का प्रमुख कारण',
        },
      },
    ],
  },
  {
    id: 'q10_reportVeterinarian',
    number: 10,
    category: 'Veterinary Coordination',
    question: {
      en: '10. Do you report sick animals to a veterinarian?',
      mr: '१०. जनावर आजारी पडल्यास आपण पशुवैद्यकीय डॉक्टरांना लगेच कळवता का?',
      hi: '१०. पशु के बीमार पड़ने पर क्या आप तुरंत पशु चिकित्सक को सूचना देते हैं?',
    },
    subtitle: {
      en: 'Immediate professional reporting vs waiting or unscientific remedies',
      mr: 'पहिल्या २४ तासांत डॉक्टर किंवा ॲपवर नोंद करणे विरुद्ध घरगुती उपाय',
      hi: 'शुरुआती २४ घंटे में डॉक्टर या ऐप पर सूचना बनाम घरेलू उपचार',
    },
    options: [
      {
        points: 10,
        label: {
          en: 'Always immediately within 24 hours via PashuPulse / Veterinary Dispensary',
          mr: 'होय, लक्षणे दिसताच २४ तासांत पशुपल्स ॲप किंवा डॉक्टरांना कळवतो',
          hi: 'हाँ, लक्षण दिखते ही २४ घंटे के भीतर पशुपल्स ऐप या डॉक्टर को बताते हैं',
        },
        desc: {
          en: 'Enables early clinical triage, ring vaccination, and prevents mortality',
          mr: 'वेळेवर योग्य औषधोपचार मिळून जनावर लवकर बरे होते आणि नुकसान टळते',
          hi: 'समय पर सही इलाज मिलने से पशु बच जाता है और भारी नुकसान नहीं होता',
        },
      },
      {
        points: 5,
        label: {
          en: 'Only after 2–3 days if home remedies do not work',
          mr: '२-३ दिवस घरगुती उपाय करून गुण न आल्यासच डॉक्टरांना बोलावतो',
          hi: '२-३ दिन घरेलू उपाय करने के बाद आराम न मिलने पर ही बुलाते हैं',
        },
        desc: {
          en: 'Delayed reporting allows pathogens to spread to neighboring livestock',
          mr: 'उशिरा माहिती दिल्याने आजार वाढतो आणि इतर जनावरांमध्ये पसरू शकतो',
          hi: 'देरी से सूचना देने पर बीमारी गंभीर हो जाती है और फैल सकती है',
        },
      },
      {
        points: 0,
        label: {
          en: 'Rarely / Rely mostly on untrained quacks or local self-treatment',
          mr: 'फार क्वचित / स्थानिक अप्रमाणित व्यक्तींकडून किंवा स्वतःच उपचार करतो',
          hi: 'बहुत कम / अप्रमाणित लोगों से या खुद ही गलत दवाइयां देते हैं',
        },
        desc: {
          en: 'High risk of antimicrobial resistance, diagnostic failure, and death',
          mr: 'चुकीच्या औषधांमुळे जनावराचा जीव धोक्यात येतो आणि आजार नियंत्रणाबाहेर जातो',
          hi: 'गलत दवाओं से पशु की जान को खतरा और बीमारी बेकाबू होने का जोखिम',
        },
      },
    ],
  },
];

export const BiosecurityAssessmentPage: React.FC = () => {
  const { t, language } = useLanguage();
  const bp = t.farmerModule.biosecurityPage;

  // Active State
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Partial<BiosecurityAnswers>>({});
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [result, setResult] = useState<BiosecurityAssessmentResult | null>(null);

  const currentQ = QUESTIONS[currentStepIndex];
  const langKey = (language === 'mr' ? 'mr' : language === 'hi' ? 'hi' : 'en') as 'en' | 'mr' | 'hi';

  const handleSelectOption = (points: number) => {
    const updatedAnswers = {
      ...answers,
      [currentQ.id]: points,
    };
    setAnswers(updatedAnswers);

    // Auto advance if not last question
    if (currentStepIndex < QUESTIONS.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      // Calculate results
      const fullAnswers = updatedAnswers as BiosecurityAnswers;
      const res = calculateBiosecurityScore(fullAnswers);
      setResult(res);
      setIsCompleted(true);
    }
  };

  const handleManualNext = () => {
    if (currentStepIndex < QUESTIONS.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      const fullAnswers = answers as BiosecurityAnswers;
      const res = calculateBiosecurityScore(fullAnswers);
      setResult(res);
      setIsCompleted(true);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentStepIndex(0);
    setIsCompleted(false);
    setResult(null);
  };

  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / QUESTIONS.length) * 100);

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl mx-auto pb-12">
      {/* Page Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-deep via-brand-medium to-brand-teal p-6 sm:p-8 text-white shadow-lg">
        <div className="absolute right-0 bottom-0 translate-x-8 translate-y-8 opacity-10 pointer-events-none">
          <ShieldCheck className="w-64 h-64 text-white" />
        </div>

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-brand-mint text-xs font-bold border border-white/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{bp.badge}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
            {bp.title}
          </h1>

          <p className="text-xs sm:text-sm text-brand-soft/90 max-w-2xl leading-relaxed">
            {bp.subtitle}
          </p>
        </div>
      </div>

      {!isCompleted ? (
        /* QUESTIONNAIRE FLOW */
        <div className="space-y-6">
          {/* Progress Bar & Counter */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-gray-700">
              <span className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-brand-soft text-brand-deep font-extrabold text-xs">
                  {bp.questionCounter} {currentStepIndex + 1} / {QUESTIONS.length}
                </span>
                <span className="text-gray-400 font-medium hidden sm:inline">
                  • {currentQ.category}
                </span>
              </span>
              <span className="text-brand-deep font-mono">{progressPercent}% Completed</span>
            </div>

            {/* Progress Track */}
            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-teal to-brand-medium rounded-full transition-all duration-300"
                style={{ width: `${((currentStepIndex + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Question Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm space-y-6">
            <div className="space-y-1.5 border-b border-gray-100 pb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-teal block">
                {currentQ.category}
              </span>
              <h2 className="text-lg sm:text-xl md:text-2xl font-black text-gray-900 leading-snug">
                {currentQ.question[langKey]}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 font-medium">
                {currentQ.subtitle[langKey]}
              </p>
            </div>

            {/* Selectable Options */}
            <div className="space-y-3 sm:space-y-4">
              {currentQ.options.map((option, optIdx) => {
                const isSelected = answers[currentQ.id] === option.points;

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(option.points)}
                    className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all duration-200 flex items-start justify-between gap-4 group ${
                      isSelected
                        ? 'border-brand-teal bg-emerald-50/50 shadow-sm ring-2 ring-brand-teal/20'
                        : 'border-gray-200 hover:border-brand-teal/50 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'border-brand-teal bg-brand-teal text-white'
                              : 'border-gray-300 group-hover:border-brand-teal'
                          }`}
                        >
                          {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <span className="font-extrabold text-sm sm:text-base text-gray-900 group-hover:text-brand-deep">
                          {option.label[langKey]}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 pl-7.5 leading-relaxed">
                        {option.desc[langKey]}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-mono font-bold px-2 py-1 rounded-md shrink-0 border ${
                        option.points === 10
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : option.points >= 4
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : 'bg-red-100 text-red-800 border-red-200'
                      }`}
                    >
                      {option.points} pts
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Navigation Buttons */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStepIndex === 0}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-colors ${
                  currentStepIndex === 0
                    ? 'opacity-40 cursor-not-allowed text-gray-400 bg-gray-100'
                    : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{bp.prevQuestionBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleManualNext}
                disabled={answers[currentQ.id] === undefined}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white shadow-sm transition-all ${
                  answers[currentQ.id] === undefined
                    ? 'opacity-50 cursor-not-allowed bg-gray-400'
                    : 'bg-brand-deep hover:bg-brand-medium shadow-brand-deep/20'
                }`}
              >
                <span>
                  {currentStepIndex === QUESTIONS.length - 1
                    ? bp.submitAssessmentBtn
                    : bp.nextQuestionBtn}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : result ? (
        /* RESULTS DASHBOARD */
        <div className="space-y-6 sm:space-y-8 animate-fadeIn">
          {/* Main Score & Risk Rating Card */}
          <div
            className={`rounded-3xl p-6 sm:p-8 border-2 shadow-md transition-all space-y-6 ${
              result.riskLevel === 'LOW'
                ? 'bg-gradient-to-br from-emerald-50/80 via-teal-50/40 to-white border-emerald-300'
                : result.riskLevel === 'MEDIUM'
                ? 'bg-gradient-to-br from-amber-50/80 via-yellow-50/40 to-white border-amber-300'
                : 'bg-gradient-to-br from-red-50/80 via-rose-50/40 to-white border-red-300'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-gray-200/80 pb-6">
              {/* Score Display */}
              <div className="flex items-center gap-5">
                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl flex flex-col items-center justify-center border-2 font-black shadow-inner shrink-0 ${
                    result.riskLevel === 'LOW'
                      ? 'bg-emerald-600 text-white border-emerald-400'
                      : result.riskLevel === 'MEDIUM'
                      ? 'bg-amber-500 text-white border-amber-400'
                      : 'bg-red-600 text-white border-red-400'
                  }`}
                >
                  <span className="text-3xl sm:text-4xl leading-none">{result.score}</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest opacity-80 mt-1">
                    / 100
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    {bp.scoreTitle}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
                    {result.score >= 80
                      ? 'Excellent Defense'
                      : result.score >= 50
                      ? 'Moderate Defense'
                      : 'High Exposure Risk'}
                  </h2>
                  <div className="flex items-center gap-2 pt-1">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase border shadow-2xs ${
                        result.riskLevel === 'LOW'
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          : result.riskLevel === 'MEDIUM'
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : 'bg-red-100 text-red-900 border-red-300'
                      }`}
                    >
                      {result.riskLevel === 'LOW' ? (
                        <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      ) : result.riskLevel === 'MEDIUM' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-700" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-red-700" />
                      )}
                      <span>
                        {result.riskLevel === 'LOW'
                          ? bp.riskLevels.low
                          : result.riskLevel === 'MEDIUM'
                          ? bp.riskLevels.medium
                          : bp.riskLevels.high}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Retake Button */}
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-300 text-gray-700 font-bold text-xs sm:text-sm hover:bg-gray-50 transition-colors shadow-2xs self-start md:self-center"
              >
                <RotateCcw className="w-4 h-4 text-gray-500" />
                <span>{bp.retakeBtn}</span>
              </button>
            </div>

            {/* Assessment Narrative */}
            <div className="p-4 rounded-2xl bg-white/90 border border-gray-200/90 shadow-2xs space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold text-gray-700 uppercase tracking-wider">
                <HelpCircle className="w-4 h-4 text-brand-teal" />
                <span>Assessment Evaluation Summary</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-medium">
                {result.riskSummary}
              </p>
            </div>
          </div>

          {/* Category Breakdown Progress */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm space-y-5">
            <h3 className="text-base sm:text-lg font-extrabold text-gray-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-teal" />
              <span>{bp.categoryBreakdownTitle}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* Category 1: Herd Health */}
              <div className="p-4 rounded-2xl bg-slate-50/60 border border-gray-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-gray-800">
                  <span>{bp.categories.herdHealth}</span>
                  <span className="font-mono text-brand-deep">
                    {result.categoryScores.herdHealth} / 20 pts
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${(result.categoryScores.herdHealth / 20) * 100}%` }}
                  />
                </div>
              </div>

              {/* Category 2: Hygiene & Disposal */}
              <div className="p-4 rounded-2xl bg-slate-50/60 border border-gray-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-gray-800">
                  <span>{bp.categories.hygieneDisposal}</span>
                  <span className="font-mono text-brand-deep">
                    {result.categoryScores.hygieneDisposal} / 20 pts
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-600 rounded-full"
                    style={{ width: `${(result.categoryScores.hygieneDisposal / 20) * 100}%` }}
                  />
                </div>
              </div>

              {/* Category 3: Isolation & Quarantine */}
              <div className="p-4 rounded-2xl bg-slate-50/60 border border-gray-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-gray-800">
                  <span>{bp.categories.isolationQuarantine}</span>
                  <span className="font-mono text-brand-deep">
                    {result.categoryScores.isolationQuarantine} / 20 pts
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{
                      width: `${(result.categoryScores.isolationQuarantine / 20) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Category 4: Movement & Trade */}
              <div className="p-4 rounded-2xl bg-slate-50/60 border border-gray-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-gray-800">
                  <span>{bp.categories.movementTrade}</span>
                  <span className="font-mono text-brand-deep">
                    {result.categoryScores.movementTrade} / 20 pts
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-600 rounded-full"
                    style={{ width: `${(result.categoryScores.movementTrade / 20) * 100}%` }}
                  />
                </div>
              </div>

              {/* Category 5: Exposure & Vectors */}
              <div className="p-4 rounded-2xl bg-slate-50/60 border border-gray-200/80 space-y-2 sm:col-span-2">
                <div className="flex items-center justify-between text-xs font-bold text-gray-800">
                  <span>{bp.categories.exposureVectors}</span>
                  <span className="font-mono text-brand-deep">
                    {result.categoryScores.exposureVectors} / 20 pts
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-600 rounded-full"
                    style={{ width: `${(result.categoryScores.exposureVectors / 20) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Actionable Recommendations List */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h3 className="text-base sm:text-lg font-extrabold text-gray-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-600" />
                <span>{bp.recommendationsTitle}</span>
              </h3>
              <span className="text-xs font-bold text-gray-500">
                {result.recommendations.length} Action Items
              </span>
            </div>

            <div className="space-y-3.5">
              {result.recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className={`p-4 sm:p-5 rounded-2xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    rec.priority === 'CRITICAL'
                      ? 'bg-red-50/40 border-red-200'
                      : rec.priority === 'HIGH'
                      ? 'bg-amber-50/40 border-amber-200'
                      : 'bg-emerald-50/40 border-emerald-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                          rec.priority === 'CRITICAL'
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : rec.priority === 'HIGH'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}
                      >
                        {rec.priority} PRIORITY
                      </span>
                      <span className="text-xs font-bold text-gray-500">• {rec.category}</span>
                    </div>

                    <h4 className="font-extrabold text-sm sm:text-base text-gray-900">
                      {rec.title}
                    </h4>
                    <p className="text-xs text-gray-600 leading-relaxed max-w-2xl font-normal">
                      {rec.description}
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Platform Action Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to="/farmer/report"
              className="p-5 rounded-3xl bg-white border border-gray-200/90 shadow-2xs hover:border-brand-teal hover:shadow-md transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-gray-900 group-hover:text-brand-deep">
                    Report Symptoms
                  </div>
                  <div className="text-xs text-gray-500">Contact assigned village veterinarian</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-deep group-hover:translate-x-1 transition-all" />
            </Link>

            <Link
              to="/farmer/vaccination"
              className="p-5 rounded-3xl bg-white border border-gray-200/90 shadow-2xs hover:border-brand-teal hover:shadow-md transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
                  <Syringe className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-gray-900 group-hover:text-brand-deep">
                    Vaccination Schedule
                  </div>
                  <div className="text-xs text-gray-500">View upcoming booster deadlines</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-deep group-hover:translate-x-1 transition-all" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
};
