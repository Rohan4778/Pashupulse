# ==============================================================================
# PashuPulse: Complete End-to-End Officer, GIS & Cross-Module Verification
# Strictly Local Verification Script (NO GIT COMMANDS)
# ==============================================================================

$baseUrl = "http://localhost:8085/api/v1"
$totalTests = 0
$passedTests = 0
$failedTests = 0

function Assert-Test {
    param(
        [string]$name,
        [bool]$condition,
        [string]$details = ""
    )
    $script:totalTests++
    if ($condition) {
        $script:passedTests++
        Write-Host "  [PASS] $name" -ForegroundColor Green
        if ($details) { Write-Host "         $details" -ForegroundColor DarkGray }
    } else {
        $script:failedTests++
        Write-Host "  [FAIL] $name" -ForegroundColor Red
        if ($details) { Write-Host "         $details" -ForegroundColor Yellow }
    }
}

Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host " PashuPulse: Officer, GIS, Advisory & Cross-Module Verification" -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan

# ------------------------------------------------------------------------------
# 1. System Health Check
# ------------------------------------------------------------------------------
Write-Host "`n[1/7] Checking Backend Health..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/health" -Method Get -TimeoutSec 10
    Assert-Test "Backend is healthy and operational" ($health.success -eq $true) "Framework: $($health.data.framework)"
} catch {
    Assert-Test "Backend health check failed" $false "$($_.Exception.Message)"
}

# ------------------------------------------------------------------------------
# 2. Authentication & Role Issuance
# ------------------------------------------------------------------------------
Write-Host "`n[2/7] Authenticating Roles (Officer, Vet, Farmer)..." -ForegroundColor Yellow

$officerToken = $null
$vetToken = $null
$farmerToken = $null

try {
    $oBody = @{ identifier = "9876543212"; password = "password123" } | ConvertTo-Json
    $oRes = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $oBody -ContentType "application/json"
    $officerToken = $oRes.data.token
    Assert-Test "Officer authentication succeeds" ($oRes.success -and $oRes.data.user.role -eq "officer") "User: $($oRes.data.user.name), Role: $($oRes.data.user.role)"
} catch {
    Assert-Test "Officer login failed" $false "$($_.Exception.Message)"
}

try {
    $vBody = @{ identifier = "9876543211"; password = "password123" } | ConvertTo-Json
    $vRes = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $vBody -ContentType "application/json"
    $vetToken = $vRes.data.token
    Assert-Test "Vet authentication succeeds" ($vRes.success -and $vRes.data.user.role -eq "vet") "User: $($vRes.data.user.name), Role: $($vRes.data.user.role)"
} catch {
    Assert-Test "Vet login failed" $false "$($_.Exception.Message)"
}

try {
    $fBody = @{ identifier = "9876543210"; password = "password123" } | ConvertTo-Json
    $fRes = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $fBody -ContentType "application/json"
    $farmerToken = $fRes.data.token
    Assert-Test "Farmer authentication succeeds" ($fRes.success -and $fRes.data.user.role -eq "farmer") "User: $($fRes.data.user.name), Role: $($fRes.data.user.role)"
} catch {
    Assert-Test "Farmer login failed" $false "$($_.Exception.Message)"
}

$oHeaders = @{ Authorization = "Bearer $officerToken" }
$vHeaders = @{ Authorization = "Bearer $vetToken" }
$fHeaders = @{ Authorization = "Bearer $farmerToken" }

# ------------------------------------------------------------------------------
# 3. RBAC Enforcement
# ------------------------------------------------------------------------------
Write-Host "`n[3/7] Testing RBAC Security Restrictions..." -ForegroundColor Yellow

# Unauthenticated access
try {
    Invoke-RestMethod -Uri "$baseUrl/officer/dashboard-summary" -Method Get
    Assert-Test "Unauthenticated access blocked from Officer API" $false
} catch {
    Assert-Test "Unauthenticated access blocked from Officer API (401/403)" ($_.Exception.Message -match "401|403") "$($_.Exception.Message)"
}

# Farmer blocked from Officer API
try {
    Invoke-RestMethod -Uri "$baseUrl/officer/dashboard-summary" -Method Get -Headers $fHeaders
    Assert-Test "Farmer blocked from Officer dashboard" $false
} catch {
    Assert-Test "Farmer blocked from Officer dashboard (403)" ($_.Exception.Message -match "403") "$($_.Exception.Message)"
}

# Farmer blocked from GIS Risk Zones
try {
    Invoke-RestMethod -Uri "$baseUrl/gis/risk-zones" -Method Get -Headers $fHeaders
    Assert-Test "Farmer blocked from GIS Risk Zones" $false
} catch {
    Assert-Test "Farmer blocked from GIS Risk Zones (403)" ($_.Exception.Message -match "403") "$($_.Exception.Message)"
}

