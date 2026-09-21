# PashuPulse — REST API Specification (`/api/v1`)

---

## 1. Global API Standards

- **Base URL**: `http://localhost:8080/api/v1`
- **Content-Type**: `application/json; charset=utf-8`
- **Authentication**: `Authorization: Bearer <jwt_token>`
- **Response Format Envelope**:
  ```json
  {
    "success": true,
    "timestamp": "2026-09-17T03:30:00Z",
    "data": { ... },
    "message": "Operation completed successfully"
  }
  ```

---

## 2. Authentication & Identity (`/api/v1/auth`)

### 2.1. `POST /api/v1/auth/login`
Authenticates a user via mobile number or email + password (or demo bypass).

**Request Body:**
```json
{
  "identifier": "9876543210",
  "password": "password123",
  "role": "farmer"
}
```

**Response Body (200 OK):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 86400,
    "user": {
      "id": "usr_farmer_demo_1",
      "name": "Ramesh Patil",
      "mobile": "9876543210",
      "email": "farmer@pashu.in",
      "role": "farmer",
      "villagePincode": "Shirwal, 412801",
      "livestockCount": "4 Cows, 2 Buffaloes"
    }
  }
}
```

---

### 2.2. `POST /api/v1/auth/signup`
Registers a new farmer, veterinarian, or officer account.

**Request Body:**
```json
{
  "fullName": "Suresh Ghorpade",
  "mobile": "9822334455",
  "email": "suresh@farm.in",
  "password": "password123",
  "role": "farmer",
  "villagePincode": "Khandala, 412802",
  "livestockCount": "5 Cows"
}
```

**Response Body (201 Created):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1Ni...",
    "user": {
      "id": "usr_7819238",
      "name": "Suresh Ghorpade",
      "role": "farmer"
    }
  }
}
```

---

## 3. Livestock & Animals (`/api/v1/animals`)

### 3.1. `GET /api/v1/animals`
Lists all animals owned by the authenticated farmer, or filtered by taluka/district for veterinarians.

**Query Parameters:**
- `species` (optional): `cow`, `buffalo`, `goat`, etc.
- `healthStatus` (optional): `healthy`, `sick`, `under_observation`

