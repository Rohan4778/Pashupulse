# PashuPulse — Advisory Architecture & Reuse Audit

## 1. Current State Audit

| Component | Location | Current Role | GenAI + RAG Strategy |
| :--- | :--- | :--- | :--- |
| **`Advisory.java`** | `org.pashupulse.modules.advisory` | Entity for public broadcast bulletins | Preserved intact. Used for state/district-wide broadcasts. |
| **`AdvisoryController.java`** | `/api/v1/advisories` | CRUD for public bulletins | Preserved intact. Handled by Officers/Admin. |
| **`advisories` Table** | PostgreSQL (port 5433) | Stores 3 seeded broadcast bulletins | Unmodified to avoid breaking existing Farmer/Officer bulletin views. |
| **`DeterministicTriageEngine.java`** | `org.pashupulse.modules.triage` | 1st-line rule-based clinical scoring | Reused as primary input to `AdvisoryContextBuilder`. Never superseded. |
| **`AiRiskIntelligenceService.java`** | `org.pashupulse.modules.risk.ai` | Hybrid tripartite district risk (Rule + ML + Weather) | Injected into Officer surveillance context. Score used as surveillance priority signal. |
| **`AISuggestionPanel.tsx`** | `frontend/src/modules/vet` | Displays rule-based triage differential | Enhanced with dedicated tab for RAG-grounded AI Clinical Summary. |
| **`AdvisoriesPage.tsx`** | `frontend/src/modules/farmer` | Displays broadcast bulletin cards | Enhanced with dynamic AI Case Guidance & verified source links. |
| **`AdvisoryManagementPage.tsx`** | `frontend/src/modules/officer` | Form for manual bulletin authoring | Enhanced with "Draft AI Surveillance Advisory" button using RAG. |

---

## 2. Reuse & Data Flow Mapping

1. **Farmer Advisory Flow**:
   - `SurveillanceCase` $\rightarrow$ `DeterministicTriageEngine` $\rightarrow$ `AdvisoryContext` $\rightarrow$ `KnowledgeRetriever` $\rightarrow$ `LocalGroundedAdvisoryProvider` $\rightarrow$ `AdvisorySafetyValidator` $\rightarrow$ `RagAdvisoryEntity` $\rightarrow$ Farmer UI.
2. **Vet Clinical Summary Flow**:
   - `caseId` $\rightarrow$ `SurveillanceCase` + `ClinicalExamination` + `LabSample` $\rightarrow$ `AdvisoryContext` $\rightarrow$ `KnowledgeRetriever` $\rightarrow$ `LocalGroundedAdvisoryProvider` $\rightarrow$ `AdvisorySafetyValidator` $\rightarrow$ Vet UI.
3. **Officer Surveillance Advisory Flow**:
   - `district` $\rightarrow$ `AiRiskIntelligenceService.predictRiskForDistrict()` + Active Cluster Counts $\rightarrow$ `AdvisoryContext` $\rightarrow$ `KnowledgeRetriever` $\rightarrow$ `LocalGroundedAdvisoryProvider` $\rightarrow$ `AdvisorySafetyValidator` $\rightarrow$ Officer Advisory Composer.

---

## 3. Data Integrity & Safety Guarantees

- **No Data Leakage**: Temporal cutoff in risk intelligence is respected.
- **Zero Breaking Changes**: Existing tests (`DeterministicTriageEngineTest`, `RiskPredictionModelTest`, `AiRiskIntelligenceServiceTest`, `CaseWorkflowServiceTest`) run independently and remain green.
- **Zero Hallucination Risk**: Knowledge chunks are pre-verified against DAHD, NADCP, and ICAR published guidelines.

