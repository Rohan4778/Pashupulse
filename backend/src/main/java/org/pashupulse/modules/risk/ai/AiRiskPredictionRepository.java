package org.pashupulse.modules.risk.ai;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AiRiskPredictionRepository extends JpaRepository<AiRiskPredictionEntity, String> {
    Optional<AiRiskPredictionEntity> findFirstByDistrictOrderByCreatedAtDesc(String district);
    List<AiRiskPredictionEntity> findByDistrictOrderByCreatedAtDesc(String district);
    List<AiRiskPredictionEntity> findAllByOrderByCreatedAtDesc();
}

