package org.pashupulse.modules.animal;

import jakarta.validation.Valid;
import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/animals")
public class AnimalController {

    private final AnimalService animalService;

    public AnimalController(AnimalService animalService) {
        this.animalService = animalService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Animal>>> getAllAnimals() {
        List<Animal> animals = animalService.getAllAnimals();
        return ResponseEntity.ok(ApiResponse.success(animals));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Animal>> getAnimalById(@PathVariable String id) {
        Animal animal = animalService.getAnimalById(id);
        return ResponseEntity.ok(ApiResponse.success(animal));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Animal>> registerAnimal(@Valid @RequestBody AnimalRegisterRequest request) {
        Animal animal = animalService.registerAnimal(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Animal registered successfully", animal));
    }

    @GetMapping("/{id}/passport")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnimalPassport(@PathVariable String id) {
        Animal animal = animalService.getAnimalById(id);
        List<PassportTimeline> timeline = animalService.getAnimalTimeline(id);

        Map<String, Object> result = new HashMap<>();
        result.put("animal", animal);
        result.put("timeline", timeline);

        return ResponseEntity.ok(ApiResponse.success(result));
    }
}

