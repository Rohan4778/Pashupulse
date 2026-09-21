# PashuPulse — GenAI + RAG Advisory Intelligence Architecture

## 1. System Overview

The GenAI + RAG Advisory Intelligence module operates as an evidence-grounded decision-support layer built upon the verified PashuPulse platform. It transforms complex clinical cases, epidemiological risk signals, and farm vulnerability metrics into safe, role-tailored advisories for Farmers, Veterinarians, and District Officers.

```mermaid
flowchart TD
    subgraph UI ["User Interfaces"]
        FarmerUI["Farmer UI<br/>(Advisories & Case Guidance)"]
        VetUI["Vet UI<br/>(AISuggestionPanel & Case Details)"]
        OfficerUI["Officer UI<br/>(Advisory Management & Surveillance)"]
    end

    subgraph API ["REST API Layer (/api/v1/advisory)"]
        Ctrl["AdvisoryIntelligenceController<br/>(RBAC & Tenant Ownership Checks)"]
    end

    subgraph RAG_Core ["GenAI & RAG Core Pipeline"]
        ContextBuilder["AdvisoryContextBuilder<br/>(Case, Animal, Symptoms, Risk, Weather, Farm)"]
        Retriever["KnowledgeRetriever<br/>(DAHD / NADCP / ICAR Corpus)"]
        Evidence["Verified Evidence Chunks<br/>(FMD, LSD, PPR, Orf, HS, BQ, Biosecurity)"]
        Provider["AiAdvisoryProvider<br/>(LOCAL_GROUNDED / Extensible LLM Interface)"]
        Safety["AdvisorySafetyValidator<br/>(Drug/Dosage, Outbreak Claim, Virulence Guards)"]
    end

    subgraph Persistence ["PostgreSQL 18 (Port 5433)"]
        RagTable[("rag_advisories<br/>(Role, Language, Evidence, Citations, Audit Metadata)")]
        BroadcastTable[("advisories<br/>(Existing public broadcast bulletins)")]
    end

    FarmerUI -->|POST /api/v1/advisory/farmer| Ctrl
    VetUI -->|POST /api/v1/advisory/vet| Ctrl
    OfficerUI -->|POST /api/v1/advisory/officer| Ctrl
    Ctrl --> ContextBuilder
    ContextBuilder --> Retriever
    Retriever --> Evidence
    Evidence --> Provider
    ContextBuilder --> Provider
    Provider --> Safety
    Safety -->|Sanitized & Validated Advisory| RagTable
    Safety -->|JSON Payload| Ctrl
    OfficerUI -.->|Publish Draft| BroadcastTable
```

---

## 2. Invariant Architectural Principles

1. **Clinical Primacy**: The deterministic rule-based triage engine (`DeterministicTriageEngine.java`) remains the first-line authoritative assessment. GenAI produces advisory guidance, never autonomous diagnoses.
2. **Epidemiological Risk Separation**: The hybrid AI Risk Intelligence score ($0.40 \times \text{Rule} + 0.40 \times \text{ML} + 0.20 \times \text{Weather}$) represents geographic surveillance urgency. It is **never** transformed into an outbreak confirmation or probability percentage.
3. **Evidence Grounding**: No advice is generated without citation to verified official authorities (DAHD, NADCP, ICAR-IVRI, ICAR-NIVEDI, ICAR-CIRG).
4. **Safety Interventions**: Prohibits ungrounded antibiotic prescriptions, exact clinical dosages, and sensationalist claims.
5. **Honest Provider Abstraction**: Powered by `LOCAL_GROUNDED` synthesis using deterministic retrieval. External models are only engaged when authenticated via valid API credentials.

---

## 3. Component Details

### 3.1. KnowledgeRetriever
Retrieves verified knowledge chunks by indexing:
- Disease condition (e.g. `FMD`, `LSD`, `PPR`, `Orf`, `HS`, `BQ`, `Foot Rot`, `General Biosecurity`)
- Species compatibility (`CATTLE`, `BUFFALO`, `GOAT`, `SHEEP`)
- Target audience role (`FARMER`, `VET`, `OFFICER`)
- Language code (`en`, `hi`, `mr`)

If query indicators lack verified knowledge, a safe fallback is issued:
> *"Insufficient verified guidance available for the specified condition. Please arrange an immediate physical examination by a qualified veterinary doctor."*

### 3.2. AdvisorySafetyValidator
Executes deterministic AST and regex pattern scans:
- **Prescription Antibiotics & Dosages**: Scans for names (e.g. *oxytetracycline, enrofloxacin, penicillin, ivermectin*) and dosages (e.g. *mg/kg, ml, twice daily*). If found, replaces with registered vet referral.
- **Outbreak Certainty Claims**: Replaces "confirmed outbreak" with "elevated surveillance alert".
- **Pathogen Virulence & Mortality**: Sanitizes unsubstantiated percentage assertions.
- **Mandatory Disclaimer**: Appends *"AI-assisted advisory — verify with qualified veterinary personnel."*

### 3.3. PostgreSQL Schema (`rag_advisories`)
Full auditability and reproducibility:
- `id`: Unique identifier (`RAG-ADV-...`)
- `case_id`: Optional link to `surveillance_cases`
- `district`: Target district
- `role`: Recipient role (`FARMER`, `VET`, `OFFICER`)
- `language`: Output language (`en`, `hi`, `mr`)
- `title`, `summary`, `content`: Advisory textual sections
- `immediate_actions`: JSON array of urgent steps
- `prevention_actions`: JSON array of biosecurity steps
- `escalation_message`: Emergency instructions
- `risk_level`: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`
- `generation_mode`: `RAG_GROUNDED`
- `provider`: `LOCAL_GROUNDED`
- `model_version`: `pashupulse-rag-v1.0`
- `evidence_count`: Number of matched knowledge chunks
- `source_references`: JSON array of official citations
- `created_at`: Generation timestamp