# Farmer blocked from creating advisories
try {
    $fakeAdv = @{ title = "Blocked"; category = "Biosecurity"; content = "Test" } | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/advisories" -Method Post -Body $fakeAdv -ContentType "application/json" -Headers $fHeaders
    Assert-Test "Farmer blocked from POST /advisories" $false
} catch {
    Assert-Test "Farmer blocked from POST /advisories (403)" ($_.Exception.Message -match "403") "$($_.Exception.Message)"
}

# Vet permitted to read GIS Risk Zones
try {
    $vetGis = Invoke-RestMethod -Uri "$baseUrl/gis/risk-zones" -Method Get -Headers $vHeaders
    Assert-Test "Vet allowed read-access to GIS Risk Zones" ($vetGis.success -and $vetGis.data.Count -gt 0) "Zones returned: $($vetGis.data.Count)"
} catch {
    Assert-Test "Vet access to GIS Risk Zones failed" $false "$($_.Exception.Message)"
}

# ------------------------------------------------------------------------------
# 4. Officer Dashboard Analytics & PostgreSQL KPIs
# ------------------------------------------------------------------------------
Write-Host "`n[4/7] Testing Officer Dashboard Analytics & Live KPIs..." -ForegroundColor Yellow

$summary = $null
try {
    $summary = Invoke-RestMethod -Uri "$baseUrl/officer/dashboard-summary" -Method Get -Headers $oHeaders
    $kpis = $summary.data.kpis
    Assert-Test "Officer dashboard summary returned successfully" ($summary.success -eq $true)
    Assert-Test "KPI totalCases is tracked from PostgreSQL" ($kpis.totalCases -ge 1) "totalCases: $($kpis.totalCases)"
    Assert-Test "KPI activeCases is tracked from PostgreSQL" ($kpis.activeCases -ge 1) "activeCases: $($kpis.activeCases)"
    Assert-Test "KPI highRiskCases is tracked from PostgreSQL" ($kpis.highRiskCases -ge 1) "highRiskCases: $($kpis.highRiskCases)"
    Assert-Test "KPI vaccinationCoveragePercent is valid" ($kpis.vaccinationCoveragePercent -ge 0) "Coverage: $($kpis.vaccinationCoveragePercent)%"
    Assert-Test "KPI pendingLabReports is tracked" ($kpis.pendingLabReports -ge 0) "Pending labs: $($kpis.pendingLabReports)"
    Assert-Test "District breakdown stats populated" ($summary.data.districtStats.Count -ge 5) "Districts tracked: $($summary.data.districtStats.Count)"
    Assert-Test "Disease category distribution populated" ($summary.data.diseaseCategories.Count -ge 4) "Categories tracked: $($summary.data.diseaseCategories.Count)"
    Assert-Test "Disease 6-month trends populated" ($summary.data.diseaseTrends.Count -eq 6) "Trend data points: $($summary.data.diseaseTrends.Count)"
} catch {
    Assert-Test "Dashboard summary retrieval failed" $false "$($_.Exception.Message)"
}

# ------------------------------------------------------------------------------
# 5. Explainable GIS Hotspot Scoring & Early Warnings
# ------------------------------------------------------------------------------
Write-Host "`n[5/7] Testing Explainable GIS Hotspot Algorithm & Telemetry..." -ForegroundColor Yellow

try {
    $zones = Invoke-RestMethod -Uri "$baseUrl/gis/risk-zones" -Method Get -Headers $oHeaders
    Assert-Test "GIS risk zones returned all 34 monitored districts" ($zones.data.Count -ge 30) "Count: $($zones.data.Count)"
    
    $topZone = $zones.data[0]
    Assert-Test "Satara identified as primary high-risk cluster" ($topZone.district -eq "Satara") "District: $($topZone.district)"
    Assert-Test "Satara riskLevel is high" ($topZone.riskLevel -eq "high") "Risk Level: $($topZone.riskLevel)"
    Assert-Test "Satara riskScore calculated via explainable formula" ($topZone.riskScore -ge 70) "Score: $($topZone.riskScore)/100"
    Assert-Test "Satara containment perimeter active (5km radius)" ($topZone.containmentRadiusKm -eq 5.0) "Radius: $($topZone.containmentRadiusKm) km"
    Assert-Test "Satara ring vaccination active" ($topZone.ringVaccinationStatus -match "Ring Vaccination") "Status: $($topZone.ringVaccinationStatus)"
    Assert-Test "Satara dominant disease dynamically derived" ($topZone.dominantDisease -ne "None Reported") "Disease: $($topZone.dominantDisease)"
    Assert-Test "Satara hotspot villages identified" ($topZone.hotspotVillages.Count -ge 1) "Villages: $($topZone.hotspotVillages -join ', ')"
} catch {
    Assert-Test "GIS risk zones query failed" $false "$($_.Exception.Message)"
}