**Response Body (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "anm_1",
      "name": "Gauri",
      "type": "cow",
      "breed": "Gir",
      "gender": "female",
      "age": "4 Years",
      "tagId": "IN-MH-847291",
      "photoUrl": "/pashupulse-logo.png",
      "village": "Shirwal",
      "ownerName": "Ramesh Patil",
      "ownerMobile": "9876543210",
      "healthStatus": "healthy",
      "registeredDate": "2025-11-10"
    }
  ]
}
```

---

### 3.2. `POST /api/v1/animals`
Registers a new animal in the digital livestock registry.

**Request Body:**
```json
{
  "name": "Sundari",
  "type": "cow",
  "breed": "Gir",
  "gender": "female",
  "age": "3 Years",
  "tagId": "IN-MH-847299",
  "photoUrl": "https://images.unsplash.com/photo-1570042225831...",
  "village": "Shirwal",
  "ownerName": "Ramesh Patil",
  "ownerMobile": "9876543210"
}
```

**Response Body (201 Created):** Returns the persisted `Animal` object.

---

### 3.3. `GET /api/v1/animals/{id}/passport`
Fetches the complete chronological health passport and treatment history for an animal.

**Response Body (200 OK):**
```json
{
  "success": true,
  "data": {
    "animal": { "id": "anm_1", "name": "Gauri", "tagId": "IN-MH-847291" },
    "timeline": [
      {
        "id": "tml_1",
        "date": "2025-11-10",
        "title": "Registered in Herd",
        "type": "registration",
        "description": "Animal registered with ear tag IN-MH-847291.",
        "actor": "Farmer Ramesh Patil"
      },
      {
        "id": "tml_2",
        "date": "2026-02-15",
        "title": "Routine Deworming & Health Check",
        "type": "treatment",
        "description": "Albendazole dose administered. Vitals normal.",
        "actor": "Dr. Sunita Deshmukh"
      }
    ]
  }
}
```

---

## 4. Disease Reporting & Triage (`/api/v1/disease-reports` & `/api/v1/triage`)

### 4.1. `POST /api/v1/disease-reports`
Submits syndromic report and runs the deterministic triage engine.

**Request Body:**
```json
{
  "animalId": "anm_4",
  "symptoms": ["notEating", "fever", "skinProblem"],
  "description": "Loss of appetite since yesterday. High fever detected with scabs around muzzle.",
  "voiceNoteDuration": "0:14",
  "latitude": 18.152,
  "longitude": 74.021
}
```

**Response Body (201 Created):**
```json
{
  "success": true,
  "data": {
    "reportId": "rep_9812",
    "caseNumber": "CAS-1055",
    "status": "pending",
    "riskScore": 82,
    "riskLevel": "HIGH",
    "priority": "urgent",
    "assignedVet": {
      "name": "Dr. Sunita Deshmukh",
      "mobile": "9876543211",
      "dispensary": "Shirwal Vet Dispensary"
    },
    "aiSuggestion": {
      "suspectedConditions": [
        { "condition": "Contagious Ecthyma (Orf)", "likelihood": "High", "reason": "Papules and scabs around muzzle." },
        { "condition": "Goat Pox", "likelihood": "Moderate", "reason": "High fever accompanied by cutaneous eruptions." }
      ],
      "recommendedChecks": [
        "Check rectal temperature and inspect buccal mucosa.",
        "Collect sterile scab and swab for PCR."
      ],
      "suggestedActions": [
        "Isolate infected goat immediately.",
        "Apply topical antiseptic."
      ],
      "zoonoticWarning": "CAUTION: Orf is zoonotic. Wear protective gloves."
    }
  }
}
```

---

## 5. Surveillance Cases (`/api/v1/cases`)

### 5.1. `GET /api/v1/cases`
Lists surveillance cases with role-based filtering.

**Query Parameters:**
- `status`: `pending`, `under_review`, `resolved`, `escalated`
- `priority`: `routine`, `urgent`, `critical`
- `district`: `Satara`, `Pune`, etc.

---

### 5.2. `PATCH /api/v1/cases/{id}/status`
Updates case status and records clinical resolution notes.

**Request Body:**
```json
{
  "status": "resolved",
  "clinicalNotes": "Animal fully recovered. Afebrile with healed lesions."
}
```

---

## 6. Veterinary Field Operations (`/api/v1/clinical-examinations`, `/api/v1/treatments`, `/api/v1/lab-samples`)

### 6.1. `POST /api/v1/clinical-examinations`
Records physical vitals from field investigation.

**Request Body:**
```json
{
  "caseId": "CAS-1055",
  "temperature": "103.4 °F",
  "weight": "340 kg",
  "respiratoryCondition": "Rapid rhythmic (28/min)",
  "mucousMembrane": "Congested",
  "rumenMotility": "2 / 2 min",
  "physicalObservations": "Vesicular erosions on dorsum of tongue and coronary band.",
  "clinicalDiagnosis": "Provisional FMD."
}
```

---

### 6.2. `POST /api/v1/treatments`
Prescribes medications and post-care instructions.

**Request Body:**
```json
{
  "caseId": "CAS-1055",
  "medicineName": "Flunixin Meglumine & Antiseptic Spray",
  "dosage": "15 ml IM",
  "duration": "3 days",
  "frequency": "Once daily",
  "instructions": "Soft gruel feed, keep feet dry and clean.",
  "followUpDate": "2026-09-20"
}
```

---

### 6.3. `POST /api/v1/lab-samples`
Registers biological specimen collection under cold chain.

**Request Body:**
```json
{
  "caseId": "CAS-1055",
  "sampleType": "oral_swab",
  "storageTemp": "4°C (Cold Chain)",
  "destinationLab": "Disease Investigation Section (DIS), Pune",
  "notes": "Oral vesicle epithelium in sterile buffered transport media."
}
```

---

## 7. Officer Analytics & GIS Intelligence (`/api/v1/officer` & `/api/v1/gis`)

### 7.1. `GET /api/v1/officer/dashboard-summary`
Returns state/district aggregate surveillance KPIs, monthly trends, and species distributions.

---

### 7.2. `GET /api/v1/gis/risk-zones`
Returns PostGIS-derived district epidemiological risk ratings, active outbreak clusters, and containment radii.

---

### 7.3. `POST /api/v1/advisories`
Publishes an official veterinary public health advisory.

