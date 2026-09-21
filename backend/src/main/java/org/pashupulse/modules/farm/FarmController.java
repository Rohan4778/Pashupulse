package org.pashupulse.modules.farm;

import jakarta.validation.Valid;
import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/farms")
public class FarmController {

    private final FarmService farmService;

    public FarmController(FarmService farmService) {
        this.farmService = farmService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FarmDto>>> getAllFarms() {
        List<FarmDto> list = farmService.getAllFarms()
                .stream()
                .map(FarmDto::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FarmDto>> getFarmById(@PathVariable UUID id) {
        Farm farm = farmService.getFarmById(id);
        return ResponseEntity.ok(ApiResponse.success(FarmDto.fromEntity(farm)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<FarmDto>> createFarm(@Valid @RequestBody FarmCreateRequest request) {
        Farm farm = farmService.createFarm(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Farm registered successfully", FarmDto.fromEntity(farm)));
    }
}

