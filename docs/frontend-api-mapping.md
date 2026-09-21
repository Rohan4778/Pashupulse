# PashuPulse — Frontend → API Mapping Specification

This document provides the definitive screen-by-screen mapping between every user action in the React frontend and its corresponding backend REST API endpoint, request/response payload, and database entities.

---

## 1. Authentication & Common Screens

### 1.1. Login Screen (`/login`)
- **User Action**: User submits mobile/email + password or OTP.
- **API Endpoint**: `POST /api/v1/auth/login`
- **Request Body**:
  ```json
  {
    "identifier": "9876543210",
    "password": "password123",
    "role": "farmer"
  }
  ```
- **Response Body**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "user": {
      "id": "usr_farmer_demo_1",
      "name": "Ramesh Patil",
      "mobile": "9876543210",
      "role": "farmer",
      "villagePincode": "Shirwal, 412801",
      "livestockCount": "4 Cows, 2 Buffaloes"
    },
    "targetRoute": "/farmer"
  }
  ```
- **Entities Involved**: `users`, `farmer_profiles`, `vet_profiles`, `officer_profiles`

---

### 1.2. Signup Screen (`/signup`)
- **User Action**: Farmer, Vet, or Officer registers their profile.
- **API Endpoint**: `POST /api/v1/auth/signup`
- **Request Body**:
  ```json
  {
    "fullName": "Suresh Ghorpade",
    "mobile": "9822334455",
    "password": "securePassword123",
    "role": "farmer",
    "villagePincode": "Khandala, 412802",
    "livestockCount": "5 Cows"
  }
  ```
- **Response Body**: HTTP 201 Created with JWT and user object.
- **Entities Involved**: `users`, `farmer_profiles` / `vet_profiles`

---

## 2. Farmer Module Integration (`/farmer`)

This section documents the actual, active production mappings between the Farmer frontend screens and the Spring Boot backend + PostgreSQL database.

---

### 2.1. Farmer Login (`/login`)
- **Frontend screen**: `LoginPage.tsx` (`/login`)
- **UI action**: Farmer enters credentials (or clicks "Quick Demo Farmer") and submits.
- **API endpoint**: `POST /api/v1/auth/login`
- **Controller**: [`AuthController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/auth/AuthController.java)
- **Service**: [`AuthService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/auth/AuthService.java)
- **Repository**: [`UserRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/user/UserRepository.java)
- **Database table**: `users`
- **Response**:
  ```json
  {
    "success": true,
    "message": "Authentication successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiJ9...",
      "user": {
        "id": "524b2df4-9396-4191-a568-8439b0770650",
        "name": "Ramesh Patil",
        "mobile": "9876543210",
        "role": "farmer",
        "villagePincode": "Shirwal, 412801",
        "livestockCount": "4 Cows, 2 Buffaloes"
      },
      "targetRoute": "/farmer"
    }
  }
  ```
- **UI update**: Stores JWT token in `localStorage('pashu_jwt_token')`, sets authenticated session state in `useAuthStore`, redirects user to `/farmer`.

---

### 2.2. Farmer Dashboard (`/farmer`)
- **Frontend screen**: `FarmerDashboard.tsx` (`/farmer`)
- **UI action**: Component mounts $\rightarrow$ triggers `fetchFarmerData()`.
- **API endpoints**:
  1. `GET /api/v1/farms`
  2. `GET /api/v1/animals`
  3. `GET /api/v1/cases`
- **Controllers**:
  1. [`FarmController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/farm/FarmController.java)
  2. [`AnimalController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalController.java)
  3. [`CaseController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseController.java)
- **Services**:
  1. [`FarmService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/farm/FarmService.java)
  2. [`AnimalService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalService.java)
  3. [`CaseService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseService.java)
