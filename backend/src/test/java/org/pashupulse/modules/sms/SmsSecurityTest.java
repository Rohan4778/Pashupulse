package org.pashupulse.modules.sms;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.config.JwtAuthenticationFilter;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.config.SecurityConfig;
import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.report.DiseaseReportRepository;
import org.pashupulse.modules.report.DiseaseReportResponseDto;
import org.pashupulse.modules.report.DiseaseReportService;
import org.pashupulse.modules.report.SymptomReportRequest;
import org.pashupulse.modules.user.Role;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@DisplayName("Step 14.4 / MED-01: SMS Security, Ownership Verification & Case Status IDOR Defense Tests")
class SmsSecurityTest {

    @Nested
    @ExtendWith(MockitoExtension.class)
    @DisplayName("SmsGatewayService Status Query Ownership & IDOR Defense Unit Tests")
    class StatusOwnershipDefenseTests {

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

        private SurveillanceCase testCase;
        private Animal testAnimal;
        private UUID farmerId;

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

            farmerId = UUID.randomUUID();
            User farmer = new User("Ramesh Patil", "9876543210", "ramesh@example.com", "hash", Role.ROLE_FARMER);
            farmer.setId(farmerId);

            testAnimal = new Animal();
            testAnimal.setId("anm_1");
            testAnimal.setName("Gauri");
            testAnimal.setType("cow");
            testAnimal.setOwnerMobile("9876543210");
            testAnimal.setFarmerId(farmerId);

            testCase = new SurveillanceCase();
            testCase.setId("CAS-1055");
            testCase.setCaseNumber("CAS-1055");
            testCase.setAnimalId("anm_1");
            testCase.setAnimalName("Gauri");
            testCase.setFarmerName("Ramesh Patil");
            testCase.setFarmerMobile("9876543210");
            testCase.setStatus("pending");
            testCase.setPriority("urgent");
            testCase.setRiskScore(75);
            testCase.setAssignedDoctor("Dr. Sunita Deshmukh");
            testCase.setSuspectedCondition("Foot and Mouth Disease (FMD)");
        }

        // A. Authorized status query
        @Test
        @DisplayName("A. Authorized status query: Case belongs to sender phone -> returns case details")
        void testAuthorizedStatusQuery_ReturnsCaseDetails() {
            when(caseRepository.findByCaseNumber("CAS-1055")).thenReturn(Optional.of(testCase));

            SmsWebhookRequest req = new SmsWebhookRequest("msg-101", "9876543210", "STATUS CAS-1055");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("PROCESSED", resp.getStatus());
            assertEquals("CAS-1055", resp.getCaseNumber());
            assertEquals("urgent", resp.getPriority());
            assertEquals(75, resp.getRiskScore());
            assertEquals("Dr. Sunita Deshmukh", resp.getAssignedDoctor());
            assertTrue(resp.getResponseText().contains("PENDING"));
            assertTrue(resp.getResponseText().contains("Gauri"));
            assertTrue(resp.getResponseText().contains("Dr. Sunita Deshmukh"));
        }

        // B. Unauthorized status query
        @Test
        @DisplayName("B. Unauthorized status query: Request from farmer B's phone -> rejected with no case details")
        void testUnauthorizedStatusQuery_RejectedWithoutCaseDetails() {
            when(caseRepository.findByCaseNumber("CAS-1055")).thenReturn(Optional.of(testCase));

            // Farmer B phone attempting to query Farmer A's case
            SmsWebhookRequest req = new SmsWebhookRequest("msg-102", "9876543220", "STATUS CAS-1055");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("REJECTED", resp.getStatus());
            assertNull(resp.getCaseNumber(), "Case number must NOT be returned in DTO on refusal");
            assertNull(resp.getPriority(), "Priority must NOT be leaked");
            assertNull(resp.getRiskScore(), "Risk score must NOT be leaked");
            assertNull(resp.getAssignedDoctor(), "Assigned doctor must NOT be leaked");
            assertTrue(resp.getResponseText().contains("Access denied"));
            assertFalse(resp.getResponseText().contains("Gauri"));
        }

