# PashuPulse — Sync Gateway API Specification

## 1. Sync Gateway Overview

The Sync Gateway endpoint receives disease reports queued client-side during network disruption. It guarantees **idempotent execution**, strictly enforces **caller identity and animal ownership**, and returns comprehensive case linkage metadata without duplicating surveillance cases.

- **Base URL**: `/api/v1/sync`
- **Security**: Requires active JWT in `Authorization: Bearer <token>`
- **Permitted Roles**: `ROLE_FARMER`, `ROLE_VET`, `ROLE_OFFICER`, `ROLE_ADMIN`

---

## 2. Endpoints

### 2.1. Sync Disease Report
- **Path**: `POST /api/v1/sync/disease-reports`
- **Description**: Synchronizes a single offline-queued disease report. Executes deterministic triage if new; returns existing records if already synchronized.

#### Request Body
```json
{
  "clientReportId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "animalId": "anm_1",
  "symptoms": ["notEating", "fever", "mouthUlcers"],
  "description": "Reported offline while in pasture. High fever, drooling frothy saliva.",
  "voiceNoteDuration": "0:14",
  "photoUrl": "https://pashupulse.local/uploads/offline-photo-1.jpg",
  "latitude": 17.6805,
  "longitude": 74.0183
}
```

#### Field Specifications
| Field | Type | Validation | Description |
|:---|:---|:---|:---|
| `clientReportId` | `String` | Required (UUID format) | Stable client-generated idempotency key. |
| `animalId` | `String` | Required | Registered animal identifier. |
| `symptoms` | `List<String>` | Required (Min: 1) | Clinical symptoms selected offline. |
| `description` | `String` | Required | Clinical description. |
| `voiceNoteDuration` | `String` | Optional | Duration of offline recorded audio note. |
| `photoUrl` | `String` | Optional | Stored image URI. |
| `latitude` | `Double` | Optional | GPS latitude where offline report was created. |
| `longitude` | `Double` | Optional | GPS longitude where offline report was created. |

---

### 2.2. Response Scenarios

#### Scenario A: First Sync — `200 OK` (`status: "SYNCED"`)
Returned when the report is successfully processed for the first time.
```json
{
  "success": true,
  "message": "Report synchronized and triaged successfully",
  "data": {
    "status": "SYNCED",
    "clientReportId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "reportId": "rep_1726671234567",
    "caseNumber": "CAS-8492",
    "caseId": "CAS-8492",
    "animalId": "anm_1",
    "riskScore": 85,
    "riskLevel": "CRITICAL",
    "priority": "critical",
    "assignedDoctor": "Dr. Sunita Deshmukh",
    "suspectedCondition": "Foot and Mouth Disease (FMD)",
    "message": "Synchronized successfully and entered active surveillance."
  }
}
```

#### Scenario B: Duplicate Sync / Re-transmission — `200 OK` (`status: "ALREADY_EXISTS"`)
Returned when the backend detects the same `clientReportId`. No new database records or surveillance cases are created.
```json
{
  "success": true,
  "message": "Report was already synchronized (idempotent duplicate)",
  "data": {
    "status": "ALREADY_EXISTS",
    "clientReportId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "reportId": "rep_1726671234567",
    "caseNumber": "CAS-8492",
    "caseId": "CAS-8492",
    "animalId": "anm_1",
    "riskScore": 85,
    "riskLevel": "CRITICAL",
    "priority": "critical",
    "assignedDoctor": "Dr. Sunita Deshmukh",
    "suspectedCondition": "Foot and Mouth Disease (FMD)",
    "message": "Report was previously synchronized. Existing surveillance case retrieved."
  }
}
```

#### Scenario C: Business or Security Rejection — `422 Unprocessable Entity` (`status: "REJECTED"`)
Returned when business constraints or security rules are violated (e.g. animal does not exist, ownership mismatch, empty payload).
```json
{
  "success": false,
  "message": "Report synchronization rejected: You can only report symptoms for your own animals.",
  "data": {
    "status": "REJECTED",
    "clientReportId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "message": "Ownership validation failed. The specified animal does not belong to the current user."
  }
}
```

---

### 2.3. Batch Sync Status Check
- **Path**: `GET /api/v1/sync/status/{clientReportId}`
- **Description**: Lightweight query to check if a specific clientReportId has already been recorded by the server.
```json
{
  "success": true,
  "data": {
    "exists": true,
    "clientReportId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "caseNumber": "CAS-8492",
    "status": "pending"
  }
}
```

