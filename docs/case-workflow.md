# PashuPulse — Case Lifecycle & Triage Workflow Specification

---

## 1. Case Lifecycle State Machine

The livestock health surveillance lifecycle links the farmer's initial distress signal to definitive laboratory diagnosis, veterinary treatment, and outbreak resolution.

```mermaid
stateDiagram-v2
    [*] --> REPORTED: Farmer / Paravet files report
    REPORTED --> TRIAGED: Deterministic Rule Engine evaluates symptoms
    TRIAGED --> ASSIGNED: Local Dispensary Veterinarian notified
    ASSIGNED --> UNDER_INVESTIGATION: Vet reaches farm & conducts clinical exam
    
    UNDER_INVESTIGATION --> TREATMENT: Minor clinical condition (No lab needed)
    UNDER_INVESTIGATION --> SAMPLE_COLLECTED: Notifiable / Epidemic suspected
    
    SAMPLE_COLLECTED --> LAB_PENDING: Sample in cold-chain transit to Lab
    LAB_PENDING --> CONFIRMED: Laboratory confirms positive pathogen
    LAB_PENDING --> RULED_OUT: Laboratory confirms negative / alternate etiology
    
    CONFIRMED --> TREATMENT: Prescription + Quarantine + Ring Vaccination
    RULED_OUT --> TREATMENT: Symptomatic treatment
    
    TREATMENT --> MONITORING: Follow-up observation window (3-7 days)
    MONITORING --> RESOLVED: Animal recovered / Vitals restored
    MONITORING --> ESCALATED: Condition deteriorates / Mortality reported
    
    ESCALATED --> UNDER_INVESTIGATION: Senior Pathologist / Epidemiologist visit
    RESOLVED --> CLOSED: Case closed & archived in animal passport
    CLOSED --> [*]
```

---

## 2. Detailed State Descriptions & Transition Rules

| State | Responsible Actor | Prerequisites | Post-Transition Actions |
|---|---|---|---|
| **`REPORTED`** | Farmer, Paravet, or IVR System | Animal registered in system; at least 1 symptom selected. | Auto-enqueued into Triage Engine. |
| **`TRIAGED`** | System (Rule Engine) | `REPORTED` state. | Calculates risk score (0–100), priority (`routine`, `urgent`, `critical`), and provisional matching conditions. |
| **`ASSIGNED`** | System / Block Officer | Vet jurisdiction matches farm's taluka/village. | Push notification & SMS alert sent to assigned Doctor. Case appears in Doctor's Route Plan. |
| **`UNDER_INVESTIGATION`**| Veterinarian | Doctor arrives at farm; begins clinical examination. | Clinical examination record (`EXM-...`) recorded with temperature, vitals, and physical observations. |
| **`SAMPLE_COLLECTED`** | Veterinarian | Symptoms indicate notifiable pathogen (FMD, Anthrax, LSD, PPR). | Sample record (`SMP-...`) created, barcoded, placed in cold chain. |
| **`LAB_PENDING`** | Diagnostic Lab | Specimen arrives at Regional Disease Investigation Section. | Custody acknowledged; PCR/ELISA analysis queued. |
| **`CONFIRMED`** | Lab Pathologist | Lab test detects target pathogen. | Automatically flags district risk zone; triggers ring vaccination advisory alert if epidemic pathogen. |
| **`RULED_OUT`** | Lab Pathologist | Lab test returns negative. | Relieves quarantine restriction; adjusts local risk index downward. |
| **`TREATMENT`** | Veterinarian | Clinical or confirmed diagnosis established. | Prescription record (`TX-...`) issued; administration instructions delivered to farmer in regional language. |
| **`MONITORING`** | Farmer & Paravet | Active treatment regimen completed. | Scheduled follow-up check; paravet checks recovery status. |
| **`RESOLVED`** | Veterinarian / Paravet | Animal normal, healthy, afebrile. | Animal health status updated to `healthy`; resolution summary recorded in animal passport. |
| **`CLOSED`** | System / Officer | 14 days post-resolution with no recurrence. | Immutable case archive. |

---

## 3. Deterministic Rule-Based Triage Matrix

The Triage Engine executes deterministic clinical rules based on approved veterinary epidemiological manuals:

| Symptom Cluster | Target Species | Suspected Condition | Risk Score | Priority | Zoonotic Warning |
|---|---|---|---|---|---|
| Fever + Oral Vesicles/Blisters + Frothy Salivation + Lameness | Cattle, Buffalo, Pig | **Foot and Mouth Disease (FMD)** | 92 / 100 | `critical` | No |
| Fever + Nodular Skin Eruptions + Enlarged Prescapular Lymph Nodes | Cattle, Buffalo | **Lumpy Skin Disease (LSD)** | 88 / 100 | `urgent` | No |
| High Fever + Sudden Death + Blood Discharge from Orifices + Unclotted Blood | Cattle, Sheep, Goat | **Anthrax (*Bacillus anthracis*)** | 98 / 100 | `critical` | **YES: Highly lethal to humans. Do NOT open carcass.** |
| Fever + Oral Erosion + Nasal Discharge + Foul Diarrhea | Sheep, Goat | **Peste des Petits Ruminants (PPR)** | 86 / 100 | `urgent` | No |
| High Fever + Submandibular Edema (Throat Swelling) + Stertorous Breathing | Cattle, Buffalo | **Haemorrhagic Septicaemia (HS)** | 90 / 100 | `critical` | No |
| High Fever + Crepitant Swelling over Rump/Shoulder + Lameness | Cattle | **Black Quarter (BQ)** | 88 / 100 | `urgent` | No |
| Papules & Scabs around lips and muzzle | Goat, Sheep | **Contagious Ecthyma (Orf)** | 75 / 100 | `urgent` | **YES: Wear protective gloves.** |
| Swollen Hot Udder Quarter + Abnormal Milk (Clots/Flakes) | Lactating Cow / Buffalo | **Clinical Mastitis** | 70 / 100 | `urgent` | No |
| Interdigital Lesion + Foul Odor + Lameness without Fever | Cattle, Sheep | **Foot Rot (*Fusobacterium*)** | 55 / 100 | `routine` | No |

---

## 4. Triage Output Schema (`AISuggestion` / `TriageResult`)

```json
{
  "riskScore": 92,
  "riskLevel": "CRITICAL",
  "priority": "critical",
  "suspectedConditions": [
    {
      "condition": "Foot and Mouth Disease (FMD)",
      "likelihood": "High",
      "reason": "Syndromic triad of high fever, vesicular oral erosions, and coronary band lameness in cloven-hoofed ruminant."
    }
  ],
  "recommendedChecks": [
    "Check rectal temperature and inspect dental pad / buccal mucosa for ruptured vesicles.",
    "Inspect interdigital space of all four hooves for erosion and secondary fly strike.",
    "Collect vesicular fluid and epithelial tags in 50% phosphate-buffered glycerine (pH 7.4) under cold chain."
  ],
  "suggestedActions": [
    "Quarantine infected animal immediately in isolated shed.",
    "Restrict visitor access and apply 4% sodium carbonate footbath at shed entrance.",
    "Notify Block Veterinary Officer for immediate 5 km ring vaccination deployment."
  ],
  "zoonoticWarning": null
}
```