- **Repositories**:
  1. [`FarmRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/farm/FarmRepository.java)
  2. [`AnimalRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalRepository.java)
  3. [`SurveillanceCaseRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/SurveillanceCaseRepository.java)
- **Database tables**: `farms`, `animals`, `surveillance_cases`
- **Response**:
  - `GET /api/v1/farms`: `List<FarmDto>` (filtered by authenticated `farmerId`)
  - `GET /api/v1/animals`: `List<Animal>` (filtered by authenticated `farmerId` / mobile)
  - `GET /api/v1/cases`: `List<SurveillanceCase>` (filtered by farmer mobile)
- **UI update**:
  - Displays farm badge: `📍 Patil Dairy & Livestock Farm (Shirwal, Satara) 🛡️ 82% Bio-Score`.
  - Updates 4 KPI stat counters (Total Animals, Active Cases, Upcoming Vaccines, Bio-Score).
  - Populates Recent Surveillance Cases list and Quick Action buttons.

---

### 2.3. Herd Animals Directory (`/farmer/animals`)
- **Frontend screen**: `AnimalListPage.tsx` (`/farmer/animals`)
- **UI action**: User visits page or searches/filters by species (`cow`, `buffalo`, `goat`, etc.).
- **API endpoint**: `GET /api/v1/animals`
- **Controller**: [`AnimalController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalController.java)
- **Service**: [`AnimalService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalService.java)
- **Repository**: [`AnimalRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalRepository.java)
- **Database table**: `animals`
- **Response**: `List<Animal>` owned by the authenticated farmer.
- **UI update**: Renders grid of `AnimalCard` items with ear tag ID, breed, health status badge (`healthy`, `sick`, `under_observation`), and direct links to Health Passport & Report Problem.

---

### 2.4. Animal Health Passport (`/farmer/passport`)
- **Frontend screen**: `AnimalPassportPage.tsx` (`/farmer/passport?animalId=anm_1`)
- **UI action**: Farmer selects animal from horizontal picker tabs.
- **API endpoint**: `GET /api/v1/animals/{id}/passport`
- **Controller**: [`AnimalController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalController.java)
- **Service**: [`AnimalService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalService.java)
- **Repositories**: [`AnimalRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalRepository.java), [`PassportTimelineRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/PassportTimelineRepository.java)
- **Database tables**: `animals`, `passport_timeline`
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "animal": {
        "id": "anm_1",
        "name": "Gauri (गौरी)",
        "type": "cow",
        "breed": "Gir (गीर)",
        "tagId": "IN-MH-847291",
        "healthStatus": "healthy"
      },
      "timeline": [
        {
          "id": "tml_1",
          "animalId": "anm_1",
          "date": "2025-11-10",
          "title": "Registered in Herd",
          "type": "registration",
          "description": "Animal registered with ear tag IN-MH-847291 (Gir Cow, Female, Age 4 yrs).",
          "actor": "Farmer Ramesh Patil"
        }
      ]
    }
  }
  ```
- **UI update**: Displays official Digital Health Passbook with animal photo, ear tag, age, registered owner, and chronological lifetime health timeline entries.

---

### 2.5. Animal Registration (`/farmer/animals/add`)
- **Frontend screen**: `AnimalRegisterPage.tsx` (`/farmer/animals/add`)
- **UI action**: Farmer inputs animal details (species, breed, gender, age, tag) and submits.
- **API endpoint**: `POST /api/v1/animals`
- **Controller**: [`AnimalController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalController.java)
- **Service**: [`AnimalService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalService.java)
- **Repositories**: [`AnimalRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalRepository.java), [`PassportTimelineRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/PassportTimelineRepository.java)
- **Database tables**: `animals`, `passport_timeline`
- **Response**: Newly created `Animal` entity (`id: "anm_..."`, `healthStatus: "healthy"`).
- **UI update**: Appends animal to store, creates passport registration entry, displays success alert, navigates back to animal directory.

---

### 2.6. Disease & Symptom Report Submission (`/farmer/report`)
- **Frontend screen**: `SymptomReportPage.tsx` (`/farmer/report`)
- **UI action**: Farmer selects animal, checks syndromic symptoms, enters observations, and clicks "Submit Emergency Report".
- **API endpoint**: `POST /api/v1/disease-reports`
- **Controller**: [`DiseaseReportController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/DiseaseReportController.java)
- **Service**: [`DiseaseReportService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/DiseaseReportService.java) (invokes [`DeterministicTriageEngine.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/triage/DeterministicTriageEngine.java))
- **Repositories**: [`DiseaseReportRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/DiseaseReportRepository.java), [`SurveillanceCaseRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/SurveillanceCaseRepository.java), [`AnimalRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalRepository.java), [`PassportTimelineRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/PassportTimelineRepository.java)
- **Database tables**: `disease_reports`, `surveillance_cases`, `animals` (updated to `healthStatus = 'sick'`), `passport_timeline`
- **Response**:
  ```json
  {
    "success": true,
    "message": "Emergency symptom report triaged successfully",
    "data": {
      "reportId": "rep_1789591234",
      "caseNumber": "CAS-4435",
      "status": "pending",
      "riskScore": 92,
      "riskLevel": "CRITICAL",
      "priority": "critical",
      "assignedDoctor": "Dr. Sunita Deshmukh",
      "aiSuggestion": {
        "riskScore": 92,
        "riskLevel": "CRITICAL",
        "priority": "critical",
        "zoonoticAlert": false,
        "suspectedConditions": [
          {
            "condition": "Suspected Foot and Mouth Disease (FMD)",
            "likelihood": "HIGH",
            "reason": "Vesicular lesions on tongue/mouth coupled with high pyrexia in cloven-hoofed ruminant"
          }
        ],
        "recommendedChecks": [
          "Inspect dental pad, tongue, and interdigital cleft for unruptured vesicles",
          "Check rectal temperature and assess heart rate for myocarditis risk",
          "Examine milk yield drop and check for teat lesions"
        ],
        "suggestedActions": [
          "Strict isolation of affected animal in dry, disinfected shed",
          "Apply 4% sodium carbonate or 2% potassium permanganate mouth wash",
          "Restrict all movement of cattle, manure, and milk from the premises",
          "Notify Local Veterinary Officer / LDO immediately"
        ]
      }
    }
  }
  ```
