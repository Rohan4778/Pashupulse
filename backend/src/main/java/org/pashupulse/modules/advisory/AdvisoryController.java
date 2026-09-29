package org.pashupulse.modules.advisory;

import jakarta.annotation.PostConstruct;
import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Random;

@RestController
@RequestMapping("/api/v1/advisories")
public class AdvisoryController {

    private final AdvisoryRepository advisoryRepository;

    public AdvisoryController(AdvisoryRepository advisoryRepository) {
        this.advisoryRepository = advisoryRepository;
    }

    @PostConstruct
    @Transactional
    public void seedInitialAdvisories() {
        if (advisoryRepository.count() == 0) {
            Advisory a1 = new Advisory();
            a1.setId("adv_1");
            a1.setTitle("Monsoon Foot-Rot & Maggot Prevention");
            a1.setCategory("Seasonal Care");
            a1.setSeverity("urgent");
            a1.setDistrict("All Districts");
            a1.setPublishDate(LocalDate.parse("2026-08-28"));
            a1.setSummary("Heavy rains and muddy pastures increase the risk of hoof rot and bacterial infection in cattle and goats.");
            a1.setDetailedGuidance("Keep cowshed floors dry; inspect hooves daily; apply 5% Zinc Sulphate footbath.");
            a1.setActionTips("Separate limping animals; report foul hoof wounds to village vet.");
            a1.setSource("State Animal Husbandry Department & Disease Surveillance Unit");
            a1.setActive(true);
            advisoryRepository.save(a1);

            Advisory a2 = new Advisory();
            a2.setId("adv_2");
            a2.setTitle("Lumpy Skin Disease (LSD) Precautions");
            a2.setCategory("Epidemic Warning");
            a2.setSeverity("high");
            a2.setDistrict("Satara");
            a2.setPublishDate(LocalDate.parse("2026-08-20"));
            a2.setSummary("Vector-borne skin nodules reported in neighboring talukas. Vector control is strongly recommended.");
            a2.setDetailedGuidance("Use fly repellent sprays in sheds; isolate newly purchased stock for 14 days.");
            a2.setActionTips("Check cattle skin daily for round nodular lumps; report fever immediately.");
            a2.setSource("District Veterinary Officer & Epidemiologist");
            a2.setActive(true);
            advisoryRepository.save(a2);

            Advisory a3 = new Advisory();
            a3.setId("adv_3");
            a3.setTitle("Free Village FMD Vaccination Camp Notice");
            a3.setCategory("Vaccination Drive");
            a3.setSeverity("normal");
            a3.setDistrict("Satara");
            a3.setPublishDate(LocalDate.parse("2026-08-15"));
            a3.setSummary("Annual mass Foot and Mouth Disease booster campaign scheduled next week across all village centers.");
            a3.setDetailedGuidance("Camp location: Gram Panchayat dispensary; all animals 4+ months eligible.");
            a3.setActionTips("Keep registration tag ready; ensure animals are hydrated.");
            a3.setSource("National Animal Disease Control Programme (NADCP)");
            a3.setActive(true);
            advisoryRepository.save(a3);
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Advisory>>> getAdvisories() {
        List<Advisory> list = advisoryRepository.findByActiveTrueOrderByPublishDateDesc();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Advisory>> createAdvisory(@RequestBody Advisory advisory) {
        // Security Hardening (Step 14.3 / HIGH-02): Ignore client-supplied ID and generate server-side ID
        String newAdvisoryId;
        do {
            newAdvisoryId = "ADV-" + (100 + new Random().nextInt(900));
        } while (advisoryRepository.existsById(newAdvisoryId));
        advisory.setId(newAdvisoryId);
        if (advisory.getPublishDate() == null) {
            advisory.setPublishDate(LocalDate.now());
        }
        advisory.setActive(true);
        Advisory saved = advisoryRepository.save(advisory);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Advisory published successfully", saved));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<Advisory>> toggleAdvisory(@PathVariable String id) {
        Advisory adv = advisoryRepository.findById(id).orElseThrow();
        adv.setActive(!adv.getActive());
        Advisory saved = advisoryRepository.save(adv);
        return ResponseEntity.ok(ApiResponse.success("Advisory status toggled", saved));
    }
}

