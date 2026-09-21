# PashuPulse — Backend Development Plan & SIH Roadmap

---

## 1. Project Phase Breakdown

```mermaid
timeline
    title PashuPulse Engineering Roadmap
    Phase 1 (Hackathon Foundation) : Architecture & Database Design : Core Spring Boot Monolith : Deterministic Triage Engine : Frontend Integration
    Phase 2 (Field & Lab Operations) : PostGIS Spatial Clustering : QR Code Cold Chain Tracking : Offline-first PWA Sync
    Phase 3 (Omnichannel & AI) : IVR / Telephony Voice Bot : Python ML Spatial Risk Models : Regional LLM Summarizer (RAG)
    Phase 4 (National Rollout) : State Animal Husbandry Integration : Cloud Native Deployment : One Health Cross-Surveillance
```

---

## 2. SIH Evaluation Criteria Alignment

| Evaluation Pillar | PashuPulse Architectural Response |
|---|---|
| **Novelty & Innovation** | Combining syndromic farmer alerts with an instant **deterministic veterinary triage engine** and **spatial PostGIS ring-containment** to stop livestock outbreaks before laboratory confirmation. |
| **Feasibility & Scalability** | Developed as a **Modular Monolith in Java 25 LTS** with **Spring Boot 3.3.x**, avoiding distributed complexity while maintaining strict domain separation for future microservice extraction. |
| **User Experience & Inclusivity** | Multi-lingual support (English, Marathi, Hindi), voice reporting for low-literacy farmers, instant actionable first-aid advice while awaiting veterinarian arrival. |
| **One Health Synergy** | Explicit tracking of zoonotic livestock diseases (Anthrax, Brucellosis, Rabies, Avian Influenza) with automatic escalation to public health authorities. |

---

## 3. Technology Stack Justification

1. **Java 25 LTS + Spring Boot 3.3.x**:
   - High performance, type safety, virtual threads for concurrent sensor/IVR telemetry, enterprise-grade JPA and security.
2. **PostgreSQL 16 + PostGIS**:
   - Industry-standard geospatial database capable of native `ST_DWithin`, `ST_Buffer`, and `ST_ClusterDBSCAN` operations for real-time ring vaccination and epidemic buffer calculations.
3. **Stateless JWT + RBAC**:
   - Secure role differentiation between Farmers, Para-vets, Veterinary Doctors, Lab Pathologists, and State Epidemiologists without session server overhead.

