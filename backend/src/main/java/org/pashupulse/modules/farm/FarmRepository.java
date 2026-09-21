package org.pashupulse.modules.farm;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FarmRepository extends JpaRepository<Farm, UUID> {
    List<Farm> findByFarmerId(UUID farmerId);
    Optional<Farm> findFirstByFarmerId(UUID farmerId);
    List<Farm> findByDistrict(String district);
}

