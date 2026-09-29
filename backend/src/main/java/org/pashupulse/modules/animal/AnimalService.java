package org.pashupulse.modules.animal;

import jakarta.annotation.PostConstruct;
import org.pashupulse.common.exception.BadRequestException;
import org.pashupulse.common.exception.ResourceNotFoundException;
import org.pashupulse.common.security.SecurityUtils;
import org.pashupulse.modules.ai.gemini.GeminiAiProvider;
import org.pashupulse.modules.animal.dto.AnimalImageAnalysisResponse;
import org.pashupulse.modules.farm.Farm;
import org.pashupulse.modules.farm.FarmRepository;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class AnimalService {

    private final AnimalRepository animalRepository;
    private final PassportTimelineRepository timelineRepository;
    private final UserRepository userRepository;
    private final FarmRepository farmRepository;
    private final GeminiAiProvider geminiAiProvider;

    public AnimalService(AnimalRepository animalRepository,
                         PassportTimelineRepository timelineRepository,
                         UserRepository userRepository,
                         FarmRepository farmRepository,
                         GeminiAiProvider geminiAiProvider) {
        this.animalRepository = animalRepository;
        this.timelineRepository = timelineRepository;
        this.userRepository = userRepository;
        this.farmRepository = farmRepository;
        this.geminiAiProvider = geminiAiProvider;
    }

    public AnimalImageAnalysisResponse analyzeAnimalImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Image file cannot be empty");
        }
        long maxSizeBytes = 5 * 1024 * 1024; // 5 MB
        if (file.getSize() > maxSizeBytes) {
            throw new BadRequestException("Image size exceeds maximum allowed limit of 5MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || (!contentType.equalsIgnoreCase("image/jpeg")
                && !contentType.equalsIgnoreCase("image/jpg")
                && !contentType.equalsIgnoreCase("image/png")
                && !contentType.equalsIgnoreCase("image/webp"))) {
            throw new BadRequestException("Unsupported image format: " + contentType + ". Allowed formats are JPEG, PNG, and WebP.");
        }
        try {
            byte[] bytes = file.getBytes();
            return geminiAiProvider.analyzeAnimalImage(bytes, contentType.toLowerCase());
        } catch (IOException e) {
            throw new RuntimeException("Failed to read image file: " + e.getMessage(), e);
        }
    }

    // DEMO SEED DISABLED — do not auto-seed animals on startup
    // @PostConstruct
    @Transactional
    public void seedInitialAnimals() {
        if (false) { // disabled — was: animalRepository.count() == 0
            UUID defaultFarmerId = userRepository.findByMobile("9876543210").map(User::getId).orElse(null);
            UUID defaultFarmId = defaultFarmerId != null ? farmRepository.findFirstByFarmerId(defaultFarmerId).map(Farm::getId).orElse(null) : null;

            // anm_1: Gauri (Gir Cow)
            Animal a1 = new Animal();
            a1.setId("anm_1");
            a1.setFarmerId(defaultFarmerId);
            a1.setFarmId(defaultFarmId);
            a1.setName("Gauri (गौरी)");
            a1.setType("cow");
            a1.setBreed("Gir (गीर)");
            a1.setGender("female");
            a1.setAge("4 Years");
            a1.setTagId("IN-MH-847291");
            a1.setPhotoUrl("https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80");
            a1.setVillage("Shirwal");
            a1.setOwnerName("Ramesh Patil");
            a1.setOwnerMobile("9876543210");
            a1.setHealthStatus("healthy");
            a1.setRegisteredDate(LocalDate.parse("2025-11-10"));
            animalRepository.save(a1);

            PassportTimeline t1 = new PassportTimeline();
            t1.setId("tml_1");
            t1.setAnimalId("anm_1");
            t1.setDate(LocalDate.parse("2025-11-10"));
            t1.setTitle("Registered in Herd");
            t1.setType("registration");
            t1.setDescription("Animal registered with ear tag IN-MH-847291 (Gir Cow, Female, Age 4 yrs).");
            t1.setActor("Farmer Ramesh Patil");
            timelineRepository.save(t1);

            // anm_2: Laxmi (Murrah Buffalo)
            Animal a2 = new Animal();
            a2.setId("anm_2");
            a2.setFarmerId(defaultFarmerId);
            a2.setFarmId(defaultFarmId);
            a2.setName("Laxmi (लक्ष्मी)");
            a2.setType("buffalo");
            a2.setBreed("Murrah (मुऱ्हा)");
            a2.setGender("female");
            a2.setAge("5 Years");
            a2.setTagId("IN-MH-920184");
            a2.setPhotoUrl("https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=600&q=80");
            a2.setVillage("Shirwal");
            a2.setOwnerName("Ramesh Patil");
            a2.setOwnerMobile("9876543210");
            a2.setHealthStatus("under_observation");
            a2.setRegisteredDate(LocalDate.parse("2025-08-14"));
            animalRepository.save(a2);

            // anm_3: Bheema (Khillari Bull)
            Animal a3 = new Animal();
            a3.setId("anm_3");
            a3.setFarmerId(defaultFarmerId);
            a3.setFarmId(defaultFarmId);
            a3.setName("Bheema (भीमा)");
            a3.setType("cow");
            a3.setBreed("Khillari (खिल्लारी)");
            a3.setGender("male");
            a3.setAge("3 Years");
            a3.setTagId("IN-MH-338291");
            a3.setPhotoUrl("https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80");
            a3.setVillage("Shirwal");
            a3.setOwnerName("Ramesh Patil");
            a3.setOwnerMobile("9876543210");
            a3.setHealthStatus("healthy");
            a3.setRegisteredDate(LocalDate.parse("2026-01-20"));
            animalRepository.save(a3);

            // anm_4: Sonu (Osmanabadi Goat)
            Animal a4 = new Animal();
            a4.setId("anm_4");
            a4.setFarmerId(defaultFarmerId);
            a4.setFarmId(defaultFarmId);
            a4.setName("Sonu (सोनू)");
            a4.setType("goat");
            a4.setBreed("Osmanabadi (उस्मानाबादी)");
            a4.setGender("female");
            a4.setAge("2 Years");
            a4.setTagId("IN-MH-552910");
            a4.setPhotoUrl("https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=600&q=80");
            a4.setVillage("Shirwal");
            a4.setOwnerName("Ramesh Patil");
            a4.setOwnerMobile("9876543210");
            a4.setHealthStatus("sick");
            a4.setRegisteredDate(LocalDate.parse("2026-03-05"));
            animalRepository.save(a4);

            // anm_5: Chetak (Marwari Horse)
            Animal a5 = new Animal();
            a5.setId("anm_5");
            a5.setFarmerId(defaultFarmerId);
            a5.setFarmId(defaultFarmId);
            a5.setName("Chetak (चेतक)");
            a5.setType("other");
            a5.setAnimalCategory("Horse");
            a5.setCustomAnimalName("Marwari Horse");
            a5.setBreed("Marwari (मारवाडी)");
            a5.setGender("male");
            a5.setAge("5 Years");
            a5.setTagId("IN-MH-771829");
            a5.setPhotoUrl("https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=600&q=80");
            a5.setVillage("Shirwal");
            a5.setOwnerName("Ramesh Patil");
            a5.setOwnerMobile("9876543210");
            a5.setHealthStatus("healthy");
            a5.setRegisteredDate(LocalDate.parse("2026-02-18"));
            animalRepository.save(a5);
        }
    }

    public List<Animal> getAllAnimals() {
        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isPresent()) {
                Optional<User> userOpt = userRepository.findById(currentUserId.get());
                if (userOpt.isPresent()) {
                    return animalRepository.findByFarmerIdOrOwnerMobile(currentUserId.get(), userOpt.get().getMobile());
                }
                return animalRepository.findByFarmerId(currentUserId.get());
            }
        }
        return animalRepository.findAll();
    }

    public Animal getAnimalById(String id) {
        Animal animal = animalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Animal not found with id: " + id));

        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isPresent()) {
                boolean matchesFarmerId = animal.getFarmerId() != null && animal.getFarmerId().equals(currentUserId.get());
                boolean matchesMobile = userRepository.findById(currentUserId.get())
                        .map(u -> u.getMobile() != null && u.getMobile().equals(animal.getOwnerMobile()))
                        .orElse(false);
                if (!matchesFarmerId && !matchesMobile) {
                    throw new AccessDeniedException("You do not have permission to access this animal record.");
                }
            }
        }

        return animal;
    }

    @Transactional
    public Animal registerAnimal(AnimalRegisterRequest request) {
        String newId = "anm_" + System.currentTimeMillis();
        Animal animal = new Animal();
        animal.setId(newId);
        animal.setName(request.getName());
        animal.setType(request.getType());
        animal.setAnimalCategory(request.getAnimalCategory());
        animal.setCustomAnimalName(request.getCustomAnimalName());
        animal.setBreed(request.getBreed());
        animal.setGender(request.getGender());
        animal.setAge(request.getAge());
        animal.setTagId(request.getTagId() != null && !request.getTagId().isBlank() ? request.getTagId() : "TAG-" + System.currentTimeMillis());
        animal.setPhotoUrl(request.getPhotoUrl());
        animal.setVillage(request.getVillage() != null ? request.getVillage() : "Shirwal");
        animal.setOwnerName(request.getOwnerName() != null ? request.getOwnerName() : "Farmer");
        animal.setOwnerMobile(request.getOwnerMobile() != null ? request.getOwnerMobile() : "9876543210");
        animal.setHealthStatus("healthy");
        animal.setRegisteredDate(LocalDate.now());

        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isPresent()) {
                userRepository.findById(currentUserId.get()).ifPresent(farmer -> {
                    animal.setFarmerId(farmer.getId());
                    animal.setOwnerName(farmer.getName());
                    animal.setOwnerMobile(farmer.getMobile());
                    if (farmer.getVillagePincode() != null && !farmer.getVillagePincode().isBlank()) {
                        animal.setVillage(farmer.getVillagePincode());
                    }
                    if (request.getFarmId() != null) {
                        animal.setFarmId(request.getFarmId());
                    } else {
                        farmRepository.findFirstByFarmerId(farmer.getId()).ifPresent(f -> animal.setFarmId(f.getId()));
                    }
                });
            }
        } else if (request.getFarmId() != null) {
            animal.setFarmId(request.getFarmId());
        }

        Animal saved = animalRepository.save(animal);

        // Record passport registration event
        PassportTimeline timeline = new PassportTimeline();
        timeline.setId("tml_" + System.currentTimeMillis());
        timeline.setAnimalId(newId);
        timeline.setDate(LocalDate.now());
        timeline.setTitle("Registered in Herd");
        timeline.setType("registration");
        timeline.setDescription("Animal registered (" + saved.getBreed() + " " + saved.getType() + ", Age: " + saved.getAge() + ").");
        timeline.setActor(saved.getOwnerName());
        timelineRepository.save(timeline);

        return saved;
    }

    public List<PassportTimeline> getAnimalTimeline(String animalId) {
        // Enforce ownership check via getAnimalById
        getAnimalById(animalId);
        return timelineRepository.findByAnimalIdOrderByDateDesc(animalId);
    }
}

