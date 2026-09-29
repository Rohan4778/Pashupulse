package org.pashupulse.modules.vaccination;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Vaccination Controller Unit & Domain Security Tests")
class VaccinationControllerUnitTest {

    @Mock
    private VaccinationRepository vaccinationRepository;

    private VaccinationController controller;

    @BeforeEach
    void setUp() {
        controller = new VaccinationController(vaccinationRepository);
        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private void authenticateUser(UUID userId, String role) {
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + role);
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(userId.toString(), null, List.of(authority));
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @Test
    @DisplayName("Farmer calling markComplete throws AccessDeniedException at domain check")
    void testFarmerMarkCompleteThrowsAccessDenied() {
        authenticateUser(UUID.randomUUID(), "FARMER");

        AccessDeniedException ex = assertThrows(AccessDeniedException.class,
                () -> controller.markComplete("vac_1", Map.of("batchNumber", "ATTEMPTED")));
        assertTrue(ex.getMessage().contains("Farmers are not authorized to complete vaccination records"));
        verify(vaccinationRepository, never()).save(any());
    }

    @Test
    @DisplayName("Vet calling markComplete updates status to completed and records completion date")
    void testVetMarkCompleteSucceeds() {
        authenticateUser(UUID.randomUUID(), "VET");

        VaccinationRecord record = new VaccinationRecord();
        record.setId("vac_1");
        record.setStatus("upcoming");

        when(vaccinationRepository.findById("vac_1")).thenReturn(Optional.of(record));
        when(vaccinationRepository.save(any(VaccinationRecord.class))).thenAnswer(inv -> inv.getArgument(0));

        ResponseEntity<ApiResponse<VaccinationRecord>> response = controller.markComplete("vac_1", Map.of("batchNumber", "BATCH-99"));

        assertNotNull(response);
        assertNotNull(response.getBody());
        assertEquals("completed", response.getBody().getData().getStatus());
        assertEquals(LocalDate.now(), response.getBody().getData().getCompletedDate());
        assertEquals("BATCH-99", response.getBody().getData().getBatchNumber());
        verify(vaccinationRepository).save(record);
    }
}

