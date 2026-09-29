import { create } from 'zustand';
import {
  VetCase,
  VetCaseStatus,
  ExaminationRecord,
  TreatmentRecord,
  SampleRecord,
  VaccinationTask,
  RouteStop,
  EscalationRecord,
} from '../types/vet.types';
import { caseApi } from '../../../services/api/caseApi';
import { vetApi } from '../../../services/api/vetApi';

const VET_STORE_KEY = 'pashu_vet_data_v1';

interface VetStoreData {
  cases: VetCase[];
  examinations: ExaminationRecord[];
  treatments: TreatmentRecord[];
  samples: SampleRecord[];
  vaccinations: VaccinationTask[];
  routeStops: RouteStop[];
  escalations: EscalationRecord[];
}

const INITIAL_CASES: VetCase[] = [
  {
    id: 'CAS-1055',
    animalId: 'anm_4',
    animalName: 'Sonu (सोनू)',
    animalType: 'goat',
    breed: 'Osmanabadi',
    age: '2 Years',
    tagId: 'IN-MH-552910',
    farmerName: 'Ramesh Patil',
    farmerMobile: '9876543210',
    village: 'Shirwal (Golegaon Road)',
    symptoms: ['notEating', 'fever', 'skinProblem'],
    description: 'Loss of appetite since yesterday. High fever detected, with nodular scabs around lips and muzzle.',
    photoUrls: [
      'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=600&q=80',
    ],
    reportDate: '2026-09-01',
    status: 'pending',
    priority: 'urgent',
    assignedDoctor: 'Dr. Sunita Deshmukh',
    aiSuggestion: {
      suspectedConditions: [
        {
          condition: 'Contagious Ecthyma (Orf / Scabby Mouth)',
          likelihood: 'High',
          reason: 'Papules and crusty scabs localized around lips and nostrils matching caprine parapoxvirus presentation.',
        },
        {
          condition: 'Goat Pox (Capripoxvirus)',
          likelihood: 'Moderate',
          reason: 'High fever accompanied by cutaneous eruptions in small ruminants.',
        },
        {
          condition: 'Peste des Petits Ruminants (PPR)',
          likelihood: 'Low',
          reason: 'Pyrexia and anorexia present, but oral necrotic stomatitis and diarrhea not yet observed.',
        },
      ],
      recommendedChecks: [
        'Check rectal temperature & examine buccal mucosa for ulcerations.',
        'Palpate superficial lymph nodes (submandibular & prescapular).',
        'Collect sterile scab and nasal swab for PCR confirmation.',
      ],
      suggestedActions: [
        'Isolate infected goat immediately to prevent transmission across flock.',
        'Apply topical antiseptic (Glycerine-Iodine solution) to crusty lesions.',
        'Administer supportive antipyretic & secondary antibiotic prophylaxis if indicated.',
      ],
      zoonoticWarning: 'CAUTION: Orf is zoonotic. Wear protective gloves when examining oral lesions.',
    },
  },
  {
    id: 'CAS-1042',
    animalId: 'anm_2',
    animalName: 'Laxmi (लक्ष्मी)',
    animalType: 'buffalo',
    breed: 'Murrah',
    age: '5 Years',
    tagId: 'IN-MH-920184',
    farmerName: 'Ramesh Patil',
    farmerMobile: '9876543210',
    village: 'Shirwal',
    symptoms: ['difficultyWalking', 'weakness'],
    description: 'Limping on right hind limb. Swelling and heat around the interdigital space.',
    photoUrls: [
      'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=600&q=80',
    ],
    reportDate: '2026-08-27',
    status: 'under_review',
    priority: 'routine',
    assignedDoctor: 'Dr. Sunita Deshmukh',
    clinicalNotes: 'Sole punctured by sharp gravel. Cleaned, debrided, and dressed with povidone iodine.',
    aiSuggestion: {
      suspectedConditions: [
        {
          condition: 'Interdigital Necrobacillosis (Foot Rot)',
          likelihood: 'High',
          reason: 'Unilateral hindlimb lameness with interdigital swelling common in damp housing.',
        },
        {
          condition: 'Sole Ulcer / Traumatic Puncture',
          likelihood: 'Moderate',
          reason: 'Acute onset limping following rocky pasture grazing.',
        },
      ],
      recommendedChecks: [
        'Paresthetic hoof exploration and solar horn trimming.',
        'Inspect interdigital cleft for foul odor or necrotic fissures.',
      ],
      suggestedActions: [
        'Footbath in 5% Copper/Zinc Sulphate solution.',
        'NSAID analgesia and protective hoof bandage for 3 days.',
      ],
    },
  },
  {
    id: 'CAS-1060',
    animalId: 'anm_8',
    animalName: 'Manik (माणिक)',
    animalType: 'cow',
    breed: 'Deoni Bull',
    age: '4 Years',
    tagId: 'IN-MH-771923',
    farmerName: 'Santosh Jadhav',
    farmerMobile: '9876543220',
    village: 'Karad West (Malkapur)',
    symptoms: ['notEating', 'fever', 'cough'],
    description: 'Profuse ropy salivation, high fever (105.1°F), vesicles observed on dental pad and interdigital space.',
    photoUrls: [
      'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80',
    ],
    reportDate: '2026-08-30',
    status: 'escalated',
    priority: 'critical',
    assignedDoctor: 'Dr. Sunita Deshmukh',
    clinicalNotes: 'Suspected Foot and Mouth Disease (FMD) index case in village cluster. Escalated to DVO Satara.',
    aiSuggestion: {
      suspectedConditions: [
        {
          condition: 'Foot and Mouth Disease (FMD - Aphthovirus)',
          likelihood: 'High',
          reason: 'Classic presentation: High pyrexia, frothy salivation, stomatitis with unruptured/ruptured vesicles on tongue and feet.',
        },
        {
          condition: 'Vesicular Stomatitis',
          likelihood: 'Low',
          reason: 'Similar clinical lesions but lower incidence in standard regional profiles.',
        },
      ],
      recommendedChecks: [
        'Collect vesicular epithelium in buffered glycerin transport medium immediately.',
        'Inspect entire herd within 5 km radius for secondary lesions.',
      ],
      suggestedActions: [
        'Immediate quarantine & movement restriction for cattle across village.',
        'Boric acid / Potassium permanganate (1:1000) oral mouthwash.',
        'Ring vaccination deployment for all susceptible cloven-hoofed livestock.',
      ],
      zoonoticWarning: 'NOTIFY DISTRICT EPIDEMIOLOGIST: FMD is a statutory notifiable infectious animal epidemic.',
    },
  },
  {
    id: 'CAS-0988',
    animalId: 'anm_1',
    animalName: 'Gauri (गौरी)',
    animalType: 'cow',
    breed: 'Gir Cow',
    age: '4 Years',
    tagId: 'IN-MH-847291',
    farmerName: 'Ramesh Patil',
    farmerMobile: '9876543210',
    village: 'Shirwal',
    symptoms: ['eyeProblem'],
    description: 'Left eye watering, photophobia, mild conjunctival congestion after windstorm.',
    photoUrls: [
      'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80',
    ],
    reportDate: '2026-08-12',
    status: 'resolved',
    priority: 'routine',
    assignedDoctor: 'Dr. Sunita Deshmukh',
    clinicalNotes: 'Infectious bovine keratoconjunctivitis (Pinkeye) resolved after topical ciprofloxacin drops.',
  },
];