        // C. Phone normalization tests
        @Test
        @DisplayName("C1. Phone normalization: +91 prefix sender format succeeds")
        void testPhoneNormalization_WithPlus91() {
            when(caseRepository.findByCaseNumber("CAS-1055")).thenReturn(Optional.of(testCase));

            SmsWebhookRequest req = new SmsWebhookRequest("msg-103a", "+919876543210", "STATUS CAS-1055");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("PROCESSED", resp.getStatus());
            assertEquals("CAS-1055", resp.getCaseNumber());
        }

        @Test
        @DisplayName("C2. Phone normalization: leading 0 sender format succeeds")
        void testPhoneNormalization_WithLeadingZero() {
            when(caseRepository.findByCaseNumber("CAS-1055")).thenReturn(Optional.of(testCase));

            SmsWebhookRequest req = new SmsWebhookRequest("msg-103b", "09876543210", "STATUS CAS-1055");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("PROCESSED", resp.getStatus());
            assertEquals("CAS-1055", resp.getCaseNumber());
        }

        @Test
        @DisplayName("C3. Phone normalization: 12-digit 91 sender format succeeds")
        void testPhoneNormalization_With91Prefix() {
            when(caseRepository.findByCaseNumber("CAS-1055")).thenReturn(Optional.of(testCase));

            SmsWebhookRequest req = new SmsWebhookRequest("msg-103c", "919876543210", "STATUS CAS-1055");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("PROCESSED", resp.getStatus());
            assertEquals("CAS-1055", resp.getCaseNumber());
        }

        @Test
        @DisplayName("C4. Phone normalization: formatted spaces and dashes succeed")
        void testPhoneNormalization_WithSpacesAndDashes() {
            when(caseRepository.findByCaseNumber("CAS-1055")).thenReturn(Optional.of(testCase));

            SmsWebhookRequest req = new SmsWebhookRequest("msg-103d", " +91 98765-43210 ", "STATUS CAS-1055");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("PROCESSED", resp.getStatus());
            assertEquals("CAS-1055", resp.getCaseNumber());
        }

        @Test
        @DisplayName("C5. Phone normalization: Case stored with +91, queried with clean 10-digit mobile")
        void testPhoneNormalization_CaseHasPlus91_SenderHasCleanMobile() {
            testCase.setFarmerMobile("+919876543210");
            when(caseRepository.findByCaseNumber("CAS-1055")).thenReturn(Optional.of(testCase));

            SmsWebhookRequest req = new SmsWebhookRequest("msg-103e", "9876543210", "STATUS CAS-1055");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("PROCESSED", resp.getStatus());
            assertEquals("CAS-1055", resp.getCaseNumber());
        }

        // D. Unknown case
        @Test
        @DisplayName("D. Unknown case: Preserves existing not-found behavior")
        void testUnknownCase_PreservesExistingNotFoundBehavior() {
            when(caseRepository.findByCaseNumber("CAS-9999")).thenReturn(Optional.empty());

            SmsWebhookRequest req = new SmsWebhookRequest("msg-104", "9876543210", "STATUS CAS-9999");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("ERROR", resp.getStatus());
            assertTrue(resp.getResponseText().contains("Case #CAS-9999 not found. Please verify the case number."));
        }

