package org.pashupulse.modules.cases;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.pashupulse.common.exception.BadRequestException;

import static org.junit.jupiter.api.Assertions.*;

class CaseWorkflowServiceTest {

    private CaseWorkflowService workflowService;

    @BeforeEach
    void setUp() {
        workflowService = new CaseWorkflowService();
    }

    @Test
    @DisplayName("Valid transitions from pending")
    void testValidTransitionsFromPending() {
        assertDoesNotThrow(() -> workflowService.validateTransition("pending", "under_review"));
        assertDoesNotThrow(() -> workflowService.validateTransition("pending", "escalated"));
        assertDoesNotThrow(() -> workflowService.validateTransition("pending", "resolved"));
        assertDoesNotThrow(() -> workflowService.validateTransition("pending", "pending"));
    }

    @Test
    @DisplayName("Valid transitions from under_review")
    void testValidTransitionsFromUnderReview() {
        assertDoesNotThrow(() -> workflowService.validateTransition("under_review", "resolved"));
        assertDoesNotThrow(() -> workflowService.validateTransition("under_review", "escalated"));
        assertDoesNotThrow(() -> workflowService.validateTransition("under_review", "pending"));
    }

    @Test
    @DisplayName("Valid transitions from escalated")
    void testValidTransitionsFromEscalated() {
        assertDoesNotThrow(() -> workflowService.validateTransition("escalated", "under_review"));
        assertDoesNotThrow(() -> workflowService.validateTransition("escalated", "resolved"));
    }

    @Test
    @DisplayName("Valid transition from resolved (reopening)")
    void testValidTransitionFromResolved() {
        assertDoesNotThrow(() -> workflowService.validateTransition("resolved", "under_review"));
        assertDoesNotThrow(() -> workflowService.validateTransition("resolved", "resolved"));
    }

    @Test
    @DisplayName("Invalid transition: resolved to pending directly is rejected")
    void testResolvedToPendingRejected() {
        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> workflowService.validateTransition("resolved", "pending"));
        assertTrue(ex.getMessage().contains("Invalid state transition"));
    }

    @Test
    @DisplayName("Invalid transition: resolved to escalated directly is rejected")
    void testResolvedToEscalatedRejected() {
        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> workflowService.validateTransition("resolved", "escalated"));
        assertTrue(ex.getMessage().contains("Invalid state transition"));
    }

    @Test
    @DisplayName("Invalid status reject")
    void testInvalidStatusRejected() {
        assertThrows(BadRequestException.class,
                () -> workflowService.validateTransition("pending", "invalid_status_xyz"));
        assertThrows(BadRequestException.class,
                () -> workflowService.validateTransition("pending", ""));
    }
}

