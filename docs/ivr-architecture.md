# PashuPulse — IVR Voice Reporting & SMS Fallback Architecture

## Overview

PashuPulse's IVR (Interactive Voice Response) and Structured SMS Fallback architecture enables livestock health surveillance in rural, low-connectivity regions where farmers rely on basic 2G feature phones.

### Architectural Statement & Scope
> [!NOTE]
> **Current Operational Status**:
> - **CURRENT**: IVR-ready architecture with deterministic local simulator (`LocalMockIVRProvider` and `LocalMockSmsProvider`) communicating with the real backend.
> - **FUTURE**: External telecom providers (such as Exotel, Twilio, or state-run telecom lines) can be connected by implementing the `IVRProvider` and `SmsProvider` abstractions without modifying the core business pipeline.
> - **NO EXTERNAL TELECOM ACTIVE**: No paid telecom gateway or live phone carrier is required or claimed in this phase.

---

## 1. Single Authoritative Business Pipeline

All disease reporting entry channels strictly converge into `DiseaseReportService`. No shadow or parallel triage pipeline exists:

```
┌───────────────────────────────────────┐
│     Farmer Web / Smartphone App       │───┐
└───────────────────────────────────────┘   │
┌───────────────────────────────────────┐   │
│   Offline-First Sync Gateway (IDB)    │───┼──> DiseaseReportService
└───────────────────────────────────────┘   │              │
┌───────────────────────────────────────┐   │              ▼
│  IVR Voice Helpline Gateway (Local)   │───┤    DeterministicTriageEngine
└───────────────────────────────────────┘   │              │
┌───────────────────────────────────────┐   │              ▼
│   Structured SMS Fallback Gateway     │───┘       SurveillanceCase
└───────────────────────────────────────┘                  │
                                                           ▼
                                                  PostgreSQL 18 (Port 5433)
                                                           │
                                            ┌──────────────┴──────────────┐
                                            ▼                             ▼
                                    Vet Case Queue               Officer Dashboard
```

---

## 2. IVR Finite State Machine

The IVR session is modeled as an explicit, controlled state machine (`IVRState`) preventing uncontrolled string-based state transitions:

```
[START]
   │
   ▼
[LANGUAGE_SELECTION]
   ├── 1: Marathi (mr)
   ├── 2: Hindi (hi)
   └── 3: English (en)
   │
   ▼
[MAIN_MENU]
   ├── 1: Report Symptoms ─────────────> [ANIMAL_SELECTION]
   │                                            │ (Select 1..N owned animals)
   │                                            ▼
   │                                     [SYMPTOM_SELECTION]
   │                                            │ (Select Fever, Skin, Mouth, Lameness, etc.)
   │                                            ▼
   │                                       [CONFIRMATION]
   │                                            ├── 1: Confirm & Submit ──> [SUBMITTING] ──> [COMPLETED]
   │                                            └── 2: Cancel ────────────> [MAIN_MENU]
   ├── 2: Check Case Status ───────────> [Case Status Spoken] ─────────────> [MAIN_MENU]
   ├── 3: Emergency Assistance ────────> [EMERGENCY_ANIMAL_SELECTION] ─────> [EMERGENCY_CONFIRMATION]
   │                                                                               │ (Confirm)
   │                                                                               ▼
   │                                                                          [SUBMITTING] ──> [COMPLETED]
   └── 4: Exit / Hangup ───────────────> [COMPLETED]
```

---

## 3. Multilingual Prompt Service (`IVRPromptService`)

Prompt synthesis is decoupled from state machine logic. The `IVRPromptService` dynamically renders prompts across three supported languages:
1. **Marathi (`mr`)**: Primary regional language for rural Maharashtra.
2. **Hindi (`hi`)**: National language for cross-state livestock corridors.
3. **English (`en`)**: Administrative and demonstration language.

Animal lists and symptom choices are dynamically interpolated into the prompt text in the active language.

---

## 4. Caller Identity & Animal Ownership Security

1. **Caller Identification**: Incoming CLI (`callerPhone`) is resolved against `UserRepository`.
2. **Strict Ownership Scoping**:
   - `AnimalRepository.findByOwnerMobile(callerPhone)` dynamically filters only animals owned by the caller.
   - Cross-farmer animal exposure is strictly prevented: a caller can never select or view another farmer's animals.
   - If an unauthorized animal is submitted via SMS or webhook, the request is rejected with `status: REJECTED`.
3. **Zero Secret Storage**: No passwords, JWTs, or telecom credentials are ever logged or stored in call/SMS records.

---

## 5. Server-Side Idempotency

Duplicate call events (e.g. repeated webhook deliveries or carrier retries) must never duplicate clinical reports or surveillance cases.

- **IVR Channel**: `clientReportId = "ivr-" + session.getCallId()`.
- **SMS Channel**: `clientReportId = "sms-" + messageId`.
- **PostgreSQL Partial Unique Index**:
  ```sql
  CREATE UNIQUE INDEX idx_disease_reports_client_report_id
  ON disease_reports(client_report_id)
  WHERE client_report_id IS NOT NULL;
  ```
- **Duplicate Behavior**: When a duplicate event is processed, `IVRGatewayService` and `SmsGatewayService` detect the existing `client_report_id`, retrieve the original `SurveillanceCase`, and return `ALREADY_EXISTS` with identical case numbers.

---

## 6. Structured SMS Fallback Architecture

For regions with degraded 2G voice channels, farmers can text structured SMS commands:
- **Reporting Syntax**: `REPORT <ANIMAL_ID_OR_TAG> <SYMPTOM_CODES...>`
  - Example: `REPORT anm_1 FEVER SKIN`
- **Case Status Syntax**: `STATUS <CASE_NUMBER>`
  - Example: `STATUS CAS-1055`
- **Help Command**: `HELP`

The SMS Gateway runs through the exact same validation, triage, and case creation pipeline, dispatching an immediate SMS confirmation to the farmer.

