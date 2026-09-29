package org.pashupulse.modules.vaccination;

import jakarta.annotation.PostConstruct;
import org.pashupulse.common.api.ApiResponse;
import org.pashupulse.common.exception.ResourceNotFoundException;
import org.pashupulse.common.security.SecurityUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalService;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/vaccinations")
public class VaccinationController {

    private final VaccinationRepository vaccinationRepository;
    private final AnimalService animalService;

    @Autowired
    public VaccinationController(VaccinationRepository vaccinationRepository,
                                 AnimalService animalService) {
        this.vaccinationRepository = vaccinationRepository;
        this.animalService = animalService;
    }

    public VaccinationController(VaccinationRepository vaccinationRepository) {
        this(vaccinationRepository, null);
    }

    // DEMO SEED DISABLED — do not auto-seed vaccinations on startup
    // @PostConstruct
    @Transactional
    public void seedInitialVaccinations() {
        if (false) { // disabled — was: vaccinationRepository.count() == 0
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

        if (SecurityUtils.isFarmer()) {
            if (animalService == null) {
                return ResponseEntity.ok(ApiResponse.success(Collections.emptyList()));
            }

            // 1. If animalId is specified, verify ownership first
            if (animalId != null && !animalId.isBlank()) {
                try {
                    animalService.getAnimalById(animalId.trim());
                } catch (ResourceNotFoundException e) {
                    throw new AccessDeniedException("You do not have permission to access vaccination records for this animal.");
                }

                List<VaccinationRecord> records = (status != null && !status.isBlank())
                        ? vaccinationRepository.findByAnimalIdAndStatus(animalId.trim(), status.trim())
                        : vaccinationRepository.findByAnimalId(animalId.trim());
                return ResponseEntity.ok(ApiResponse.success(records));
            }

            // 2. No animalId specified: return only records for authenticated farmer's owned animals
            List<Animal> ownedAnimals = animalService.getAllAnimals();
            if (ownedAnimals == null || ownedAnimals.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.success(Collections.emptyList()));
            }

            List<String> ownedAnimalIds = ownedAnimals.stream()
                    .map(Animal::getId)
                    .filter(id -> id != null && !id.isBlank())
                    .toList();

            if (ownedAnimalIds.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.success(Collections.emptyList()));
            }

            List<VaccinationRecord> records = (status != null && !status.isBlank())
                    ? vaccinationRepository.findByAnimalIdInAndStatus(ownedAnimalIds, status.trim())
                    : vaccinationRepository.findByAnimalIdIn(ownedAnimalIds);
            return ResponseEntity.ok(ApiResponse.success(records));
        }

        // VET / PARAVET / OFFICER / ADMIN retain full operational query access
        List<VaccinationRecord> list;
        if (animalId != null && !animalId.isBlank() && status != null && !status.isBlank()) {
            list = vaccinationRepository.findByAnimalIdAndStatus(animalId.trim(), status.trim());
        } else if (animalId != null && !animalId.isBlank()) {
            list = vaccinationRepository.findByAnimalId(animalId.trim());
        } else if (status != null && !status.isBlank()) {
            list = vaccinationRepository.findByStatus(status.trim());
        } else {
            list = vaccinationRepository.findAll();
        }
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PreAuthorize("hasAnyRole('VET', 'PARAVET', 'OFFICER', 'ADMIN')")
    @PatchMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<VaccinationRecord>> markComplete(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> payload) {
        if (SecurityUtils.isFarmer()) {
            throw new AccessDeniedException("Farmers are not authorized to complete vaccination records.");
        }
        VaccinationRecord record = vaccinationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vaccination record not found with id: " + id));
        record.setStatus("completed");
        record.setCompletedDate(LocalDate.now());
        if (payload != null && payload.containsKey("batchNumber")) {
            record.setBatchNumber(payload.get("batchNumber"));
        }
        VaccinationRecord saved = vaccinationRepository.save(record);
        return ResponseEntity.ok(ApiResponse.success("Vaccination marked completed", saved));
    }
}

