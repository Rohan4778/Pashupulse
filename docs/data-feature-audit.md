# PashuPulse — Data Feature Audit & Feasibility Analysis

This audit documents the available PostgreSQL database tables, columns, record counts, feature definitions, and limitations for the AI Risk Intelligence layer.

---

## 1. Database Inventory (PostgreSQL Port 5433, Database: `pashupulse`)

| Table Name | Available Rows | Relevant Columns | Usability for AI Risk Intelligence |
| :--- | :---: | :--- | :--- |
| **`surveillance_cases`** | 14 | `id`, `district`, `village`, `latitude`, `longitude`, `report_date`, `status`, `priority`, `risk_score`, `suspected_condition`, `symptoms_text`, `animal_type` | **Primary Signal**: Provides temporal case volume (7d), severity ratio (critical/urgent), spatial coordinates (clustering), and circulating pathogen concentration. |
| **`disease_reports`** | 11 | `id`, `animal_type`, `symptoms_text`, `report_date`, `latitude`, `longitude`, `farmer_id` | **Validation & Cross-Check**: Validates report arrival velocity prior to case triage. |
| **`vaccination_records`**| 3 | `id`, `district`, `disease_target`, `status`, `completed_date`, `due_date` | **Partial Signal**: Provides district-level completed vs due vaccinations. Low sample count (3 rows) requires explicit limitation designation. |
| **`farms`** | 1 | `id`, `district`, `village`, `biosecurity_score`, `latitude`, `longitude` | **Partial Signal**: Farm-level biosecurity score exists for Satara (72/100). Baseline fallback applied for districts without registered farm audits. |
| **`clinical_examinations`**| 3 | `case_id`, `examination_date`, `clinical_diagnosis`, `temperature` | **Clinical Validation**: Confirms clinical severity of symptomatic cases. |
| **`advisories`** | 7 | `district`, `category`, `severity`, `publish_date`, `active` | **Intervention History**: Tracks existing government containment orders. |
| **`animals`** | 8 | `id`, `type`, `breed`, `health_status`, `owner_district` | **Host Susceptibility**: Species breakdown for bovine vs small ruminant density. |

---

## 2. Feature Definitions & Transformation

1. **`recentCaseCount7d`**:
   - **Source**: `surveillance_cases`
   - **Formula**: `COUNT(*) WHERE district = :district AND report_date >= (CURRENT_DATE - 7)`
   - **Current Data**: Satara has active cases reported within the past 7 days.
   - **Status**: **REAL DATA AVAILABLE**.

2. **`criticalUrgentRatio`**:
   - **Source**: `surveillance_cases`
   - **Formula**: `COUNT(priority IN ('critical', 'urgent')) / NULLIF(COUNT(*), 0)`
   - **Current Data**: In Satara, 11 of 14 cases are critical/urgent ($\approx 78.5\%$).
   - **Status**: **REAL DATA AVAILABLE**.

3. **`dominantDiseaseVelocity`**:
   - **Source**: `surveillance_cases`
   - **Formula**: `MAX(COUNT(suspected_condition)) / NULLIF(COUNT(*), 0)`
   - **Current Data**: Foot and Mouth Disease (FMD) represents $\approx 85\%$ of Satara cases.
   - **Status**: **REAL DATA AVAILABLE**.

4. **`vaccinationCoveragePercent`**:
   - **Source**: `vaccination_records`
   - **Formula**: `COUNT(status = 'completed') / NULLIF(COUNT(*), 0) * 100`
   - **Current Data**: 1 completed out of 3 records = $33.3\%$ in Satara. For other districts, defaults to regional public veterinary target baseline ($85.0\%$) with `FALLBACK` annotation.
   - **Status**: **LIMITED REAL DATA / HYBRID BASELINE**.

5. **`biosecurityDeficit`**:
   - **Source**: `farms`
   - **Formula**: `100.0 - AVG(biosecurity_score)`
   - **Current Data**: Satara farm biosecurity score is $72 \implies \text{Deficit} = 28$. Other districts default to moderate baseline ($35$) with `FALLBACK` annotation.
   - **Status**: **LIMITED REAL DATA / HYBRID BASELINE**.

6. **`spatialClusterDensity`**:
   - **Source**: `surveillance_cases`
   - **Formula**: Pairwise Haversine distance clustering of case coordinates within a $5\text{ km}$ radius.
   - **Current Data**: Malkapur and Shirwal case coordinates are clustered within $5 - 15\text{ km}$.
   - **Status**: **REAL DATA AVAILABLE**.

7. **`environmentalVectorStress`**:
   - **Source**: `WeatherProvider` (Agro-climatic model & optional API)
   - **Formula**: Function of temperature range ($24^\circ\text{C} - 32^\circ\text{C}$) and relative humidity ($> 75\%$) conducive to Culicoides/tick vector multiplication.
   - **Current Data**: Seasonal agro-climatic profile for Western Maharashtra post-monsoon.
   - **Status**: **AGRO-CLIMATIC MODEL / FALLBACK ACTIVE**.

---

## 3. Transparency & Integrity Statement

Because the real-world PashuPulse database currently contains 14 surveillance cases across Maharashtra (primarily focused on the Satara demonstration pilot), the AI model is designated as:
- **`modelMode`**: `"PROTOTYPE"`
- **`datasetMode`**: `"LIMITED_REAL_DATA"`
- **`disclaimer`**: "AI-Ready Risk Intelligence Prototype — limited real-world training data. Uses deterministic rule-based triage as the primary clinical safety net."

