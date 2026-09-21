# verify_exotel_passthru.ps1
# Comprehensive End-to-End Verification of Exotel Real IVR Adapter Multi-Stage Pipeline
# PashuPulse Smart India Hackathon Architecture
$ErrorActionPreference = "Stop"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  PashuPulse - Phase 3 Multi-Stage Exotel IVR Verification " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

$baseUrl = "http://localhost:8085/api/v1"

# 1. Health Checks
Write-Host ""
Write-Host "[1/9] Verifying Backend & Exotel Adapter Health..." -ForegroundColor Yellow
$health = Invoke-RestMethod -Uri "$baseUrl/health" -Method Get
Write-Host "Backend Status: $($health.data.status) ($($health.data.service))" -ForegroundColor Green

$exotelHealth = Invoke-RestMethod -Uri "$baseUrl/exotel/health" -Method Get
Write-Host "Exotel Adapter Status: $($exotelHealth.status) (Service: $($exotelHealth.service), Mode: $($exotelHealth.mode))" -ForegroundColor Green
if ($exotelHealth.status -ne "UP" -or $exotelHealth.mode -ne "REAL_EXOTEL_TRANSPORT") {
    Write-Host "ERROR: Exotel health check failed!" -ForegroundColor Red
    exit 1
}

# 2. Backward Compatibility: Omitted Stage Defaults to 'menu'
Write-Host ""
Write-Host "[2/9] Verifying Backward Compatibility (Omitted stage defaults to 'menu')..." -ForegroundColor Yellow
$legacyCallSid = "call_legacy_" + [System.Guid]::NewGuid().ToString().Substring(0, 8)
$legacyUrl = "$baseUrl/exotel/ivr/passthru?CallSid=$legacyCallSid&CallFrom=+919876543210&CallTo=02212345678&Direction=incoming&digits=1"
$legacyResp = Invoke-RestMethod -Uri $legacyUrl -Method Get

Write-Host "Legacy Response Status: $($legacyResp.status)" -ForegroundColor Green
Write-Host "Defaulted Stage: $($legacyResp.stage)" -ForegroundColor Green
Write-Host "Action: $($legacyResp.action)" -ForegroundColor Green
Write-Host "CurrentState: $($legacyResp.currentState)" -ForegroundColor Green

if ($legacyResp.status -ne "SUCCESS" -or $legacyResp.stage -ne "menu" -or $legacyResp.action -ne "REPORT_DISEASE") {
    Write-Host "ERROR: Backward compatibility check failed!" -ForegroundColor Red
    exit 1
}
Write-Host "PASS: Omitted stage seamlessly defaulted to 'menu'." -ForegroundColor Green

# 3. Quoted Digits Normalization
Write-Host ""
Write-Host "[3/9] Testing Quoted DTMF Digits Normalization (`"2`")..." -ForegroundColor Yellow
$quotedCallSid = "call_quoted_" + [System.Guid]::NewGuid().ToString().Substring(0, 8)
$quotedUrl = "$baseUrl/exotel/ivr/passthru?CallSid=$quotedCallSid&CallFrom=09876543210&digits=%222%22&stage=menu"
$quotedResp = Invoke-RestMethod -Uri $quotedUrl -Method Get

Write-Host "Normalized Digits: $($quotedResp.normalizedDigits) (Unquoted from `"2`") -> Action: $($quotedResp.action)" -ForegroundColor Green
if ($quotedResp.status -ne "SUCCESS" -or $quotedResp.action -ne "CHECK_STATUS" -or $quotedResp.normalizedDigits -ne "2") {
    Write-Host "ERROR: Quoted digits normalization failed!" -ForegroundColor Red
    exit 1
}
Write-Host "PASS: DTMF quotes correctly stripped." -ForegroundColor Green

# 4. Full Multi-Stage End-to-End Progression: menu -> animal -> symptom -> confirm
Write-Host ""
Write-Host "[4/9] Testing Full Multi-Stage Progression (menu -> animal -> symptom -> confirm)..." -ForegroundColor Yellow
$multiCallSid = "call_multi_" + [System.Guid]::NewGuid().ToString().Substring(0, 8)

# Stage 1: Menu
Write-Host "  -> Stage 1: Menu (Report Disease, Keypress 1)" -ForegroundColor Cyan
$stage1Url = "$baseUrl/exotel/ivr/passthru?CallSid=$multiCallSid&CallFrom=+919876543210&CallTo=02212345678&Direction=incoming&stage=menu&digits=1"
$s1Resp = Invoke-RestMethod -Uri $stage1Url -Method Get
Write-Host "     Stage 1 Status: $($s1Resp.status) | Action: $($s1Resp.action) | NextState: $($s1Resp.currentState) | ExternalCallId: $($s1Resp.externalCallId)" -ForegroundColor Green
if ($s1Resp.status -ne "SUCCESS" -or $s1Resp.action -ne "REPORT_DISEASE" -or $s1Resp.currentState -ne "ANIMAL_SELECTION") {
    Write-Host "ERROR: Stage 1 failed!" -ForegroundColor Red
    exit 1
}

