# PashuPulse — IVR Voice Reporting & SMS Fallback Audit (Phase 1)

## Executive Summary

PashuPulse serves smallholder farmers in rural India, where low-cost feature phones and intermittent 2G/3G connectivity are prevalent. While the web/mobile app and the Offline-First Sync Gateway provide robust data entry for smartphone users, an **IVR (Interactive Voice Response) voice hotline and structured SMS fallback channel** are essential for universal accessibility.

This audit evaluates the current reporting architecture, identifies reusable backend engines, defines caller authentication and animal ownership controls, and establishes provider-neutral contracts for simulated IVR and SMS channels that converge into the single authoritative `DiseaseReportService` $\rightarrow$ `DeterministicTriageEngine` $\rightarrow$ `SurveillanceCase` pipeline.

---

## 1. Current Reporting Workflow & Convergence Architecture

Existing data entry flows into PashuPulse:
1. **Online Web/Mobile Portal**:
   - `Farmer` fills form in `SymptomReportPage.tsx`.
   - Calls `POST /api/v1/disease-reports` (`DiseaseReportController`).
   - Executes `DiseaseReportService.submitReport()`.
2. **Offline-First Sync Gateway**:
   - Farmer fills form offline; saved into IndexedDB (`pashupulse-offline-db`).
   - On reconnection, `SyncManager` calls `POST /api/v1/sync/disease-reports` with client-generated UUID `clientReportId`.
   - `SyncGatewayService` verifies idempotency and ownership, then delegates to `DiseaseReportService.submitReport()`.

### The Convergence Invariant
All reporting channels **MUST converge** into `DiseaseReportService`:
```
   [ Web / Mobile UI ]      ──┐
   [ Offline Sync Gateway ]  ──┼──> DiseaseReportService ──> DeterministicTriageEngine ──> SurveillanceCase
   [ IVR Voice Gateway ]     ──┤                                                          │
   [ SMS Fallback Gateway ]  ──┘                                                          ▼
                                                                                   PostgreSQL 18 (5433)
                                                                                          │
                                                                           ┌──────────────┴──────────────┐
                                                                           ▼                             ▼
                                                                    Vet Case Queue              Officer Dashboard
```
**CRITICAL RULE**: No channel may implement a shadow triage engine or insert disease reports directly into the database without running through `DiseaseReportService`.

---

## 2. Reusable Authoritative Services & Components

| Component | Location | Role in IVR / SMS Integration |
|:---|:---|:---|
| **`DiseaseReportService`** | `org.pashupulse.modules.report` | The single authoritative entry point for symptom evaluation, report persistence, case generation, and animal health status update. |
| **`DeterministicTriageEngine`** | `org.pashupulse.modules.triage` | Rule-based clinical triage engine calculating `riskScore` (0–100), `priority` (`routine`, `urgent`, `critical`), and suspect conditions (FMD, LSD, PPR, Orf, Anthrax, BQ, HS). |
| **`AnimalRepository`** | `org.pashupulse.modules.animal` | Enables querying animals owned by a caller phone (`findByOwnerMobile`) or tag ID (`findByTagId`). |
| **`UserRepository`** | `org.pashupulse.modules.user` | Validates caller mobile against registered user accounts (`findByMobile`). |
| **`SurveillanceCaseRepository`** | `org.pashupulse.modules.cases` | Queries existing cases for status lookup (e.g., IVR Main Menu Option 2: Check Existing Case Status). |
| **Idempotency Index** | `disease_reports(client_report_id)` | Partial unique index `idx_disease_reports_client_report_id` prevents duplicate case creation on repeated webhooks or network retries. |

---

## 3. Caller Authentication & Security Model

In standard web/mobile sessions, JWT tokens authenticate the user. In telecom/IVR environments:
1. **Caller ID (`callerPhone`)**:
   - Telecom-provided CLI (Calling Line Identification) identifies the incoming phone number.
   - For security, the IVR Gateway maps `callerPhone` to a registered `User` where `role = FARMER`.
   - If the caller phone is not registered, the IVR system prompts: *"Your phone number is not registered. Please register with your village Veterinary Officer or Panchayat."*
2. **Deterministic Demo Context**:
   - For simulator and evaluation purposes, the user can select an existing demo farmer (e.g., Ramesh Patil `9876543210` or Santosh Jadhav `9876543220`), which populates the active session context.
3. **Animal Ownership Validation**:
   - The IVR menu dynamically queries `AnimalRepository.findByOwnerMobile(callerPhone)`.
   - The user selects animals via sequential digits ($1, 2, 3\dots$) mapped strictly to their own livestock.
   - Cross-farmer animal leakage is strictly prevented.

---

## 4. Required IVR Input & State Flow