const INITIAL_EXAMINATIONS: ExaminationRecord[] = [
  {
    id: 'EXM-101',
    caseId: 'CAS-1042',
    animalId: 'anm_2',
    animalName: 'Laxmi (Murrah Buffalo)',
    date: '2026-08-27',
    temperature: '101.4 °F',
    weight: '480 kg',
    pulseRate: '56 bpm',
    respiratoryCondition: 'Normal rhythmic breathing (18/min)',
    mucousMembrane: 'Rose pink, moist, capillary refill < 2s',
    rumenMotility: '3 contractions per 2 min',
    physicalObservations: 'Focal sole puncture on lateral claw of right hind foot. Mild seropurulent exudate.',
    clinicalDiagnosis: 'Subsolar abscess / traumatic pododermatitis.',
    vetName: 'Dr. Sunita Deshmukh',
  },
  {
    id: 'EXM-102',
    caseId: 'CAS-0988',
    animalId: 'anm_1',
    animalName: 'Gauri (Gir Cow)',
    date: '2026-08-12',
    temperature: '101.8 °F',
    weight: '360 kg',
    pulseRate: '62 bpm',
    respiratoryCondition: 'Normal vesicular sounds',
    mucousMembrane: 'Left conjunctiva congested & hyperemic',
    rumenMotility: '2 contractions per 2 min',
    physicalObservations: 'No corneal ulceration under fluorescein stain. Foreign dust irritation.',
    clinicalDiagnosis: 'Acute catarrhal conjunctivitis.',
    vetName: 'Dr. Sunita Deshmukh',
  },
];