        // E. Existing SMS report ownership validation still passes
        @Test
        @DisplayName("E1. Existing SMS report ownership: Legitimate owner report succeeds")
        void testExistingReportOwnership_LegitimateOwner_Succeeds() {
            when(animalRepository.findById("anm_1")).thenReturn(Optional.of(testAnimal));
            when(reportRepository.findByClientReportId("sms-msg-105")).thenReturn(Optional.empty());

            DiseaseReportResponseDto triageResp = new DiseaseReportResponseDto();
            triageResp.setCaseNumber("CAS-8888");
            triageResp.setPriority("urgent");
            triageResp.setRiskScore(80);
            triageResp.setAssignedDoctor("Dr. Sunita Deshmukh");
            when(diseaseReportService.submitReport(any(SymptomReportRequest.class))).thenReturn(triageResp);

            SmsWebhookRequest req = new SmsWebhookRequest("msg-105", "9876543210", "REPORT anm_1 FEVER");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("PROCESSED", resp.getStatus());
            assertEquals("CAS-8888", resp.getCaseNumber());
        }

        @Test
        @DisplayName("E2. Existing SMS report ownership: Unauthorized sender reporting for other farmer's animal is rejected")
        void testExistingReportOwnership_UnauthorizedCaller_Rejected() {
            when(animalRepository.findById("anm_1")).thenReturn(Optional.of(testAnimal));
            when(userRepository.findByMobile("9876543220")).thenReturn(Optional.empty());
            when(animalRepository.findByOwnerMobile("9876543220")).thenReturn(List.of());

            SmsWebhookRequest req = new SmsWebhookRequest("msg-106", "9876543220", "REPORT anm_1 FEVER");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("REJECTED", resp.getStatus());
            assertTrue(resp.getResponseText().contains("not registered under your mobile number"));
            verify(diseaseReportService, never()).submitReport(any());
        }

