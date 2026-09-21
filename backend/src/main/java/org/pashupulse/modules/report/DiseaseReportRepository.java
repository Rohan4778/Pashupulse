package org.pashupulse.modules.report;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DiseaseReportRepository extends JpaRepository<DiseaseReport, String> {
    List<DiseaseReport> findByAnimalId(String animalId);
    List<DiseaseReport> findByFarmerId(java.util.UUID farmerId);
    Optional<DiseaseReport> findByCaseNumber(String caseNumber);
    Optional<DiseaseReport> findByClientReportId(String clientReportId);
    boolean existsByClientReportId(String clientReportId);
    List<DiseaseReport> findAllByOrderByReportDateDesc();
}

