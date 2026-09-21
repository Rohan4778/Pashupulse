# PashuPulse — Offline-First Reporting & Sync Gateway Audit

## Executive Summary
This document provides a comprehensive audit of the existing PashuPulse disease reporting pipeline across frontend, backend, security, triage engine, and PostgreSQL persistence layers. It identifies the exact integration points required to implement offline-first reporting and background synchronization without modifying or disrupting existing online reporting and deterministic triage workflows.

---

## 1. Current Online Report Flow

```mermaid
sequenceDiagram
    autonumber
    actor Farmer as Farmer (Mobile / Web)
    participant UI as SymptomReportPage.tsx
    participant Store as useFarmerStore.ts
    participant API as diseaseReportApi.ts
    participant Ctrl as DiseaseReportController.java
    participant Svc as DiseaseReportService.java
    participant Triage as DeterministicTriageEngine.java
    participant DB as PostgreSQL 18 (Port 5433)

    Farmer->>UI: Select Animal & Symptoms, Submit Form
    UI->>Store: submitSymptomReport(reportData)
    Store->>API: diseaseReportApi.submitReport(payload)
    API->>Ctrl: POST /api/v1/disease-reports (Bearer JWT)
    Ctrl->>Svc: submitReport(request)
    Svc->>DB: animalRepository.findById(request.getAnimalId())
    Svc->>Svc: Validate animal ownership (SecurityUtils.isFarmer)
    Svc->>Triage: evaluate(animalType, symptoms, description)
    Triage-->>Svc: TriageResultDto (Priority, RiskScore, SuspectedConditions)
    Svc->>DB: Save DiseaseReport (status: pending)
    Svc->>DB: Update Animal (healthStatus: sick)
    Svc->>DB: Save SurveillanceCase (status: pending, riskScore, triagePriority)
    Svc->>DB: Save PassportTimeline (event: symptom report filed)
    Svc-->>Ctrl: DiseaseReportResponseDto
    Ctrl-->>API: 201 Created (ApiResponse<DiseaseReportResponseDto>)
    API-->>Store: TriageResultDto & Case Number
    Store-->>UI: Update local state & render Triage Evaluation Screen
```

---

## 2. Existing API Endpoint & HTTP Contract

- **Endpoint**: `POST /api/v1/disease-reports`
- **Controller**: [`DiseaseReportController.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/DiseaseReportController.java#L21-L26)
- **Status Code**: `201 Created`
- **Security**: Authorized for `ROLE_FARMER`, `ROLE_VET`, `ROLE_OFFICER`, `ROLE_ADMIN` via `SecurityConfig.java`.
- **Query Endpoint**: `GET /api/v1/disease-reports` (Returns all reports for officers/vets, or filtered by farmerId for farmers).

---

## 3. Existing Request DTO

**Class**: [`SymptomReportRequest.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/SymptomReportRequest.java)
```java
public class SymptomReportRequest {
    @NotBlank(message = "Animal ID is required")
    private String animalId;

    @NotEmpty(message = "At least one symptom must be selected")
    private List<String> symptoms;

    @NotBlank(message = "Description is required")
    private String description;

    private String voiceNoteDuration;
    private String photoUrl;
    private Double latitude;
    private Double longitude;
}
```

---

## 4. Existing Response DTO

**Class**: [`DiseaseReportResponseDto.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/DiseaseReportResponseDto.java)
```java
public class DiseaseReportResponseDto {
    private String reportId;
    private String caseNumber;
    private String status;
    private int riskScore;
    private String riskLevel;
    private String priority;
    private String assignedDoctor;
    private TriageResultDto aiSuggestion;
}
```

---

## 5. Existing Triage Integration

- **Engine**: [`DeterministicTriageEngine.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/triage/DeterministicTriageEngine.java)
- **Execution Call**:
  ```java
  TriageResultDto triageResult = triageEngine.evaluate(
      animal.getType(),
      request.getSymptoms(),
      request.getDescription()
  );
  ```
