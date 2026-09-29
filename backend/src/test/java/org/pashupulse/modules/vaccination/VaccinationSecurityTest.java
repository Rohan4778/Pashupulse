package org.pashupulse.modules.vaccination;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.pashupulse.config.JwtAuthenticationFilter;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.config.SecurityConfig;
import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalService;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(VaccinationController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
@DisplayName("Vaccination Security & Role Authorization Tests")
class VaccinationSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private VaccinationRepository vaccinationRepository;

    @MockBean
    private AnimalService animalService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private VaccinationRecord createSampleRecord(String id, String status) {
        VaccinationRecord record = new VaccinationRecord();
        record.setId(id);
        record.setAnimalId("anm_1");
        record.setAnimalName("Gauri (Gir Cow)");
        record.setAnimalType("cow");
        record.setVaccineName("Raksha Ovac (FMD)");
        record.setDiseaseTarget("Foot & Mouth Disease");
        record.setDueDate(LocalDate.parse("2026-09-15"));
        record.setStatus(status);
        record.setBatchNumber("RO-2026-X49");
        record.setDispensaryName("Shirwal Veterinary Dispensary");
        record.setAssignedVet("Dr. Sunita Deshmukh");
        return record;
    }

    // A. FARMER cannot PATCH /api/v1/vaccinations/{id}/complete (403 Forbidden)
    @Test
    @DisplayName("A. FARMER cannot mark vaccination complete (403 Forbidden)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerCannotCompleteVaccination() throws Exception {
        Map<String, String> payload = Map.of("batchNumber", "UNVERIFIED-BATCH-999");

        mockMvc.perform(patch("/api/v1/vaccinations/vac_1/complete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isForbidden());

        verify(vaccinationRepository, never()).save(any());
    }

    // B. VET can complete a vaccination (200 OK)
    @Test
    @DisplayName("B. VET can complete a vaccination with verified batch number (200 OK)")
    @WithMockUser(username = "vet-1", roles = {"VET"})
    void testVetCanCompleteVaccination() throws Exception {
        VaccinationRecord record = createSampleRecord("vac_1", "upcoming");
        when(vaccinationRepository.findById("vac_1")).thenReturn(Optional.of(record));
        when(vaccinationRepository.save(any(VaccinationRecord.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, String> payload = Map.of("batchNumber", "RO-VERIFIED-2026");

        mockMvc.perform(patch("/api/v1/vaccinations/vac_1/complete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("completed"))
                .andExpect(jsonPath("$.data.batchNumber").value("RO-VERIFIED-2026"));

        verify(vaccinationRepository).save(record);
    }

    // C. PARAVET can complete a vaccination (200 OK)
    @Test
    @DisplayName("C. PARAVET can complete a vaccination in field operations (200 OK)")
    @WithMockUser(username = "paravet-1", roles = {"PARAVET"})
    void testParaVetCanCompleteVaccination() throws Exception {
        VaccinationRecord record = createSampleRecord("vac_1", "upcoming");
        when(vaccinationRepository.findById("vac_1")).thenReturn(Optional.of(record));
        when(vaccinationRepository.save(any(VaccinationRecord.class))).thenAnswer(inv -> inv.getArgument(0));

        mockMvc.perform(patch("/api/v1/vaccinations/vac_1/complete")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("completed"));

        verify(vaccinationRepository).save(record);
    }

    // D. OFFICER can complete a vaccination (200 OK)
    @Test
    @DisplayName("D. OFFICER can complete a vaccination (200 OK)")
    @WithMockUser(username = "officer-1", roles = {"OFFICER"})
    void testOfficerCanCompleteVaccination() throws Exception {
        VaccinationRecord record = createSampleRecord("vac_1", "upcoming");
        when(vaccinationRepository.findById("vac_1")).thenReturn(Optional.of(record));
        when(vaccinationRepository.save(any(VaccinationRecord.class))).thenAnswer(inv -> inv.getArgument(0));

        mockMvc.perform(patch("/api/v1/vaccinations/vac_1/complete"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("completed"));

        verify(vaccinationRepository).save(record);
    }

    // E. ADMIN can complete a vaccination (200 OK)
    @Test
    @DisplayName("E. ADMIN can complete a vaccination (200 OK)")
    @WithMockUser(username = "admin-1", roles = {"ADMIN"})
    void testAdminCanCompleteVaccination() throws Exception {
        VaccinationRecord record = createSampleRecord("vac_1", "upcoming");
        when(vaccinationRepository.findById("vac_1")).thenReturn(Optional.of(record));
        when(vaccinationRepository.save(any(VaccinationRecord.class))).thenAnswer(inv -> inv.getArgument(0));

        mockMvc.perform(patch("/api/v1/vaccinations/vac_1/complete"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("completed"));

        verify(vaccinationRepository).save(record);
    }

    // =========================================================================
    // Step 14.2 / HIGH-01: Farmer Tenant Isolation & IDOR Defense Tests
    // =========================================================================

    // A. Farmer requesting all vaccinations receives only their own animals' records
    @Test
    @DisplayName("Step 14.2 - A. FARMER requesting all vaccinations receives only their own animals' records")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerRequestingAllVaccinations_ReceivesOnlyOwnAnimalsRecords() throws Exception {
        Animal owned1 = new Animal();
        owned1.setId("anm_1");
        Animal owned2 = new Animal();
        owned2.setId("anm_2");
        when(animalService.getAllAnimals()).thenReturn(List.of(owned1, owned2));

        VaccinationRecord r1 = createSampleRecord("vac_1", "upcoming");
        r1.setAnimalId("anm_1");
        VaccinationRecord r2 = createSampleRecord("vac_2", "completed");
        r2.setAnimalId("anm_2");
        when(vaccinationRepository.findByAnimalIdIn(List.of("anm_1", "anm_2"))).thenReturn(List.of(r1, r2));

        mockMvc.perform(get("/api/v1/vaccinations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.length()").value(2))
                .andExpect(jsonPath("$.data[0].id").value("vac_1"))
                .andExpect(jsonPath("$.data[1].id").value("vac_2"));

        verify(vaccinationRepository, never()).findAll();
    }

    // B. Farmer requesting vaccination records for own animal succeeds
    @Test
    @DisplayName("Step 14.2 - B. FARMER requesting vaccination records for own animal succeeds (200 OK)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerRequestingOwnAnimalVaccinations_Succeeds() throws Exception {
        Animal owned = new Animal();
        owned.setId("anm_1");
        when(animalService.getAnimalById("anm_1")).thenReturn(owned);

        VaccinationRecord record = createSampleRecord("vac_1", "upcoming");
        when(vaccinationRepository.findByAnimalId("anm_1")).thenReturn(List.of(record));

        mockMvc.perform(get("/api/v1/vaccinations?animalId=anm_1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].id").value("vac_1"));

        verify(animalService).getAnimalById("anm_1");
        verify(vaccinationRepository).findByAnimalId("anm_1");
    }

    // C. Farmer requesting another farmer's animalId is rejected (403 Forbidden)
    @Test
    @DisplayName("Step 14.2 - C. FARMER requesting another farmer's animalId is rejected (403 Forbidden)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerRequestingAnotherFarmersAnimalId_Rejected() throws Exception {
        when(animalService.getAnimalById("anm_other"))
                .thenThrow(new AccessDeniedException("You do not have permission to access this animal record."));

        mockMvc.perform(get("/api/v1/vaccinations?animalId=anm_other"))
                .andExpect(status().isForbidden());

        verify(vaccinationRepository, never()).findByAnimalId("anm_other");
    }

    // D. Farmer requesting status-filtered vaccinations receives only own matching records
    @Test
    @DisplayName("Step 14.2 - D. FARMER requesting status-filtered vaccinations receives only own matching records")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerRequestingStatusFilteredVaccinations_ReceivesOnlyOwnRecords() throws Exception {
        Animal owned = new Animal();
        owned.setId("anm_1");
        when(animalService.getAllAnimals()).thenReturn(List.of(owned));

        VaccinationRecord record = createSampleRecord("vac_1", "upcoming");
        when(vaccinationRepository.findByAnimalIdInAndStatus(List.of("anm_1"), "upcoming")).thenReturn(List.of(record));

        mockMvc.perform(get("/api/v1/vaccinations?status=upcoming"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].id").value("vac_1"));

        verify(vaccinationRepository, never()).findByStatus("upcoming");
        verify(vaccinationRepository).findByAnimalIdInAndStatus(List.of("anm_1"), "upcoming");
    }

    // E. Farmer cannot bypass ownership using status + animalId combinations
    @Test
    @DisplayName("Step 14.2 - E. FARMER cannot bypass ownership using status + animalId combinations (403 Forbidden)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerCannotBypassOwnershipWithStatusAndAnimalIdCombination() throws Exception {
        when(animalService.getAnimalById("anm_other"))
                .thenThrow(new AccessDeniedException("You do not have permission to access this animal record."));

        mockMvc.perform(get("/api/v1/vaccinations?animalId=anm_other&status=upcoming"))
                .andExpect(status().isForbidden());

        verify(vaccinationRepository, never()).findByAnimalIdAndStatus(any(), any());
    }

    // F. VET retains unrestricted operational query access across all animals and statuses
    @Test
    @DisplayName("Step 14.2 - F. VET retains operational query access across all animals and statuses (200 OK)")
    @WithMockUser(username = "vet-1", roles = {"VET"})
    void testVetRetainsOperationalQueryAccess() throws Exception {
        VaccinationRecord r1 = createSampleRecord("vac_1", "upcoming");
        VaccinationRecord r2 = createSampleRecord("vac_2", "completed");
        when(vaccinationRepository.findAll()).thenReturn(List.of(r1, r2));
        when(vaccinationRepository.findByStatus("upcoming")).thenReturn(List.of(r1));
        when(vaccinationRepository.findByAnimalId("anm_4")).thenReturn(List.of(r2));

        // 1. All records
        mockMvc.perform(get("/api/v1/vaccinations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2));

        // 2. Status filtered
        mockMvc.perform(get("/api/v1/vaccinations?status=upcoming"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value("vac_1"));

        // 3. Animal ID query
        mockMvc.perform(get("/api/v1/vaccinations?animalId=anm_4"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value("vac_2"));

        verify(animalService, never()).getAllAnimals();
    }

    // G. Unauthenticated mutation request is rejected
    @Test
    @DisplayName("G. Unauthenticated request to complete vaccination is rejected (403 Forbidden)")
    void testUnauthenticatedPatchVaccinationRejected() throws Exception {
        mockMvc.perform(patch("/api/v1/vaccinations/vac_1/complete"))
                .andExpect(status().isForbidden());
    }

    // G2. Unauthenticated request to read vaccinations is rejected
    @Test
    @DisplayName("G2. Unauthenticated request to read vaccinations is rejected (403 Forbidden)")
    void testUnauthenticatedGetVaccinationsRejected() throws Exception {
        mockMvc.perform(get("/api/v1/vaccinations"))
                .andExpect(status().isForbidden());
    }

    // H. Existing vaccination business/state validation works: 404 for non-existent record
    @Test
    @DisplayName("H. Completing non-existent vaccination record returns 404 Not Found")
    @WithMockUser(username = "vet-1", roles = {"VET"})
    void testCompleteNonExistentVaccinationReturns404() throws Exception {
        when(vaccinationRepository.findById("nonexistent")).thenReturn(Optional.empty());

        mockMvc.perform(patch("/api/v1/vaccinations/nonexistent/complete"))
                .andExpect(status().isNotFound());
    }
}

