// Centralized Maharashtra District Dataset
// All official 36 districts of Maharashtra with standardized official names

export const MAHARASHTRA_DISTRICTS = [
  'Ahmednagar',
  'Akola',
  'Amravati',
  'Beed',
  'Bhandara',
  'Buldhana',
  'Chandrapur',
  'Chhatrapati Sambhajinagar',
  'Dhule',
  'Gadchiroli',
  'Gondia',
  'Hingoli',
  'Jalgaon',
  'Jalna',
  'Kolhapur',
  'Latur',
  'Mumbai City',
  'Mumbai Suburban',
  'Nagpur',
  'Nanded',
  'Nandurbar',
  'Nashik',
  'Osmanabad (Dharashiv)',
  'Palghar',
  'Parbhani',
  'Pune',
  'Raigad',
  'Ratnagiri',
  'Sangli',
  'Satara',
  'Sindhudurg',
  'Solapur',
  'Thane',
  'Wardha',
  'Washim',
  'Yavatmal',
] as const;

export type MaharashtraDistrict = (typeof MAHARASHTRA_DISTRICTS)[number];

// Administrative Division groupings for structured filtering/analytics
export interface DistrictMetadata {
  name: MaharashtraDistrict;
  division: 'Konkan' | 'Pune' | 'Nashik' | 'Marathwada' | 'Amravati' | 'Nagpur';
  headquarters: string;
  lat: number;
  lng: number;
}

export const MAHARASHTRA_DISTRICTS_METADATA: Record<MaharashtraDistrict, DistrictMetadata> = {
  Ahmednagar: { name: 'Ahmednagar', division: 'Nashik', headquarters: 'Ahmednagar', lat: 19.0948, lng: 74.7480 },
  Akola: { name: 'Akola', division: 'Amravati', headquarters: 'Akola', lat: 20.7002, lng: 77.0082 },
  Amravati: { name: 'Amravati', division: 'Amravati', headquarters: 'Amravati', lat: 20.9374, lng: 77.7796 },
  Beed: { name: 'Beed', division: 'Marathwada', headquarters: 'Beed', lat: 18.9891, lng: 75.7601 },
  Bhandara: { name: 'Bhandara', division: 'Nagpur', headquarters: 'Bhandara', lat: 21.1667, lng: 79.6500 },
  Buldhana: { name: 'Buldhana', division: 'Amravati', headquarters: 'Buldhana', lat: 20.5293, lng: 76.1843 },
  Chandrapur: { name: 'Chandrapur', division: 'Nagpur', headquarters: 'Chandrapur', lat: 19.9615, lng: 79.2961 },
  'Chhatrapati Sambhajinagar': { name: 'Chhatrapati Sambhajinagar', division: 'Marathwada', headquarters: 'Chhatrapati Sambhajinagar', lat: 19.8762, lng: 75.3433 },
  Dhule: { name: 'Dhule', division: 'Nashik', headquarters: 'Dhule', lat: 20.9042, lng: 74.7749 },
  Gadchiroli: { name: 'Gadchiroli', division: 'Nagpur', headquarters: 'Gadchiroli', lat: 20.1849, lng: 80.0029 },
  Gondia: { name: 'Gondia', division: 'Nagpur', headquarters: 'Gondia', lat: 21.4556, lng: 80.1961 },
  Hingoli: { name: 'Hingoli', division: 'Marathwada', headquarters: 'Hingoli', lat: 19.7198, lng: 77.1472 },
  Jalgaon: { name: 'Jalgaon', division: 'Nashik', headquarters: 'Jalgaon', lat: 21.0077, lng: 75.5626 },
  Jalna: { name: 'Jalna', division: 'Marathwada', headquarters: 'Jalna', lat: 19.8347, lng: 75.8816 },
  Kolhapur: { name: 'Kolhapur', division: 'Pune', headquarters: 'Kolhapur', lat: 16.7050, lng: 74.2433 },
  Latur: { name: 'Latur', division: 'Marathwada', headquarters: 'Latur', lat: 18.4088, lng: 76.5604 },
  'Mumbai City': { name: 'Mumbai City', division: 'Konkan', headquarters: 'Mumbai', lat: 18.9388, lng: 72.8354 },
  'Mumbai Suburban': { name: 'Mumbai Suburban', division: 'Konkan', headquarters: 'Bandra', lat: 19.0596, lng: 72.8295 },
  Nagpur: { name: 'Nagpur', division: 'Nagpur', headquarters: 'Nagpur', lat: 21.1458, lng: 79.0882 },
  Nanded: { name: 'Nanded', division: 'Marathwada', headquarters: 'Nanded', lat: 19.1383, lng: 77.3210 },
  Nandurbar: { name: 'Nandurbar', division: 'Nashik', headquarters: 'Nandurbar', lat: 21.3686, lng: 74.2392 },
  Nashik: { name: 'Nashik', division: 'Nashik', headquarters: 'Nashik', lat: 19.9975, lng: 73.7898 },
  'Osmanabad (Dharashiv)': { name: 'Osmanabad (Dharashiv)', division: 'Marathwada', headquarters: 'Dharashiv', lat: 18.1861, lng: 76.0419 },
  Palghar: { name: 'Palghar', division: 'Konkan', headquarters: 'Palghar', lat: 19.6966, lng: 72.7655 },
  Parbhani: { name: 'Parbhani', division: 'Marathwada', headquarters: 'Parbhani', lat: 19.2686, lng: 76.7708 },
  Pune: { name: 'Pune', division: 'Pune', headquarters: 'Pune', lat: 18.5204, lng: 73.8567 },
  Raigad: { name: 'Raigad', division: 'Konkan', headquarters: 'Alibag', lat: 18.6414, lng: 72.8722 },
  Ratnagiri: { name: 'Ratnagiri', division: 'Konkan', headquarters: 'Ratnagiri', lat: 16.9902, lng: 73.3120 },
  Sangli: { name: 'Sangli', division: 'Pune', headquarters: 'Sangli', lat: 16.8524, lng: 74.5815 },
  Satara: { name: 'Satara', division: 'Pune', headquarters: 'Satara', lat: 17.6805, lng: 74.0183 },
  Sindhudurg: { name: 'Sindhudurg', division: 'Konkan', headquarters: 'Oros', lat: 16.1218, lng: 73.6937 },
  Solapur: { name: 'Solapur', division: 'Pune', headquarters: 'Solapur', lat: 17.6599, lng: 75.9064 },
  Thane: { name: 'Thane', division: 'Konkan', headquarters: 'Thane', lat: 19.2183, lng: 72.9781 },
  Wardha: { name: 'Wardha', division: 'Nagpur', headquarters: 'Wardha', lat: 20.7453, lng: 78.6022 },
  Washim: { name: 'Washim', division: 'Amravati', headquarters: 'Washim', lat: 20.1110, lng: 77.1352 },
  Yavatmal: { name: 'Yavatmal', division: 'Amravati', headquarters: 'Yavatmal', lat: 20.3888, lng: 78.1204 },
};