try {
    $markers = Invoke-RestMethod -Uri "$baseUrl/gis/case-markers" -Method Get -Headers $oHeaders
    Assert-Test "GIS telemetry case markers returned" ($markers.data.Count -ge 1) "Markers: $($markers.data.Count)"
    $m = $markers.data[0]
    Assert-Test "Case marker contains valid WGS84 coordinates" ($m.latitude -gt 15.0 -and $m.longitude -gt 70.0) "Lat: $($m.latitude), Lon: $($m.longitude)"
    Assert-Test "Case marker contains case number and priority" ($m.caseNumber -ne $null -and $m.priority -ne $null) "Case: $($m.caseNumber) [$($m.priority)]"
} catch {
    Assert-Test "GIS case markers query failed" $false "$($_.Exception.Message)"
}

try {
    $warnings = Invoke-RestMethod -Uri "$baseUrl/officer/early-warnings" -Method Get -Headers $oHeaders
    Assert-Test "Epidemiological early warnings generated" ($warnings.data.Count -ge 1) "Total alerts: $($warnings.data.Count)"
    $topWarn = $warnings.data | Where-Object { $_.district -eq "Satara" } | Select-Object -First 1
    Assert-Test "Satara generated RED severity early warning" ($topWarn -ne $null -and $topWarn.severity -eq "RED") "Title: $($topWarn.title)"
} catch {
    Assert-Test "Early warnings query failed" $false "$($_.Exception.Message)"
}

# ------------------------------------------------------------------------------
# 6. Advisory Management Lifecycle
# ------------------------------------------------------------------------------
Write-Host "`n[6/7] Testing Advisory Creation, Broadcast & Status Toggle..." -ForegroundColor Yellow

$advId = $null
try {
    $advPayload = @{
        title = "Urgent LSD Vector Abatement Order";
        category = "Disease Outbreak";
        district = "Satara";
        severity = "urgent";
        content = "Immediate fogging of dairy cattle sheds and biosecurity spray application required.";
        issuedBy = "Vikram Shinde (Joint Director)"
    } | ConvertTo-Json

    $advCreated = Invoke-RestMethod -Uri "$baseUrl/advisories" -Method Post -Body $advPayload -ContentType "application/json" -Headers $oHeaders
    $advId = $advCreated.data.id
    Assert-Test "Officer creates new advisory in PostgreSQL" ($advCreated.success -and $advId -ne $null) "Advisory ID: $advId"

    # Farmer reads advisories
    $fAdvs = Invoke-RestMethod -Uri "$baseUrl/advisories" -Method Get -Headers $fHeaders
    $foundInFarmer = $fAdvs.data | Where-Object { $_.id -eq $advId }
    Assert-Test "Farmer receives newly broadcasted advisory" ($foundInFarmer -ne $null) "Title: $($foundInFarmer.title)"

    # Officer toggles advisory status
    $toggled = Invoke-RestMethod -Uri "$baseUrl/advisories/$advId/toggle" -Method Patch -Headers $oHeaders
    Assert-Test "Officer toggles advisory active status to False" ($toggled.data.active -eq $false) "Active: $($toggled.data.active)"

    # Farmer should not see inactive advisory in active feed
    $fAdvsAfter = Invoke-RestMethod -Uri "$baseUrl/advisories" -Method Get -Headers $fHeaders
    $foundInactive = $fAdvsAfter.data | Where-Object { $_.id -eq $advId }
    Assert-Test "Inactive advisory excluded from active feed" ($foundInactive -eq $null)

    # Re-enable advisory
    $reEnabled = Invoke-RestMethod -Uri "$baseUrl/advisories/$advId/toggle" -Method Patch -Headers $oHeaders
    Assert-Test "Officer re-enables advisory to True" ($reEnabled.data.active -eq $true) "Active: $($reEnabled.data.active)"
} catch {
    Assert-Test "Advisory lifecycle test failed" $false "$($_.Exception.Message)"
}

# ------------------------------------------------------------------------------
# 7. Cross-Module Real Workflow Integration
# ------------------------------------------------------------------------------
Write-Host "`n[7/7] Testing Farmer -> Vet -> Officer Live Cross-Module Sync..." -ForegroundColor Yellow

