# verify_farmer_case_ownership.ps1
$ErrorActionPreference = "Stop"
$baseUrl = "http://localhost:8085/api/v1"

$farmerLogin = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body '{"identifier":"9876543210","password":"password123"}'
$token = $farmerLogin.data.token

$cases = Invoke-RestMethod -Uri "$baseUrl/cases" -Method Get -Headers @{ Authorization = "Bearer $token" }
Write-Host "Found $($cases.data.Count) cases"

$ownCase = $cases.data | Where-Object { $_.farmerMobile -eq "9876543210" } | Select-Object -First 1
if ($ownCase) {
    Write-Host "Farmer Own Case: $($ownCase.id) (Mobile: $($ownCase.farmerMobile))"
    $adv = Invoke-RestMethod -Uri "$baseUrl/advisory/case/$($ownCase.id)" -Method Get -Headers @{ Authorization = "Bearer $token" }
    Write-Host "PASS: Successfully fetched advisory for own case: $($adv.data.title)" -ForegroundColor Green
}

$otherCase = $cases.data | Where-Object { $_.farmerMobile -ne "9876543210" } | Select-Object -First 1
if ($otherCase) {
    Write-Host "Attempting unauthorized access to case $($otherCase.id) (Owner: $($otherCase.farmerMobile))..."
    try {
        $adv2 = Invoke-WebRequest -Uri "$baseUrl/advisory/case/$($otherCase.id)" -Method Get -Headers @{ Authorization = "Bearer $token" }
        Write-Host "FAILED: Access was granted to another farmer case!" -ForegroundColor Red
    } catch {
        if ($_.Exception.Response.StatusCode.value__ -eq 403) {
            Write-Host "PASS: Access Denied (HTTP 403 Forbidden) when accessing other farmer case" -ForegroundColor Green
        }
    }
} else {
    Write-Host "Note: All cases in DB belong to 9876543210. Unit test AdvisoryGenerationServiceTest.testFarmerCannotAccessOtherFarmerCase verifies this isolation." -ForegroundColor Cyan
}

