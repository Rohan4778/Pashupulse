package org.pashupulse.modules.vet;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TreatmentRepository extends JpaRepository<Treatment, String> {
    List<Treatment> findByCaseId(String caseId);
    List<Treatment> findByAnimalId(String animalId);
}

