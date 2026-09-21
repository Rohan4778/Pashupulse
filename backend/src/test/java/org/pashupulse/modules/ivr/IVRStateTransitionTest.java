package org.pashupulse.modules.ivr;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.report.DiseaseReportRepository;
import org.pashupulse.modules.report.DiseaseReportResponseDto;
import org.pashupulse.modules.report.DiseaseReportService;
import org.pashupulse.modules.report.SymptomReportRequest;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class IVRStateTransitionTest {

    @Mock
    private DiseaseReportService diseaseReportService;

    @Mock
    private DiseaseReportRepository reportRepository;

    @Mock
    private SurveillanceCaseRepository caseRepository;

    @Mock
    private AnimalRepository animalRepository;

    @Mock
    private UserRepository userRepository;

    private LocalMockIVRProvider ivrProvider;
    private IVRPromptService promptService;
    private IVRGatewayService ivrGatewayService;

    private Animal testAnimal;
    private User testUser;

    @BeforeEach
    void setUp() {
        ivrProvider = new LocalMockIVRProvider();
        promptService = new IVRPromptService();
        ivrGatewayService = new IVRGatewayService(
                ivrProvider,
                promptService,
                diseaseReportService,
                reportRepository,
                caseRepository,
                animalRepository,
                userRepository
        );

        UUID farmerId = UUID.randomUUID();
        testUser = new User("Ramesh Patil", "9876543210", "ramesh@example.com", "hash", org.pashupulse.modules.user.Role.ROLE_FARMER);
        testUser.setId(farmerId);

        testAnimal = new Animal();
        testAnimal.setId("anm_1");
        testAnimal.setName("Gauri");
        testAnimal.setType("cow");
        testAnimal.setTagId("IN-MH-847291");
        testAnimal.setFarmerId(farmerId);
        testAnimal.setOwnerMobile("9876543210");
        testAnimal.setOwnerName("Ramesh Patil");
    }

    @Test
    void testCompleteIvrCallFlow_Marathi_Success() {
        when(userRepository.findByMobile("9876543210")).thenReturn(Optional.of(testUser));
        when(animalRepository.findByOwnerMobile("9876543210")).thenReturn(List.of(testAnimal));

        // 1. Start session
        IVRSessionStartRequest startReq = new IVRSessionStartRequest("9876543210", null);
        IVRSessionResponseDto startResp = ivrGatewayService.startSession(startReq);

        assertNotNull(startResp.getSessionId());
        assertEquals("LANGUAGE_SELECTION", startResp.getCurrentState());
        assertTrue(startResp.getAllowedInputs().contains("1"));

        // 2. Select Language (1 -> Marathi)
        IVRInputRequest langInput = new IVRInputRequest(startResp.getSessionId(), "1");
        IVRSessionResponseDto menuResp = ivrGatewayService.processInput(langInput);

        assertEquals("MAIN_MENU", menuResp.getCurrentState());
        assertEquals("mr", menuResp.getLanguage());
        assertTrue(menuResp.getPromptText().contains("मुख्य मेनू"));

        // 3. Select Main Menu (1 -> Report Animal Symptoms)
        IVRInputRequest menuInput = new IVRInputRequest(startResp.getSessionId(), "1");
        IVRSessionResponseDto animalResp = ivrGatewayService.processInput(menuInput);

        assertEquals("ANIMAL_SELECTION", animalResp.getCurrentState());
        assertTrue(animalResp.getPromptText().contains("Gauri"));
        assertTrue(animalResp.getAllowedInputs().contains("1"));

        // 4. Select Animal (1 -> Gauri)
        IVRInputRequest animalInput = new IVRInputRequest(startResp.getSessionId(), "1");
        IVRSessionResponseDto symptomResp = ivrGatewayService.processInput(animalInput);

        assertEquals("SYMPTOM_SELECTION", symptomResp.getCurrentState());
        assertEquals("anm_1", symptomResp.getSelectedAnimalId());
        assertTrue(symptomResp.getPromptText().contains("लक्षण निवडा"));

        // 5. Select Symptom (1 -> Fever)
        IVRInputRequest symptomInput = new IVRInputRequest(startResp.getSessionId(), "1");
        IVRSessionResponseDto confirmResp = ivrGatewayService.processInput(symptomInput);

        assertEquals("CONFIRMATION", confirmResp.getCurrentState());
        assertTrue(confirmResp.getSelectedSymptoms().contains("fever"));
        assertTrue(confirmResp.getPromptText().contains("अहवाल नोंदवण्यासाठी 1 दाबा"));

        // 6. Confirm and Submit (1 -> Confirm)
        when(reportRepository.findByClientReportId(any())).thenReturn(Optional.empty());

        DiseaseReportResponseDto mockReportResp = new DiseaseReportResponseDto();
        mockReportResp.setCaseNumber("CAS-4819");
        mockReportResp.setPriority("urgent");
        mockReportResp.setRiskScore(85);
        mockReportResp.setAssignedDoctor("Dr. Sunita Deshmukh");

        when(diseaseReportService.submitReport(any(SymptomReportRequest.class))).thenReturn(mockReportResp);

        IVRInputRequest confirmInput = new IVRInputRequest(startResp.getSessionId(), "1");
        IVRSessionResponseDto completedResp = ivrGatewayService.processInput(confirmInput);

        assertEquals("COMPLETED", completedResp.getCurrentState());
        assertEquals("CAS-4819", completedResp.getCaseNumber());
        assertEquals(85, completedResp.getRiskScore());
        assertEquals("urgent", completedResp.getPriority());
        assertEquals("Dr. Sunita Deshmukh", completedResp.getAssignedDoctor());
        assertTrue(completedResp.isCallEnded());
        assertTrue(completedResp.getPromptText().contains("CAS-4819"));

        verify(diseaseReportService, times(1)).submitReport(any(SymptomReportRequest.class));
    }

    @Test
    void testIvrEmergencyFlow_Success() {
        when(userRepository.findByMobile("9876543210")).thenReturn(Optional.of(testUser));
        when(animalRepository.findByOwnerMobile("9876543210")).thenReturn(List.of(testAnimal));

        // Start session directly in Hindi
        IVRSessionStartRequest startReq = new IVRSessionStartRequest("9876543210", "hi");
        IVRSessionResponseDto startResp = ivrGatewayService.startSession(startReq);

        assertEquals("MAIN_MENU", startResp.getCurrentState());

        // Choose option 3 (Emergency)
        IVRInputRequest emInput = new IVRInputRequest(startResp.getSessionId(), "3");
        IVRSessionResponseDto emResp = ivrGatewayService.processInput(emInput);

        assertEquals("EMERGENCY_ANIMAL_SELECTION", emResp.getCurrentState());
        assertTrue(emResp.getPromptText().contains("आपातकालीन"));

        // Select Animal (1)
        IVRInputRequest animalInput = new IVRInputRequest(startResp.getSessionId(), "1");
        IVRSessionResponseDto confirmResp = ivrGatewayService.processInput(animalInput);

        assertEquals("EMERGENCY_CONFIRMATION", confirmResp.getCurrentState());
        assertTrue(confirmResp.getSelectedSymptoms().contains("fever"));

        // Confirm (1)
        DiseaseReportResponseDto mockReportResp = new DiseaseReportResponseDto();
        mockReportResp.setCaseNumber("CAS-9999");
        mockReportResp.setPriority("critical");
        mockReportResp.setRiskScore(95);
        mockReportResp.setAssignedDoctor("Dr. Sunita Deshmukh");

        when(diseaseReportService.submitReport(any(SymptomReportRequest.class))).thenReturn(mockReportResp);

        IVRInputRequest finalInput = new IVRInputRequest(startResp.getSessionId(), "1");
        IVRSessionResponseDto doneResp = ivrGatewayService.processInput(finalInput);

        assertEquals("COMPLETED", doneResp.getCurrentState());
        assertEquals("CAS-9999", doneResp.getCaseNumber());
        assertEquals("critical", doneResp.getPriority());
    }

    @Test
    void testInvalidDtmfInput_RemainsInCurrentState() {
        IVRSessionStartRequest startReq = new IVRSessionStartRequest("9876543210", null);
        IVRSessionResponseDto startResp = ivrGatewayService.startSession(startReq);

        assertEquals("LANGUAGE_SELECTION", startResp.getCurrentState());

        // Press '9' (invalid for language selection)
        IVRInputRequest invalidInput = new IVRInputRequest(startResp.getSessionId(), "9");
        IVRSessionResponseDto resp = ivrGatewayService.processInput(invalidInput);

        assertEquals("LANGUAGE_SELECTION", resp.getCurrentState());
        assertTrue(resp.getPromptText().contains("Invalid") || resp.getPromptText().contains("अवैध"));
    }
}

