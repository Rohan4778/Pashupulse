package org.pashupulse.modules.lab;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LabSampleRepository extends JpaRepository<LabSample, String> {
    List<LabSample> findByCaseId(String caseId);
    List<LabSample> findByStatus(String status);
}

