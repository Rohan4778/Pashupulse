package org.pashupulse.modules.vet;

import org.pashupulse.modules.animal.PassportTimeline;
import org.pashupulse.modules.animal.PassportTimelineRepository;
import org.pashupulse.modules.cases.CaseService;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.lab.LabSample;
import org.pashupulse.modules.lab.LabSampleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;

@Service
public class VetOperationsService {

    private final ClinicalExamRepository examRepository;
    private final TreatmentRepository treatmentRepository;
    private final LabSampleRepository labSampleRepository;
    private final CaseService caseService;
    private final PassportTimelineRepository timelineRepository;

    public VetOperationsService(ClinicalExamRepository examRepository,
                                TreatmentRepository treatmentRepository,
                                LabSampleRepository labSampleRepository,
                                CaseService caseService,
                                PassportTimelineRepository timelineRepository) {
        this.examRepository = examRepository;
        this.treatmentRepository = treatmentRepository;
        this.labSampleRepository = labSampleRepository;
        this.caseService = caseService;
        this.timelineRepository = timelineRepository;
    }

    @Transactional
    public ClinicalExamination recordClinicalExamination(ClinicalExamination exam) {
        // Security Hardening (Step 14.3 / HIGH-02): Ignore client-supplied ID and generate server-side ID
        String newExamId;
        do {
            newExamId = "EXM-" + (100 + new Random().nextInt(900));
        } while (examRepository.existsById(newExamId));
        exam.setId(newExamId);
        if (exam.getDate() == null) {
            exam.setDate(LocalDate.now());
        }

        // Auto-fill animalId & animalName from case if missing
        if ((exam.getAnimalId() == null || exam.getAnimalId().isBlank()) && exam.getCaseId() != null) {
            try {
                SurveillanceCase sc = caseService.getCaseById(exam.getCaseId());
                exam.setAnimalId(sc.getAnimalId());
                if (exam.getAnimalName() == null || exam.getAnimalName().isBlank()) {
                    exam.setAnimalName(sc.getAnimalName());
                }
            } catch (Exception ignored) {}
        }

        if (exam.getWeight() == null || exam.getWeight().isBlank()) {
            exam.setWeight("350 kg");
        }
        if (exam.getRespiratoryCondition() == null || exam.getRespiratoryCondition().isBlank()) {
            exam.setRespiratoryCondition("Normal");
        }
        if (exam.getMucousMembrane() == null || exam.getMucousMembrane().isBlank()) {
            exam.setMucousMembrane("Normal pink");
        }
        if (exam.getPhysicalObservations() == null || exam.getPhysicalObservations().isBlank()) {
            exam.setPhysicalObservations("Clinical examination completed.");
        }
        if (exam.getClinicalDiagnosis() == null || exam.getClinicalDiagnosis().isBlank()) {
            exam.setClinicalDiagnosis("Suspected Foot and Mouth Disease (FMD)");
        }
        if (exam.getVetName() == null || exam.getVetName().isBlank()) {
            exam.setVetName("Dr. Sunita Deshmukh");
        }
        if (exam.getTemperature() == null || exam.getTemperature().isBlank()) {
            exam.setTemperature("102.5 °F");
        }

        ClinicalExamination saved = examRepository.save(exam);

        // Auto update surveillance case to under_review if currently pending
        if (exam.getCaseId() != null && !exam.getCaseId().isBlank()) {
            try {
                caseService.updateCaseStatus(exam.getCaseId(), "under_review", "Clinical examination completed by " + exam.getVetName());
            } catch (Exception ignored) {}
        }

        // Record event in passport timeline
        if (saved.getAnimalId() != null && !saved.getAnimalId().isBlank()) {
            try {
                PassportTimeline timeline = new PassportTimeline();
                timeline.setId("tml_" + System.currentTimeMillis());
                timeline.setAnimalId(saved.getAnimalId());
                timeline.setDate(saved.getDate());
                timeline.setTitle("Clinical Examination (" + saved.getId() + ")");
                timeline.setType("checkup");
                timeline.setDescription("Diagnosis: " + saved.getClinicalDiagnosis() + ". Temp: " + saved.getTemperature() + ", Weight: " + saved.getWeight() + ". Observations: " + saved.getPhysicalObservations());
                timeline.setActor(saved.getVetName() != null ? saved.getVetName() : "Veterinary Officer");
                timeline.setStatusBadge("COMPLETED");
                timelineRepository.save(timeline);
            } catch (Exception ignored) {}
        }

        return saved;
    }

    public List<ClinicalExamination> getClinicalExaminations(String caseId) {
        return caseId != null && !caseId.isBlank()
                ? examRepository.findByCaseId(caseId)
                : examRepository.findAll();
    }

