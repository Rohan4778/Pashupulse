import { create } from 'zustand';
import {
  Animal,
  SymptomReport,
  VaccineRecord,
  Advisory,
  PassportTimelineEntry,
  Farm,
  TriageEvaluation,
} from '../types/farmer.types';
import { farmApi } from '../../../services/api/farmApi';
import { animalApi } from '../../../services/api/animalApi';
import { diseaseReportApi, LocationPayload, WeatherContextPayload } from '../../../services/api/diseaseReportApi';
import { caseApi } from '../../../services/api/caseApi';
import { vaccinationApi } from '../../../services/api/vaccinationApi';

const FARMER_STORE_KEY = 'pashu_farmer_data_v1';

interface FarmerStoreData {
  animals: Animal[];
  cases: SymptomReport[];
  vaccinations: VaccineRecord[];
  advisories: Advisory[];
  passportTimelines: PassportTimelineEntry[];
  farms: Farm[];
  currentFarm: Farm | null;
}

const INITIAL_ANIMALS: Animal[] = [
  {
    id: 'anm_1',
    name: 'Gauri (गौरी)',
    type: 'cow',
    breed: 'Gir (गीर)',
    gender: 'female',
    age: '4 Years',
    tagId: 'IN-MH-847291',
    photoUrl: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80',
    village: 'Shirwal',
    ownerName: 'Ramesh Patil',
    ownerMobile: '9876543210',
    healthStatus: 'healthy',
    registeredDate: '2025-11-10',
  },
  {
    id: 'anm_2',
    name: 'Laxmi (लक्ष्मी)',
    type: 'buffalo',
    breed: 'Murrah (मुऱ्हा)',
    gender: 'female',
    age: '5 Years',
    tagId: 'IN-MH-920184',
    photoUrl: 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=600&q=80',
    village: 'Shirwal',
    ownerName: 'Ramesh Patil',
    ownerMobile: '9876543210',
    healthStatus: 'under_observation',
    registeredDate: '2025-08-14',
  },
  {
    id: 'anm_3',
    name: 'Bheema (भीमा)',
    type: 'cow',
    breed: 'Khillari (खिल्लारी)',
    gender: 'male',
    age: '3 Years',
    tagId: 'IN-MH-338291',
    photoUrl: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80',
    village: 'Shirwal',
    ownerName: 'Ramesh Patil',
    ownerMobile: '9876543210',
    healthStatus: 'healthy',
    registeredDate: '2026-01-20',
  },
  {
    id: 'anm_4',
    name: 'Sonu (सोनू)',
    type: 'goat',
    breed: 'Osmanabadi (उस्मानाबादी)',
    gender: 'female',
    age: '2 Years',
    tagId: 'IN-MH-552910',
    photoUrl: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=600&q=80',
    village: 'Shirwal',
    ownerName: 'Ramesh Patil',
    ownerMobile: '9876543210',
    healthStatus: 'sick',
    registeredDate: '2026-03-05',
  },
  {
    id: 'anm_5',
    name: 'Chetak (चेतक)',
    type: 'other',
    animalCategory: 'Horse',
    customAnimalName: 'Marwari Horse',
    breed: 'Marwari (मारवाडी)',
    gender: 'male',
    age: '5 Years',
    tagId: 'IN-MH-771829',
    photoUrl: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=600&q=80',
    village: 'Shirwal',
    ownerName: 'Ramesh Patil',
    ownerMobile: '9876543210',
    healthStatus: 'healthy',
    registeredDate: '2026-02-18',
  },
];

const INITIAL_FARMS: Farm[] = [
  {
    id: 'frm_patil_1',
    farmerId: '524b2df4-9396-4191-a568-8439b0770650',
    farmName: 'Patil Dairy & Livestock Farm',
    village: 'Shirwal',
    taluka: 'Khandala',
    district: 'Satara',
    latitude: 17.6805,
    longitude: 74.0183,
    biosecurityScore: 82,
  },
];

