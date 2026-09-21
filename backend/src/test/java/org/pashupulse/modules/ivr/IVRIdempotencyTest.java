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
import org.pashupulse.modules.report.DiseaseReport;
import org.pashupulse.modules.report.DiseaseReportRepository;
import org.pashupulse.modules.report.DiseaseReportService;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class IVRIdempotencyTest {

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
        User testUser = new User("Ramesh Patil", "9876543210", "ramesh@example.com", "hash", org.pashupulse.modules.user.Role.ROLE_FARMER);
        testUser.setId(farmerId);

        testAnimal = new Animal();
        testAnimal.setId("anm_1");
        testAnimal.setName("Gauri");
        testAnimal.setType("cow");
        testAnimal.setOwnerMobile("9876543210");
        testAnimal.setFarmerId(farmerId);
    }

    @Test
    void testDuplicateIvrSubmission_ReturnsExistingCase_ZeroDuplication() {
        when(animalRepository.findByOwnerMobile("9876543210")).thenReturn(List.of(testAnimal));

        // Start session
        IVRSessionStartRequest startReq = new IVRSessionStartRequest("9876543210", "en");
        IVRSessionResponseDto session = ivrGatewayService.startSession(startReq);

        // Advance to Animal Selection -> 1
        ivrGatewayService.processInput(new IVRInputRequest(session.getSessionId(), "1"));
        // Advance to Symptom Selection -> 1 (Gauri)
        ivrGatewayService.processInput(new IVRInputRequest(session.getSessionId(), "1"));
        // Advance to Confirmation -> 1 (Fever)
        ivrGatewayService.processInput(new IVRInputRequest(session.getSessionId(), "1"));

        // Simulate that this callId already was submitted and exists in database
        String expectedClientReportId = "ivr-" + session.getCallId();
        DiseaseReport existingReport = new DiseaseReport();
        existingReport.setId("rep_existing_123");
        existingReport.setCaseNumber("CAS-7777");
        existingReport.setClientReportId(expectedClientReportId);
        existingReport.setAssignedVetName("Dr. Sunita Deshmukh");

        SurveillanceCase existingCase = new SurveillanceCase();
        existingCase.setCaseNumber("CAS-7777");
        existingCase.setPriority("urgent");
        existingCase.setRiskScore(88);
        existingCase.setSuspectedCondition("Suspected Lumpy Skin Disease (LSD)");

        when(reportRepository.findByClientReportId(expectedClientReportId)).thenReturn(Optional.of(existingReport));
        when(caseRepository.findByCaseNumber("CAS-7777")).thenReturn(Optional.of(existingCase));

        // Now confirm (1 -> Confirm)
        IVRSessionResponseDto result = ivrGatewayService.processInput(new IVRInputRequest(session.getSessionId(), "1"));

        // Verify: Existing case was retrieved without calling diseaseReportService
        assertEquals("COMPLETED", result.getCurrentState());
        assertEquals("CAS-7777", result.getCaseNumber());
        assertEquals(88, result.getRiskScore());
        assertEquals("urgent", result.getPriority());
        assertEquals("Dr. Sunita Deshmukh", result.getAssignedDoctor());

        verify(diseaseReportService, never()).submitReport(any());
    }
}