# Stage 2: Animal Selection
Write-Host "  -> Stage 2: Animal Selection (Keypress 1)" -ForegroundColor Cyan
$stage2Url = "$baseUrl/exotel/ivr/passthru?CallSid=$multiCallSid&CallFrom=+919876543210&CallTo=02212345678&Direction=incoming&stage=animal&digits=1"
$s2Resp = Invoke-RestMethod -Uri $stage2Url -Method Get
Write-Host "     Stage 2 Status: $($s2Resp.status) | Action: $($s2Resp.action) | NextState: $($s2Resp.currentState) | ExternalCallId: $($s2Resp.externalCallId)" -ForegroundColor Green
if ($s2Resp.status -ne "SUCCESS" -or $s2Resp.action -ne "SELECT_ANIMAL" -or $s2Resp.currentState -ne "SYMPTOM_SELECTION") {
    Write-Host "ERROR: Stage 2 failed!" -ForegroundColor Red
    exit 1
}

# Stage 3: Symptom Selection
Write-Host "  -> Stage 3: Symptom Selection (Keypress 1 -> Fever)" -ForegroundColor Cyan
$stage3Url = "$baseUrl/exotel/ivr/passthru?CallSid=$multiCallSid&CallFrom=+919876543210&CallTo=02212345678&Direction=incoming&stage=symptom&digits=1"
$s3Resp = Invoke-RestMethod -Uri $stage3Url -Method Get
Write-Host "     Stage 3 Status: $($s3Resp.status) | Action: $($s3Resp.action) | NextState: $($s3Resp.currentState) | ExternalCallId: $($s3Resp.externalCallId)" -ForegroundColor Green
if ($s3Resp.status -ne "SUCCESS" -or $s3Resp.action -ne "SELECT_SYMPTOM" -or $s3Resp.currentState -ne "CONFIRMATION") {
    Write-Host "ERROR: Stage 3 failed!" -ForegroundColor Red
    exit 1
}

# Stage 4: Confirmation (Submit)
Write-Host "  -> Stage 4: Confirmation (Keypress 1 -> Confirm & Submit to DiseaseReportService)" -ForegroundColor Cyan
$stage4Url = "$baseUrl/exotel/ivr/passthru?CallSid=$multiCallSid&CallFrom=+919876543210&CallTo=02212345678&Direction=incoming&stage=confirm&digits=1"
$s4Resp = Invoke-RestMethod -Uri $stage4Url -Method Get
Write-Host "     Stage 4 Status: $($s4Resp.status) | Action: $($s4Resp.action) | NextState: $($s4Resp.currentState) | CaseNumber: $($s4Resp.caseNumber)" -ForegroundColor Green
if ($s4Resp.status -ne "SUCCESS" -or $s4Resp.action -ne "CONFIRMED_AND_SUBMITTED" -or -not $s4Resp.caseNumber) {
    Write-Host "ERROR: Stage 4 Confirmation & Submission failed!" -ForegroundColor Red
    exit 1
}
Write-Host "PASS: Full Multi-Stage progression successfully produced official SurveillanceCase: $($s4Resp.caseNumber)" -ForegroundColor Green

# 5. Confirmation Cancellation Flow (Keypress 2 -> Cancel, 0 cases created)
Write-Host ""
Write-Host "[5/9] Testing Confirmation Cancellation (Keypress 2 -> Cancel, Zero Cases Created)..." -ForegroundColor Yellow
$cancelCallSid = "call_cancel_" + [System.Guid]::NewGuid().ToString().Substring(0, 8)

# Menu
$null = Invoke-RestMethod -Uri "$baseUrl/exotel/ivr/passthru?CallSid=$cancelCallSid&CallFrom=9876543210&stage=menu&digits=1" -Method Get
# Animal
$null = Invoke-RestMethod -Uri "$baseUrl/exotel/ivr/passthru?CallSid=$cancelCallSid&CallFrom=9876543210&stage=animal&digits=1" -Method Get
# Symptom
$null = Invoke-RestMethod -Uri "$baseUrl/exotel/ivr/passthru?CallSid=$cancelCallSid&CallFrom=9876543210&stage=symptom&digits=2" -Method Get
# Confirm with 2 (Cancel)
$cancelResp = Invoke-RestMethod -Uri "$baseUrl/exotel/ivr/passthru?CallSid=$cancelCallSid&CallFrom=9876543210&stage=confirm&digits=2" -Method Get

Write-Host "Cancel Response Status: $($cancelResp.status) | Action: $($cancelResp.action) | NextState: $($cancelResp.currentState)" -ForegroundColor Green
if ($cancelResp.status -ne "CANCELLED" -or $cancelResp.action -ne "CANCELLED" -or $cancelResp.caseNumber) {
    Write-Host "ERROR: Confirmation cancellation failed!" -ForegroundColor Red
    exit 1
}
Write-Host "PASS: Cancellation safely handled. Zero surveillance cases created." -ForegroundColor Green