const INITIAL_CASES: SymptomReport[] = [
  {
    id: 'CAS-1055',
    animalId: 'anm_4',
    animalName: 'Sonu (सोनू)',
    animalType: 'goat',
    symptoms: ['notEating', 'fever', 'skinProblem'],
    description: 'Not eating fodder since yesterday morning. High warmth in ears and small nodules visible on muzzle.',
    reportDate: '2026-09-01',
    status: 'pending',
    assignedVetName: 'Dr. Sunita Deshmukh',
    assignedVetMobile: '9876543211',
    vetNotes: 'Case received and prioritized. Field doctor scheduled to visit farm today.',
  },
  {
    id: 'CAS-1042',
    animalId: 'anm_2',
    animalName: 'Laxmi (लक्ष्मी)',
    animalType: 'buffalo',
    symptoms: ['difficultyWalking', 'weakness'],
    description: 'Limping in hind right leg after grazing. Swelling noticed near the hoof joint.',
    reportDate: '2026-08-27',
    status: 'under_review',
    assignedVetName: 'Dr. Sunita Deshmukh',
    assignedVetMobile: '9876543211',
    vetNotes: 'Clinical checkup done. Minor hoof cut cleaned and dressed. Prescribed antiseptic spray and 3-day rest.',
  },
  {
    id: 'CAS-0988',
    animalId: 'anm_1',
    animalName: 'Gauri (गौरी)',
    animalType: 'cow',
    symptoms: ['eyeProblem'],
    description: 'Mild watering and redness in left eye caused by dust.',
    reportDate: '2026-08-12',
    status: 'resolved',
    assignedVetName: 'Dr. Sunita Deshmukh',
    assignedVetMobile: '9876543211',
    vetNotes: 'Eye drops administered for 3 days. Full recovery verified. Case closed.',
  },
];

const INITIAL_VACCINATIONS: VaccineRecord[] = [
  {
    id: 'vac_1',
    animalId: 'anm_1',
    animalName: 'Gauri (गौरी)',
    animalType: 'cow',
    vaccineName: 'FMD Vaccine (लाळ-खुरकूत लस)',
    diseaseTarget: 'Foot and Mouth Disease (FMD)',
    dueDate: '2026-09-15',
    status: 'upcoming',
    dispensaryName: 'Shirwal Vet Dispensary',
  },
  {
    id: 'vac_2',
    animalId: 'anm_2',
    animalName: 'Laxmi (लक्ष्मी)',
    animalType: 'buffalo',
    vaccineName: 'Black Quarter Vaccine (फऱ्या लस)',
    diseaseTarget: 'Black Quarter (BQ)',
    dueDate: '2026-09-28',
    status: 'upcoming',
    dispensaryName: 'Shirwal Vet Dispensary',
  },
  {
    id: 'vac_3',
    animalId: 'anm_3',
    animalName: 'Bheema (भीमा)',
    animalType: 'cow',
    vaccineName: 'Haemorrhagic Septicaemia (घटसर्प लस)',
    diseaseTarget: 'HS / Haemorrhagic Septicaemia',
    dueDate: '2026-08-10',
    completedDate: '2026-08-10',
    status: 'completed',
    batchNumber: 'HS-2026-B84',
    dispensaryName: 'Shirwal Vet Dispensary',
  },
  {
    id: 'vac_4',
    animalId: 'anm_4',
    animalName: 'Sonu (सोनू)',
    animalType: 'goat',
    vaccineName: 'PPR Goat Vaccine (शेळी प्लेग लस)',
    diseaseTarget: 'Peste des Petits Ruminants (PPR)',
    dueDate: '2026-08-01',
    status: 'missed',
    dispensaryName: 'Shirwal Vet Dispensary',
  },
];

