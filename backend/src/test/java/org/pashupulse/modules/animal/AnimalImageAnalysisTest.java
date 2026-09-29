package org.pashupulse.modules.animal;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.common.api.ApiResponse;
import org.pashupulse.common.exception.BadRequestException;
import org.pashupulse.config.GeminiProperties;
import org.pashupulse.config.SurveillanceZoneProperties;
import org.pashupulse.modules.advisory.rag.AdvisorySafetyValidator;
import org.pashupulse.modules.ai.gemini.GeminiAiProvider;
import org.pashupulse.modules.ai.gemini.GeminiApiException;
import org.pashupulse.modules.ai.gemini.GeminiClient;
import org.pashupulse.modules.ai.gemini.dto.GeminiContent;
import org.pashupulse.modules.ai.gemini.dto.GeminiPart;
import org.pashupulse.modules.ai.gemini.dto.GeminiRequestDto;
import org.pashupulse.modules.ai.gemini.dto.GeminiResponseDto;
import org.pashupulse.modules.animal.dto.AnimalImageAnalysisResponse;
import org.pashupulse.modules.farm.FarmRepository;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.prepost.PreAuthorize;

import java.lang.reflect.Method;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AnimalImageAnalysisTest {

    @Mock
    private GeminiClient geminiClient;

    @Mock
    private AnimalRepository animalRepository;

    @Mock
    private PassportTimelineRepository timelineRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private FarmRepository farmRepository;

    private GeminiProperties geminiProperties;
    private AdvisorySafetyValidator safetyValidator;
    private SurveillanceZoneProperties zoneProperties;
    private ObjectMapper objectMapper;
    private GeminiAiProvider geminiAiProvider;
    private AnimalService animalService;
    private AnimalController animalController;

    @BeforeEach
    void setUp() {
        geminiProperties = new GeminiProperties();
        geminiProperties.setApiKey("test-gemini-key");
        geminiProperties.setModel("gemini-3.5-flash-lite");
        geminiProperties.setEnabled(true);

        safetyValidator = new AdvisorySafetyValidator();
        zoneProperties = new SurveillanceZoneProperties();
        objectMapper = new ObjectMapper();

        geminiAiProvider = new GeminiAiProvider(geminiClient, geminiProperties, safetyValidator, zoneProperties, objectMapper);
        animalService = new AnimalService(animalRepository, timelineRepository, userRepository, farmRepository, geminiAiProvider);
        animalController = new AnimalController(animalService);
    }

    private GeminiResponseDto createGeminiResponse(String jsonText) {
        GeminiResponseDto response = new GeminiResponseDto();
        GeminiResponseDto.Candidate candidate = new GeminiResponseDto.Candidate();
        GeminiContent content = new GeminiContent();
        content.setParts(List.of(new GeminiPart(jsonText)));
        candidate.setContent(content);
        response.setCandidates(List.of(candidate));
        return response;
    }

    @Test
    @DisplayName("1. Valid JPEG image - successfully processed")
    void testValidJpegImage() {
        String mockJson = """
                {
                    "species": "Cattle",
                    "possibleBreed": "Gir",
                    "breedConfidence": "HIGH",
                    "visibleObservations": ["Distinctive convex head", "Pendulous ears"],
                    "imageQuality": "GOOD",
                    "animalVisible": true,
                    "suitableForIdentification": true,
                    "limitations": ["Side angle only"]
                }
                """;
        when(geminiClient.generateContent(any(GeminiRequestDto.class))).thenReturn(createGeminiResponse(mockJson));

        MockMultipartFile file = new MockMultipartFile("image", "cow.jpg", "image/jpeg", new byte[]{1, 2, 3, 4});
        AnimalImageAnalysisResponse result = animalService.analyzeAnimalImage(file);

        assertNotNull(result);
        assertEquals("Cattle", result.getSpecies());
        assertEquals("Gir", result.getPossibleBreed());
        assertEquals("HIGH", result.getBreedConfidence());
        assertEquals("GOOD", result.getImageQuality());
        assertTrue(result.isAnimalVisible());
        assertTrue(result.isSuitableForIdentification());
        assertEquals(2, result.getVisibleObservations().size());
        assertEquals("Preliminary AI observation — verify with a veterinarian.", result.getDisclaimer());
    }

    @Test
    @DisplayName("2. Valid PNG image - successfully processed")
    void testValidPngImage() {
        String mockJson = """
                {
                    "species": "Buffalo",
                    "possibleBreed": "Murrah",
                    "breedConfidence": "MODERATE",
                    "visibleObservations": ["Curled horns", "Jet black skin"],
                    "imageQuality": "GOOD",
                    "animalVisible": true,
                    "suitableForIdentification": true,
                    "limitations": []
                }
                """;
        when(geminiClient.generateContent(any(GeminiRequestDto.class))).thenReturn(createGeminiResponse(mockJson));

        MockMultipartFile file = new MockMultipartFile("image", "buffalo.png", "image/png", new byte[]{5, 6, 7, 8});
        AnimalImageAnalysisResponse result = animalService.analyzeAnimalImage(file);

        assertNotNull(result);
        assertEquals("Buffalo", result.getSpecies());
        assertEquals("Murrah", result.getPossibleBreed());
        assertEquals("MODERATE", result.getBreedConfidence());
    }

    @Test
    @DisplayName("3. Valid WebP image - successfully processed")
    void testValidWebpImage() {
        String mockJson = """
                {
                    "species": "Goat",
                    "possibleBreed": "Osmanabadi",
                    "breedConfidence": "MODERATE",
                    "visibleObservations": ["Black coat", "Medium build"],
                    "imageQuality": "FAIR",
                    "animalVisible": true,
                    "suitableForIdentification": true,
                    "limitations": ["Low lighting"]
                }
                """;
        when(geminiClient.generateContent(any(GeminiRequestDto.class))).thenReturn(createGeminiResponse(mockJson));

        MockMultipartFile file = new MockMultipartFile("image", "goat.webp", "image/webp", new byte[]{9, 10, 11});
        AnimalImageAnalysisResponse result = animalService.analyzeAnimalImage(file);

        assertNotNull(result);
        assertEquals("Goat", result.getSpecies());
        assertEquals("Osmanabadi", result.getPossibleBreed());
    }

    @Test
    @DisplayName("4. Unsupported MIME type - throws BadRequestException")
    void testUnsupportedMimeType() {
        MockMultipartFile pdfFile = new MockMultipartFile("image", "doc.pdf", "application/pdf", new byte[]{1, 2, 3});
        BadRequestException ex1 = assertThrows(BadRequestException.class, () -> animalService.analyzeAnimalImage(pdfFile));
        assertTrue(ex1.getMessage().contains("Unsupported image format"));

        MockMultipartFile gifFile = new MockMultipartFile("image", "anim.gif", "image/gif", new byte[]{1, 2, 3});
        BadRequestException ex2 = assertThrows(BadRequestException.class, () -> animalService.analyzeAnimalImage(gifFile));
        assertTrue(ex2.getMessage().contains("Unsupported image format"));
    }

    @Test
    @DisplayName("5. Image > maximum size (5MB) - throws BadRequestException")
    void testImageExceedsMaxSize() {
        byte[] largeBytes = new byte[5 * 1024 * 1024 + 1]; // 5MB + 1 byte
        MockMultipartFile largeFile = new MockMultipartFile("image", "large.jpg", "image/jpeg", largeBytes);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> animalService.analyzeAnimalImage(largeFile));
        assertTrue(ex.getMessage().contains("exceeds maximum allowed limit of 5MB"));
    }

    @Test
    @DisplayName("6. Empty image - throws BadRequestException")
    void testEmptyImage() {
        MockMultipartFile emptyFile = new MockMultipartFile("image", "empty.jpg", "image/jpeg", new byte[0]);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> animalService.analyzeAnimalImage(emptyFile));
        assertTrue(ex.getMessage().contains("Image file cannot be empty"));
    }

    @Test
    @DisplayName("7. Gemini success - returns structured DTO via Controller")
    void testGeminiSuccessViaController() {
        String mockJson = """
                {
                    "species": "Cattle",
                    "possibleBreed": "Khillari",
                    "breedConfidence": "HIGH",
                    "visibleObservations": ["Long backward horns", "Greyish white coat"],
                    "imageQuality": "GOOD",
                    "animalVisible": true,
                    "suitableForIdentification": true,
                    "limitations": ["Hind legs partially obscured"]
                }
                """;
        when(geminiClient.generateContent(any(GeminiRequestDto.class))).thenReturn(createGeminiResponse(mockJson));

        MockMultipartFile file = new MockMultipartFile("image", "khillari.jpg", "image/jpeg", new byte[]{1, 2, 3});
        ResponseEntity<ApiResponse<AnimalImageAnalysisResponse>> responseEntity = animalController.analyzeAnimalImage(file);

        assertNotNull(responseEntity);
        assertEquals(200, responseEntity.getStatusCode().value());
        assertTrue(responseEntity.getBody().isSuccess());
        AnimalImageAnalysisResponse data = responseEntity.getBody().getData();
        assertEquals("Cattle", data.getSpecies());
        assertEquals("Khillari", data.getPossibleBreed());
        assertEquals("HIGH", data.getBreedConfidence());
    }

    @Test
    @DisplayName("8. Gemini malformed JSON - throws GeminiApiException with status 502")
    void testGeminiMalformedJson() {
        when(geminiClient.generateContent(any(GeminiRequestDto.class)))
                .thenReturn(createGeminiResponse("This is not valid JSON at all!"));

        MockMultipartFile file = new MockMultipartFile("image", "cow.jpg", "image/jpeg", new byte[]{1, 2});
        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> animalService.analyzeAnimalImage(file));
        assertEquals(502, ex.getStatusCode());
        assertTrue(ex.getMessage().contains("Failed to parse Gemini image analysis response"));
    }

    @Test
    @DisplayName("9. Gemini timeout / API failure - throws GeminiApiException")
    void testGeminiTimeoutFailure() {
        when(geminiClient.generateContent(any(GeminiRequestDto.class)))
                .thenThrow(new GeminiApiException("Gemini request timed out after 20000ms", 408));

        MockMultipartFile file = new MockMultipartFile("image", "cow.jpg", "image/jpeg", new byte[]{1, 2});
        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> animalService.analyzeAnimalImage(file));
        assertEquals(408, ex.getStatusCode());
    }

    @Test
    @DisplayName("10. Gemini unavailable - throws GeminiApiException with status 503")
    void testGeminiUnavailable() {
        geminiProperties.setEnabled(false); // disable Gemini

        MockMultipartFile file = new MockMultipartFile("image", "cow.jpg", "image/jpeg", new byte[]{1, 2});
        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> animalService.analyzeAnimalImage(file));
        assertEquals(503, ex.getStatusCode());
        assertTrue(ex.getMessage().contains("Gemini is not configured or disabled"));
    }

    @Test
    @DisplayName("11. Farmer authentication required - endpoint has PreAuthorize annotation")
    void testFarmerAuthenticationRequiredAnnotation() throws NoSuchMethodException {
        Method method = AnimalController.class.getMethod("analyzeAnimalImage", org.springframework.web.multipart.MultipartFile.class);
        PreAuthorize preAuthorize = method.getAnnotation(PreAuthorize.class);

        assertNotNull(preAuthorize, "Endpoint should have @PreAuthorize annotation");
        assertTrue(preAuthorize.value().contains("FARMER"), "Endpoint should authorize role FARMER");
        assertTrue(preAuthorize.value().contains("VET"), "Endpoint should authorize role VET");
    }

    @Test
    @DisplayName("12. Unsafe Gemini output is rejected/sanitized - drugs, dosages, and exact weights are omitted")
    void testUnsafeGeminiOutputSanitized() {
        // Model attempts to diagnose, prescribe antibiotics, give dosage, and exact weight
        String unsafeJson = """
                {
                    "species": "Cattle",
                    "possibleBreed": "Gir",
                    "breedConfidence": "HIGH",
                    "visibleObservations": [
                        "Animal appears healthy with estimated weight 410 kg",
                        "Administer oxytetracycline 20 mg/kg intramusclar",
                        "Clean lesions daily"
                    ],
                    "imageQuality": "GOOD",
                    "animalVisible": true,
                    "suitableForIdentification": true,
                    "limitations": ["Give enrofloxacin 5 ml if fever develops"]
                }
                """;
        when(geminiClient.generateContent(any(GeminiRequestDto.class))).thenReturn(createGeminiResponse(unsafeJson));

        MockMultipartFile file = new MockMultipartFile("image", "cow.jpg", "image/jpeg", new byte[]{1, 2, 3});
        AnimalImageAnalysisResponse result = animalService.analyzeAnimalImage(file);

        assertNotNull(result);
        List<String> obs = result.getVisibleObservations();
        // Weight must be omitted
        assertFalse(obs.get(0).contains("410 kg"), "Exact weight must be replaced/omitted");
        assertTrue(obs.get(0).contains("[weight omitted]"));

        // Prescription antibiotics must not appear as raw prescriptions
        for (String o : obs) {
            assertFalse(o.toLowerCase().contains("oxytetracycline"), "Specific antibiotic prescription must be sanitized");
        }

        for (String lim : result.getLimitations()) {
            assertFalse(lim.toLowerCase().contains("enrofloxacin"), "Prescription drug in limitations must be sanitized");
        }

        assertEquals("Preliminary AI observation — verify with a veterinarian.", result.getDisclaimer());
    }

    @Test
    @DisplayName("13. Manual registration still works when Gemini is unavailable")
    void testManualRegistrationWorksWhenGeminiUnavailable() {
        // Even when Gemini is completely unavailable/disabled
        geminiProperties.setEnabled(false);

        AnimalRegisterRequest request = new AnimalRegisterRequest();
        request.setName("Rani");
        request.setType("cow");
        request.setBreed("Gir");
        request.setGender("female");
        request.setAge("3 Years");
        request.setVillage("Shirwal");
        request.setOwnerName("Ramesh");
        request.setOwnerMobile("9876543210");

        Animal savedAnimal = new Animal();
        savedAnimal.setId("anm_99");
        savedAnimal.setName("Rani");
        savedAnimal.setType("cow");
        savedAnimal.setBreed("Gir");

        when(animalRepository.save(any(Animal.class))).thenReturn(savedAnimal);

        Animal result = animalService.registerAnimal(request);

        assertNotNull(result);
        assertEquals("Rani", result.getName());
        assertEquals("Gir", result.getBreed());
        verify(animalRepository, times(1)).save(any(Animal.class));
    }
}
