# PashuPulse — Structured SMS Fallback API Specification

## Overview

The Structured SMS Gateway allows farmers to report livestock diseases and query case updates via SMS text messages.

Base URL: `http://localhost:8085/api/v1/sms`

---

## 1. SMS Webhook Endpoint

`POST /api/v1/sms/webhook`

Receives incoming SMS messages from local mock or external SMS shortcode gateways.

### Request Body
```json
{
  "provider": "LOCAL_MOCK",
  "messageId": "msg-9920184",
  "senderPhone": "9876543210",
  "messageText": "REPORT anm_1 FEVER SKIN"
}
```

### Response (200 OK — Successful Report Creation)
```json
{
  "success": true,
  "message": "SMS processed successfully",
  "data": {
    "messageId": "msg-9920184",
    "senderPhone": "9876543210",
    "status": "PROCESSED",
    "caseNumber": "CAS-9102",
    "priority": "urgent",
    "riskScore": 88,
    "assignedDoctor": "Dr. Sunita Deshmukh",
    "responseText": "PashuPulse: Case #CAS-9102 registered for Gauri (cow). Priority: URGENT (Risk: 88/100). Dr. Sunita Deshmukh assigned."
  }
}
```

### Response (200 OK — Duplicate Idempotent Message)
When the same `messageId` is re-delivered:
```json
{
  "success": true,
  "message": "SMS processed successfully",
  "data": {
    "messageId": "msg-9920184",
    "status": "ALREADY_EXISTS",
    "caseNumber": "CAS-9102",
    "priority": "urgent",
    "riskScore": 88,
    "responseText": "PashuPulse: Case #CAS-9102 is already registered for this message. Doctor Dr. Sunita Deshmukh notified."
  }
}
```

### Response (200 OK — Animal Not Owned by Sender)
```json
{
  "success": true,
  "message": "SMS processed successfully",
  "data": {
    "messageId": "msg-9920185",
    "status": "REJECTED",
    "responseText": "PashuPulse: Animal 'anm_999' not found or not registered under your mobile number (9876543210)."
  }
}
```

---

## 2. Check Outbox Messages

`GET /api/v1/sms/outbox`

Retrieves outbound confirmation SMS messages dispatched by the system.

### Response (200 OK)
```json
{
  "success": true,
  "message": "Outbox messages retrieved",
  "data": [
    {
      "messageId": "sms_out_b918f0a2",
      "recipientPhone": "9876543210",
      "messageText": "PashuPulse: Case #CAS-9102 registered for Gauri (cow). Priority: URGENT (Risk: 88/100). Dr. Sunita Deshmukh assigned.",
      "timestamp": "2026-09-18T18:15:30.120Z"
    }
  ]
}
```

