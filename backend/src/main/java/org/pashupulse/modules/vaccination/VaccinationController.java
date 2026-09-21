package org.pashupulse.modules.vaccination;

import jakarta.annotation.PostConstruct;
import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/vaccinations")
public class VaccinationController {

    private final VaccinationRepository vaccinationRepository;

    public VaccinationController(VaccinationRepository vaccinationRepository) {
        this.vaccinationRepository = vaccinationRepository;
    }

    @PostConstruct
    @Transactional
    public void seedInitialVaccinations() {
        if (vaccinationRepository.count() == 0) {
            VaccinationRecord v1 = new VaccinationRecord();
            v1.setId("vac_1");
            v1.setAnimalId("anm_1");
            v1.setAnimalName("Gauri (Gir Cow)");
            v1.setAnimalType("cow");
            v1.setVaccineName("Raksha Ovac (FMD)");
            v1.setDiseaseTarget("Foot & Mouth Disease");
            v1.setDueDate(LocalDate.parse("2026-09-15"));
            v1.setStatus("upcoming");
            v1.setBatchNumber("RO-2026-X49");
            v1.setDispensaryName("Shirwal Veterinary Dispensary");
            v1.setAssignedVet("Dr. Sunita Deshmukh");
            vaccinationRepository.save(v1);

            VaccinationRecord v2 = new VaccinationRecord();
            v2.setId("vac_2");
            v2.setAnimalId("anm_2");
            v2.setAnimalName("Laxmi (Murrah Buffalo)");
            v2.setAnimalType("buffalo");
            v2.setVaccineName("Lumpi-ProVacInd");
            v2.setDiseaseTarget("Lumpy Skin Disease");
            v2.setDueDate(LocalDate.parse("2026-08-20"));
            v2.setCompletedDate(LocalDate.parse("2026-08-18"));
            v2.setStatus("completed");
            v2.setBatchNumber("LSD-MH-771");
            v2.setDispensaryName("Shirwal Veterinary Dispensary");
            v2.setAssignedVet("Dr. Sunita Deshmukh");
            vaccinationRepository.save(v2);

            VaccinationRecord v3 = new VaccinationRecord();
            v3.setId("vac_3");
            v3.setAnimalId("anm_4");
            v3.setAnimalName("Sonu (Osmanabadi Goat)");
            v3.setAnimalType("goat");
            v3.setVaccineName("PPR-VAC Freeze Dried");
            v3.setDiseaseTarget("PPR (Goat Plague)");
            v3.setDueDate(LocalDate.parse("2026-07-10"));
            v3.setStatus("missed");
            v3.setBatchNumber("PPR-IVRI-902");
            v3.setDispensaryName("Shirwal Veterinary Dispensary");
            v3.setAssignedVet("Dr. Sunita Deshmukh");
            vaccinationRepository.save(v3);
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<VaccinationRecord>>> getVaccinations(
            @RequestParam(required = false) String animalId,
            @RequestParam(required = false) String status) {
        List<VaccinationRecord> list;
        if (animalId != null) {
            list = vaccinationRepository.findByAnimalId(animalId);
        } else if (status != null) {
            list = vaccinationRepository.findByStatus(status);
        } else {
            list = vaccinationRepository.findAll();
        }
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<VaccinationRecord>> markComplete(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> payload) {
        VaccinationRecord record = vaccinationRepository.findById(id).orElseThrow();
        record.setStatus("completed");
        record.setCompletedDate(LocalDate.now());
        if (payload != null && payload.containsKey("batchNumber")) {
            record.setBatchNumber(payload.get("batchNumber"));
        }
        VaccinationRecord saved = vaccinationRepository.save(record);
        return ResponseEntity.ok(ApiResponse.success("Vaccination marked completed", saved));
    }
}

