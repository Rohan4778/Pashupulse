package org.pashupulse.modules.advisory;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AdvisoryRepository extends JpaRepository<Advisory, String> {
    List<Advisory> findByActiveTrueOrderByPublishDateDesc();
    List<Advisory> findByDistrictOrDistrict(String district, String allDistricts);
}

