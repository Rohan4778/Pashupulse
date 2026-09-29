package org.pashupulse.modules.sms;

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
public class SmsGatewayServiceTest {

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

    private LocalMockSmsProvider smsProvider;
    private SmsGatewayService smsGatewayService;

    private Animal testAnimal;

    @BeforeEach
    void setUp() {
        smsProvider = new LocalMockSmsProvider();
        smsGatewayService = new SmsGatewayService(
                smsProvider,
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
    void testStructuredSmsReport_Success() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(testAnimal));
        when(reportRepository.findByClientReportId("sms-msg-1001")).thenReturn(Optional.empty());

        DiseaseReportResponseDto reportResp = new DiseaseReportResponseDto();
        reportResp.setCaseNumber("CAS-3310");
        reportResp.setPriority("urgent");
        reportResp.setRiskScore(88);
        reportResp.setAssignedDoctor("Dr. Sunita Deshmukh");

        when(diseaseReportService.submitReport(any(SymptomReportRequest.class))).thenReturn(reportResp);

        SmsWebhookRequest req = new SmsWebhookRequest("msg-1001", "9876543210", "REPORT anm_1 FEVER SKIN");
        SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

        assertEquals("PROCESSED", resp.getStatus());
        assertEquals("CAS-3310", resp.getCaseNumber());
        assertEquals("urgent", resp.getPriority());
        assertEquals(88, resp.getRiskScore());
        assertTrue(resp.getResponseText().contains("CAS-3310"));

        verify(diseaseReportService, times(1)).submitReport(any(SymptomReportRequest.class));
        assertEquals(1, smsProvider.getOutbox().size());
        assertTrue(smsProvider.getOutbox().get(0).getMessageText().contains("CAS-3310"));
    }

    @Test
    void testDuplicateSms_ReturnsAlreadyExists_ZeroDuplication() {
        DiseaseReport existing = new DiseaseReport();
        existing.setCaseNumber("CAS-3310");
        existing.setClientReportId("sms-msg-1001");
        existing.setAssignedVetName("Dr. Sunita Deshmukh");

        SurveillanceCase sc = new SurveillanceCase();
        sc.setCaseNumber("CAS-3310");
        sc.setPriority("urgent");
        sc.setRiskScore(88);

        when(reportRepository.findByClientReportId("sms-msg-1001")).thenReturn(Optional.of(existing));
        when(caseRepository.findByCaseNumber("CAS-3310")).thenReturn(Optional.of(sc));

        SmsWebhookRequest req = new SmsWebhookRequest("msg-1001", "9876543210", "REPORT anm_1 FEVER SKIN");
        SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

        assertEquals("ALREADY_EXISTS", resp.getStatus());
        assertEquals("CAS-3310", resp.getCaseNumber());
        verify(diseaseReportService, never()).submitReport(any());
    }

    @Test
    void testSmsReport_InvalidAnimal_ReturnsRejected() {
        when(animalRepository.findById("anm_999")).thenReturn(Optional.empty());
        when(animalRepository.findByTagId("anm_999")).thenReturn(Optional.empty());
        when(animalRepository.findByOwnerMobile("9876543210")).thenReturn(List.of(testAnimal));

        SmsWebhookRequest req = new SmsWebhookRequest("msg-1002", "9876543210", "REPORT anm_999 FEVER");
        SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

        assertEquals("REJECTED", resp.getStatus());
        assertTrue(resp.getResponseText().contains("not found"));
        verify(diseaseReportService, never()).submitReport(any());
    }

    @Test
    void testSmsStatusQuery_Success() {
        SurveillanceCase sc = new SurveillanceCase();
        sc.setCaseNumber("CAS-1055");
        sc.setFarmerMobile("9876543210");
        sc.setAnimalName("Sonu");
        sc.setStatus("pending");
        sc.setPriority("urgent");
        sc.setRiskScore(75);
        sc.setAssignedDoctor("Dr. Sunita Deshmukh");

        when(caseRepository.findByCaseNumber("CAS-1055")).thenReturn(Optional.of(sc));

        SmsWebhookRequest req = new SmsWebhookRequest("msg-1003", "9876543210", "STATUS CAS-1055");
        SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

        assertEquals("PROCESSED", resp.getStatus());
        assertEquals("CAS-1055", resp.getCaseNumber());
        assertTrue(resp.getResponseText().contains("PENDING"));
    }

    @Test
    void testSmsHelpCommand() {
        SmsWebhookRequest req = new SmsWebhookRequest("msg-1004", "9876543210", "HELP");
        SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

        assertEquals("HELP", resp.getStatus());
        assertTrue(resp.getResponseText().contains("REPORT"));
    }
}

