# PashuPulse — Exotel Real IVR Adapter Integration Guide

## 1. Overview & Architectural Topology

PashuPulse provides an omnichannel livestock disease surveillance gateway. For farmers using basic 2G feature phones without internet connectivity, Interactive Voice Response (IVR) enables instant reporting in regional vernacular languages (Marathi, Hindi, English).

This integration links **Exotel Cloud Telephony** directly with PashuPulse's backend via an inbound **Passthru Applet** transport adapter.

### End-to-End Call Flow:
```
Caller (Feature Phone)
  │
  ▼
Exotel Virtual Trial Number (e.g. 080-XXXXXXXX)
  │
  ▼
Exotel Greeting Applet (Plays welcome message)
  │
  ▼
Exotel IVR Menu Applet (Plays menu prompt & collects DTMF keypress: 1 or 2)
  │
  ▼
Exotel Passthru Applet (Sends HTTP GET with CallSid, CallFrom, digits)
  │
  ▼ (via Public HTTPS Tunnel, e.g. ngrok / cloudflared)
PashuPulse Exotel Adapter (GET /api/v1/exotel/ivr/passthru)
  │
  ├─► Persistent Idempotency Check (exotel-<CallSid>-stage<digits> in PostgreSQL)
  ├─► Caller Validation & Number Normalization (Indian mobile 10-digit)
  ├─► DTMF Digit Normalization (Strips quotes: "1" -> 1)
  ├─► Linked PashuPulse IVR Session (ANIMAL_SELECTION or CASE_STATUS)
  │
  ▼
HTTP 200 OK (Passthru Success Branch)
```

---

## 2. Important Architectural Invariants

> [!IMPORTANT]
> **Passthru Routing Scope**:
> Dynamic response-based Exotel routing is not implemented in this phase. HTTP 200/4xx is used for Passthru success/failure. SwitchCase-based routing can be added later.
> Exotel evaluates the HTTP status code returned by the Passthru applet:
> - **HTTP 200 OK**: Call proceeds down the Passthru "Success" branch.
> - **HTTP 4xx / 5xx**: Call proceeds down the Passthru "Failure" branch.
> The structured JSON payload returned by PashuPulse provides internal observability, traceability, and session state diagnostics.

> [!NOTE]
> **Transport Mode Distinction**:
> The PashuPulse platform clearly distinguishes between:
> - `LOCAL_MOCK`: Internal simulator used for local development and rapid UI testing via `/farmer/ivr-simulator`.
> - `REAL_EXOTEL`: Dedicated transport adapter receiving real incoming calls from Exotel cloud infrastructure.

---

## 3. Persistent Database Idempotency Strategy

To ensure absolute resilience against network retries or application restarts:
1. Every Passthru request generates a deterministic key:
   $$\text{idempotencyKey} = \text{"exotel-" + CallSid + "-stage" + normalizedDigits}$$
2. The key is stored in PostgreSQL table `exotel_sessions` with a **unique constraint** (`idx_exotel_idempotency_key`).
3. An in-memory cache acts solely as a performance accelerator.
4. If an identical request arrives—even after a full server restart—the adapter finds the persistent record in PostgreSQL, returns HTTP 200 with `status: ALREADY_EXISTS`, and **never creates a duplicate session or redundant disease report**.

---

## 4. API Specification

### A. Exotel Passthru Endpoint
- **URL**: `GET /api/v1/exotel/ivr/passthru`
- **Security**: Publicly accessible without JWT (permitAll). Validates CallSid format, caller phone number, and DTMF digits.
- **Content-Type**: `application/json`

#### Query Parameters:
| Parameter | Type | Required | Description |
|:---|:---|:---|:---|
| `CallSid` | String | **Yes** | Unique Exotel call identifier (3 to 64 alphanumeric characters). |
| `CallFrom` / `From` | String | **Yes** | Caller phone number (e.g., `+919876543210`, `09876543210`, `9876543210`). |
| `CallTo` / `To` | String | No | Virtual number dialed by the farmer. |
| `Direction` | String | No | Call direction (typically `incoming`). |
| `digits` | String | **Yes** | DTMF digit collected by IVR Menu (e.g. `"1"`, `1`, `"2"`). Quotes are normalized. |
| `CustomField` | String | No | User-defined context or flow identifier from Exotel. |

#### Sample Success Response (HTTP 200 OK):
```json
{
  "status": "SUCCESS",
  "callSid": "0123456789abcdef",
  "externalCallId": "exotel-0123456789abcdef-stage1",
  "normalizedDigits": "1",
  "action": "REPORT_DISEASE",
  "sessionId": "ivr_sess_4ac67289",
  "message": "Exotel Passthru transport processed. Linked to PashuPulse IVR session: ivr_sess_4ac67289",
  "diagnostic": "Exotel Passthru transport processed successfully. HTTP 200 indicates success branch. Note: Dynamic response-based routing is reserved for future SwitchCase configuration."
}
```

#### Sample Error Response (HTTP 400 Bad Request):
```json
{
  "status": "ERROR",
  "callSid": "UNKNOWN",
  "externalCallId": null,
  "normalizedDigits": "9",
  "action": "UNKNOWN",
  "sessionId": null,
  "message": "Unsupported DTMF digits for initial IVR menu: 9. Expected '1' or '2'.",
  "diagnostic": "..."
}
```

### B. Exotel Adapter Health Endpoint
- **URL**: `GET /api/v1/exotel/health`
- **Response**:
```json
{
  "status": "UP",
  "service": "pashupulse-exotel-ivr-adapter",
  "mode": "REAL_EXOTEL_TRANSPORT",
  "transport": "HTTP_PASSTHRU",
  "timestamp": "2026-09-19T00:25:00Z"
}
```

---

## 5. Local Development & Exotel Dashboard Setup

Exotel cloud infrastructure is external and **cannot reach `http://localhost:8085` directly**.

### Step 1: Establish Public HTTPS Tunnel
For local development and SIH live judging, start a secure tunnel forwarding to the local Spring Boot port (8085):
```bash
# Example using ngrok
ngrok http 8085

# Example using Cloudflare Tunnel
cloudflared tunnel --url http://localhost:8085
```
Example Tunnel URL: `https://pashupulse-demo.ngrok-free.app`

### Step 2: Configure Exotel Applet URL
In the Exotel Flow Builder, add a **Passthru Applet** after the IVR Menu:
- **HTTP Method**: `GET`
- **URL**: `https://<YOUR_HTTPS_TUNNEL>/api/v1/exotel/ivr/passthru`
- **Pass Parameters**: Ensure Exotel default query parameters (`CallSid`, `CallFrom`, `CallTo`, `Direction`, `digits`) are enabled.
- **Branching**:
  - Route **Success (HTTP 200)** to the subsequent voice prompt applet.
  - Route **Failure (HTTP 4xx/5xx)** to an error announcement or hangup.

---

## 6. Security & Audit Guardrails

1. **No Hard-coded Secrets**: Zero credentials or tokens are embedded in URLs or application code.
2. **Phone Number Masking**: All logging masks caller phone numbers:
   `EXOTEL_IVR_REQUEST: CallSid=0123456789abcdef, Caller=98****3210, Digits=1, Result=SUCCESS, ProcessingTimeMs=14`
3. **No Unauthenticated Privileged Operations**: The caller's mobile number alone does not grant access to authenticated web APIs. Any downstream disease reporting converges through existing farmer validation and animal ownership checks.