const INITIAL_TREATMENTS: TreatmentRecord[] = [
  {
    id: 'TX-201',
    caseId: 'CAS-1042',
    animalId: 'anm_2',
    animalName: 'Laxmi (Murrah Buffalo)',
    date: '2026-08-27',
    medicineName: 'Inj. Meloxicam (15 ml) + Inj. Enrofloxacin (15 ml)',
    dosage: '15 ml I/M once daily',
    duration: '3 Days',
    frequency: 'Once Daily (OD)',
    instructions: 'Keep animal in clean dry bedding. Apply topical oxytetracycline spray twice daily. Milk withdrawal 72 hrs.',
    followUpDate: '2026-08-30',
    vetName: 'Dr. Sunita Deshmukh',
  },
  {
    id: 'TX-202',
    caseId: 'CAS-0988',
    animalId: 'anm_1',
    animalName: 'Gauri (Gir Cow)',
    date: '2026-08-12',
    medicineName: 'Ciprofloxacin 0.3% Eye Drops + Flurbiprofen Drops',
    dosage: '3 drops in left eye',
    duration: '5 Days',
    frequency: 'Thrice Daily (TDS)',
    instructions: 'Wipe ocular discharge with sterile warm saline cotton before applying drops.',
    followUpDate: '2026-08-17',
    vetName: 'Dr. Sunita Deshmukh',
  },
];

const INITIAL_SAMPLES: SampleRecord[] = [
  {
    id: 'SMP-0001',
    caseId: 'CAS-1055',
    animalId: 'anm_4',
    animalName: 'Sonu (Goat)',
    sampleType: 'skin_scraping',
    collectionDate: '2026-09-01 10:30 AM',
    collectedBy: 'Dr. Sunita Deshmukh',
    storageTemp: '4°C (Cold Chain Ice Pack)',
    destinationLab: 'Western Regional Disease Diagnostic Lab (WRDDL, Pune)',
    status: 'in_transit',
    notes: 'Lesion crust and swab for Orf Parapox PCR & bacterial culture.',
  },
  {
    id: 'SMP-0002',
    caseId: 'CAS-1060',
    animalId: 'anm_8',
    animalName: 'Manik (Deoni Bull)',
    sampleType: 'oral_swab',
    collectionDate: '2026-08-30 02:15 PM',
    collectedBy: 'Dr. Sunita Deshmukh',
    storageTemp: '-20°C (Dry Ice Carrier)',
    destinationLab: 'ICAR-National Institute on FMD (NIFMD), Bhubaneswar',
    status: 'analyzing',
    notes: 'Tongue vesicular epithelium and serum for FMD serotyping ELISA & RT-PCR.',
  },
  {
    id: 'SMP-0003',
    caseId: 'CAS-0988',
    animalId: 'anm_1',
    animalName: 'Gauri (Gir Cow)',
    sampleType: 'nasal_swab',
    collectionDate: '2026-08-12 11:00 AM',
    collectedBy: 'Dr. Sunita Deshmukh',
    storageTemp: 'Room Temp / Preserved',
    destinationLab: 'District Veterinary Polyclinic Lab, Satara',
    status: 'completed',
    notes: 'Conjunctival swab cytology. Confirmed non-specific bacterial conjunctivitis.',
  },
];

