package org.pashupulse.modules.vet;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.common.api.ApiResponse;
import org.pashupulse.config.JwtAuthenticationFilter;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.config.SecurityConfig;
import org.pashupulse.modules.animal.PassportTimelineRepository;
import org.pashupulse.modules.cases.CaseService;
import org.pashupulse.modules.lab.LabSample;
import org.pashupulse.modules.lab.LabSampleRepository;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@DisplayName("Step 14.3 / HIGH-02: Vet Operations Mass-Assignment & Entity ID Overwrite Defense Tests")
class VetOperationsSecurityTest {

    @Nested
    @ExtendWith(MockitoExtension.class)
    @DisplayName("Service-Layer ID Overwrite Prevention Unit Tests")
    class ServiceIdOverwriteTests {

        @Mock
        private ClinicalExamRepository examRepository;

        @Mock
        private TreatmentRepository treatmentRepository;

        @Mock
        private LabSampleRepository labSampleRepository;

        @Mock
        private CaseService caseService;

        @Mock
        private PassportTimelineRepository timelineRepository;

        private VetOperationsService service;

        @BeforeEach
        void setUp() {
            service = new VetOperationsService(
                    examRepository,
                    treatmentRepository,
                    labSampleRepository,
                    caseService,
                    timelineRepository
            );
        }

        // 1. Clinical Examination: client sends existing ID -> replaced with server-side ID
        @Test
        @DisplayName("1. ClinicalExamination POST with existing ID generates new ID and does not overwrite existing")
        void testClinicalExamination_IgnoresClientSuppliedId() {
            when(examRepository.save(any(ClinicalExamination.class))).thenAnswer(inv -> inv.getArgument(0));

            ClinicalExamination exam = new ClinicalExamination();
            exam.setId("EXM-EXISTING-99");
            exam.setTemperature("104.2 °F");
            exam.setPhysicalObservations("Severe blisters observed on tongue and feet");

            ClinicalExamination result = service.recordClinicalExamination(exam);

            assertNotNull(result);
            assertNotEquals("EXM-EXISTING-99", result.getId(), "Client-supplied ID must be replaced");
            assertTrue(result.getId().startsWith("EXM-"), "Generated ID must follow EXM- prefix");
            assertEquals("104.2 °F", result.getTemperature());
            assertEquals("Severe blisters observed on tongue and feet", result.getPhysicalObservations());

            ArgumentCaptor<ClinicalExamination> captor = ArgumentCaptor.forClass(ClinicalExamination.class);
            verify(examRepository).save(captor.capture());
            assertEquals(result.getId(), captor.getValue().getId());
        }

        @Test
        @DisplayName("1b. ClinicalExamination POST without ID generates valid server-side ID")
        void testClinicalExamination_WithoutId_GeneratesServerSideId() {
            when(examRepository.save(any(ClinicalExamination.class))).thenAnswer(inv -> inv.getArgument(0));

            ClinicalExamination exam = new ClinicalExamination();
            exam.setId(null);
            exam.setTemperature("101.5 °F");

            ClinicalExamination result = service.recordClinicalExamination(exam);

            assertNotNull(result);
            assertNotNull(result.getId());
            assertTrue(result.getId().startsWith("EXM-"));
        }

        // 2. Treatment: client sends existing ID -> replaced with server-side ID
        @Test
        @DisplayName("2. Treatment POST with existing ID generates new ID and does not overwrite existing")
        void testTreatment_IgnoresClientSuppliedId() {
            when(treatmentRepository.save(any(Treatment.class))).thenAnswer(inv -> inv.getArgument(0));

            Treatment treatment = new Treatment();
            treatment.setId("TX-EXISTING-88");
            treatment.setMedicineName("Meloxicam + Paracetamol");
            treatment.setDosage("15 ml IM");

            Treatment result = service.recordTreatment(treatment);

            assertNotNull(result);
            assertNotEquals("TX-EXISTING-88", result.getId(), "Client-supplied ID must be replaced");
            assertTrue(result.getId().startsWith("TX-"), "Generated ID must follow TX- prefix");
            assertEquals("Meloxicam + Paracetamol", result.getMedicineName());
            assertEquals("15 ml IM", result.getDosage());

            ArgumentCaptor<Treatment> captor = ArgumentCaptor.forClass(Treatment.class);
            verify(treatmentRepository).save(captor.capture());
            assertEquals(result.getId(), captor.getValue().getId());
        }

        @Test
        @DisplayName("2b. Treatment POST without ID generates valid server-side ID")
        void testTreatment_WithoutId_GeneratesServerSideId() {
            when(treatmentRepository.save(any(Treatment.class))).thenAnswer(inv -> inv.getArgument(0));

            Treatment treatment = new Treatment();
            treatment.setId(null);
            treatment.setMedicineName("Oxytetracycline");

            Treatment result = service.recordTreatment(treatment);

            assertNotNull(result);
            assertNotNull(result.getId());
            assertTrue(result.getId().startsWith("TX-"));
        }

        // 3. Lab Sample: client sends existing ID -> replaced with server-side ID
        @Test
        @DisplayName("3. LabSample POST with existing ID generates new ID and does not overwrite existing")
        void testLabSample_IgnoresClientSuppliedId() {
            when(labSampleRepository.count()).thenReturn(5L);
            when(labSampleRepository.save(any(LabSample.class))).thenAnswer(inv -> inv.getArgument(0));

            LabSample sample = new LabSample();
            sample.setId("SMP-0001");
            sample.setSampleType("Epithelial Tissue Scraping");
            sample.setDestinationLab("National Institute of Veterinary Diagnostics");

            LabSample result = service.recordLabSample(sample);

            assertNotNull(result);
            assertNotEquals("SMP-0001", result.getId(), "Client-supplied ID must be replaced");
            assertTrue(result.getId().startsWith("SMP-"), "Generated ID must follow SMP- prefix");
            assertEquals("SMP-0006", result.getId());
            assertEquals("Epithelial Tissue Scraping", result.getSampleType());

            ArgumentCaptor<LabSample> captor = ArgumentCaptor.forClass(LabSample.class);
            verify(labSampleRepository).save(captor.capture());
            assertEquals(result.getId(), captor.getValue().getId());
        }

