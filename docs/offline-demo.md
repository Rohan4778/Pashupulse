# PashuPulse — Offline-First Farmer Reporting & Sync Demo Guide

## Purpose
This guide provides a reproducible, step-by-step local procedure to verify offline disease reporting, local IndexedDB queue persistence, automatic background sync upon reconnection, deterministic triage execution, and subsequent visibility across Veterinary and District Officer dashboards using **real PostgreSQL 18** data.

---

## 1. Prerequisites & Environment Check

1. **PostgreSQL 18** running on port `5433` (`pashupulse` database).
2. **Spring Boot Backend** running on port `8085`.
3. **Vite Frontend Dev Server** running on port `5173`.
4. Browser: Chrome / Edge / Firefox with DevTools enabled.

---

## 2. Deterministic Demo Walkthrough

### Step 1: Login as Farmer
- Navigate to `http://localhost:5173/login`.
- Enter credentials:
  - Mobile: `9876543210`
  - Password: `password123`
  - Persona: **Ramesh Patil** (Shirwal, Satara).
- System navigates to Farmer Dashboard.

### Step 2: Open Disease Reporting Page
- Click **"Report Symptoms"** in the navigation bar or quick action cards (`http://localhost:5173/report`).
- Select animal: **Gauri (गौरी)** (`anm_1`, Cow, Gir).
- Select symptoms:
  - `notEating` (Loss of Appetite 🌾)
  - `fever` (High Fever 🌡️)
  - `mouthUlcers` / `skinProblem` (Blisters/Ulcers 🔴)
- Enter description: `"Cow is refusing green fodder and salivating heavily with blisters on tongue."`

### Step 3: Enable "Simulate Offline"
- In the top banner or floating network toolbar, toggle **"Simulate Offline"** to **ON**.
- Connectivity badge changes to 🔴 **Offline (Simulated)**.
- Form action button changes to **"Save Report Offline"**.

### Step 4: Save Report Offline
- Click **"Save Report Offline"**.
- The report is validated locally and committed into **IndexedDB** (`pashupulse-offline-db` $\rightarrow$ `offline_reports`).
- Confirmation card renders:
  > *"Report saved offline. It will sync automatically when connectivity returns."*
  > *Status: 🟡 PENDING SYNC (Client ID: 9b1deb4d...)*
- Note that the UI does **not** falsely claim "Submitted successfully to hospital", as the backend has not yet received it.
- The offline queue indicator in the header updates to: **"1 report waiting to sync"**.

### Step 5: Verify IndexedDB Persistence
- In DevTools: `Application` $\rightarrow$ `Storage` $\rightarrow$ `IndexedDB` $\rightarrow$ `pashupulse-offline-db` $\rightarrow$ `offline_reports`.
- Inspect the stored entry:
  - Verify `clientReportId` is a valid UUID.
  - Verify `status` is `"PENDING"`.
  - Verify `payload` contains animal ID, symptoms, and description.
  - Verify **no** JWT or passwords are stored in IndexedDB.

### Step 6: Disable "Simulate Offline" & Trigger Synchronization
- Toggle **"Simulate Offline"** to **OFF** (or reconnect browser network).
- Network indicator switches to 🟢 **Online**.
- `SyncManager` immediately detects network restoration and executes sequential synchronization:
  - Transmits `POST /api/v1/sync/disease-reports` with active bearer session token.
  - Backend executes `DeterministicTriageEngine` and assigns priority (`critical` or `urgent`).
  - Backend persists `DiseaseReport` and `SurveillanceCase` (`CAS-XXXX`).
  - Backend returns status: `"SYNCED"`.
- UI updates:
  > *"Report synchronized successfully! Case Number: CAS-XXXX"*
  > *Queue Badge: "All reports synced"*

### Step 7: Idempotency & Duplicate Re-transmission Check
- Trigger sync again or refresh:
- `SyncManager` re-checks the client report ID against the backend.
- Backend responds with: `"ALREADY_EXISTS"` and existing `caseNumber`.
- Verified: **Zero duplicate cases** created in PostgreSQL.

### Step 8: Verify in Veterinary Dashboard
- Log out and log in as Veterinary Doctor:
  - Mobile: `9876543211`
  - Password: `password123`
  - Persona: **Dr. Sunita Deshmukh**.
- Open **Case Queue** (`/vet/cases`).
- Verify the newly synced case (`CAS-XXXX`) appears with animal **Gauri**, farmer **Ramesh Patil**, and deterministic triage priority.

### Step 9: Verify in Officer Dashboard & GIS Map
- Log out and log in as District Officer:
  - Mobile: `9876543212`
  - Password: `password123`
  - Persona: **Vikram Kulkarni**.
- Open **Officer Dashboard** (`/officer/dashboard`).
- Verify active case count in Satara reflects the new case.

