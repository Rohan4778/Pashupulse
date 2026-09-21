# PashuPulse — IVR Voice Reporting & SMS Fallback Local Demo Guide

## Objective

Demonstrate how a rural livestock farmer without a smartphone can report disease symptoms through an interactive voice phone call (IVR) or structured SMS, resulting in a real surveillance case in PostgreSQL that triggers clinical triage and appears on the veterinarian and officer dashboards.

---

## 1. Prerequisites & Services

Ensure the local services are active:
- **PostgreSQL 18**: Running on port `5433` (Database: `pashupulse`).
- **Backend**: Running on `http://localhost:8085`.
- **Frontend**: Running on `http://localhost:5173`.

---

## 2. Walkthrough: Interactive IVR Simulator

1. **Navigate to the IVR Simulator**:
   - Open browser: `http://localhost:5173/ivr-simulator` (or click "IVR Voice Helpline" in the farmer sidebar).
2. **Select Demo Farmer**:
   - Click on **Ramesh Patil (9876543210)**.
   - Note his registered livestock: *Gauri (Cow), Laxmi (Buffalo), Sonu (Goat)*.
3. **Initiate Voice Call**:
   - Click the green **"Start Simulated Call"** button on the phone dialpad.
   - The phone screen connects: `📶 2G/Voice | BSNL Voice | 00:01`.
   - Audio prompt plays in Marathi: *"मराठीसाठी 1 दाबा. हिंदी के लिए 2 दबाएं. For English press 3."*
4. **Choose Language**:
   - Press **`1`** on the dialpad (or `3` for English).
   - Prompt updates to Main Menu: *"1: आजारी जनावराची लक्षणे नोंदवणे, 2: तक्रार स्थिती, 3: आपत्कालीन मदत..."*
5. **Select "Report Symptoms"**:
   - Press **`1`** on the dialpad.
   - System speaks caller's actual animals: *"1: Gauri (cow), 2: Laxmi (buffalo), 3: Sonu (goat). संबंधित नंबर दाबा."*
6. **Select Affected Animal**:
   - Press **`1`** (for Gauri).
   - Symptom menu plays: *"1: ताप (Fever), 2: त्वचेवर गाठी (Skin Nodules), 3: तोंडात फोड (Mouth Blisters)..."*
7. **Select Symptom**:
   - Press **`2`** (Skin Nodules / Lumps).
   - Confirmation prompt plays: *"तुम्ही Gauri साठी लक्षणे: skinProblem निवडले आहेत. अहवाल नोंदवण्यासाठी 1 दाबा..."*
8. **Confirm Submission**:
   - Press **`1`** to confirm.
   - System calls `DiseaseReportService.submitReport()`:
     - `DeterministicTriageEngine` calculates risk score ($\sim 88/100$, `URGENT` priority, Suspected Lumpy Skin Disease).
     - Authoritative `SurveillanceCase` (e.g. `#CAS-XXXX`) is inserted into PostgreSQL.
   - Call completion message speaks the real Case Number and assigned doctor.
   - The green **"Authoritative Case Generated from Voice IVR"** receipt card appears with direct link to view in the case register.

---

## 3. Walkthrough: Structured SMS Fallback

1. Click the **"💬 Structured SMS Fallback"** tab on `http://localhost:5173/ivr-simulator`.
2. Click the preset button: **`REPORT anm_1 FEVER SKIN`**.
3. Click **"Send SMS"**:
   - The simulated message is transmitted to `POST /api/v1/sms/webhook`.
   - The system validates caller ownership of `anm_1`.
   - Executes triage and generates a real `SurveillanceCase`.
   - Dispatches confirmation SMS: *"PashuPulse: Case #CAS-XXXX registered for Gauri (cow). Priority: URGENT (Risk: 88/100). Dr. Sunita Deshmukh assigned."*
4. Verify the reply message in the SMS thread and in the **"Dispatched SMS Outbox"** panel on the right.

---

## 4. Cross-Persona Verification in Vet & Officer Portals

1. **Veterinarian Queue**:
   - Navigate to `/vet/cases` (or login as `9876543211` / `password123`).
   - The IVR/SMS-generated case is immediately visible in the active case queue with its triage priority and symptoms.
2. **Officer Dashboard & GIS**:
   - Navigate to `/officer` (or login as `9876543212` / `password123`).
   - Active case count increases, GIS markers show the farm location, and early warning analytics reflect the new report.