- **UI update**:
  - Replaces report form with the **Real-Time Clinical Triage Assessment Card**.
  - Displays Risk Score Gauge (`92/100`), `CRITICAL PRIORITY` badge.
  - Displays primary suspected condition: `🔬 Suspected Foot and Mouth Disease (FMD)` with rule-based diagnostic reasoning.
  - Displays clinical checks & immediate biosecurity actions.
  - Displays assigned doctor contact card with direct `tel:` call link.
  - Displays prominent notice: `⚠️ Rule-based triage evaluation only. Physical veterinary confirmation required before treatment.`

---

### 2.7. Surveillance Case Tracking Register (`/farmer/cases`)
- **Frontend screen**: `CaseListPage.tsx` (`/farmer/cases`)
- **UI action**: User views list of active and past surveillance cases.
- **API endpoint**: `GET /api/v1/cases`
- **Controller**: [`CaseController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseController.java)
- **Service**: [`CaseService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseService.java)
- **Repository**: [`SurveillanceCaseRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/SurveillanceCaseRepository.java)
- **Database table**: `surveillance_cases`
- **Response**: `List<SurveillanceCase>` filtered to caller's registered mobile number.
- **UI update**: Renders list of cases with case number badge, animal name, symptoms, date, status (`pending`, `under_review`, `resolved`), and clinical notes.

---


## 3. Veterinarian Module (`/vet`)

This section documents the verified production mappings connecting the Vet frontend screens to the Spring Boot REST API, `CaseWorkflowService` state machine, and PostgreSQL database tables (`surveillance_cases`, `clinical_examinations`, `treatments`, `lab_samples`, and `passport_timelines`).

---

### 3.1. Vet Authentication & Session Setup (`/login`)
- **Frontend screen**: `LoginPage.tsx` (`/login`)
- **UI action**: Doctor enters credentials (`9876543211` / `password123`, role: `vet`) or clicks "Quick Demo Vet".
- **API endpoint**: `POST /api/v1/auth/login`
- **Controller**: [`AuthController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/auth/AuthController.java)
- **Service**: [`AuthService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/auth/AuthService.java)
- **Repository**: [`UserRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/user/UserRepository.java)
- **Database table**: `users`
- **Response**:
  ```json
  {
    "success": true,
    "message": "Authentication successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiJ9...",
      "user": {
        "id": "e30e69d6-e263-47a6-bfbc-e009cf016db9",
        "name": "Dr. Sunita Deshmukh",
        "mobile": "9876543211",
        "role": "vet",
        "villagePincode": "Shirwal Dispensary",
        "registrationNo": "MVC-2018-0984"
      },
      "targetRoute": "/vet"
    }
  }
  ```