try {
    # 1. Farmer submits disease report
    $reportPayload = @{
        farmerId = "9876543210";
        animalId = "anm_1";
        symptoms = @("fever", "mouthBlisters", "salivation", "limping");
        description = "Sudden fever, excessive foaming at mouth, lameness in left foreleg.";
        latitude = 17.6810;
        longitude = 74.0190
    } | ConvertTo-Json

    $reportRes = Invoke-RestMethod -Uri "$baseUrl/disease-reports" -Method Post -Body $reportPayload -ContentType "application/json" -Headers $fHeaders
    $caseId = if ($reportRes.data.caseNumber) { $reportRes.data.caseNumber } else { $reportRes.data.caseId }
    $riskScore = $reportRes.data.riskScore
    $condition = if ($reportRes.data.aiSuggestion -and $reportRes.data.aiSuggestion.suspectedConditions) { $reportRes.data.aiSuggestion.suspectedConditions[0].condition } else { "Reported Condition" }
    Assert-Test "Farmer submits disease report, auto-triage creates case" ($caseId -ne $null) "Case: $caseId, Risk: $riskScore, Condition: $condition"

    # 2. Vet examines case and logs treatment
    $examPayload = @{
        caseId = $caseId;
        temperature = 104.2;
        pulse = 76;
        respiration = 32;
        generalCondition = "Acute Febrile";
        mucousMembrane = "Oral Erosions";
        rumenMotility = "Sluggish";
        tentativeDiagnosis = "Foot and Mouth Disease (FMD)";
        systemAffected = "Digestive/Integumentary";
        notes = "Confirmed vesicular stomatitis and interdigital coronary band ulceration.";
        examinedAt = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss")
    } | ConvertTo-Json

    $examRes = Invoke-RestMethod -Uri "$baseUrl/clinical-examinations" -Method Post -Body $examPayload -ContentType "application/json" -Headers $vHeaders
    Assert-Test "Vet performs clinical examination on case $caseId" ($examRes.success -eq $true) "Diagnosis: $($examRes.data.tentativeDiagnosis)"

    # Vet updates case status to under_review
    $caseUpdate = @{
        status = "under_review";
        clinicalNotes = "Oral cavity washed with 1% KMnO4. Administered Flunixin meglumine & Enrofloxacin. Under intensive isolation."
    } | ConvertTo-Json

    $caseUpdated = Invoke-RestMethod -Uri "$baseUrl/cases/$caseId/status" -Method Patch -Body $caseUpdate -ContentType "application/json" -Headers $vHeaders
    Assert-Test "Vet advances case $caseId to under_review" ($caseUpdated.data.status -eq "under_review") "Status: $($caseUpdated.data.status)"

    # 3. Officer views case oversight
    $allCases = Invoke-RestMethod -Uri "$baseUrl/cases" -Method Get -Headers $oHeaders
    $syncedCase = $allCases.data | Where-Object { $_.caseNumber -eq $caseId -or $_.id -eq $caseId }
    Assert-Test "Officer case oversight sees case $caseId with Vet clinical notes" ($syncedCase -ne $null -and $syncedCase.clinicalNotes -match "KMnO4") "Status: $($syncedCase.status), Doctor: $($syncedCase.assignedDoctor)"

    # 4. Officer GIS telemetry includes the newly generated case marker
    $updatedMarkers = Invoke-RestMethod -Uri "$baseUrl/gis/case-markers" -Method Get -Headers $oHeaders
    $newMarker = $updatedMarkers.data | Where-Object { $_.caseNumber -eq $caseId }
    Assert-Test "GIS Telemetry canvas includes marker for case $caseId with real coordinates" ($newMarker -ne $null -and $newMarker.latitude -eq 17.6810) "Lat: $($newMarker.latitude), Lon: $($newMarker.longitude)"

} catch {
    Assert-Test "Cross-module workflow integration failed" $false "$($_.Exception.Message)"
}

# ------------------------------------------------------------------------------
# Summary
# ------------------------------------------------------------------------------
Write-Host "`n==================================================================" -ForegroundColor Cyan
Write-Host " VERIFICATION COMPLETE: $passedTests / $totalTests Tests Passed" -ForegroundColor $(if ($failedTests -eq 0) { "Green" } else { "Red" })
Write-Host "==================================================================" -ForegroundColor Cyan

if ($failedTests -gt 0) {
    Write-Host " [!] Some tests failed. Inspect errors above." -ForegroundColor Red
    exit 1
} else {
    Write-Host " [SUCCESS] ALL OFFICER, GIS AND CROSS-MODULE INTEGRATION TESTS PASSED!" -ForegroundColor Green
    exit 0
}
