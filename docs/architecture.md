# PashuPulse — System Architecture Document
**Smart India Hackathon (SIH) — Animal Health Surveillance Platform**

---

## 1. Executive Summary

PashuPulse is an AI-assisted, GIS-enabled livestock health surveillance and decision-support platform engineered for early detection, prevention, and rapid containment of infectious animal epidemics (e.g., Foot & Mouth Disease, Lumpy Skin Disease, Peste des Petits Ruminants, Anthrax).

The platform bridges smallholder farmers, field paravets, village veterinarians, diagnostic laboratories, and district/state animal husbandry officers into a single coordinated surveillance ecosystem.

---

## 2. High-Level Architectural Pattern: Modular Monolith

To balance rapid hackathon prototyping with enterprise-grade modularity and future microservice decomposition, PashuPulse is architected as a **Modular Monolith** using **Spring Boot 3.3.x (Java 25 LTS)** and **PostgreSQL 16 + PostGIS**.

```
                           ┌────────────────────────────────────────┐
                           │      React 18 / TypeScript SPA         │
                           │   (PWA, Web, Multi-lingual UI)         │
                           └──────────────────┬─────────────────────┘
                                              │ REST / JSON (HTTPS)
                                              ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        Spring Boot Modular Monolith (Java 25)                          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  REST API Layer (Spring Web MVC, Jakarta Validation, OpenAPI 3 / Swagger Docs)         │
│  Security Layer (Spring Security 6, Stateless JWT Filter, Role-Based Access Control)  │
├────────────────────────────┬─────────────────────────────┬─────────────────────────────┤
│ Core Livestock Domain      │ Disease & Triage Domain     │ Surveillance & Spatial      │
│  ├── User & Auth Module    │  ├── Disease Report Module  │  ├── GIS & Spatial Module   │
│  ├── Farmer & Farm Module  │  ├── Rule Triage Engine     │  ├── Outbreak Clustering    │
│  ├── Animal & Herd Module  │  ├── Case Management        │  ├── District Risk Engine   │
│  └── Vaccination Module    │  ├── Veterinary Field Exam  │  ├── Advisories Module      │
│                            │  ├── Treatment & Rx Module  │  └── Officer Analytics      │
│                            │  └── Lab Sample & Diagnostics                             │
├────────────────────────────┴─────────────────────────────┴─────────────────────────────┤
│  Data Access Layer: Spring Data JPA, Hibernate 6, Hibernate Spatial (PostGIS)          │
└─────────────────────────────────────────────┬──────────────────────────────────────────┘
                                              │
                                              ▼
                          ┌──────────────────────────────────────┐
                          │       PostgreSQL 16 + PostGIS        │
                          │   Relational & Spatial Geometries    │
                          └──────────────────────────────────────┘
```

---

## 3. Module Boundaries & Responsibilities

| Module | Core Responsibility | Key Entities |
|---|---|---|
| `auth` & `user` | Identity, authentication, phone/email login, JWT token issuance, RBAC. | `User`, `Role`, `UserSession` |
| `farmer` & `farm` | Farmer landholdings, herd aggregates, location coordinates. | `FarmerProfile`, `Farm`, `Village` |
| `animal` | Individual animal passports, breed, species, RFID/ear-tag tracking. | `Animal`, `PassportTimelineEntry` |
| `disease-reports` | Farmer-initiated symptom filing, photo uploads, voice notes. | `DiseaseReport`, `ReportSymptom` |
| `triage` | Deterministic expert system assessing syndromic patterns, risk scores, and priority. | `TriageResult`, `TriageRule` |
| `cases` | Official epidemiological surveillance case lifecycle and triage audit. | `SurveillanceCase`, `CaseHistory` |
| `veterinary` | Clinical examinations, differential diagnoses, route planning, escalations. | `ClinicalExamination`, `Treatment`, `RouteStop`, `Escalation` |
| `laboratory` | Diagnostic sample custody, cold chain tracking, PCR/ELISA test results. | `LabSample`, `DiagnosticTestResult` |
| `vaccinations` | Preventive immunization drives, booster schedules, cold-chain batch numbers. | `VaccinationRecord`, `VaccineCampaign` |
| `risk` & `gis` | Spatio-temporal disease density, buffer containment zones, spatial queries. | `DistrictRiskZone`, `OutbreakCluster` |
| `advisories` | Broadcast biosecurity advisories, heat stress warnings, quarantine orders. | `Advisory`, `AuditLog` |

---

## 4. Cross-Cutting Concerns

### 4.1. Security & Identity Management
- **Stateless JWT Tokens**: Upon successful credentials/OTP verification, a signed HMAC-SHA256 JWT is returned containing subject (`userId`), role (`farmer`, `vet`, `officer`), and district/jurisdiction claims.
- **RBAC**: `@PreAuthorize("hasRole('FARMER')")`, `@PreAuthorize("hasRole('VET')")`, etc., enforce least-privilege API access.
- **Data Isolation**: Farmers can only read/mutate their own animals and reports; veterinarians can access cases in their assigned taluka/district; officers have jurisdiction-wide oversight.

### 4.2. Spatial Data & PostGIS Integration
- Geographical locations are stored using PostGIS `geometry(Point, 4326)` (WGS 84 coordinate reference system).
- Containment zones use PostGIS spatial buffers `ST_DWithin(geom, targetGeom, radiusMeters)` to find all farms within a 5 km or 10 km ring vaccination zone.
- Hotspot detection queries calculate point density (`ST_ClusterDBSCAN`) across temporal report windows (e.g., past 72 hours).

### 4.3. Exception & Error Handling
- Standardized RFC 7807 problem details / uniform API envelope:
  ```json
  {
    "success": false,
    "timestamp": "2026-09-17T03:30:00Z",
    "error": {
      "code": "RESOURCE_NOT_FOUND",
      "message": "Animal with tag ID IN-MH-847291 does not exist",
      "details": []
    }
  }
  ```

---

## 5. Future AI, ML & Omnichannel Extension Points

1. **ML-Based Spatial Risk Prediction**:
   - The modular design defines a clean interface `RiskPredictionService` that currently uses rule-based multi-criteria spatial scoring (case density + biosecurity score + vaccination gap). A future Python microservice running Random Forest / GNNs can plug into this interface via gRPC or Kafka.
2. **IVR / Voice Gateway Integration**:
   - Telephony providers (e.g., Twilio, Exotel) will call `/api/v1/disease-reports/ivr` with speech-to-text transcripts, directly feeding into the existing triage engine.
3. **Generative AI / RAG Advisory Engine**:
   - The `AISuggestion` DTO and `TriageResult` entities are decoupled from UI presentation, allowing local LLMs (Ollama / Gemini API) to inject farmer-friendly regional language summaries based on approved veterinary SOPs.