- **UI update**: Stores JWT token in `localStorage('pashu_jwt_token')`, sets authenticated session state in `useAuthStore`, redirects user to `/vet`.

---

### 3.2. Vet Dashboard & KPI Statistics (`/vet`)
- **Frontend screen**: `VetDashboard.tsx` (`/vet`)
- **UI action**: Component mounts $\rightarrow$ triggers `fetchVetData()` in `useVetStore`.
- **API endpoints**:
  1. `GET /api/v1/cases`
  2. `GET /api/v1/clinical-examinations`
  3. `GET /api/v1/treatments`
  4. `GET /api/v1/lab-samples`
- **Controllers**: [`CaseController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseController.java), [`VetOperationsController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/VetOperationsController.java)
- **Services**: [`CaseService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseService.java), [`VetOperationsService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/VetOperationsService.java)
- **Repositories**: [`SurveillanceCaseRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/SurveillanceCaseRepository.java), [`ClinicalExamRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/ClinicalExamRepository.java), [`TreatmentRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/TreatmentRepository.java), [`LabSampleRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/lab/LabSampleRepository.java)
- **Database tables**: `surveillance_cases`, `clinical_examinations`, `treatments`, `lab_samples`
- **UI update**: Computes and displays dynamic KPI tiles:
  - Total Cases, Pending Triage Cases, Under Review Cases, Resolved Cases.
  - Priority Triage Alert list highlighting urgent and critical cases.
  - Quick clinical action shortcuts (View Case Queue, New Examination, Route Plan).

---