const INITIAL_VACCINATIONS: VaccinationTask[] = [
  {
    id: 'VAC-T1',
    animalId: 'anm_1',
    animalName: 'Gauri',
    animalType: 'Gir Cow',
    farmerName: 'Ramesh Patil',
    village: 'Shirwal',
    vaccineName: 'FMD Oil Adjuvant Vaccine',
    diseaseTarget: 'Foot and Mouth Disease (FMD)',
    dueDate: '2026-09-15',
    status: 'upcoming',
    assignedVet: 'Dr. Sunita Deshmukh',
  },
  {
    id: 'VAC-T2',
    animalId: 'anm_2',
    animalName: 'Laxmi',
    animalType: 'Murrah Buffalo',
    farmerName: 'Ramesh Patil',
    village: 'Shirwal',
    vaccineName: 'Black Quarter Vaccine (BQ)',
    diseaseTarget: 'Clostridium chauvoei',
    dueDate: '2026-09-28',
    status: 'upcoming',
    assignedVet: 'Dr. Sunita Deshmukh',
  },
  {
    id: 'VAC-T3',
    animalId: 'anm_3',
    animalName: 'Bheema',
    animalType: 'Khillari Bull',
    farmerName: 'Ramesh Patil',
    village: 'Shirwal',
    vaccineName: 'Haemorrhagic Septicaemia (HS)',
    diseaseTarget: 'Pasteurella multocida',
    dueDate: '2026-08-10',
    completedDate: '2026-08-10',
    status: 'completed',
    batchNumber: 'HS-2026-B84',
    assignedVet: 'Dr. Sunita Deshmukh',
  },
  {
    id: 'VAC-T4',
    animalId: 'anm_7',
    animalName: 'Kalu',
    animalType: 'Goat',
    farmerName: 'Vitthal Shinde',
    village: 'Bhuinj',
    vaccineName: 'Enterotoxemia (ET) Vaccine',
    diseaseTarget: 'Clostridium perfringens Type D',
    dueDate: '2026-08-25',
    status: 'missed',
    assignedVet: 'Dr. Sunita Deshmukh',
  },
];

const INITIAL_ROUTE_STOPS: RouteStop[] = [
  {
    id: 'RST-1',
    time: '09:00 AM',
    village: 'Shirwal (Golegaon Road)',
    farmerName: 'Ramesh Patil Farm',
    animalName: 'Sonu (Goat - CAS-1055)',
    purpose: 'Emergency Checkup & Scab Sample Collection',
    priority: 'urgent',
    latLngApprox: '18.1345° N, 74.0289° E',
    completed: false,
  },
  {
    id: 'RST-2',
    time: '11:30 AM',
    village: 'Karad West (Malkapur)',
    farmerName: 'Santosh Jadhav Farm',
    animalName: 'Manik (Deoni Bull - CAS-1060)',
    purpose: 'FMD Ring Quarantine & Disinfection Audit',
    priority: 'critical',
    latLngApprox: '17.2885° N, 74.1843° E',
    completed: false,
  },
  {
    id: 'RST-3',
    time: '02:30 PM',
    village: 'Bhuinj Taluka Center',
    farmerName: 'Gram Panchayat Dairy Cooperative',
    animalName: 'Herd Campaign (12 Cattle)',
    purpose: 'Mass HS-BQ Vaccination & Deworming Camp',
    priority: 'routine',
    latLngApprox: '17.9123° N, 74.0561° E',
    completed: false,
  },
];

