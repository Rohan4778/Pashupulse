# PashuPulse — Offline-First Reporting & Sync Gateway Architecture

## 1. System Overview & Offline Philosophy

In rural Indian dairy farming contexts, intermittent cellular coverage, low bandwidth, and power outages frequently prevent instant cloud synchronization. However, animal health triage cannot be delayed by connectivity lapses.

PashuPulse implements an **Offline-First Farmer Reporting + Sync Gateway Architecture** that guarantees:
1. **Zero Data Loss**: Symptoms entered offline are immediately committed to persistent browser IndexedDB storage.
2. **Local Validation**: Clinical form validation occurs on the client before queuing.
3. **Idempotent Synchronization**: Every queued report carries a client-generated UUID (`clientReportId`) that serves as an immutable idempotency key across retries and reconnects.
4. **Single Pipeline Invariant**: Synced reports flow through the exact same authoritative `DiseaseReportService` $\rightarrow$ `DeterministicTriageEngine` $\rightarrow$ `SurveillanceCase` pipeline. No parallel triage or shadow database exists.
5. **Zero Credential Exposure**: No authentication secrets (JWT, passwords, session keys) are ever written to IndexedDB.

---

## 2. End-to-End Architecture Flow

```mermaid
flowchart TD
    subgraph Client ["Frontend (Farmer Portal)"]
        UI["SymptomReportPage.tsx<br/>(Form Validation, Live Triage UI)"]
        Toggle["Simulate Offline Mode Toggle"]
        Conn["ConnectivityService<br/>(Event Listener + Health Ping)"]
        Store[("IndexedDB: pashupulse-offline-db<br/>(Store: offline_reports)")]
        SyncMgr["SyncManager<br/>(Sequential Queue, Exponential Backoff)"]
    end

    subgraph Gateway ["Backend Sync Gateway (/api/v1/sync)"]
        Ctrl["SyncController.java<br/>(RBAC: ROLE_FARMER, ROLE_VET, ROLE_OFFICER)"]
        SyncSvc["SyncGatewayService.java<br/>(Idempotency Check, Session Auth)"]
    end

    subgraph Core ["Authoritative Core Modules"]
        ReportSvc["DiseaseReportService.java<br/>(Animal Ownership Validation)"]
        TriageEng["DeterministicTriageEngine.java<br/>(Authoritative Clinical Rules)"]
    end

    subgraph Persistence ["PostgreSQL 18 (Port 5433)"]
        ReportTbl[("disease_reports<br/>(client_report_id UNIQUE)")]
        CaseTbl[("surveillance_cases<br/>(CAS-XXXX, Priority, RiskScore)")]
        TimelineTbl[("passport_timelines<br/>(Symptom Report Event)")]
    end

    UI -->|Online Submit| ReportSvc
    UI -->|Offline Submit| Store
    Toggle -.->|Forces Offline State| Conn
    Conn -->|Network Restored| SyncMgr
    SyncMgr -->|Read PENDING Reports| Store
    SyncMgr -->|POST /api/v1/sync/disease-reports| Ctrl
    Ctrl --> SyncSvc
    SyncSvc -->|Check client_report_id| ReportTbl
    SyncSvc -->|If New: Execute| ReportSvc
    ReportSvc --> TriageEng
    ReportSvc --> ReportTbl
    ReportSvc --> CaseTbl
    ReportSvc --> TimelineTbl
    SyncSvc -->|SYNCED / ALREADY_EXISTS / REJECTED| SyncMgr
    SyncMgr -->|Update Local Status| Store
    Store -->|Update Queue Badge| UI
```

---

## 3. Component Design & Responsibilities

### A. Frontend Offline Storage: `OfflineReportStore`
- **Technology**: Native browser `IndexedDB` with transaction safety and structured cloning.
- **Database**: `pashupulse-offline-db`, Object Store: `offline_reports`, KeyPath: `clientReportId`.
- **Entity Schema**:
  ```typescript
  interface QueuedReport {
    clientReportId: string;       // Stable UUID v4
    createdAt: string;            // ISO timestamp
    status: 'PENDING' | 'SYNCING' | 'SYNCED' | 'FAILED';
    retryCount: number;           // 0, 1, 2, ...
    lastAttemptAt?: string;       // ISO timestamp
    lastError?: string;           // Descriptive message
    payload: SubmitDiseaseReportPayload;
    serverCaseNumber?: string;    // Populated once synced
    serverRiskScore?: number;
    serverPriority?: string;
  }
  ```

### B. Connectivity Service: `ConnectivityService`
- Listens to browser events: `window.addEventListener('online')` and `window.addEventListener('offline')`.
- Performs active reachability verification: `GET /api/v1/health` with a 3-second timeout to prevent false "online" state on captive portals or dead WiFi.
- Exposes observable state: `isOnline: boolean`, `isBackendReachable: boolean`, `simulateOffline: boolean`.

### C. Background Synchronizer: `SyncManager`
- Triggered automatically upon `ONLINE` event, manual user refresh, or app launch.
- Processes queued reports **sequentially** (FIFO) to maintain temporal order.
- Applies **exponential backoff** with jitter:
  - Attempt 1: Immediate on reconnect
  - Attempt 2: Delay 2 seconds
  - Attempt 3: Delay 5 seconds
  - Max Retries: 3 attempts before marking as `FAILED` (with manual retry button).
- Transmits Bearer token from active session state in memory.

### D. Backend Idempotency & Database Integrity
- `client_report_id` is indexed with a `UNIQUE` constraint in PostgreSQL:
  ```sql
  ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS client_report_id VARCHAR(64);
  CREATE UNIQUE INDEX IF NOT EXISTS idx_disease_reports_client_report_id 
  ON disease_reports (client_report_id) 
  WHERE client_report_id IS NOT NULL;
  ```
- **Sync Processing Logic**:
  1. `reportRepository.findByClientReportId(request.getClientReportId())`
  2. If present: Return `ALREADY_EXISTS` with existing `caseNumber` and triage status. Do **not** re-invoke triage or duplicate cases.
  3. If absent: Execute `diseaseReportService.submitReport()`, associate `clientReportId`, and commit in a single atomic `@Transactional` boundary. Return `SYNCED`.
  4. If validation/ownership fails: Return `REJECTED` with sanitized clinical/security reason.

