# PashuPulse — IVR Voice Reporting API Specification

## Overview

The IVR Voice Reporting Gateway exposes REST endpoints and provider-neutral webhook handlers for initiating calls, processing DTMF inputs, and receiving telecom events.

Base URL: `http://localhost:8085/api/v1/ivr`

---

## Endpoints Summary

| Method | Endpoint | Description |
|:---|:---|:---|
| `POST` | `/api/v1/ivr/session/start` | Initiates a simulated voice call session. |
| `POST` | `/api/v1/ivr/session/input` | Sends a DTMF keypress (input digit) to advance the session. |
| `POST` | `/api/v1/ivr/session/end` | Cleanly terminates an active call session. |
| `GET` | `/api/v1/ivr/session/{sessionId}` | Inspects the live state of a call session. |
| `POST` | `/api/v1/ivr/webhook` | Provider-neutral incoming webhook for telecom events. |

---

## 1. Start Call Session

`POST /api/v1/ivr/session/start`

### Request Body
```json
{
  "callerPhone": "9876543210",
  "language": "mr",
  "farmerId": "524b2df4-9396-4191-a568-8439b0770650"
}
```

### Response (200 OK)
```json
{
  "success": true,
  "message": "IVR session initiated successfully",
  "data": {
    "sessionId": "ivr_sess_48a192b0",
    "callId": "call_1789754259721",
    "callerPhone": "9876543210",
    "language": "mr",
    "currentState": "MAIN_MENU",
    "promptText": "मुख्य मेनू: आजारी जनावराची लक्षणे नोंदवण्यासाठी 1 दाबा...",
    "allowedInputs": ["1", "2", "3", "4"],
    "callEnded": false,
    "status": "IN_PROGRESS"
  }
}
```

---

## 2. Process DTMF Input

`POST /api/v1/ivr/session/input`

### Request Body
```json
{
  "sessionId": "ivr_sess_48a192b0",
  "input": "1"
}
```

### Response (200 OK)
```json
{
  "success": true,
  "message": "IVR input processed successfully",
  "data": {
    "sessionId": "ivr_sess_48a192b0",
    "callId": "call_1789754259721",
    "currentState": "ANIMAL_SELECTION",
    "promptText": "कृपया आजारी जनावर निवडा: 1: Gauri (cow). संबंधित नंबर दाबा.",
    "allowedInputs": ["1"],
    "callEnded": false,
    "status": "IN_PROGRESS"
  }
}
```

---

## 3. Confirm & Submit Report (State: CONFIRMATION $\rightarrow$ 1)

When the caller presses `1` during `CONFIRMATION`, the gateway invokes `DiseaseReportService.submitReport()`, executes `DeterministicTriageEngine`, and generates a `SurveillanceCase`.

### Response (200 OK)
```json
{
  "success": true,
  "message": "State updated to COMPLETED",
  "data": {
    "sessionId": "ivr_sess_48a192b0",
    "callId": "call_1789754259721",
    "currentState": "COMPLETED",
    "promptText": "तुमचा आजार अहवाल यशस्वीपणे नोंदवला गेला आहे. केस क्रमांक: CAS-4819...",
    "selectedAnimalId": "anm_1",
    "selectedAnimalName": "Gauri (cow)",
    "selectedSymptoms": ["fever", "skinProblem"],
    "caseNumber": "CAS-4819",
    "riskScore": 88,
    "priority": "urgent",
    "assignedDoctor": "Dr. Sunita Deshmukh",
    "suspectedCondition": "Suspected Lumpy Skin Disease (LSD)",
    "callEnded": true,
    "status": "SYNCED"
  }
}
```

---

## 4. Provider-Neutral Webhook

`POST /api/v1/ivr/webhook`

### Request Body
```json
{
  "provider": "LOCAL_MOCK",
  "callId": "call_1789754259721",
  "callerPhone": "9876543210",
  "event": "DTMF_INPUT",
  "input": "1",
  "sessionId": "ivr_sess_48a192b0"
}
```
Adapts telecom carrier events to internal finite state transitions.