### 3.3. Case Queue Management (`/vet/cases`)
- **Frontend screen**: `CaseQueuePage.tsx` (`/vet/cases`)
- **UI action**: Doctor filters by status (`all`, `pending`, `under_review`, `resolved`, `escalated`) or searches by case number, animal, farmer, or village.
- **API endpoint**: `GET /api/v1/cases`
- **Controller**: [`CaseController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseController.java)
- **Service**: [`CaseService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseService.java)
- **Repository**: [`SurveillanceCaseRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/SurveillanceCaseRepository.java)
- **Database table**: `surveillance_cases`
- **Response**: List of all `SurveillanceCase` records from PostgreSQL with full metadata.
- **UI update**: Lists cards with Case ID badge (`#CAS-1055`), priority badge, status badge (`pending` / `under_review` / `resolved`), animal type and breed, symptoms list, farmer contact, and "Open Case File" link.

---

### 3.4. Case Details & Clinical Triage Protocol (`/vet/cases/:id`)
- **Frontend screen**: `CaseDetailsPage.tsx` (`/vet/cases/:id`)
- **UI action**: Doctor inspects case history, AI/Rule-based triage evaluation, and changes case status.
- **API endpoints**:
  1. `GET /api/v1/cases/{id}`
  2. `PATCH /api/v1/cases/{id}/status`
- **Controller**: [`CaseController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseController.java)
- **Service**: [`CaseService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseService.java)
- **State Machine Validator**: [`CaseWorkflowService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseWorkflowService.java)
- **Database tables**: `surveillance_cases`, `animals`, `passport_timelines`
- **Request Body** (`PATCH /api/v1/cases/{id}/status`):
  ```json
  {
    "status": "under_review",
    "clinicalNotes": "Physical field visit initiated by Dr. Sunita Deshmukh."
  }
  ```
- **Response**: Updated `SurveillanceCase` entity with new status and updated audit trail.
- **UI update**: Updates status badge to `under_review`, displays confirmation toast, updates case queue counts, and enables clinical actions (Log Exam, Prescribe Tx, Collect Sample).

---

### 3.5. Field Clinical Examination (`/vet/examination`)
- **Frontend screen**: `ExaminationPage.tsx` (`/vet/examination`)
- **UI action**: Doctor selects patient case, enters vitals (temperature, weight, respiratory condition, mucous membrane, rumen motility, observations, clinical diagnosis), and clicks "Save Clinical Examination".
- **API endpoint**: `POST /api/v1/clinical-examinations`
- **Controller**: [`VetOperationsController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/VetOperationsController.java)
- **Service**: [`VetOperationsService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/VetOperationsService.java)
- **Repositories**: [`ClinicalExamRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/ClinicalExamRepository.java), [`SurveillanceCaseRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/SurveillanceCaseRepository.java), [`PassportTimelineRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/PassportTimelineRepository.java)
- **Database tables**: `clinical_examinations`, `surveillance_cases` (status auto-advanced to `under_review`), `passport_timelines`
- **Request Body**:
  ```json
  {
    "caseId": "CAS-1055",
    "animalId": "anm_4",
    "animalName": "Sonu (Osmanabadi goat)",
    "temperature": "103.2 °F",
    "weight": "28 kg",
    "respiratoryCondition": "Normal rhythmic (22/min)",
    "mucousMembrane": "Congested oral mucosa",
    "rumenMotility": "2 contractions / 2 min",
    "physicalObservations": "Papules and crusty nodular scabs around lips and muzzle.",
    "clinicalDiagnosis": "Contagious Ecthyma (Orf). Secondary bacterial dermatitis.",
    "vetName": "Dr. Sunita Deshmukh"
  }
  ```
- **Response**: HTTP 201 Created with saved `ClinicalExamination` object.
- **UI update**:
  - Displays success message.
  - Automatically advances case status in queue to `under_review`.
  - Appends new entry to animal's Health Passport timeline (`passport_timelines`) visible in the Farmer module.

---

### 3.6. Treatment & Prescription Protocol (`/vet/treatment`)
- **Frontend screen**: `TreatmentPage.tsx` (`/vet/treatment`)
- **UI action**: Doctor prescribes medicine, dosage, duration, frequency, instructions, and optional follow-up date, and clicks "Issue Prescription".
- **API endpoint**: `POST /api/v1/treatments`
- **Controller**: [`VetOperationsController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/VetOperationsController.java)
- **Service**: [`VetOperationsService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/VetOperationsService.java)
- **Repositories**: [`TreatmentRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/TreatmentRepository.java), [`PassportTimelineRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/PassportTimelineRepository.java)
- **Database tables**: `treatments`, `passport_timelines`
- **Request Body**:
  ```json
  {
    "caseId": "CAS-1055",
    "animalId": "anm_4",
    "animalName": "Sonu (Osmanabadi)",
    "medicineName": "Inj. Meloxicam (2 ml) + Topical Glycerine-Iodine",
    "dosage": "2 ml IM once daily + Topical application BD",
    "duration": "4 Days",
    "frequency": "Twice Daily (BD)",
    "instructions": "Isolate from flock. Wear gloves when applying oral topical antiseptic.",
    "followUpDate": "2026-09-22",
    "vetName": "Dr. Sunita Deshmukh"
  }
  ```
- **Response**: HTTP 201 Created with saved `Treatment` object.
- **UI update**:
  - Displays prescription confirmation message.
  - Adds treatment to recent treatment history.
  - Records active treatment event in the animal's Health Passport (`passport_timelines`).

---

### 3.7. Cold-Chain Diagnostic Sample Requisition (`/vet/samples`)
- **Frontend screen**: `SampleCollectionPage.tsx` (`/vet/samples`)
- **UI action**: Doctor selects case, sample type (`blood`, `serum`, `nasal_swab`, `oral_swab`, `tissue`, `milk`, `fecal`, `skin_scraping`), storage temperature, and destination lab, and clicks "Register Cold-Chain Sample".
- **API endpoint**: `POST /api/v1/lab-samples`
- **Controller**: [`VetOperationsController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/VetOperationsController.java)
- **Service**: [`VetOperationsService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vet/VetOperationsService.java)
- **Repositories**: [`LabSampleRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/lab/LabSampleRepository.java), [`PassportTimelineRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/PassportTimelineRepository.java)
- **Database tables**: `lab_samples`, `passport_timelines`
- **Request Body**:
  ```json
  {
    "caseId": "CAS-1055",
    "animalId": "anm_4",
    "animalName": "Sonu (Osmanabadi)",
    "sampleType": "skin_scraping",
    "collectedBy": "Dr. Sunita Deshmukh",
    "storageTemp": "4°C (Cold Chain Ice Pack)",
    "destinationLab": "Western Regional Disease Diagnostic Lab (WRDDL, Pune)",
    "notes": "Lesion crust swab for Parapox PCR confirmation."
  }
  ```
- **Response**: HTTP 201 Created with saved `LabSample` object (ID e.g. `SMP-0004`, status `collected`).
- **UI update**:
  - Displays requisition success message.
  - Generates verifiable QR barcode tracking card.
  - Records diagnostic custody event in `passport_timelines`.

---

### 3.8. Case Resolution & Animal Health Workflow Transition (`/vet/cases/:id`)
- **Frontend screen**: `CaseDetailsPage.tsx` (`/vet/cases/:id`)
- **UI action**: Doctor marks case resolved after completing treatment protocol.
- **API endpoint**: `PATCH /api/v1/cases/{id}/status`
- **Controller**: [`CaseController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseController.java)
- **Service**: [`CaseService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseService.java)
- **State Machine Validator**: [`CaseWorkflowService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseWorkflowService.java)
- **Repositories**: [`SurveillanceCaseRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/SurveillanceCaseRepository.java), [`AnimalRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/AnimalRepository.java), [`PassportTimelineRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/animal/PassportTimelineRepository.java)
- **Database tables**:
  - `surveillance_cases` (`status` updated to `'resolved'`)
  - `animals` (`health_status` automatically transitioned to `'recovered'`)
  - `passport_timelines` (creates `'Case Resolved'` event entry)
- **Request Body**:
  ```json
  {
    "status": "resolved",
    "clinicalNotes": "Lesions completely healed. Animal vitals normal. Full recovery verified."
  }
  ```
- **Response**: Updated `SurveillanceCase` object with status `resolved`.
- **UI update**:
  - Case badge transitions to green `resolved`.
  - Farmer's animal profile and dashboard immediately show the animal as `recovered` / `healthy`.
  - Complete audit timeline available across both Farmer and Vet modules.

---

## 4. Government Officer Module (`/officer`)

This section documents the actual, active production mappings between the Officer frontend screens and the Spring Boot backend + PostgreSQL database (running on port 5433).

---

### 4.1. Officer Login (`/login`)
- **Frontend screen**: `LoginPage.tsx` (`/login`)
- **UI action**: User logs in as District Officer (Vikram Shinde, Joint Director, `9876543212` / `password123`).
- **API endpoint**: `POST /api/v1/auth/login`
- **Controller**: [`AuthController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/auth/AuthController.java)
- **Database table**: `users`
- **Role Issued**: `ROLE_OFFICER`
- **RBAC**: Grants access to `/api/v1/officer/**`, `/api/v1/gis/**`, and write access to `/api/v1/advisories/**`.

---

### 4.2. Officer Dashboard (`/officer`)
- **Frontend screen**: `OfficerDashboard.tsx` (`/officer`)
- **UI action**: Component mounts $\rightarrow$ triggers `fetchOfficerData()`.
- **API endpoint**: `GET /api/v1/officer/dashboard-summary`
- **Controller**: [`OfficerDashboardController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/risk/OfficerDashboardController.java)
- **Service**: [`OfficerAnalyticsService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/risk/OfficerAnalyticsService.java)
- **Repositories**: [`SurveillanceCaseRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/SurveillanceCaseRepository.java), [`LabSampleRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/lab/LabSampleRepository.java), [`VaccinationRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/vaccination/VaccinationRepository.java)
- **Database tables**: `surveillance_cases`, `lab_samples`, `vaccination_records`
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "kpis": {
        "totalCases": 13,
        "activeCases": 12,
        "highRiskCases": 11,
        "resolvedCases": 1,
        "vaccinationCoveragePercent": 33.3,
        "pendingLabReports": 1
      },
      "districtStats": [
        { "district": "Satara", "total": 13, "active": 12, "resolved": 1, "escalated": 1 },
        { "district": "Pune", "total": 0, "active": 0, "resolved": 0, "escalated": 0 }
      ],
      "diseaseCategories": [
        { "category": "Foot and Mouth Disease (FMD)", "cases": 12, "fill": "#f43f5e" },
        { "category": "Lumpy Skin Disease (LSD)", "cases": 0, "fill": "#0ea5e9" }
      ],
      "diseaseTrends": [
        { "month": "Apr", "fmd": 8, "lumpySkin": 5, "ppr": 3, "bq": 1, "hs": 2 },
        { "month": "Sep", "fmd": 12, "lumpySkin": 0, "ppr": 2, "bq": 1, "hs": 2 }
      ]
    }
  }
  ```
- **UI update**: Renders top administrative KPI cards, disease category distribution chart, 6-month epidemiological trendline, and district case distribution bars.

---

### 4.3. GIS Risk Heatmap & Telemetry (`/officer/risk-map`)
- **Frontend screen**: `RiskMapPage.tsx` (`/officer/risk-map`)
- **UI action**: Mounts or switches filter between All, High, Medium, Low risk zones.
- **API endpoints**:
  1. `GET /api/v1/gis/risk-zones`
  2. `GET /api/v1/gis/case-markers`
- **Controller**: [`OfficerDashboardController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/risk/OfficerDashboardController.java)
- **Service**: [`OfficerAnalyticsService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/risk/OfficerAnalyticsService.java)
- **Explainable Hotspot Algorithm**:
  $$\text{RiskScore} = \min(100, \; (\text{activeCount} \times 10) + (\text{criticalCount} \times 25) + (\text{urgentCount} \times 15) + 0.3 \times \text{avgRisk})$$
  - $\ge 70 \implies$ `high` risk, Quarantine Status: `Active`, Ring Vaccination: `Ring Vaccination Active (5km)`, Containment Radius: `5.0 km`.
  - $40 \text{ to } 69 \implies$ `medium` risk, Quarantine Status: `Under Watch`, Ring Vaccination: `Targeted Buffer Immunization`, Containment Radius: `3.0 km`.
  - $< 40 \implies$ `low` risk, Quarantine Status: `Normal`, Ring Vaccination: `Routine Surveillance`, Containment Radius: `0.0 km`.
- **Response**:
  ```json
  [
    {
      "id": "satara",
      "district": "Satara",
      "riskLevel": "high",
      "riskScore": 100,
      "activeCasesCount": 12,
      "dominantDisease": "Foot and Mouth Disease",
      "hotspotVillages": ["Malkapur", "Shirwal"],
      "quarantineStatus": "Active",
      "ringVaccinationStatus": "Ring Vaccination Active (5km)",
      "latitude": 17.6805,
      "longitude": 74.0183,
      "containmentRadiusKm": 5.0
    }
  ]
  ```
- **UI update**: Renders interactive 34-district regional node matrix with pulse animations, WGS84 coordinate stream, and district risk cards with quarantine containment controls.

---

### 4.4. Surveillance Case Oversight (`/officer/cases`)
- **Frontend screen**: `CaseOversightPage.tsx` (`/officer/cases`)
- **UI action**: Officer inspects state-wide cases, filters by district/status, and clicks a case row to view detailed clinical and lab records.
- **API endpoint**: `GET /api/v1/cases`
- **Controller**: [`CaseController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/CaseController.java)
- **Database table**: `surveillance_cases`
- **Cross-Module Data**: Displays the exact cases filed by Farmers and treated by Vets with `assignedDoctor`, `priority`, `status`, `clinicalNotes`, `riskScore`, and coordinates.

---

### 4.5. Early Warning Alerts (`/officer/early-warning`)
- **Frontend screen**: `EarlyWarningPage.tsx` (`/officer/early-warning`)
- **UI action**: Mounts $\rightarrow$ queries dynamic early warning engine.
- **API endpoint**: `GET /api/v1/officer/early-warnings`
- **Controller**: [`OfficerDashboardController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/risk/OfficerDashboardController.java)
- **Service**: [`OfficerAnalyticsService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/risk/OfficerAnalyticsService.java)
- **Response**:
  ```json
  [
    {
      "id": "EWA-01",
      "title": "Outbreak Cluster Alert in Satara (Foot and Mouth Disease)",
      "district": "Satara",
      "date": "18 Sep 2026",
      "severity": "RED",
      "alertType": "High Disease Risk",
      "triggerCondition": "Dynamic Risk Score crossed threshold: 100/100 with 12 active cases.",
      "metricValue": "Risk Score: 100/100 (12 Active Cases)",
      "affectedSpecies": "Bovine & Small Ruminants in Malkapur, Shirwal",
      "pathogen": "Foot and Mouth Disease",
      "recommendation": "Enforce 5km containment perimeter, activate emergency ring-vaccination, and dispatch mobile veterinary dispensary teams.",
      "actionStatus": "Active"
    }
  ]
  ```
- **UI update**: Renders severity banners (RED / YELLOW / GREEN), trigger condition breakdown, and emergency action buttons.

---

### 4.6. Advisory Management (`/officer/advisories`)
- **Frontend screen**: `AdvisoryManagementPage.tsx` (`/officer/advisories`)
- **UI actions**:
  1. **Fetch advisories**: `GET /api/v1/advisories` (reads from PostgreSQL `advisories` table).
  2. **Publish advisory**: `POST /api/v1/advisories` (Officer/Admin only; Farmer blocked with HTTP 403).
     ```json
     {
       "title": "Urgent LSD Vector Abatement Order",
       "category": "Disease Outbreak",
       "district": "Satara",
       "severity": "urgent",
       "content": "Immediate fogging of dairy cattle sheds and biosecurity spray application required.",
       "issuedBy": "Vikram Shinde (Joint Director)"
     }
     ```
  3. **Toggle active status**: `PATCH /api/v1/advisories/{id}/toggle` (Officer/Admin only; toggles `active` between true/false).
- **Controller**: [`AdvisoryController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/advisory/AdvisoryController.java)
- **Repository**: [`AdvisoryRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/advisory/AdvisoryRepository.java)
- **Database table**: `advisories`
- **Cross-Module Sync**: Active advisories immediately appear on Farmer Dashboard (`/farmer`) and Vet Dashboard (`/vet`) under Community Bulletins! Inactive advisories are excluded from active broadcasts.


