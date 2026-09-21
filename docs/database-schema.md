# PashuPulse — Normalized PostgreSQL + PostGIS Database Design

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ FARMER_PROFILES : "has"
    USERS ||--o{ VET_PROFILES : "has"
    USERS ||--o{ OFFICER_PROFILES : "has"
    USERS ||--o{ AUDIT_LOGS : "generates"

    FARMER_PROFILES ||--o{ FARMS : "owns"
    FARMS ||--o{ ANIMALS : "houses"
    ANIMALS ||--o{ PASSPORT_TIMELINES : "tracks"
    ANIMALS ||--o{ VACCINATION_RECORDS : "receives"
    ANIMALS ||--o{ DISEASE_REPORTS : "reports"

    DISEASE_REPORTS ||--|| TRIAGE_RESULTS : "produces"
    DISEASE_REPORTS ||--o| SURVEILLANCE_CASES : "initiates"

    SURVEILLANCE_CASES ||--o{ CLINICAL_EXAMINATIONS : "examines"
    SURVEILLANCE_CASES ||--o{ TREATMENTS : "prescribes"
    SURVEILLANCE_CASES ||--o{ LAB_SAMPLES : "collects"
    SURVEILLANCE_CASES ||--o{ ESCALATIONS : "escalates"

    LAB_SAMPLES ||--o{ LAB_RESULTS : "yields"

    DISTRICTS ||--o{ FARMS : "contains"
    DISTRICTS ||--o{ DISTRICT_RISK_ZONES : "monitors"
    DISTRICTS ||--o{ OUTBREAK_CLUSTERS : "locates"
    DISTRICTS ||--o{ ADVISORIES : "targets"
```

---

## 2. Table-by-Table Schema Definitions

### 2.1. Identity & Role Management

#### `users`
Core user credentials, authentication identities, and global attributes.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Unique identifier (UUIDv4) |
| `name` | `VARCHAR(150)` | `NOT NULL` | Full legal name |
| `mobile` | `VARCHAR(15)` | `UNIQUE, NOT NULL` | Verified 10-digit mobile number |
| `email` | `VARCHAR(150)` | `UNIQUE` | Optional email address |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | BCrypt/Argon2 encrypted password |
| `role` | `VARCHAR(30)` | `NOT NULL` | `ROLE_FARMER`, `ROLE_VET`, `ROLE_OFFICER`, `ROLE_PARAVET`, `ROLE_ADMIN` |
| `preferred_language` | `VARCHAR(10)` | `DEFAULT 'en'` | UI language (`en`, `mr`, `hi`) |
| `is_active` | `BOOLEAN` | `DEFAULT TRUE` | Account status |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Record last update timestamp |

*Indexes:*
- `idx_users_mobile` on `(mobile)`
- `idx_users_role` on `(role)`

---

#### `farmer_profiles`
Farmer-specific operational metadata.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Profile identifier |
| `user_id` | `UUID` | `NOT NULL, FK -> users(id)` | Foreign key to `users` |
| `village_name` | `VARCHAR(100)` | `NOT NULL` | Village / settlement name |
| `taluka_name` | `VARCHAR(100)` | `NOT NULL` | Taluka / Block name |
| `district_name` | `VARCHAR(100)` | `NOT NULL` | District name (e.g., Satara, Pune) |
| `pincode` | `VARCHAR(10)` | `NOT NULL` | Postal code |
| `livestock_count_text` | `VARCHAR(100)` | `NULL` | Farmer declared herd summary |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Creation timestamp |

---

#### `vet_profiles`
Veterinarian and para-vet credentials and administrative jurisdiction.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Profile identifier |
| `user_id` | `UUID` | `NOT NULL, FK -> users(id)` | Foreign key to `users` |
| `registration_number`| `VARCHAR(60)` | `UNIQUE, NOT NULL` | State Veterinary Council registration number |
| `designation` | `VARCHAR(100)` | `NOT NULL` | Livestock Development Officer (LDO), Para-vet, etc. |
| `assigned_district` | `VARCHAR(100)` | `NOT NULL` | Primary district |
| `assigned_taluka` | `VARCHAR(100)` | `NOT NULL` | Taluka jurisdiction |
| `headquarter_dispensary`| `VARCHAR(150)` | `NOT NULL` | Assigned Government Veterinary Dispensary |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Creation timestamp |

---

### 2.2. Livestock & Farm Hierarchy

#### `farms`
Spatial unit representing the physical premises where livestock are sheltered.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Farm identifier |
| `farmer_id` | `UUID` | `NOT NULL, FK -> farmer_profiles(id)` | Farm owner |
| `farm_name` | `VARCHAR(150)` | `NOT NULL` | Farm / Shed name |
| `location` | `geometry(Point, 4326)` | `NOT NULL` | WGS84 GIS coordinates (Latitude, Longitude) |
| `village` | `VARCHAR(100)` | `NOT NULL` | Village |
| `taluka` | `VARCHAR(100)` | `NOT NULL` | Taluka |
| `district` | `VARCHAR(100)` | `NOT NULL` | District |
| `biosecurity_score` | `INT` | `CHECK (0 <= score <= 100)` | Latest assessed biosecurity score |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Creation timestamp |

*Spatial Index:*
- `CREATE INDEX idx_farms_location ON farms USING GIST (location);`

---

#### `animals`
Individual animal health passports and identification.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Animal identifier |
| `farm_id` | `UUID` | `NOT NULL, FK -> farms(id)` | Farm where animal is housed |
| `tag_id` | `VARCHAR(50)` | `UNIQUE` | 12-digit INAPH ear-tag / RFID bar-code |
| `name` | `VARCHAR(100)` | `NOT NULL` | Common name (e.g. Gauri, Laxmi) |
| `species` | `VARCHAR(30)` | `NOT NULL` | `cow`, `buffalo`, `goat`, `sheep`, `poultry`, `other` |
| `category` | `VARCHAR(50)` | `NULL` | Horse, Camel, Pig, etc. when species is `other` |
| `custom_name` | `VARCHAR(100)` | `NULL` | Custom descriptor |
| `breed` | `VARCHAR(100)` | `NOT NULL` | Gir, Murrah, Osmanabadi, Khillari, etc. |
| `gender` | `VARCHAR(10)` | `NOT NULL` | `MALE` or `FEMALE` |
| `age_text` | `VARCHAR(50)` | `NOT NULL` | Age descriptor (e.g., "4 Years") |
| `photo_url` | `VARCHAR(500)` | `NOT NULL` | Cloud storage or local asset URI |
| `health_status` | `VARCHAR(30)` | `NOT NULL` | `healthy`, `sick`, `under_observation`, `recovered` |
| `registered_date`| `DATE` | `NOT NULL` | Date of registration |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Timestamp |

---

#### `passport_timelines`
Complete immutable health record audit trail for each animal.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Timeline event identifier |
| `animal_id` | `UUID` | `NOT NULL, FK -> animals(id)` | Associated animal |
| `event_date` | `DATE` | `NOT NULL` | Date event took place |
| `title` | `VARCHAR(150)` | `NOT NULL` | Event title |
| `event_type` | `VARCHAR(30)` | `NOT NULL` | `registration`, `symptom`, `vaccination`, `treatment` |
| `description` | `TEXT` | `NOT NULL` | Clinical or administrative narrative |
| `actor` | `VARCHAR(150)` | `NOT NULL` | Name of actor (Farmer, Doctor, Staff) |
| `status_badge` | `VARCHAR(50)` | `NULL` | UI pill badge |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Creation timestamp |

---

### 2.3. Syndromic Reporting & Deterministic Triage

#### `disease_reports`
Primary incoming syndromic alerts filed by farmers, paravets, or IVR.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Report identifier |
| `case_number` | `VARCHAR(20)` | `UNIQUE, NOT NULL` | Public identifier (e.g. `CAS-1055`) |
| `animal_id` | `UUID` | `NOT NULL, FK -> animals(id)` | Affected animal |
| `farmer_id` | `UUID` | `NOT NULL, FK -> users(id)` | Submitting user |
| `symptoms_json` | `JSONB` | `NOT NULL` | Array of reported symptom codes |
| `description` | `TEXT` | `NOT NULL` | Description of animal distress |
| `location` | `geometry(Point, 4326)` | `NOT NULL` | Incident coordinates |
| `photo_urls_json` | `JSONB` | `NULL` | Array of uploaded evidence images |
| `voice_note_url` | `VARCHAR(500)` | `NULL` | Stored voice message audio URI |
| `voice_duration` | `VARCHAR(20)` | `NULL` | Duration descriptor (e.g., "0:14") |
| `status` | `VARCHAR(30)` | `NOT NULL` | `REPORTED`, `TRIAGED`, `ASSIGNED`, `RESOLVED` |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Filing timestamp |

*Spatial Index:*
- `CREATE INDEX idx_disease_reports_location ON disease_reports USING GIST (location);`

---

#### `triage_results`
Deterministic rule engine output explaining risk, priority, and suspected conditions.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Triage record ID |
| `report_id` | `UUID` | `UNIQUE, NOT NULL, FK -> disease_reports(id)` | Associated disease report |
| `risk_score` | `INT` | `CHECK (0 <= score <= 100)` | Calculated risk score |
| `risk_level` | `VARCHAR(20)` | `NOT NULL` | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| `priority` | `VARCHAR(20)` | `NOT NULL` | `routine`, `urgent`, `critical` |
| `suspected_conditions_json` | `JSONB` | `NOT NULL` | Top matches with likelihood & reasons |
| `recommended_checks_json` | `JSONB` | `NOT NULL` | Clinical checklist for visiting vet |
| `suggested_actions_json` | `JSONB` | `NOT NULL` | First-aid & containment steps |
| `zoonotic_warning` | `TEXT` | `NULL` | Explicit public health warning if pathogen spreads to humans |
| `triage_timestamp` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Execution timestamp |

---

### 2.4. Surveillance Cases & Veterinary Clinical Workflow

#### `surveillance_cases`
The central epidemiological entity coordinating investigation, diagnostics, and resolution.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Internal ID |
| `case_number` | `VARCHAR(20)` | `UNIQUE, NOT NULL` | e.g., `CAS-1055` |
| `disease_report_id`| `UUID` | `NOT NULL, FK -> disease_reports(id)` | Initial trigger report |
| `animal_id` | `UUID` | `NOT NULL, FK -> animals(id)` | Patient animal |
| `assigned_vet_id`| `UUID` | `NULL, FK -> users(id)` | Assigned veterinarian |
| `status` | `VARCHAR(30)` | `NOT NULL` | `REPORTED`, `UNDER_REVIEW`, `RESOLVED`, `ESCALATED` |
| `priority` | `VARCHAR(20)` | `NOT NULL` | `routine`, `urgent`, `critical` |
| `provisional_diagnosis` | `VARCHAR(200)` | `NULL` | Field veterinarian suspected diagnosis |
| `confirmed_disease` | `VARCHAR(200)` | `NULL` | Confirmed post-lab diagnosis |
| `resolution_notes`| `TEXT` | `NULL` | Final outcome and closure documentation |
| `resolved_at` | `TIMESTAMPTZ` | `NULL` | Timestamp of case resolution |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Timestamp |

---

#### `clinical_examinations`
Objective physical vitals recorded during on-site farm visits.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Examination record ID |
| `case_id` | `UUID` | `NOT NULL, FK -> surveillance_cases(id)` | Associated case |
| `vet_id` | `UUID` | `NOT NULL, FK -> users(id)` | Examining veterinarian |
| `exam_code` | `VARCHAR(30)` | `UNIQUE, NOT NULL` | e.g., `EXM-401` |
| `temperature_f` | `NUMERIC(4,1)`| `NOT NULL` | Rectal temperature in °F (e.g. 103.4) |
| `weight_kg` | `NUMERIC(5,1)`| `NOT NULL` | Body weight in kg |
| `respiratory_condition`| `VARCHAR(100)`| `NOT NULL` | e.g. "Rapid", "Labored", "Normal" |
| `mucous_membrane` | `VARCHAR(100)`| `NOT NULL` | e.g. "Pink & Moist", "Congested" |
| `rumen_motility` | `VARCHAR(100)`| `NULL` | e.g. "2 contractions / 2 min" |
| `physical_observations`| `TEXT` | `NOT NULL` | Lesion, posture, discharge observations |
| `clinical_diagnosis`| `VARCHAR(250)`| `NOT NULL` | Vet provisional assessment |
| `examination_date` | `DATE` | `NOT NULL` | Date of physical visit |

---

#### `treatments`
Prescribed therapies, antimicrobials, anti-inflammatories, and dressing instructions.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Treatment record ID |
| `case_id` | `UUID` | `NOT NULL, FK -> surveillance_cases(id)` | Associated case |
| `vet_id` | `UUID` | `NOT NULL, FK -> users(id)` | Prescribing veterinarian |
| `treatment_code` | `VARCHAR(30)` | `UNIQUE, NOT NULL` | e.g., `TX-520` |
| `medicine_name` | `VARCHAR(150)` | `NOT NULL` | Drug active pharmaceutical ingredient / brand |
| `dosage` | `VARCHAR(50)` | `NOT NULL` | e.g., "15 ml" |
| `frequency` | `VARCHAR(50)` | `NOT NULL` | e.g., "Twice daily (BD)" |
| `duration` | `VARCHAR(50)` | `NOT NULL` | e.g., "3 days" |
| `instructions` | `TEXT` | `NOT NULL` | Instructions for farmer |
| `follow_up_date` | `DATE` | `NULL` | Scheduled re-examination |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Creation timestamp |

---

#### `lab_samples`
Biological specimen custody, cold-chain assurance, and laboratory routing.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Sample identifier |
| `sample_code` | `VARCHAR(30)` | `UNIQUE, NOT NULL` | e.g., `SMP-0001` |
| `case_id` | `UUID` | `NOT NULL, FK -> surveillance_cases(id)` | Case |
| `sample_type` | `VARCHAR(50)` | `NOT NULL` | `blood`, `serum`, `nasal_swab`, `oral_swab`, `tissue`, `milk`, `fecal`, `skin_scraping` |
| `collected_by` | `VARCHAR(150)` | `NOT NULL` | Field doctor name |
| `collection_date`| `TIMESTAMPTZ` | `NOT NULL` | Collection timestamp |
| `storage_temperature`| `VARCHAR(50)` | `NOT NULL` | e.g., "4°C (Cold Chain)" |
| `destination_lab`| `VARCHAR(150)` | `NOT NULL` | e.g., "Disease Investigation Section (DIS), Pune" |
| `status` | `VARCHAR(30)` | `NOT NULL` | `collected`, `in_transit`, `analyzing`, `completed` |
| `result_summary` | `TEXT` | `NULL` | Diagnostic finding |
| `qr_code_url` | `VARCHAR(500)` | `NULL` | Barcode URI |

---

### 2.5. Prevention, Spatial Risk & Analytics

#### `vaccination_records`
Immunization records, herd coverage, and batch lot tracking.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Record ID |
| `animal_id` | `UUID` | `NOT NULL, FK -> animals(id)` | Vaccinated animal |
| `vaccine_name` | `VARCHAR(100)` | `NOT NULL` | e.g., "Raksha Ovac (FMD)" |
| `disease_target` | `VARCHAR(100)` | `NOT NULL` | Target pathogen (FMD, LSD, PPR, HS, BQ) |
| `due_date` | `DATE` | `NOT NULL` | Scheduled due date |
| `completed_date` | `DATE` | `NULL` | Administration date |
| `status` | `VARCHAR(20)` | `NOT NULL` | `upcoming`, `completed`, `missed` |
| `batch_number` | `VARCHAR(50)` | `NULL` | Manufacturing batch identifier |
| `dispensary_name`| `VARCHAR(150)` | `NULL` | Administering facility |
| `assigned_vet` | `VARCHAR(150)` | `NOT NULL` | Doctor in charge |

---

#### `district_risk_zones`
Calculated spatio-temporal disease risk rating for each administrative district.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `VARCHAR(50)` | `PRIMARY KEY` | e.g. `satara`, `pune` |
| `district_name` | `VARCHAR(100)` | `NOT NULL` | e.g. Satara |
| `risk_level` | `VARCHAR(20)` | `NOT NULL` | `low`, `medium`, `high` |
| `risk_score` | `INT` | `CHECK (0 <= score <= 100)` | Numerical index |
| `active_cases_count`| `INT` | `DEFAULT 0` | Active open cases |
| `dominant_disease`| `VARCHAR(100)` | `NOT NULL` | Leading pathogen |
| `hotspot_villages_json`| `JSONB` | `NOT NULL` | Cluster of active village coordinates |
| `quarantine_status`| `VARCHAR(30)` | `NOT NULL` | `Active`, `Under Watch`, `Normal` |
| `ring_vaccination_status`| `VARCHAR(100)`| `NOT NULL` | Operational containment status |
| `last_updated` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Update timestamp |

---

#### `advisories`
Official animal husbandry notices, warnings, and biosecurity advisories.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Advisory ID |
| `advisory_code` | `VARCHAR(30)` | `UNIQUE, NOT NULL` | e.g. `ADV-104` |
| `title` | `VARCHAR(200)` | `NOT NULL` | Advisory title |
| `category` | `VARCHAR(50)` | `NOT NULL` | `Seasonal Care`, `Epidemic Warning`, `Vaccination Drive`, `Best Practice` |
| `severity` | `VARCHAR(20)` | `NOT NULL` | `urgent`, `high`, `normal`, `info` |
| `district` | `VARCHAR(100)` | `DEFAULT 'All Districts'` | Target district |
| `summary` | `TEXT` | `NOT NULL` | Plain language overview |
| `guidance_json` | `JSONB` | `NOT NULL` | Actionable checklist items |
| `action_tips_json`| `JSONB` | `NOT NULL` | Bulleted best-practice tips |
| `source` | `VARCHAR(150)` | `NOT NULL` | Issuing authority |
| `active` | `BOOLEAN` | `DEFAULT TRUE` | Active broadcast toggle |
| `published_date` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Publication timestamp |