        @Test
        @DisplayName("3b. LabSample POST without ID generates valid server-side ID")
        void testLabSample_WithoutId_GeneratesServerSideId() {
            when(labSampleRepository.count()).thenReturn(10L);
            when(labSampleRepository.save(any(LabSample.class))).thenAnswer(inv -> inv.getArgument(0));

            LabSample sample = new LabSample();
            sample.setId(null);
            sample.setSampleType("Serum Sample");

            LabSample result = service.recordLabSample(sample);

            assertNotNull(result);
            assertNotNull(result.getId());
            assertEquals("SMP-0011", result.getId());
        }
    }

    @Nested
    @WebMvcTest(VetOperationsController.class)
    @Import({SecurityConfig.class, JwtAuthenticationFilter.class})
    @DisplayName("Controller RBAC & Endpoint Authorization Tests")
    class ControllerRbacTests {

        @Autowired
        private MockMvc mockMvc;

        @MockBean
        private VetOperationsService vetOperationsService;

        @MockBean
        private JwtTokenProvider jwtTokenProvider;

        @MockBean
        private UserRepository userRepository;

        private final ObjectMapper objectMapper = new ObjectMapper();

        // Clinical Examinations RBAC
        @Test
        @DisplayName("VET can POST /api/v1/clinical-examinations (201 Created)")
        @WithMockUser(username = "vet-1", roles = {"VET"})
        void testVetCanCreateClinicalExam() throws Exception {
            ClinicalExamination created = new ClinicalExamination();
            created.setId("EXM-555");
            when(vetOperationsService.recordClinicalExamination(any())).thenReturn(created);

            mockMvc.perform(post("/api/v1/clinical-examinations")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"temperature\":\"102 °F\"}"))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.id").value("EXM-555"));
        }

        @Test
        @DisplayName("FARMER is blocked from POST /api/v1/clinical-examinations (403 Forbidden)")
        @WithMockUser(username = "farmer-1", roles = {"FARMER"})
        void testFarmerBlockedFromCreatingClinicalExam() throws Exception {
            mockMvc.perform(post("/api/v1/clinical-examinations")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"temperature\":\"102 °F\"}"))
                    .andExpect(status().isForbidden());

            verify(vetOperationsService, never()).recordClinicalExamination(any());
        }

        // Treatments RBAC
        @Test
        @DisplayName("PARAVET can POST /api/v1/treatments (201 Created)")
        @WithMockUser(username = "paravet-1", roles = {"PARAVET"})
        void testParavetCanCreateTreatment() throws Exception {
            Treatment created = new Treatment();
            created.setId("TX-333");
            when(vetOperationsService.recordTreatment(any())).thenReturn(created);

            mockMvc.perform(post("/api/v1/treatments")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"medicineName\":\"Antibiotic\"}"))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.id").value("TX-333"));
        }

        @Test
        @DisplayName("FARMER is blocked from POST /api/v1/treatments (403 Forbidden)")
        @WithMockUser(username = "farmer-1", roles = {"FARMER"})
        void testFarmerBlockedFromCreatingTreatment() throws Exception {
            mockMvc.perform(post("/api/v1/treatments")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"medicineName\":\"Antibiotic\"}"))
                    .andExpect(status().isForbidden());

            verify(vetOperationsService, never()).recordTreatment(any());
        }

        // Lab Samples RBAC
        @Test
        @DisplayName("OFFICER can POST /api/v1/lab-samples (201 Created)")
        @WithMockUser(username = "officer-1", roles = {"OFFICER"})
        void testOfficerCanCreateLabSample() throws Exception {
            LabSample created = new LabSample();
            created.setId("SMP-0005");
            when(vetOperationsService.recordLabSample(any())).thenReturn(created);

            mockMvc.perform(post("/api/v1/lab-samples")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"sampleType\":\"Blood\"}"))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.id").value("SMP-0005"));
        }

        @Test
        @DisplayName("FARMER is blocked from POST /api/v1/lab-samples (403 Forbidden)")
        @WithMockUser(username = "farmer-1", roles = {"FARMER"})
        void testFarmerBlockedFromCreatingLabSample() throws Exception {
            mockMvc.perform(post("/api/v1/lab-samples")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"sampleType\":\"Blood\"}"))
                    .andExpect(status().isForbidden());

            verify(vetOperationsService, never()).recordLabSample(any());
        }

        // GET queries RBAC
        @Test
        @DisplayName("VET can GET /api/v1/clinical-examinations (200 OK)")
        @WithMockUser(username = "vet-1", roles = {"VET"})
        void testVetCanGetClinicalExaminations() throws Exception {
            ClinicalExamination exam = new ClinicalExamination();
            exam.setId("EXM-101");
            when(vetOperationsService.getClinicalExaminations(null)).thenReturn(List.of(exam));

            mockMvc.perform(get("/api/v1/clinical-examinations"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data[0].id").value("EXM-101"));
        }

        @Test
        @DisplayName("FARMER is blocked from GET /api/v1/clinical-examinations (403 Forbidden)")
        @WithMockUser(username = "farmer-1", roles = {"FARMER"})
        void testFarmerBlockedFromGettingClinicalExaminations() throws Exception {
            mockMvc.perform(get("/api/v1/clinical-examinations"))
                    .andExpect(status().isForbidden());
        }
    }
}