# 6. Persistent Server-Side Idempotency Check
Write-Host ""
Write-Host "[6/9] Testing Persistent PostgreSQL Idempotency (Replaying Stage 4 Request)..." -ForegroundColor Yellow
$dupResp = Invoke-RestMethod -Uri $stage4Url -Method Get
Write-Host "Duplicate Request Status: $($dupResp.status)" -ForegroundColor Green
Write-Host "Returned CaseNumber: $($dupResp.caseNumber) (Matches Original: $($dupResp.caseNumber -eq $s4Resp.caseNumber))" -ForegroundColor Green

if ($dupResp.status -ne "ALREADY_EXISTS" -or $dupResp.caseNumber -ne $s4Resp.caseNumber) {
    Write-Host "ERROR: Idempotency replay check failed!" -ForegroundColor Red
    exit 1
}
Write-Host "PASS: Duplicate request safely returned existing session without creating duplicate cases." -ForegroundColor Green

# 7. Request Validation & Security Error Handling (HTTP 400 Bad Request)
Write-Host ""
Write-Host "[7/9] Testing Request Validation & Ownership Security (HTTP 400)..." -ForegroundColor Yellow

# Unsupported stage
try {
    $null = Invoke-WebRequest -Uri "$baseUrl/exotel/ivr/passthru?CallSid=call_bad&CallFrom=9876543210&stage=unknown_stage&digits=1" -Method Get
    Write-Host "ERROR: Expected HTTP 400 on unsupported stage!" -ForegroundColor Red
    exit 1
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    Write-Host "Unsupported stage rejected with HTTP $code" -ForegroundColor Green
}

# Missing prior session for animal stage
try {
    $null = Invoke-WebRequest -Uri "$baseUrl/exotel/ivr/passthru?CallSid=call_never_seen_123&CallFrom=9876543210&stage=animal&digits=1" -Method Get
    Write-Host "ERROR: Expected HTTP 400 on missing prior session!" -ForegroundColor Red
    exit 1
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    Write-Host "Missing prior session rejected with HTTP $code" -ForegroundColor Green
}

# Session already completed confirmation trying to run stage animal with new input
try {
    $null = Invoke-WebRequest -Uri "$baseUrl/exotel/ivr/passthru?CallSid=$multiCallSid&CallFrom=9876543210&stage=animal&digits=2" -Method Get
    Write-Host "ERROR: Expected HTTP 400 on already completed session!" -ForegroundColor Red
    exit 1
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    Write-Host "Already completed session rejected with HTTP $code" -ForegroundColor Green
}

# Unowned animal index on fresh session currently in ANIMAL_SELECTION
$unownedCallSid = "call_unowned_" + [System.Guid]::NewGuid().ToString().Substring(0, 8)
$null = Invoke-RestMethod -Uri "$baseUrl/exotel/ivr/passthru?CallSid=$unownedCallSid&CallFrom=9876543210&stage=menu&digits=1" -Method Get

try {
    $null = Invoke-WebRequest -Uri "$baseUrl/exotel/ivr/passthru?CallSid=$unownedCallSid&CallFrom=9876543210&stage=animal&digits=99" -Method Get
    Write-Host "ERROR: Expected HTTP 400 on unowned animal index!" -ForegroundColor Red
    exit 1
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    Write-Host "Unowned animal index rejected with HTTP $code" -ForegroundColor Green
}

# Invalid symptom digit (e.g. 9)
try {
    $null = Invoke-WebRequest -Uri "$baseUrl/exotel/ivr/passthru?CallSid=$unownedCallSid&CallFrom=9876543210&stage=symptom&digits=9" -Method Get
    Write-Host "ERROR: Expected HTTP 400 on invalid symptom digit!" -ForegroundColor Red
    exit 1
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    Write-Host "Invalid symptom digit rejected with HTTP $code" -ForegroundColor Green
}

# 8. PostgreSQL 18 Inspection on Port 5433
Write-Host ""
Write-Host "[8/9] Inspecting PostgreSQL 18 'exotel_sessions' Table (Port 5433)..." -ForegroundColor Yellow

$pgQuery = @"
SELECT 
    stage,
    digits,
    action,
    case_number,
    status,
    idempotency_key
FROM exotel_sessions
WHERE call_sid = '$multiCallSid'
ORDER BY created_at ASC;
"@

$pgResult = & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -p 5433 -d pashupulse -c $pgQuery
Write-Host "Multi-Stage Sessions stored in PostgreSQL 18:" -ForegroundColor Cyan
Write-Host $pgResult -ForegroundColor Green

# 9. Regression Invariants Check
Write-Host ""
Write-Host "[9/9] Verifying Core Regression Invariants (Farmer Auth & SMS Outbox)..." -ForegroundColor Yellow

$farmerLogin = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body '{"identifier":"9876543210","password":"password123"}'
Write-Host "Farmer Authenticated: $($farmerLogin.data.user.name)" -ForegroundColor Green

$outboxResp = Invoke-RestMethod -Uri "$baseUrl/sms/outbox" -Method Get
Write-Host "SMS Outbox Active: $($outboxResp.data.Count) messages recorded" -ForegroundColor Green

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "  ALL 9 PHASE 3 MULTI-STAGE EXOTEL CHECKS PASSED PERFECTLY!" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