const INITIAL_ADVISORIES: Advisory[] = [
  {
    id: 'adv_1',
    title: 'Monsoon Foot-Rot & Maggot Prevention',
    category: 'Seasonal Care',
    severity: 'urgent',
    publishDate: '2026-08-28',
    summary: 'Heavy rains and muddy pastures increase the risk of hoof rot and bacterial infection in cattle and goats.',
    detailedGuidance: [
      'Keep cowshed floors dry by using dry lime powder and proper drainage.',
      'Inspect hooves daily after grazing; wash muddy feet with clean water.',
      'Apply 5% Zinc Sulphate or Potassium Permanganate footbaths if cracks appear.',
    ],
    actionTips: [
      'Separate limping animals immediately from the herd.',
      'Report foul-smelling hoof wounds to the village vet promptly.',
    ],
    source: 'State Animal Husbandry Department & Disease Surveillance Unit',
  },
  {
    id: 'adv_2',
    title: 'Lumpy Skin Disease (LSD) Precautions',
    category: 'Epidemic Warning',
    severity: 'high',
    publishDate: '2026-08-20',
    summary: 'Vector-borne skin nodules reported in neighboring talukas. Vector control is strongly recommended.',
    detailedGuidance: [
      'Use mosquito and fly repellent sprays in animal shelters, especially during evening hours.',
      'Isolate newly purchased animals for at least 14 days before mixing with the herd.',
      'Do not allow cattle from infected herds to share common watering ponds.',
    ],
    actionTips: [
      'Check cattle skin daily for round nodular lumps.',
      'Report any fever with skin swelling immediately via the Report Problem screen.',
    ],
    source: 'District Veterinary Officer & Epidemiologist',
  },
  {
    id: 'adv_3',
    title: 'Free Village FMD Vaccination Camp Notice',
    category: 'Vaccination Drive',
    severity: 'normal',
    publishDate: '2026-08-15',
    summary: 'Annual mass Foot and Mouth Disease booster campaign scheduled next week across all village centers.',
    detailedGuidance: [
      'Camp location: Village Gram Panchayat / Primary Vet Dispensary.',
      'Dates: 10th to 15th September, 8:00 AM to 1:00 PM daily.',
      'All cattle and buffaloes aged 4 months and above are eligible for free vaccination.',
    ],
    actionTips: [
      'Keep your animal registration tag ready.',
      'Ensure animals are hydrated and rested before vaccination.',
    ],
    source: 'National Animal Disease Control Programme (NADCP)',
  },
  {
    id: 'adv_4',
    title: 'Clean Drinking Water & Feed Safety Guide',
    category: 'Best Practice',
    severity: 'info',
    publishDate: '2026-08-01',
    summary: 'Prevent digestive disorders by maintaining hygienic feeding troughs and fresh clean drinking water.',
    detailedGuidance: [
      'Scrub and clean drinking water tanks at least twice weekly.',
      'Protect green and dry fodder from dampness and fungal mold.',
      'Provide clean mineral mixture (30-50g daily) with regular salt.',
    ],
    actionTips: ['Avoid stagnant swamp water for livestock drinking.'],
    source: 'Veterinary Extension Center',
  },
];

const INITIAL_TIMELINES: PassportTimelineEntry[] = [
  {
    id: 'tml_1',
    animalId: 'anm_1',
    date: '2025-11-10',
    title: 'Registered in Herd',
    type: 'registration',
    description: 'Animal registered with ear tag IN-MH-847291 (Gir Cow, Female, Age 4 yrs).',
    actor: 'Farmer Ramesh Patil',
  },
  {
    id: 'tml_2',
    animalId: 'anm_1',
    date: '2026-02-15',
    title: 'Routine Deworming & Health Check',
    type: 'treatment',
    description: 'Albendazole deworming dose administered. General body condition normal.',
    actor: 'Dr. Sunita Deshmukh',
  },
  {
    id: 'tml_3',
    animalId: 'anm_1',
    date: '2026-08-12',
    title: 'Eye Treatment & Recovery',
    type: 'treatment',
    description: 'Case CAS-0988: Eye watering treated with antiseptic eye drops. Fully resolved.',
    actor: 'Dr. Sunita Deshmukh',
  },
  {
    id: 'tml_4',
    animalId: 'anm_2',
    date: '2025-08-14',
    title: 'Registered in Herd',
    type: 'registration',
    description: 'Animal registered with ear tag IN-MH-920184 (Murrah Buffalo, Female).',
    actor: 'Farmer Ramesh Patil',
  },
  {
    id: 'tml_5',
    animalId: 'anm_2',
    date: '2026-08-27',
    title: 'Hoof Examination & Dressing',
    type: 'treatment',
    description: 'Case CAS-1042: Minor right hind hoof cut dressed. Under observation.',
    actor: 'Dr. Sunita Deshmukh',
  },
  {
    id: 'tml_6',
    animalId: 'anm_3',
    date: '2026-01-20',
    title: 'Registered in Herd',
    type: 'registration',
    description: 'Animal registered with ear tag IN-MH-338291 (Khillari Bull).',
    actor: 'Farmer Ramesh Patil',
  },
  {
    id: 'tml_7',
    animalId: 'anm_3',
    date: '2026-08-10',
    title: 'Haemorrhagic Septicaemia (HS) Vaccination',
    type: 'vaccination',
    description: 'Annual HS vaccine administered. Batch No: HS-2026-B84.',
    actor: 'Shirwal Dispensary Staff',
  },
  {
    id: 'tml_8',
    animalId: 'anm_4',
    date: '2026-03-05',
    title: 'Registered in Herd',
    type: 'registration',
    description: 'Animal registered with ear tag IN-MH-552910 (Osmanabadi Goat).',
    actor: 'Farmer Ramesh Patil',
  },
  {
    id: 'tml_9',
    animalId: 'anm_4',
    date: '2026-09-01',
    title: 'Symptom Report Filed (CAS-1055)',
    type: 'symptom',
    description: 'Reported symptoms: Loss of appetite, fever, and mouth nodules. Pending vet checkup.',
    actor: 'Farmer Ramesh Patil',
  },
  {
    id: 'tml_10',
    animalId: 'anm_5',
    date: '2026-02-18',
    title: 'Registered in Herd',
    type: 'registration',
    description: 'Animal registered with ear tag IN-MH-771829 (Marwari Horse, Male).',
    actor: 'Farmer Ramesh Patil',
  },
];

