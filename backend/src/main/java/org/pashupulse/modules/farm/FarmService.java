package org.pashupulse.modules.farm;

import jakarta.annotation.PostConstruct;
import org.pashupulse.common.exception.ResourceNotFoundException;
import org.pashupulse.common.security.SecurityUtils;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class FarmService {

    private final FarmRepository farmRepository;
    private final UserRepository userRepository;

    public FarmService(FarmRepository farmRepository, UserRepository userRepository) {
        this.farmRepository = farmRepository;
        this.userRepository = userRepository;
    }

    @PostConstruct
    @Transactional
    public void seedInitialFarm() {
        if (farmRepository.count() == 0) {
            Optional<User> farmerOpt = userRepository.findByMobile("9876543210");
            UUID farmerId = farmerOpt.map(User::getId).orElse(UUID.randomUUID());

            Farm farm = new Farm();
            farm.setFarmerId(farmerId);
            farm.setFarmName("Patil Dairy & Livestock Farm");
            farm.setVillage("Shirwal");
            farm.setTaluka("Khandala");
            farm.setDistrict("Satara");
            farm.setLatitude(17.6805);
            farm.setLongitude(74.0183);
            farm.setBiosecurityScore(82);
            farm.setCreatedAt(Instant.now());
            farmRepository.save(farm);
        }
    }

    private Optional<UUID> getAuthenticatedFarmerId() {
        Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
        if (currentUserId.isEmpty()) {
            currentUserId = SecurityUtils.getCurrentUserId()
                    .flatMap(userRepository::findByMobile)
                    .map(User::getId);
        }
        return currentUserId;
    }

    public List<Farm> getAllFarms() {
        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = getAuthenticatedFarmerId();
            if (currentUserId.isPresent()) {
                return farmRepository.findByFarmerId(currentUserId.get());
            }
        }
        return farmRepository.findAll();
    }

    public Farm getFarmById(UUID id) {
        Farm farm = farmRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Farm not found with id: " + id));

        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = getAuthenticatedFarmerId();
            if (currentUserId.isPresent() && !farm.getFarmerId().equals(currentUserId.get())) {
                throw new AccessDeniedException("You do not have permission to access this farm.");
            }
        }

        return farm;
    }

    public List<Farm> getFarmsByFarmerId(UUID farmerId) {
        return farmRepository.findByFarmerId(farmerId);
    }

    @Transactional
    public Farm createFarm(FarmCreateRequest request) {
        UUID farmerId;
        if (SecurityUtils.isFarmer()) {
            // Step 14.6 / MED-03: Server-side owner authorization for FARMER requests
            // Do NOT trust client-supplied farmerId; always force owner to authenticated farmer.
            farmerId = getAuthenticatedFarmerId()
                    .orElseThrow(() -> new AccessDeniedException("Authenticated farmer identity could not be resolved."));
        } else {
            farmerId = request.getFarmerId();
            if (farmerId == null) {
                farmerId = getAuthenticatedFarmerId()
                        .orElseThrow(() -> new IllegalArgumentException("Farmer identity must be authenticated or provided."));
            }
        }

        Farm farm = new Farm();
        farm.setFarmerId(farmerId);
        farm.setFarmName(request.getFarmName());
        farm.setVillage(request.getVillage());
        farm.setTaluka(request.getTaluka());
        farm.setDistrict(request.getDistrict());
        farm.setLatitude(request.getLatitude());
        farm.setLongitude(request.getLongitude());
        farm.setBiosecurityScore(request.getBiosecurityScore() != null ? request.getBiosecurityScore() : 80);
        farm.setCreatedAt(Instant.now());

        return farmRepository.save(farm);
    }

    @Transactional
    public Farm updateBiosecurityScore(UUID farmId, int score) {
        Farm farm = getFarmById(farmId);
        farm.setBiosecurityScore(score);
        return farmRepository.save(farm);
    }
}