- **Guarantees**:
  - Deterministic evaluation based on clinical symptom rules.
  - Generates `priority` (`critical`, `urgent`, `routine`).
  - Generates `riskScore` (0 to 100) and `riskLevel` (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`).
  - Identifies differential condition candidates (e.g., FMD, LSD, PPR, Anthrax, Bloat, Foot Rot).
  - Supplies recommended immediate physical checks and containment instructions.

---

## 6. Existing Surveillance Case Creation

When `submitReport()` runs in [`DiseaseReportService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/DiseaseReportService.java#L187-L214):
1. Generates unique case number: `"CAS-" + (1000 + random(9000))`.
2. Persists [`SurveillanceCase`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/cases/SurveillanceCase.java) entity into `surveillance_cases` table.
3. Automatically maps triage priority, risk score, and top suspected condition.
4. Assigned to veterinary doctor (`Dr. Sunita Deshmukh`) and district (`Satara`).
5. Directly populates the Vet Case Review Queue (`/api/v1/cases`) and Officer GIS Surveillance Map (`/api/v1/officer/dashboard`).

---

## 7. Authentication & Authorization Behavior

- **Authentication Method**: Stateless JWT Bearer Token in `Authorization: Bearer <token>` header.
- **Filter**: `JwtAuthenticationFilter.java` validates token signature and claims.
- **Principal Extraction**: User UUID string is stored as `Authentication.getPrincipal()`.
- **Role Authority**: Roles mapped as `ROLE_FARMER`, `ROLE_VET`, `ROLE_OFFICER`, `ROLE_ADMIN`.
- **Security Utility**: [`SecurityUtils.java`](file:///d:/Pashupulse/common/security/SecurityUtils.java) provides `getCurrentUserUuid()`, `isFarmer()`, `isVet()`, `isOfficer()`.

---

## 8. Animal Ownership & Security Validation Rules

In [`DiseaseReportService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/DiseaseReportService.java#L133-L144):
```java
if (SecurityUtils.isFarmer()) {
    Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
    if (currentUserId.isPresent()) {
        boolean matchesFarmerId = animal.getFarmerId() != null && animal.getFarmerId().equals(currentUserId.get());
        boolean matchesMobile = userRepository.findById(currentUserId.get())
                .map(u -> u.getMobile() != null && u.getMobile().equals(animal.getOwnerMobile()))
                .orElse(false);
        if (!matchesFarmerId && !matchesMobile) {
            throw new AccessDeniedException("You can only report symptoms for your own animals.");
        }
    }
}
```
- **Rule 1**: A farmer can **only** submit disease reports for animals registered to their UUID (`farmerId`) or matching their registered mobile number.
- **Rule 2**: If the animal does not exist in the database, `ResourceNotFoundException` is thrown.
- **Rule 3**: Officers and Vets can report on behalf of any animal.

---

## 9. Existing Database Schema

### Table: `disease_reports`
- `id` (VARCHAR(255), PRIMARY KEY)
- `case_number` (VARCHAR(255), UNIQUE)
- `animal_id` (VARCHAR(255), NOT NULL)
- `animal_name` (VARCHAR(255), NOT NULL)
- `animal_type` (VARCHAR(255), NOT NULL)
- `symptoms_text` (VARCHAR(255), NOT NULL)
- `description` (VARCHAR(1000), NOT NULL)
- `farmer_id` (UUID)
- `report_date` (DATE, NOT NULL)
- `status` (VARCHAR(255), NOT NULL)
- `assigned_vet_name`, `assigned_vet_mobile`, `vet_notes`
- `latitude`, `longitude`
- `photo_url`, `voice_note_duration`

### Constraints & Indexes:
- `disease_reports_pkey`: PRIMARY KEY (`id`)
- `uk967xc5jy8f7fnu0dg7ev9xadf`: UNIQUE (`case_number`)

---

## 10. Exact Integration Points for Offline Sync

### A. Database Layer
- Add column `client_report_id` (VARCHAR(64), UNIQUE) to `disease_reports`.
- Create unique index: `idx_disease_reports_client_report_id` on `disease_reports(client_report_id)`.
- Updates JPA entity [`DiseaseReport.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/DiseaseReport.java) and repository [`DiseaseReportRepository.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/DiseaseReportRepository.java).

### B. Backend Sync Gateway
- Create dedicated endpoint: `POST /api/v1/sync/disease-reports`.
- Request DTO: [`SyncDiseaseReportRequest.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/sync/SyncDiseaseReportRequest.java) containing `clientReportId` + symptom report payload.
- Response DTO: [`SyncReportResponseDto.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/sync/SyncReportResponseDto.java) with statuses:
  - `SYNCED`: Successfully processed, triaged, and persisted.
  - `ALREADY_EXISTS`: Idempotent duplicate detected; returns existing case details without re-executing triage or duplicating cases.
  - `REJECTED`: Validation failure, ownership violation, or non-existent animal.
- Service: [`SyncGatewayService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/sync/SyncGatewayService.java) delegates directly to [`DiseaseReportService.java`](file:///d:/Pashupulse/backend/src/main/java/org/pashupulse/modules/report/DiseaseReportService.java).

### C. Frontend Offline Infrastructure
1. **`OfflineReportStore.ts`**:
   - IndexedDB object store (`pashupulse-offline-db`, store: `offline_reports`).
   - Stores queued reports with stable client-generated UUID `clientReportId`.
   - Never stores passwords, tokens, or sensitive secrets.
2. **`ConnectivityService.ts`**:
   - Monitors `window.addEventListener('online'/'offline')`.
   - Performs periodic lightweight reachability checks against `GET /api/v1/health`.
   - Dispatches connectivity status changes.
3. **`SyncManager.ts`**:
   - Listens for connectivity restoration.
   - Iterates through `PENDING` reports sequentially.
   - Transmits to `POST /api/v1/sync/disease-reports` with exponential backoff (e.g., 2s, 4s, 8s up to 3 retries).
   - Marks reports as `SYNCED`, `ALREADY_EXISTS` (treated as synced), or `FAILED`.
4. **`SymptomReportPage.tsx`**:
   - Detects offline status or "Simulate Offline" toggle.
   - When offline: validates form locally, generates `clientReportId`, stores in IndexedDB, and displays "Report saved offline. It will sync automatically when connectivity returns."
   - Displays offline sync status badge and sync progress indicator.