const getStoreKey = () => {
  try {
    const raw = localStorage.getItem('pashu_auth_session');
    if (raw) {
      const user = JSON.parse(raw);
      if (user?.id) return `pashu_farmer_data_${user.id}`;
      if (user?.mobile) return `pashu_farmer_data_${user.mobile}`;
    }
  } catch {}
  return FARMER_STORE_KEY;
};

const isDemoUser = () => {
  try {
    const raw = localStorage.getItem('pashu_auth_session');
    if (raw) {
      const user = JSON.parse(raw);
      return user?.mobile === '9876543210';
    }
  } catch {}
  return false;
};

const loadInitialData = (): FarmerStoreData => {
  const storeKey = getStoreKey();
  try {
    const raw = localStorage.getItem(storeKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed) {
        return {
          animals: Array.isArray(parsed.animals) ? parsed.animals : [],
          cases: Array.isArray(parsed.cases) ? parsed.cases : [],
          vaccinations: Array.isArray(parsed.vaccinations) ? parsed.vaccinations : [],
          advisories: Array.isArray(parsed.advisories) ? parsed.advisories : INITIAL_ADVISORIES,
          passportTimelines: Array.isArray(parsed.passportTimelines) ? parsed.passportTimelines : [],
          farms: Array.isArray(parsed.farms) ? parsed.farms : [],
          currentFarm: parsed.currentFarm || null,
        };
      }
    }
  } catch (err) {
    console.error('Error loading farmer store from storage:', err);
  }

  // Only demo farmer (9876543210) gets default seed data
  if (isDemoUser()) {
    return {
      animals: INITIAL_ANIMALS,
      cases: INITIAL_CASES,
      vaccinations: INITIAL_VACCINATIONS,
      advisories: INITIAL_ADVISORIES,
      passportTimelines: INITIAL_TIMELINES,
      farms: INITIAL_FARMS,
      currentFarm: INITIAL_FARMS[0],
    };
  }

  // Brand-new or authenticated farmers start with clean empty state until synced with backend
  return {
    animals: [],
    cases: [],
    vaccinations: [],
    advisories: INITIAL_ADVISORIES,
    passportTimelines: [],
    farms: [],
    currentFarm: null,
  };
};

export interface SubmitReportResult {
  report: SymptomReport;
  triage?: TriageEvaluation;
}

interface FarmerState extends FarmerStoreData {
  isLoading: boolean;
  error: string | null;

  fetchFarmerData: () => Promise<void>;
  fetchAnimalPassport: (animalId: string) => Promise<PassportTimelineEntry[]>;
  addAnimal: (animal: Omit<Animal, 'id' | 'registeredDate'>) => Promise<Animal>;
  updateAnimal: (id: string, updates: Partial<Animal>) => void;
  deleteAnimal: (id: string) => void;
  submitSymptomReport: (report: Omit<SymptomReport, 'id' | 'reportDate' | 'status'> & {
    latitude?: number;
    longitude?: number;
    locationAccuracyMeters?: number;
    location?: LocationPayload;
    weatherContext?: WeatherContextPayload;
    weatherUnavailable?: boolean;
  }) => Promise<SubmitReportResult>;
  markVaccineCompleted: (id: string) => void;
  resetToDefaults: () => void;
}

