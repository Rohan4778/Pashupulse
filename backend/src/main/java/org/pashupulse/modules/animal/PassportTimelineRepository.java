package org.pashupulse.modules.animal;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PassportTimelineRepository extends JpaRepository<PassportTimeline, String> {
    List<PassportTimeline> findByAnimalIdOrderByDateDesc(String animalId);
}