const INITIAL_ESCALATIONS: EscalationRecord[] = [
  {
    id: 'ESC-201',
    caseId: 'CAS-1060',
    animalName: 'Manik (Deoni Bull)',
    farmerName: 'Santosh Jadhav',
    village: 'Karad West',
    targetAuthority: 'dvo_officer',
    priority: 'urgent',
    reason: 'Suspected Foot & Mouth Disease (FMD) Index Outbreak Cluster',
    clinicalNotes: 'Index bull presenting with classic high pyrexia (105.1°F), drooling saliva, and rupture-prone oral vesicles. Risk of transmission to 45 cattle in village cooperative.',
    escalatedDate: '2026-08-30 03:00 PM',
    escalatedBy: 'Dr. Sunita Deshmukh',
    status: 'accepted',
    responseNotes: 'DVO Satara dispatched Rapid Response Ring Vaccination Unit to Karad West perimeter.',
  },
  {
    id: 'ESC-202',
    caseId: 'CAS-1055',
    animalName: 'Sonu (Osmanabadi Goat)',
    farmerName: 'Ramesh Patil',
    village: 'Shirwal',
    targetAuthority: 'specialist_pathologist',
    priority: 'high',
    reason: 'Atypical Parapox lesion progression on caprine flock',
    clinicalNotes: 'Lesions progressing rapidly across oral and periorbital margins. Requested specialist histology verification.',
    escalatedDate: '2026-09-01 11:15 AM',
    escalatedBy: 'Dr. Sunita Deshmukh',
    status: 'pending',
  },
];

const loadInitialData = (): VetStoreData => {
  try {
    const raw = localStorage.getItem(VET_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          cases: Array.isArray(parsed.cases) ? parsed.cases : [],
          examinations: Array.isArray(parsed.examinations) ? parsed.examinations : [],
          treatments: Array.isArray(parsed.treatments) ? parsed.treatments : [],
          samples: Array.isArray(parsed.samples) ? parsed.samples : [],
          vaccinations: Array.isArray(parsed.vaccinations) ? parsed.vaccinations : [],
          routeStops: Array.isArray(parsed.routeStops) ? parsed.routeStops : [],
          escalations: Array.isArray(parsed.escalations) ? parsed.escalations : [],
        };
      }
    }
  } catch (err) {
    console.error('Error loading vet store data:', err);
  }

  // No demo fallback — start with empty state
  return {
    cases: [],
    examinations: [],
    treatments: [],
    samples: [],
    vaccinations: [],
    routeStops: [],
    escalations: [],
  };
};

interface VetState extends VetStoreData {
  isLoading: boolean;
  error: string | null;
  fetchVetData: () => Promise<void>;
  updateCaseStatus: (id: string, status: VetCaseStatus, notes?: string) => Promise<void>;
  addExamination: (exam: Omit<ExaminationRecord, 'id' | 'date'>) => Promise<ExaminationRecord>;
  addTreatment: (treatment: Omit<TreatmentRecord, 'id' | 'date'>) => Promise<TreatmentRecord>;
  addSample: (sample: Omit<SampleRecord, 'id' | 'collectionDate' | 'status'>) => Promise<SampleRecord>;
  updateVaccinationStatus: (id: string, status: 'completed' | 'missed', batchNumber?: string) => void;
  addEscalation: (esc: Omit<EscalationRecord, 'id' | 'escalatedDate' | 'status'>) => EscalationRecord;
  toggleRouteStopVisited: (id: string) => void;
  resetToDefaults: () => void;
}