```
[ INCOMING CALL ]
       │
       ▼
 [ LANGUAGE SELECTION ] ─── 1: Marathi (mr) | 2: Hindi (hi) | 3: English (en)
       │
       ▼
    [ MAIN MENU ]
       ├─ 1: Report Livestock Symptoms ───────┐
       ├─ 2: Check Existing Case Status ──────┼─> Query recent case by phone
       ├─ 3: Emergency Veterinary Assistance ─┼─> Immediate priority routing
       └─ 4: Exit / End Call
       │
       ▼ (Option 1 Selected)
[ ANIMAL SELECTION ] ──── 1: Cow (Gauri) | 2: Buffalo (Laxmi) | 3: Goat (Sonu)
       │
       ▼
[ SYMPTOM SELECTION ] ─── 1: Fever | 2: Skin Nodules | 3: Mouth Blisters | 4: Limping | 5: Loss of Appetite | 6: Cough
       │
       ▼
 [ CONFIRMATION ] ─────── 1: Confirm & Submit | 2: Cancel / Start Over
       │
       ▼
  [ SUBMISSION ] ──────── Calls DiseaseReportService.submitReport()
       │
       ▼
 [ CASE RECEIPT ] ─────── "Report received. Case number CAS-XXXX generated. Priority: Urgent. Doctor notified."
       │
       ▼
  [ END CALL ]
```

---

## 5. Provider Abstraction & Webhook Contract

### IVR Provider Interface (`IVRProvider`)
Conceptual contract decoupled from any specific telecom vendor:
```java
public interface IVRProvider {
    IVRCallSession initiateCall(String callerPhone);
    IVRPrompt playPrompt(String callId, String promptText, List<String> validInputs);
    IVRCallResult processInput(String callId, String dtmfDigit);
    void terminateCall(String callId);
}
```

### Provider-Neutral IVR Webhook Contract (`POST /api/v1/ivr/webhook`)
```json
{
  "provider": "LOCAL_MOCK",
  "callId": "ivr-call-84729104",
  "callerPhone": "9876543210",
  "event": "DTMF_INPUT",
  "input": "1",
  "sessionId": "sess_84729104"
}
```
Translation Layer: `IvrWebhookTranslator` adapts vendor-specific events (Exotel, Twilio, etc.) into unified internal IVR events.

---

## 6. SMS Fallback Design

For areas without reliable voice IVR or data, farmers can transmit structured SMS codes to a dedicated virtual number (e.g., shortcode `56161` or local virtual number).

### Structured SMS Grammar
```
REPORT <ANIMAL_ID_OR_TAG> <SYMPTOM_CODE_1> [SYMPTOM_CODE_2...]
```
Examples:
- `REPORT anm_1 FEVER SKIN`
- `REPORT IN-MH-847291 FEVER NOT_EATING`
- `STATUS CAS-1055`
- `HELP`

### Provider-Neutral SMS Webhook Contract (`POST /api/v1/sms/webhook`)
```json
{
  "provider": "LOCAL_MOCK",
  "messageId": "msg-9920184",
  "senderPhone": "9876543210",
  "messageText": "REPORT anm_1 FEVER SKIN",
  "timestamp": "2026-09-18T18:00:00Z"
}
```

### SMS Processing Rules
1. Extract sender phone $\rightarrow$ look up farmer in `UserRepository`.
2. Extract animal reference $\rightarrow$ look up animal in `AnimalRepository` and verify ownership.
3. Extract symptom codes $\rightarrow$ validate against canonical symptom dictionary (`fever`, `skinProblem`, `notEating`, `mouthUlcer`, `limping`, `diarrhea`, `cough`).
4. Generate stable idempotency key: `clientReportId = "sms-" + messageId`.
5. Invoke `DiseaseReportService.submitReport()`.
6. Dispatch confirmation SMS via `SmsProvider.sendSms(senderPhone, message)`:
   *"PashuPulse: Report received for Gauri. Case #CAS-9102 generated. Priority: URGENT. Dr. Sunita Deshmukh assigned."*

---

## 7. Server-Side Idempotency & Duplicate Protection

1. **IVR Channel**:
   - `clientReportId = "ivr-" + callId` (or `sessionId`).
   - If network or provider re-delivers the confirmation event, `reportRepository.findByClientReportId(clientReportId)` intercepts the request and returns the existing case without running triage or re-inserting records.
2. **SMS Channel**:
   - `clientReportId = "sms-" + messageId`.
   - Repeated delivery returns `ALREADY_EXISTS` with identical SMS confirmation text.

---

## 8. Summary of Integration Points

| Integration Area | Affected Code / Class | Strategy |
|:---|:---|:---|
| **Domain Package** | `org.pashupulse.modules.ivr` | New package containing `IVRSession`, `IVRState`, `IVRProvider`, `LocalMockIVRProvider`, `IVRPromptService`, `IVRGatewayService`, `IVRController`. |
| **SMS Package** | `org.pashupulse.modules.sms` | New package containing `SmsProvider`, `LocalMockSmsProvider`, `SmsGatewayService`, `SmsController`. |
| **Security Configuration** | `SecurityConfig.java` | Permit `/api/v1/ivr/**` and `/api/v1/sms/**` for local webhook simulation and authenticated farmer access. |
| **Frontend Route** | `AppRoutes.tsx` | Register `/ivr-simulator` route. |
| **Frontend UI** | `IvrSimulatorPage.tsx` | Realistic phone dialpad, audio prompt display, language selector, and real-time backend state synchronization. |