    @Transactional
    public Treatment recordTreatment(Treatment treatment) {
        // Security Hardening (Step 14.3 / HIGH-02): Ignore client-supplied ID and generate server-side ID
        String newTreatmentId;
        do {
            newTreatmentId = "TX-" + (200 + new Random().nextInt(800));
        } while (treatmentRepository.existsById(newTreatmentId));
        treatment.setId(newTreatmentId);
        if (treatment.getDate() == null) {
            treatment.setDate(LocalDate.now());
        }

        // Auto-fill animalId & animalName from case if missing
        if ((treatment.getAnimalId() == null || treatment.getAnimalId().isBlank()) && treatment.getCaseId() != null) {
            try {
                SurveillanceCase sc = caseService.getCaseById(treatment.getCaseId());
                treatment.setAnimalId(sc.getAnimalId());
                if (treatment.getAnimalName() == null || treatment.getAnimalName().isBlank()) {
                    treatment.setAnimalName(sc.getAnimalName());
                }
            } catch (Exception ignored) {}
        }

        Treatment saved = treatmentRepository.save(treatment);

        // Record event in passport timeline
        if (saved.getAnimalId() != null && !saved.getAnimalId().isBlank()) {
            try {
                PassportTimeline timeline = new PassportTimeline();
                timeline.setId("tml_" + System.currentTimeMillis());
                timeline.setAnimalId(saved.getAnimalId());
                timeline.setDate(saved.getDate());
                timeline.setTitle("Treatment Prescribed (" + saved.getId() + ")");
                timeline.setType("treatment");
                timeline.setDescription("Rx: " + saved.getMedicineName() + " (" + saved.getDosage() + ", " + saved.getDuration() + "). " + saved.getInstructions());
                timeline.setActor(saved.getVetName() != null ? saved.getVetName() : "Veterinary Officer");
                timeline.setStatusBadge("ACTIVE");
                timelineRepository.save(timeline);
            } catch (Exception ignored) {}
        }

        return saved;
    }

    public List<Treatment> getTreatments(String caseId) {
        return caseId != null && !caseId.isBlank()
                ? treatmentRepository.findByCaseId(caseId)
                : treatmentRepository.findAll();
    }

    @Transactional
    public LabSample recordLabSample(LabSample sample) {
        // Security Hardening (Step 14.3 / HIGH-02): Ignore client-supplied ID and generate server-side ID
        long nextNum = labSampleRepository.count() + 1;
        String newSampleId = "SMP-" + String.format("%04d", nextNum);
        while (labSampleRepository.existsById(newSampleId)) {
            nextNum++;
            newSampleId = "SMP-" + String.format("%04d", nextNum);
        }
        sample.setId(newSampleId);
        if (sample.getCollectionDate() == null || sample.getCollectionDate().isBlank()) {
            sample.setCollectionDate(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        }
        if (sample.getStatus() == null || sample.getStatus().isBlank()) {
            sample.setStatus("collected");
        }

        // Auto-fill animalId & animalName from case if missing
        if ((sample.getAnimalId() == null || sample.getAnimalId().isBlank()) && sample.getCaseId() != null) {
            try {
                SurveillanceCase sc = caseService.getCaseById(sample.getCaseId());
                sample.setAnimalId(sc.getAnimalId());
                if (sample.getAnimalName() == null || sample.getAnimalName().isBlank()) {
                    sample.setAnimalName(sc.getAnimalName());
                }
            } catch (Exception ignored) {}
        }

        LabSample saved = labSampleRepository.save(sample);

        // Record event in passport timeline
        if (saved.getAnimalId() != null && !saved.getAnimalId().isBlank()) {
            try {
                PassportTimeline timeline = new PassportTimeline();
                timeline.setId("tml_" + System.currentTimeMillis());
                timeline.setAnimalId(saved.getAnimalId());
                timeline.setDate(LocalDate.now());
                timeline.setTitle("Lab Sample Collected (" + saved.getId() + ")");
                timeline.setType("diagnostic");
                timeline.setDescription("Sample: " + saved.getSampleType() + " dispatched to " + saved.getDestinationLab() + " under cold chain (" + saved.getStorageTemp() + ").");
                timeline.setActor(saved.getCollectedBy() != null ? saved.getCollectedBy() : "Veterinary Officer");
                timeline.setStatusBadge(saved.getStatus().toUpperCase());
                timelineRepository.save(timeline);
            } catch (Exception ignored) {}
        }

        return saved;
    }

    public List<LabSample> getLabSamples(String caseId) {
        return caseId != null && !caseId.isBlank()
                ? labSampleRepository.findByCaseId(caseId)
                : labSampleRepository.findAll();
    }
}

