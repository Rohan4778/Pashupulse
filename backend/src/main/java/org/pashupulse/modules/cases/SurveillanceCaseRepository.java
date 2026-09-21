package org.pashupulse.modules.cases;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SurveillanceCaseRepository extends JpaRepository<SurveillanceCase, String> {
    Optional<SurveillanceCase> findByCaseNumber(String caseNumber);
    List<SurveillanceCase> findByStatus(String status);
    List<SurveillanceCase> findByDistrict(String district);
    List<SurveillanceCase> findByFarmerMobileOrderByReportDateDesc(String farmerMobile);
    List<SurveillanceCase> findAllByOrderByReportDateDesc();
}

