package org.pashupulse.modules.animal;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AnimalRepository extends JpaRepository<Animal, String> {
    List<Animal> findByOwnerMobile(String ownerMobile);
    List<Animal> findByFarmerId(java.util.UUID farmerId);
    List<Animal> findByFarmerIdOrOwnerMobile(java.util.UUID farmerId, String ownerMobile);
    List<Animal> findByFarmId(java.util.UUID farmId);
    List<Animal> findByVillage(String village);
    Optional<Animal> findByTagId(String tagId);
}

