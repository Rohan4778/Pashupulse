package org.pashupulse.modules.vet;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClinicalExamRepository extends JpaRepository<ClinicalExamination, String> {
    List<ClinicalExamination> findByCaseId(String caseId);
}

