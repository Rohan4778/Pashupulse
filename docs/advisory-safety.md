# PashuPulse — Advisory Clinical Safety Guardrails & Hallucination Defense

## 1. Safety Objectives

The PashuPulse platform is deployed in critical agricultural and veterinary contexts across India. Erroneous generative recommendations pose direct animal welfare, public health, and economic risks. The safety framework ensures:
1. No ungrounded medical diagnosis is asserted.
2. No prescription antibiotic or clinical medication dosage is self-administered by farmers.
3. No epidemiological hysteria (e.g. false claims of confirmed outbreaks) is triggered.
4. All advice is backed by registered veterinary authority referrals and official citations.

---

## 2. Guardrail Enforcement Rules

### 2.1. Antibiotic & Prescription Drug Guardrail
- **Prohibited**: Recommending prescription antibiotics (e.g. *oxytetracycline, enrofloxacin, ceftriaxone, amoxicillin, gentamicin, penicillin*) or specific dosages (`mg/kg`, `ml/kg`, `twice daily injection`).
- **Allowed**: Non-prescription supportive care (e.g. oral electrolyte solution, 1% potassium permanganate mouth wash, 2% sodium carbonate hoof wash, soft cereal gruel, glycerine-iodine topical paste for Orf scabs).
- **Sanitization Action**: If prohibited drugs/dosages are identified in generated text, they are immediately stripped and replaced by:
  > *"Specific antimicrobial therapy and clinical dosages must only be determined and administered by a registered veterinary practitioner after on-site physical evaluation."*

### 2.2. Outbreak Certainty Guardrail
- **Prohibited**: Assertions such as *"Outbreak is confirmed in District X"*, *"AI confirms disease outbreak"*, or *"95% chance of outbreak"*.
- **Enforced Wording**:
  > *"Elevated surveillance risk signal detected (Score: X/100). This decision-support metric warrants intensified on-site syndromic surveillance and field verification, but does NOT confirm a biological outbreak."*

### 2.3. Pathogen Virulence & Transmission Certainty Guardrail
- **Prohibited**: Speculative claims of "mutant lethal strains", "hyper-virulent variants", or "guaranteed 100% transmission".
- **Sanitization Action**: Flagged and removed from output payload.

### 2.4. Mandatory Decision-Support Disclaimers
Every generated payload must include:
- Farmer: *"AI-assisted advisory — verify with qualified veterinary personnel."*
- Vet: *"Decision Support Only — Verify Clinically. This guidance does not substitute professional clinical judgement or diagnostic laboratory testing."*
- Officer: *"Surveillance Decision Support — Field verification by state veterinary officers is required prior to enforcement of containment zones."*

