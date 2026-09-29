package org.pashupulse.modules.cases;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.common.exception.BadRequestException;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.animal.PassportTimelineRepository;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Case Service Authorization & Workflow Tests")
class CaseServiceSecurityTest {

    @Mock
    private SurveillanceCaseRepository caseRepository;
    @Mock
    private AnimalRepository animalRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private PassportTimelineRepository timelineRepository;

    private CaseWorkflowService workflowService;
    private CaseService caseService;

    @BeforeEach
    void setUp() {
        workflowService = new CaseWorkflowService();
        caseService = new CaseService(
                caseRepository,
                workflowService,
                animalRepository,
                userRepository,
                timelineRepository
        );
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
    @DisplayName("Farmer calling updateCaseStatus is rejected with AccessDeniedException at domain service level")
    void testFarmerUpdateCaseStatusThrowsAccessDenied() {
        UUID farmerId = UUID.randomUUID();
        authenticateUser(farmerId, "FARMER");

        AccessDeniedException ex = assertThrows(AccessDeniedException.class,
                () -> caseService.updateCaseStatus("CAS-101", "resolved", "Clinical note"));
        assertTrue(ex.getMessage().contains("Farmers are not authorized to update clinical case status"));
        verify(caseRepository, never()).save(any());
    }

    @Test
    @DisplayName("VET calling updateCaseStatus succeeds with valid state transition")
    void testVetUpdateCaseStatusSucceeds() {
        UUID vetId = UUID.randomUUID();
        authenticateUser(vetId, "VET");

        SurveillanceCase sc = new SurveillanceCase();
        sc.setId("CAS-101");
        sc.setStatus("pending");
        sc.setCaseNumber("CAS-101");

        when(caseRepository.findById("CAS-101")).thenReturn(Optional.of(sc));
        when(caseRepository.save(any(SurveillanceCase.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SurveillanceCase updated = caseService.updateCaseStatus("CAS-101", "under_review", "Vet inspected animal");

        assertNotNull(updated);
        assertEquals("under_review", updated.getStatus());
        assertEquals("Vet inspected animal", updated.getClinicalNotes());
        verify(caseRepository).save(sc);
    }

    @Test
    @DisplayName("VET calling updateCaseStatus with invalid transition throws BadRequestException from workflow service")
    void testVetUpdateCaseStatusInvalidTransitionRejected() {
        UUID vetId = UUID.randomUUID();
        authenticateUser(vetId, "VET");

        SurveillanceCase sc = new SurveillanceCase();
        sc.setId("CAS-101");
        sc.setStatus("resolved");

        when(caseRepository.findById("CAS-101")).thenReturn(Optional.of(sc));

        // resolved -> pending is an invalid transition
        assertThrows(BadRequestException.class,
                () -> caseService.updateCaseStatus("CAS-101", "pending", "Attempted invalid transition"));
        verify(caseRepository, never()).save(any());
    }

    @Test
    @DisplayName("Farmer can read their own cases via mobile matching")
    void testFarmerCanReadOwnCases() {
        UUID farmerId = UUID.randomUUID();
        authenticateUser(farmerId, "FARMER");

        User farmer = new User();
        farmer.setId(farmerId);
        farmer.setMobile("9876543210");

        when(userRepository.findById(farmerId)).thenReturn(Optional.of(farmer));

        SurveillanceCase sc = new SurveillanceCase();
        sc.setId("CAS-101");
        sc.setFarmerMobile("9876543210");

        when(caseRepository.findByFarmerMobileOrderByReportDateDesc("9876543210")).thenReturn(List.of(sc));

        List<SurveillanceCase> cases = caseService.getAllCases();
        assertEquals(1, cases.size());
        assertEquals("CAS-101", cases.get(0).getId());
        verify(caseRepository).findByFarmerMobileOrderByReportDateDesc("9876543210");
        verify(caseRepository, never()).findAllByOrderByReportDateDesc();
    }
}

