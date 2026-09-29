package org.pashupulse.modules.vaccination;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VaccinationRepository extends JpaRepository<VaccinationRecord, String> {
    List<VaccinationRecord> findByAnimalId(String animalId);
    List<VaccinationRecord> findByStatus(String status);
    List<VaccinationRecord> findByDistrict(String district);
    List<VaccinationRecord> findByAnimalIdIn(List<String> animalIds);
    List<VaccinationRecord> findByAnimalIdInAndStatus(List<String> animalIds, String status);
    List<VaccinationRecord> findByAnimalIdAndStatus(String animalId, String status);
}

