package org.pashupulse.modules.cases;

import org.pashupulse.common.exception.BadRequestException;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
public class CaseWorkflowService {

    public static final String STATUS_PENDING = "pending";
    public static final String STATUS_UNDER_REVIEW = "under_review";
    public static final String STATUS_RESOLVED = "resolved";
    public static final String STATUS_ESCALATED = "escalated";

    private static final Set<String> VALID_STATUSES = Set.of(
            STATUS_PENDING,
            STATUS_UNDER_REVIEW,
            STATUS_RESOLVED,
            STATUS_ESCALATED
    );

    // Map defining allowed target states from each source state
    private static final Map<String, Set<String>> ALLOWED_TRANSITIONS = Map.of(
            STATUS_PENDING, Set.of(STATUS_PENDING, STATUS_UNDER_REVIEW, STATUS_ESCALATED, STATUS_RESOLVED),
            STATUS_UNDER_REVIEW, Set.of(STATUS_UNDER_REVIEW, STATUS_RESOLVED, STATUS_ESCALATED, STATUS_PENDING),
            STATUS_ESCALATED, Set.of(STATUS_ESCALATED, STATUS_UNDER_REVIEW, STATUS_RESOLVED),
            STATUS_RESOLVED, Set.of(STATUS_RESOLVED, STATUS_UNDER_REVIEW)
    );

    public void validateTransition(String currentStatus, String targetStatus) {
        if (targetStatus == null || targetStatus.isBlank()) {
            throw new BadRequestException("Target status cannot be empty.");
        }

        String target = targetStatus.trim().toLowerCase(Locale.ROOT);
        if (!VALID_STATUSES.contains(target)) {
            throw new BadRequestException("Invalid case status '" + targetStatus + "'. Allowed statuses are: " + VALID_STATUSES);
        }

        if (currentStatus == null || currentStatus.isBlank()) {
            return; // Initial assignment allowed
        }

        String current = currentStatus.trim().toLowerCase(Locale.ROOT);
        if (!VALID_STATUSES.contains(current)) {
            return; // Unknown legacy status, allow normalization
        }

        Set<String> allowedTargets = ALLOWED_TRANSITIONS.get(current);
        if (allowedTargets == null || !allowedTargets.contains(target)) {
            throw new BadRequestException(String.format(
                    "Invalid state transition: Cannot change case status from '%s' to '%s'. Allowed transitions from '%s' are: %s",
                    current, target, current, allowedTargets != null ? allowedTargets : "none"
            ));
        }
    }

    public boolean isValidStatus(String status) {
        if (status == null) return false;
        return VALID_STATUSES.contains(status.trim().toLowerCase(Locale.ROOT));
    }
}

