package org.pashupulse.modules.triage;

/**
 * Domain model alias for SuspectedConditionDto to ensure backward compatibility
 * across both domain entity and DTO references.
 */
public class SuspectedCondition extends SuspectedConditionDto {

    public SuspectedCondition() {
        super();
    }

    public SuspectedCondition(String condition, String likelihood, String reason) {
        super(condition, likelihood, reason);
    }
}