export const useVetStore = create<VetState>((set, get) => {
  const initialData = loadInitialData();

  const persist = (data: Partial<VetStoreData>) => {
    try {
      const current = {
        cases: get().cases,
        examinations: get().examinations,
        treatments: get().treatments,
        samples: get().samples,
        vaccinations: get().vaccinations,
        routeStops: get().routeStops,
        escalations: get().escalations,
        ...data,
      };
      localStorage.setItem(VET_STORE_KEY, JSON.stringify(current));
    } catch (err) {
      console.error('Failed to persist vet data:', err);
    }
  };

  return {
    ...initialData,
    isLoading: false,
    error: null,

    fetchVetData: async () => {
      set({ isLoading: true, error: null });
      try {
        // 1. Fetch Cases from Backend
        let cases = get().cases;
        try {
          const caseRes = await caseApi.getCases();
          if (caseRes.success && Array.isArray(caseRes.data)) {
            if (caseRes.data.length === 0) {
              cases = [];
            } else {
            cases = caseRes.data.map((c: any) => {
              const rawSymptoms = Array.isArray(c.symptoms)
                ? c.symptoms
                : typeof c.symptoms === 'string'
                ? c.symptoms.split(',').map((s: string) => s.trim()).filter(Boolean)
                : [];

              let aiSuggestion = c.aiSuggestion;
              if (!aiSuggestion && c.suspectedCondition) {
                const isCritical = c.priority === 'critical' || (c.riskScore && c.riskScore >= 75);
                const isUrgent = c.priority === 'urgent' || (c.riskScore && c.riskScore >= 50);
                const isGemini = c.assessmentSource === 'AI_GEMINI' || c.assessmentSource === 'GEMINI' || c.aiProvider === 'GEMINI' || c.aiProvider === 'GOOGLE_GEMINI';
                aiSuggestion = {
                  assessmentSource: c.assessmentSource || 'DETERMINISTIC_FALLBACK',
                  aiProvider: c.aiProvider || (isGemini ? 'GEMINI' : 'DETERMINISTIC_FALLBACK'),
                  aiModel: c.aiModel || (isGemini ? 'gemini-3.5-flash-lite' : 'deterministic-rules-v1.0'),
                  suspectedConditions: [
                    {
                      condition: c.suspectedCondition,
                      likelihood: isCritical ? 'High' : isUrgent ? 'Moderate' : 'Low',
                      reason: isGemini
                        ? `AI-assisted syndromic assessment (${c.aiModel || 'gemini-3.5-flash-lite'})`
                        : `Rule-based triage assessment (Risk score: ${c.riskScore || 50}/100)`,
                    },
                  ],
                  recommendedChecks: [
                    'Check rectal temperature & examine mucosal membranes.',
                    'Palpate superficial lymph nodes.',
                    'Collect laboratory specimen for diagnostic confirmation.',
                  ],
                  suggestedActions: [
                    'Isolate affected animal to prevent transmission across herd.',
                    'Initiate supportive antipyretic & antibiotic therapy if indicated.',
                    'Report to local animal health authority if notifiable.',
                  ],
                  zoonoticWarning: isCritical
                    ? 'BIOSECURITY ALERT: Follow strict personal protective equipment protocols.'
                    : undefined,
                  disclaimer: 'AI-assisted veterinary syndromic assessment. Final diagnosis and treatment decisions require veterinary evaluation.',
                };
              } else if (aiSuggestion) {
                aiSuggestion.assessmentSource = c.assessmentSource || aiSuggestion.assessmentSource;
                aiSuggestion.aiProvider = c.aiProvider || aiSuggestion.aiProvider;
                aiSuggestion.aiModel = c.aiModel || aiSuggestion.aiModel;
              }

              return {
                id: c.caseNumber || c.id,
                animalId: c.animalId || '',
                animalName: c.animalName || `Animal #${c.animalId}`,
                animalType: (c.animalType as any) || 'cow',
                breed: c.breed || 'Indigenous',
                age: c.age || 'Unknown',
                tagId: c.tagId || undefined,
                farmerName: c.farmerName || 'Livestock Owner',
                farmerMobile: c.farmerMobile || '',
                village: c.village || 'Field Location',
                symptoms: rawSymptoms,
                description: c.description || 'Clinical observation logged',
                photoUrls: c.photoUrl ? [c.photoUrl] : (c.photoUrls || []),
                reportDate: c.reportDate || new Date().toISOString().split('T')[0],
                status: (c.status as any) || 'pending',
                priority: (c.priority as any) || 'routine',
                assignedDoctor: c.assignedDoctor || '',
                clinicalNotes: c.clinicalNotes || undefined,
                aiSuggestion,
                assessmentSource: c.assessmentSource,
                aiProvider: c.aiProvider,
                aiModel: c.aiModel,
              };
            });
            } // end else (data.length > 0)
          }
        } catch (cErr) {
          const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
          if (!isDemoExplicit) {
            console.error('Backend case API fetch error:', cErr);
          }
        }

        // 2. Fetch Clinical Examinations
        let examinations = get().examinations;
        try {
          const examRes = await vetApi.getExaminations();
          if (examRes.success && Array.isArray(examRes.data)) {
            if (examRes.data.length > 0) {
              examinations = examRes.data.map((e: any) => ({
                id: e.id,
                caseId: e.caseId,
                animalId: e.animalId,
                animalName: e.animalName,
                date: e.date,
                temperature: e.temperature,
                weight: e.weight,
                pulseRate: e.pulseRate,
                respiratoryCondition: e.respiratoryCondition,
                mucousMembrane: e.mucousMembrane,
                rumenMotility: e.rumenMotility,
                physicalObservations: e.physicalObservations,
                clinicalDiagnosis: e.clinicalDiagnosis,
                vetName: e.vetName,
              }));
            }
          }
        } catch (eErr) {
          const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
          if (!isDemoExplicit) {
            console.error('Backend examination API fetch error:', eErr);
          }
        }

        // 3. Fetch Treatments
        let treatments = get().treatments;
        try {
          const txRes = await vetApi.getTreatments();
          if (txRes.success && Array.isArray(txRes.data)) {
            if (txRes.data.length > 0) {
              treatments = txRes.data.map((t: any) => ({
                id: t.id,
                caseId: t.caseId,
                animalId: t.animalId,
                animalName: t.animalName,
                date: t.date,
                medicineName: t.medicineName,
                dosage: t.dosage,
                duration: t.duration,
                frequency: t.frequency,
                instructions: t.instructions,
                followUpDate: t.followUpDate,
                vetName: t.vetName,
              }));
            }
          }
        } catch (tErr) {
          const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
          if (!isDemoExplicit) {
            console.error('Backend treatment API fetch error:', tErr);
          }
        }

        // 4. Fetch Lab Samples
        let samples = get().samples;
        try {
          const smpRes = await vetApi.getLabSamples();
          if (smpRes.success && Array.isArray(smpRes.data)) {
            if (smpRes.data.length > 0) {
              samples = smpRes.data.map((s: any) => ({
                id: s.id,
                caseId: s.caseId,
                animalId: s.animalId,
                animalName: s.animalName,
                sampleType: s.sampleType,
                collectionDate: s.collectionDate,
                collectedBy: s.collectedBy,
                storageTemp: s.storageTemp,
                destinationLab: s.destinationLab,
                status: s.status,
                notes: s.notes,
                qrCodeUrl: s.qrCodeUrl,
              }));
            }
          }
        } catch (sErr) {
          const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
          if (!isDemoExplicit) {
            console.error('Backend lab sample API fetch error:', sErr);
          }
        }

        set({
          cases,
          examinations,
          treatments,
          samples,
          isLoading: false,
          error: null,
        });

        persist({
          cases,
          examinations,
          treatments,
          samples,
        });
      } catch (err: any) {
        set({ isLoading: false, error: err?.message || 'Failed to sync with backend' });
      }
    },

    updateCaseStatus: async (id, status, notes) => {
      // 1. Optimistic UI update
      const updatedCases = get().cases.map((c) =>
        c.id === id ? { ...c, status, clinicalNotes: notes || c.clinicalNotes } : c
      );
      set({ cases: updatedCases });
      persist({ cases: updatedCases });

      // 2. Backend API call
      try {
        const res = await caseApi.updateStatus(id, status, notes);
        if (res.success && res.data) {
          const savedCase = res.data;
          const finalizedCases = get().cases.map((c) =>
            c.id === id
              ? {
                  ...c,
                  status: (savedCase.status as any) || status,
                  clinicalNotes: savedCase.clinicalNotes || notes || c.clinicalNotes,
                }
              : c
          );
          set({ cases: finalizedCases });
          persist({ cases: finalizedCases });
        }
      } catch (err) {
        const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
        if (!isDemoExplicit) {
          console.error('Backend case status update failed:', err);
          throw err;
        }
        console.info('Backend case update failed, persisted locally:', err);
      }
    },

    addExamination: async (examData) => {
      const today = new Date().toISOString().split('T')[0];
      const tempExam: ExaminationRecord = {
        ...examData,
        id: `EXM-${Math.floor(100 + Math.random() * 900)}`,
        date: today,
      };

      let savedExam = tempExam;

      try {
        const res = await vetApi.recordExamination(tempExam);
        if (res.success && res.data) {
          savedExam = res.data;
        }
      } catch (err) {
        const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
        if (!isDemoExplicit) {
          console.error('Backend examination record failed:', err);
          throw err;
        }
        console.info('Backend examination record failed, persisted locally:', err);
      }

      const updatedExams = [savedExam, ...get().examinations];

      // Auto update case to 'under_review' if it was pending
      const updatedCases = get().cases.map((c) =>
        c.id === examData.caseId && c.status === 'pending'
          ? { ...c, status: 'under_review' as const }
          : c
      );

      set({
        examinations: updatedExams,
        cases: updatedCases,
      });

      persist({
        examinations: updatedExams,
        cases: updatedCases,
      });

      return savedExam;
    },

    addTreatment: async (treatmentData) => {
      const today = new Date().toISOString().split('T')[0];
      const tempTreatment: TreatmentRecord = {
        ...treatmentData,
        id: `TX-${Math.floor(200 + Math.random() * 800)}`,
        date: today,
      };

      let savedTreatment = tempTreatment;

      try {
        const res = await vetApi.recordTreatment(tempTreatment);
        if (res.success && res.data) {
          savedTreatment = res.data;
        }
      } catch (err) {
        const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
        if (!isDemoExplicit) {
          console.error('Backend treatment record failed:', err);
          throw err;
        }
        console.info('Backend treatment record failed, persisted locally:', err);
      }

      const updatedTreatments = [savedTreatment, ...get().treatments];
      set({ treatments: updatedTreatments });

      persist({ treatments: updatedTreatments });

      return savedTreatment;
    },

    addSample: async (sampleData) => {
      const todayStr = `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      const tempId = `SMP-${String(get().samples.length + 1).padStart(4, '0')}`;

      const tempSample: SampleRecord = {
        ...sampleData,
        id: tempId,
        collectionDate: todayStr,
        status: 'collected',
      };

      let savedSample = tempSample;

      try {
        const res = await vetApi.recordLabSample(tempSample);
        if (res.success && res.data) {
          savedSample = res.data;
        }
      } catch (err) {
        const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
        if (!isDemoExplicit) {
          console.error('Backend sample record failed:', err);
          throw err;
        }
        console.info('Backend sample record failed, persisted locally:', err);
      }

      const updatedSamples = [savedSample, ...get().samples];
      set({ samples: updatedSamples });

      persist({ samples: updatedSamples });

      return savedSample;
    },

    updateVaccinationStatus: (id, status, batchNumber) => {
      const today = new Date().toISOString().split('T')[0];
      const updatedVaccines = get().vaccinations.map((v) =>
        v.id === id
          ? {
              ...v,
              status,
              batchNumber: batchNumber || v.batchNumber,
              completedDate: status === 'completed' ? today : undefined,
            }
          : v
      );

      set({ vaccinations: updatedVaccines });
      persist({ vaccinations: updatedVaccines });
    },

    addEscalation: (escData) => {
      const todayStr = `${new Date().toISOString().split('T')[0]} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      const newEsc: EscalationRecord = {
        ...escData,
        id: `ESC-${Math.floor(200 + Math.random() * 800)}`,
        escalatedDate: todayStr,
        status: 'pending',
      };

      // Mark the corresponding case as 'escalated'
      const updatedCases = get().cases.map((c) =>
        c.id === escData.caseId ? { ...c, status: 'escalated' as const } : c
      );

      const updatedEscalations = [newEsc, ...get().escalations];
      set({
        escalations: updatedEscalations,
        cases: updatedCases,
      });

      persist({
        escalations: updatedEscalations,
        cases: updatedCases,
      });

      return newEsc;
    },

    toggleRouteStopVisited: (id) => {
      const updatedStops = get().routeStops.map((stop) =>
        stop.id === id ? { ...stop, completed: !stop.completed } : stop
      );
      set({ routeStops: updatedStops });
      persist({ routeStops: updatedStops });
    },

    resetToDefaults: () => {
      const defaultData: VetStoreData = {
        cases: INITIAL_CASES,
        examinations: INITIAL_EXAMINATIONS,
        treatments: INITIAL_TREATMENTS,
        samples: INITIAL_SAMPLES,
        vaccinations: INITIAL_VACCINATIONS,
        routeStops: INITIAL_ROUTE_STOPS,
        escalations: INITIAL_ESCALATIONS,
      };
      persist(defaultData);
      set({ ...defaultData });
    },
  };
});
