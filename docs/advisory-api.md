# PashuPulse — Advisory Intelligence API Specification

Base Path: `/api/v1/advisory`

---

## 1. Endpoints

### 1.1. Generate Farmer Advisory
- **Path**: `POST /api/v1/advisory/farmer`
- **Authorized Roles**: `ROLE_FARMER`, `ROLE_VET`, `ROLE_OFFICER`, `ROLE_ADMIN`
- **RBAC Ownership Rule**: If called by `ROLE_FARMER`, `caseId` must reference a case owned by the authenticated farmer (`farmerMobile`). Farmers cannot request district surveillance data.
- **Request Body**:
  ```json
  {
    "caseId": "CAS-1055",
    "animalId": "ANM-001",
    "species": "cow",
    "symptoms": ["fever", "mouth blisters", "salivation"],
    "description": "Blisters on mouth and tongue, drooling saliva",
    "district": "Satara",
    "language": "mr"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Farmer advisory generated successfully",
    "data": {
      "id": "RAG-ADV-12345",
      "caseId": "CAS-1055",
      "role": "FARMER",
      "language": "mr",
      "title": "प्राण्यांची तातडीची काळजी आणि विलगीकरण सल्ला",
      "summary": "लाळ्या खुरकूत (FMD) संशयित लक्षणे आढळली आहेत. आजारी प्राण्याला त्वरित वेगळे करा.",
      "immediateActions": [
        "आजारी जनावराला इतर जनावरांपासून त्वरित वेगळे बांधा.",
        "तोंडातील व्रण १% पोटॅशियम परमँगनेटच्या पाण्याने हलक्या हाताने स्वच्छ करा."
      ],
      "preventionActions": [
        "गोठ्यात चुना पावडर शिंपडा.",
        "दूध काढण्याचे भांडे व पाण्याची जागा निर्जंतुक करा."
      ],
      "escalationMessage": "त्वरित स्थानिक पशुवैद्यकीय अधिकाऱ्यांशी संपर्क साधा.",
      "riskLevel": "CRITICAL",
      "generationMode": "RAG_GROUNDED",
      "provider": "LOCAL_GROUNDED",
      "modelVersion": "pashupulse-rag-v1.0",
      "evidenceCount": 2,
      "sources": [
        {
          "title": "National Animal Disease Control Programme (NADCP) Guidelines",
          "organization": "Department of Animal Husbandry and Dairying (DAHD)",
          "citation": "DAHD FMD Standard Operating Protocol",
          "confidence": "HIGH"
        }
      ],
      "disclaimer": "AI-assisted advisory — verify with qualified veterinary personnel.",
      "createdAt": "2026-09-18T01:00:00Z"
    }
  }
  ```

---

### 1.2. Generate Vet Clinical Summary
- **Path**: `POST /api/v1/advisory/vet`
- **Authorized Roles**: `ROLE_VET`, `ROLE_OFFICER`, `ROLE_ADMIN` (FARMER receives 403)
- **Request Body**:
  ```json
  {
    "caseId": "CAS-1055",
    "language": "en"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": "RAG-ADV-54321",
      "caseId": "CAS-1055",
      "role": "VET",
      "language": "en",
      "title": "Clinical Differential & Diagnostic Guidance: Suspected Foot and Mouth Disease (FMD)",
      "summary": "Pyrexia accompanied by oral vesicular lesions in cloven-hoofed stock. Differential: Bovine Viral Diarrhea, Vesicular Stomatitis.",
      "immediateActions": [
        "Inspect buccal mucosa, dental pad, and interdigital coronary band for active/ruptured vesicles.",
        "Collect unruptured vesicular fluid or epithelial tissue in phosphate-buffered glycerin (pH 7.4-7.6) for antigen ELISA / RT-PCR."
      ],
      "preventionActions": [
        "Enforce strict biosecurity perimeter around affected shed.",
        "Review farm vaccination status under NADCP FMD schedule."
      ],
      "escalationMessage": "Notify District Disease Surveillance Unit and ICAR-NIVEDI portal.",
      "riskLevel": "CRITICAL",
      "generationMode": "RAG_GROUNDED",
      "provider": "LOCAL_GROUNDED",
      "modelVersion": "pashupulse-rag-v1.0",
      "evidenceCount": 2,
      "sources": [...],
      "disclaimer": "Decision Support Only — Verify Clinically. Guidance does not substitute clinical diagnosis."
    }
  }
  ```

---

### 1.3. Generate Officer Surveillance Advisory
- **Path**: `POST /api/v1/advisory/officer`
- **Authorized Roles**: `ROLE_OFFICER`, `ROLE_ADMIN` (FARMER and VET receive 403)
- **Request Body**:
  ```json
  {
    "district": "Satara",
    "language": "en",
    "containmentRadiusKm": 3.0,
    "surveillanceRadiusKm": 10.0
  }
  ```
  *(Note: `containmentRadiusKm` and `surveillanceRadiusKm` are optional planning parameters. Default values: 3.0 and 10.0).*

- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": "RAG-ADV-98765",
      "district": "Satara",
      "role": "OFFICER",
      "language": "en",
      "title": "District Surveillance Advisory & Outbreak Containment Protocol: Satara",
      "summary": "Elevated AI Surveillance Risk Score: 95/100 (HIGH). Predominant syndromic cluster: Suspected Foot and Mouth Disease. Decision-support signal — on-site clinical verification required.",
      "immediateActions": [
        "Deploy Rapid Response Veterinary Team to active clusters in Satara.",
        "Establish illustrative/configurable surveillance zones (planning defaults: 3 km inner containment perimeter and 10 km outer surveillance buffer zone, subject to local geographical delineation and field veterinary assessment).",
        "Direct veterinary dispensaries to initiate active syndromic search in adjoining talukas."
      ],
      "preventionActions": [
        "Verify village NADCP vaccination booster coverage.",
        "Issue transit check-post advisory to restrict movement of cloven-hoofed livestock.",
        "Surveillance zone perimeters are illustrative spatial planning tools and require physical verification and formal delineation by the District Veterinary Officer / Rapid Response Team before statutory enforcement."
      ],
      "escalationMessage": "Report preliminary clinical findings to State Directorate of Animal Husbandry.",
      "riskLevel": "HIGH",
      "generationMode": "RAG_GROUNDED",
      "provider": "LOCAL_GROUNDED",
      "modelVersion": "pashupulse-rag-v1.0",
      "evidenceCount": 3,
      "containmentRadiusKm": 3.0,
      "surveillanceRadiusKm": 10.0,
      "zoneStatusNotice": "Illustrative / Configurable Surveillance Zone (Pending Field Delineation)",
      "sources": [...],
      "disclaimer": "Surveillance Decision Support — Recommended containment and buffer zones are illustrative planning defaults. Statutory enforcement requires on-ground epidemiological delineation and authorization by the District Veterinary Officer."
    }
  }
  ```

---

### 1.4. Query Advisory by Case
- **Path**: `GET /api/v1/advisory/case/{caseId}`
- **Authorized Roles**: `ROLE_FARMER` (own case only), `ROLE_VET`, `ROLE_OFFICER`, `ROLE_ADMIN`

### 1.5. Query Disease Knowledge Guidance
- **Path**: `GET /api/v1/advisory/disease/{disease}`
- **Authorized Roles**: `ROLE_FARMER`, `ROLE_VET`, `ROLE_OFFICER`, `ROLE_ADMIN`