        // G. Verify refusal does not leak PII or case details
        @Test
        @DisplayName("G. Refusal does NOT leak animal name, disease, priority, assigned vet, or farmer phone")
        void testRefusalDoesNotLeakSensitiveCaseDetails() {
            testCase.setAnimalName("Kamdhenu");
            testCase.setSuspectedCondition("Lumpy Skin Disease (LSD)");
            testCase.setPriority("critical");
            testCase.setAssignedDoctor("Dr. Anil Jadhav");
            testCase.setFarmerMobile("9876543210");
            when(caseRepository.findByCaseNumber("CAS-1055")).thenReturn(Optional.of(testCase));

            SmsWebhookRequest req = new SmsWebhookRequest("msg-107", "9123456780", "STATUS CAS-1055");
            SmsResponseDto resp = smsGatewayService.processIncomingSms(req);

            assertEquals("REJECTED", resp.getStatus());
            assertNull(resp.getCaseNumber());
            assertNull(resp.getPriority());
            assertNull(resp.getRiskScore());
            assertNull(resp.getAssignedDoctor());

            String responseText = resp.getResponseText();
            assertFalse(responseText.contains("Kamdhenu"), "Animal name must NOT be leaked");
            assertFalse(responseText.contains("Lumpy"), "Suspected disease must NOT be leaked");
            assertFalse(responseText.contains("critical"), "Priority must NOT be leaked");
            assertFalse(responseText.contains("Dr. Anil Jadhav"), "Assigned doctor must NOT be leaked");
            assertFalse(responseText.contains("9876543210"), "Farmer phone must NOT be leaked");
        }
    }

    @Nested
    @WebMvcTest(SmsController.class)
    @Import({SecurityConfig.class, JwtAuthenticationFilter.class})
    @DisplayName("SMS Controller Endpoint & Outbox RBAC Tests")
    class ControllerSecurityTests {

        @Autowired
        private MockMvc mockMvc;

        @MockBean
        private SmsGatewayService smsGatewayService;

        @MockBean
        private LocalMockSmsProvider smsProvider;

        @MockBean
        private JwtTokenProvider jwtTokenProvider;

        @MockBean
        private UserRepository userRepository;

        private final ObjectMapper objectMapper = new ObjectMapper();

        // A. Unauthenticated GET /api/v1/sms/outbox -> rejected (403 Forbidden)
        @Test
        @DisplayName("A. Unauthenticated request to /api/v1/sms/outbox is rejected (403 Forbidden)")
        void testUnauthenticatedGetOutboxRejected() throws Exception {
            mockMvc.perform(get("/api/v1/sms/outbox"))
                    .andExpect(status().isForbidden());
        }

        // B. FARMER GET /api/v1/sms/outbox -> rejected (403 Forbidden)
        @Test
        @DisplayName("B. FARMER request to /api/v1/sms/outbox is rejected (403 Forbidden)")
        @WithMockUser(username = "9876543210", roles = {"FARMER"})
        void testFarmerGetOutboxRejected() throws Exception {
            mockMvc.perform(get("/api/v1/sms/outbox"))
                    .andExpect(status().isForbidden());
        }

        // C. VET GET /api/v1/sms/outbox -> rejected (403 Forbidden)
        @Test
        @DisplayName("C. VET request to /api/v1/sms/outbox is rejected (403 Forbidden)")
        @WithMockUser(username = "vet-1", roles = {"VET"})
        void testVetGetOutboxRejected() throws Exception {
            mockMvc.perform(get("/api/v1/sms/outbox"))
                    .andExpect(status().isForbidden());
        }

        // C2. PARAVET GET /api/v1/sms/outbox -> rejected (403 Forbidden)
        @Test
        @DisplayName("C2. PARAVET request to /api/v1/sms/outbox is rejected (403 Forbidden)")
        @WithMockUser(username = "paravet-1", roles = {"PARAVET"})
        void testParaVetGetOutboxRejected() throws Exception {
            mockMvc.perform(get("/api/v1/sms/outbox"))
                    .andExpect(status().isForbidden());
        }

        // D. OFFICER GET /api/v1/sms/outbox -> allowed (200 OK)
        @Test
        @DisplayName("D. OFFICER request to /api/v1/sms/outbox is allowed (200 OK)")
        @WithMockUser(username = "officer-1", roles = {"OFFICER"})
        void testOfficerGetOutboxAllowed() throws Exception {
            SmsProvider.SmsMessageRecord record = new SmsProvider.SmsMessageRecord(
                    "msg-1", "9876543210", "Surveillance alert: FMD suspected in village", Instant.now()
            );
            when(smsProvider.getOutbox()).thenReturn(List.of(record));

            mockMvc.perform(get("/api/v1/sms/outbox"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data[0].recipientPhone").value("9876543210"))
                    .andExpect(jsonPath("$.data[0].messageText").value("Surveillance alert: FMD suspected in village"));

            verify(smsProvider).getOutbox();
        }

        // E. ADMIN GET /api/v1/sms/outbox -> allowed (200 OK)
        @Test
        @DisplayName("E. ADMIN request to /api/v1/sms/outbox is allowed (200 OK)")
        @WithMockUser(username = "admin-1", roles = {"ADMIN"})
        void testAdminGetOutboxAllowed() throws Exception {
            when(smsProvider.getOutbox()).thenReturn(List.of());

            mockMvc.perform(get("/api/v1/sms/outbox"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));

            verify(smsProvider).getOutbox();
        }

        // F. Existing public SMS webhook endpoint remains accessible without authentication (200 OK)
        @Test
        @DisplayName("F. Public SMS webhook endpoint /api/v1/sms/webhook is accessible without authentication (200 OK)")
        void testPublicSmsWebhookAccessibleUnauthenticated() throws Exception {
            SmsWebhookRequest request = new SmsWebhookRequest("msg-101", "9876543210", "गाय ताप आणि तोंडात फोड आले आहेत");

            SmsResponseDto responseDto = new SmsResponseDto();
            responseDto.setCaseNumber("CAS-9001");
            responseDto.setResponseText("Report received");
            responseDto.setStatus("PROCESSED");

            when(smsGatewayService.processIncomingSms(any(SmsWebhookRequest.class))).thenReturn(responseDto);

            mockMvc.perform(post("/api/v1/sms/webhook")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.caseNumber").value("CAS-9001"));

            verify(smsGatewayService).processIncomingSms(any(SmsWebhookRequest.class));
        }

        // G1. Unauthenticated request to /api/v1/sms/simulate -> rejected (403 Forbidden)
        @Test
        @DisplayName("G1. Unauthenticated request to /api/v1/sms/simulate is rejected (403 Forbidden)")
        void testUnauthenticatedSimulateSmsRejected() throws Exception {
            SmsWebhookRequest request = new SmsWebhookRequest("msg-sim-01", "9876543210", "REPORT anm_1 FEVER");

            mockMvc.perform(post("/api/v1/sms/simulate")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isForbidden());

            verify(smsGatewayService, never()).processIncomingSms(any());
        }

        // G2. Unauthenticated request to /api/v1/sms/mock -> rejected (403 Forbidden)
        @Test
        @DisplayName("G2. Unauthenticated request to /api/v1/sms/mock is rejected (403 Forbidden)")
        void testUnauthenticatedMockSmsRejected() throws Exception {
            SmsWebhookRequest request = new SmsWebhookRequest("msg-sim-02", "9876543210", "REPORT anm_1 FEVER");

            mockMvc.perform(post("/api/v1/sms/mock")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isForbidden());

            verify(smsGatewayService, never()).processIncomingSms(any());
        }

        // G3. Unauthorized FARMER request to /api/v1/sms/simulate -> rejected (403 Forbidden)
        @Test
        @DisplayName("G3. FARMER request to /api/v1/sms/simulate is rejected (403 Forbidden)")
        @WithMockUser(username = "9876543210", roles = {"FARMER"})
        void testFarmerSimulateSmsRejected() throws Exception {
            SmsWebhookRequest request = new SmsWebhookRequest("msg-sim-03", "9876543210", "REPORT anm_1 FEVER");

            mockMvc.perform(post("/api/v1/sms/simulate")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isForbidden());

            verify(smsGatewayService, never()).processIncomingSms(any());
        }

        // G4. Authorized OFFICER request to /api/v1/sms/simulate -> allowed (200 OK)
        @Test
        @DisplayName("G4. OFFICER request to /api/v1/sms/simulate is allowed (200 OK)")
        @WithMockUser(username = "officer-1", roles = {"OFFICER"})
        void testOfficerSimulateSmsAllowed() throws Exception {
            SmsWebhookRequest request = new SmsWebhookRequest("msg-sim-04", "9876543210", "REPORT anm_1 FEVER");
            SmsResponseDto responseDto = new SmsResponseDto();
            responseDto.setCaseNumber("CAS-9002");
            responseDto.setResponseText("Mock report processed");
            responseDto.setStatus("PROCESSED");

            when(smsGatewayService.processIncomingSms(any(SmsWebhookRequest.class))).thenReturn(responseDto);

            mockMvc.perform(post("/api/v1/sms/simulate")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.caseNumber").value("CAS-9002"));

            verify(smsGatewayService).processIncomingSms(any(SmsWebhookRequest.class));
        }

        // G5. Authorized ADMIN request to /api/v1/sms/mock -> allowed (200 OK)
        @Test
        @DisplayName("G5. ADMIN request to /api/v1/sms/mock is allowed (200 OK)")
        @WithMockUser(username = "admin-1", roles = {"ADMIN"})
        void testAdminMockSmsAllowed() throws Exception {
            SmsWebhookRequest request = new SmsWebhookRequest("msg-sim-05", "9876543210", "REPORT anm_1 FEVER");
            SmsResponseDto responseDto = new SmsResponseDto();
            responseDto.setCaseNumber("CAS-9003");
            responseDto.setResponseText("Mock report processed");
            responseDto.setStatus("PROCESSED");

            when(smsGatewayService.processIncomingSms(any(SmsWebhookRequest.class))).thenReturn(responseDto);

            mockMvc.perform(post("/api/v1/sms/mock")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));

            verify(smsGatewayService).processIncomingSms(any(SmsWebhookRequest.class));
        }
    }
}