export const useFarmerStore = create<FarmerState>((set, get) => {
  const initialData = loadInitialData();

  const persist = (data: Partial<FarmerStoreData>) => {
    try {
      const storeKey = getStoreKey();
      const current = {
        animals: get().animals,
        cases: get().cases,
        vaccinations: get().vaccinations,
        advisories: get().advisories,
        passportTimelines: get().passportTimelines,
        farms: get().farms,
        currentFarm: get().currentFarm,
        ...data,
      };
      localStorage.setItem(storeKey, JSON.stringify(current));
    } catch (err) {
      console.error('Failed to persist farmer data:', err);
    }
  };

  return {
    ...initialData,
    isLoading: false,
    error: null,

    fetchFarmerData: async () => {
      set({ isLoading: true, error: null });
      try {
        // 1. Fetch Farms
        let farms = get().farms;
        let currentFarm = get().currentFarm;
        try {
          const farmRes = await farmApi.getFarms();
          if (farmRes.success && Array.isArray(farmRes.data)) {
            farms = farmRes.data;
            currentFarm = farms.length > 0 ? farms[0] : null;
          }
        } catch (fErr) {
          const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
          if (!isDemoExplicit) {
            console.error('Backend farm API fetch error:', fErr);
          }
        }

        // 2. Fetch Animals
        let animals = get().animals;
        try {
          const animalRes = await animalApi.getAnimals();
          if (animalRes.success && Array.isArray(animalRes.data)) {
            animals = animalRes.data;
          }
        } catch (aErr) {
          const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
          if (!isDemoExplicit) {
            console.error('Backend animal API fetch error:', aErr);
          }
        }

        // 3. Fetch Cases
        let cases = get().cases;
        try {
          const caseRes = await caseApi.getCases();
          if (caseRes.success && Array.isArray(caseRes.data)) {
            // Map backend surveillance cases to frontend SymptomReport shape
            cases = caseRes.data.map((c: any) => ({
              id: c.caseNumber || c.id,
              animalId: c.animalId,
              animalName: c.animalName || `Animal #${c.animalId}`,
              animalType: (c.animalType as any) || 'cow',
              symptoms: Array.isArray(c.symptoms)
                ? c.symptoms
                : typeof c.symptoms === 'string'
                ? c.symptoms.split(',').map((s: string) => s.trim())
                : ['fever'],
              description: c.description || 'Clinical observation logged',
              reportDate: c.reportDate || new Date().toISOString().split('T')[0],
              status: (c.status as any) || 'pending',
              assignedVetName: c.assignedVetName || c.assignedDoctor || 'Dr. Sunita Deshmukh',
              assignedVetMobile: c.farmerMobile || '9876543211',
              vetNotes: c.clinicalNotes || undefined,
            }));
          }
        } catch (cErr) {
          const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
          if (!isDemoExplicit) {
            console.error('Backend case API fetch error:', cErr);
          }
        }

        // 4. Fetch Vaccinations
        let vaccinations = get().vaccinations;
        try {
          const vacRes = await vaccinationApi.getVaccinations();
          if (vacRes.success && Array.isArray(vacRes.data)) {
            vaccinations = vacRes.data.map((v: any) => ({
              id: v.id,
              animalId: v.animalId,
              animalName: v.animalName || `Animal #${v.animalId}`,
              animalType: (v.animalType as any) || 'cow',
              animalCategory: v.animalCategory,
              customAnimalName: v.customAnimalName,
              vaccineName: v.vaccineName,
              diseaseTarget: v.diseaseTarget,
              dueDate: v.dueDate,
              completedDate: v.completedDate || undefined,
              status: (v.status as any) || 'upcoming',
              batchNumber: v.batchNumber || undefined,
              dispensaryName: v.dispensaryName || 'Veterinary Dispensary',
            }));
          }
        } catch (vErr) {
          const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
          if (!isDemoExplicit) {
            console.error('Backend vaccination API fetch error:', vErr);
          }
        }

        // 5. Strictly scope cases and vaccinations to the farmer's owned animals
        const ownedAnimalIds = new Set(animals.map((a) => a.id));
        if (animals.length === 0) {
          vaccinations = [];
          cases = [];
        } else {
          vaccinations = vaccinations.filter((v) => ownedAnimalIds.has(v.animalId));
          cases = cases.filter((c) => ownedAnimalIds.has(c.animalId));
        }

        set({
          farms,
          currentFarm,
          animals,
          cases,
          vaccinations,
          isLoading: false,
          error: null,
        });

        persist({ farms, currentFarm, animals, cases, vaccinations });
      } catch (err: any) {
        set({ isLoading: false, error: err?.message || 'Failed to sync with backend' });
      }
    },

    fetchAnimalPassport: async (animalId: string) => {
      try {
        const res = await animalApi.getPassport(animalId);
        if (res.success && res.data && Array.isArray(res.data.timeline)) {
          const updatedTimelines = [
            ...get().passportTimelines.filter((t) => t.animalId !== animalId),
            ...res.data.timeline,
          ];
          set({ passportTimelines: updatedTimelines });
          persist({ passportTimelines: updatedTimelines });
          return res.data.timeline;
        }
      } catch (err) {
        const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
        if (!isDemoExplicit) {
          throw err;
        }
        console.info('Backend passport fetch failed, using local passport data:', err);
      }
      return get().passportTimelines.filter((t) => t.animalId === animalId);
    },

    addAnimal: async (animalData) => {
      const newId = `anm_${Date.now()}`;
      const tempAnimal: Animal = {
        ...animalData,
        id: newId,
        registeredDate: new Date().toISOString().split('T')[0],
      };

      let registeredAnimal = tempAnimal;

      // Try backend persistence
      try {
        const res = await animalApi.registerAnimal({
          ...animalData,
          id: newId,
        });
        if (res.success && res.data) {
          registeredAnimal = res.data;
        }
      } catch (err) {
        const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
        if (!isDemoExplicit) {
          throw err;
        }
        console.info('Backend animal register failed, persisting locally:', err);
      }

      const newTimeline: PassportTimelineEntry = {
        id: `tml_${Date.now()}`,
        animalId: registeredAnimal.id,
        date: registeredAnimal.registeredDate,
        title: 'Registered in Herd',
        type: 'registration',
        description: `Animal registered (${registeredAnimal.breed} ${registeredAnimal.type}, Age: ${registeredAnimal.age}).`,
        actor: registeredAnimal.ownerName || 'Farmer',
      };

      const updatedAnimals = [registeredAnimal, ...get().animals];
      const updatedTimelines = [newTimeline, ...get().passportTimelines];

      set({
        animals: updatedAnimals,
        passportTimelines: updatedTimelines,
      });

      persist({
        animals: updatedAnimals,
        passportTimelines: updatedTimelines,
      });

      return registeredAnimal;
    },

    updateAnimal: (id, updates) => {
      const updatedAnimals = get().animals.map((a) => (a.id === id ? { ...a, ...updates } : a));
      set({ animals: updatedAnimals });
      persist({ animals: updatedAnimals });
    },

    deleteAnimal: (id) => {
      const updatedAnimals = get().animals.filter((a) => a.id !== id);
      const updatedCases = get().cases.filter((c) => c.animalId !== id);
      const updatedVaccines = get().vaccinations.filter((v) => v.animalId !== id);
      const updatedTimelines = get().passportTimelines.filter((t) => t.animalId !== id);

      set({
        animals: updatedAnimals,
        cases: updatedCases,
        vaccinations: updatedVaccines,
        passportTimelines: updatedTimelines,
      });

      persist({
        animals: updatedAnimals,
        cases: updatedCases,
        vaccinations: updatedVaccines,
        passportTimelines: updatedTimelines,
      });
    },

    submitSymptomReport: async (reportData) => {
      const today = new Date().toISOString().split('T')[0];
      let triageResult: TriageEvaluation | undefined;
      let generatedCaseNumber = `CAS-${Math.floor(1000 + Math.random() * 9000)}`;
      let assignedVet = 'Dr. Sunita Deshmukh';

      // 1. Call real backend API: POST /api/v1/disease-reports
      try {
        const res = await diseaseReportApi.submitReport({
          animalId: reportData.animalId,
          symptoms: reportData.symptoms,
          description: reportData.description,
          photoUrl: reportData.photoUrl,
          voiceNoteDuration: reportData.voiceNoteDuration,
          latitude: reportData.latitude,
          longitude: reportData.longitude,
          locationAccuracyMeters: reportData.locationAccuracyMeters,
          location: reportData.location || (reportData.latitude && reportData.longitude ? {
            latitude: reportData.latitude,
            longitude: reportData.longitude,
            accuracyMeters: reportData.locationAccuracyMeters,
          } : undefined),
          weatherContext: reportData.weatherContext,
          weatherUnavailable: reportData.weatherUnavailable,
        });

        if (res.success && res.data) {
          triageResult = res.data;
          generatedCaseNumber = res.data.caseNumber || generatedCaseNumber;
          assignedVet = res.data.assignedDoctor || assignedVet;
        }
      } catch (apiErr) {
        const isDemoExplicit = (import.meta as any).env?.VITE_DEMO_MODE === 'true';
        if (!isDemoExplicit) {
          throw apiErr;
        }
        console.info('Backend triage engine unreachable, falling back to local simulation:', apiErr);
      }

      const newCase: SymptomReport = {
        ...reportData,
        id: generatedCaseNumber,
        reportDate: today,
        status: 'pending',
        assignedVetName: assignedVet,
        assignedVetMobile: '9876543211',
        vetNotes: triageResult?.aiSuggestion?.suspectedConditions?.[0]?.reason ||
          'Report submitted & triaged. Village veterinary officer notified.',
      };

      // Mark the animal as 'sick'
      const updatedAnimals = get().animals.map((a) =>
        a.id === reportData.animalId ? { ...a, healthStatus: 'sick' as const } : a
      );

      const newTimeline: PassportTimelineEntry = {
        id: `tml_${Date.now()}`,
        animalId: reportData.animalId,
        date: today,
        title: `Symptom Report Filed (${generatedCaseNumber})`,
        type: 'symptom',
        description: `Symptoms reported: ${reportData.symptoms.join(', ')}. ${reportData.description}`,
        actor: 'Livestock Owner',
      };

      const updatedCases = [newCase, ...get().cases];
      const updatedTimelines = [newTimeline, ...get().passportTimelines];

      set({
        animals: updatedAnimals,
        cases: updatedCases,
        passportTimelines: updatedTimelines,
      });

      persist({
        animals: updatedAnimals,
        cases: updatedCases,
        passportTimelines: updatedTimelines,
      });

      return {
        report: newCase,
        triage: triageResult,
      };
    },

    markVaccineCompleted: (id) => {
      const today = new Date().toISOString().split('T')[0];
      let completedAnimalId = '';
      let vaccineTitle = '';

      const updatedVaccines = get().vaccinations.map((v) => {
        if (v.id === id) {
          completedAnimalId = v.animalId;
          vaccineTitle = v.vaccineName;
          return {
            ...v,
            status: 'completed' as const,
            completedDate: today,
          };
        }
        return v;
      });

      let updatedTimelines = get().passportTimelines;
      if (completedAnimalId) {
        const newTimeline: PassportTimelineEntry = {
          id: `tml_${Date.now()}`,
          animalId: completedAnimalId,
          date: today,
          title: `Vaccine Administered: ${vaccineTitle}`,
          type: 'vaccination',
          description: `Vaccination completed and verified.`,
          actor: 'Veterinary Staff / Farmer',
        };
        updatedTimelines = [newTimeline, ...updatedTimelines];
      }

      set({
        vaccinations: updatedVaccines,
        passportTimelines: updatedTimelines,
      });

      persist({
        vaccinations: updatedVaccines,
        passportTimelines: updatedTimelines,
      });
    },

    resetToDefaults: () => {
      const defaultData: FarmerStoreData = isDemoUser()
        ? {
            animals: INITIAL_ANIMALS,
            cases: INITIAL_CASES,
            vaccinations: INITIAL_VACCINATIONS,
            advisories: INITIAL_ADVISORIES,
            passportTimelines: INITIAL_TIMELINES,
            farms: INITIAL_FARMS,
            currentFarm: INITIAL_FARMS[0],
          }
        : {
            animals: [],
            cases: [],
            vaccinations: [],
            advisories: INITIAL_ADVISORIES,
            passportTimelines: [],
            farms: [],
            currentFarm: null,
          };
      persist(defaultData);
      set({ ...defaultData });
    },
  };
});
