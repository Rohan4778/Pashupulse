package org.pashupulse.modules.ai.gemini.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;
import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
public class GeminiResponseDto {

    private List<Candidate> candidates;
    private Map<String, Object> usageMetadata;

    // Phase 3: Retry and latency metadata
    private int attemptCount = 1;
    private int retryCount = 0;
    private long lastAttemptLatencyMs = 0;
    private long totalLatencyMs = 0;

    public GeminiResponseDto() {}

    public List<Candidate> getCandidates() {
        return candidates;
    }

    public void setCandidates(List<Candidate> candidates) {
        this.candidates = candidates;
    }

    public Map<String, Object> getUsageMetadata() {
        return usageMetadata;
    }

    public void setUsageMetadata(Map<String, Object> usageMetadata) {
        this.usageMetadata = usageMetadata;
    }

    public int getAttemptCount() {
        return attemptCount;
    }

    public void setAttemptCount(int attemptCount) {
        this.attemptCount = attemptCount;
    }

    public int getRetryCount() {
        return retryCount;
    }

    public void setRetryCount(int retryCount) {
        this.retryCount = retryCount;
    }

    public long getLastAttemptLatencyMs() {
        return lastAttemptLatencyMs;
    }

    public void setLastAttemptLatencyMs(long lastAttemptLatencyMs) {
        this.lastAttemptLatencyMs = lastAttemptLatencyMs;
    }

    public long getTotalLatencyMs() {
        return totalLatencyMs;
    }

    public void setTotalLatencyMs(long totalLatencyMs) {
        this.totalLatencyMs = totalLatencyMs;
    }

    public String extractFirstText() {
        if (candidates != null && !candidates.isEmpty()) {
            Candidate c = candidates.get(0);
            if (c.getContent() != null && c.getContent().getParts() != null && !c.getContent().getParts().isEmpty()) {
                return c.getContent().getParts().get(0).getText();
            }
        }
        return null;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Candidate {
        private GeminiContent content;
        private String finishReason;
        private Integer index;

        public Candidate() {}

        public GeminiContent getContent() {
            return content;
        }

        public void setContent(GeminiContent content) {
            this.content = content;
        }

        public String getFinishReason() {
            return finishReason;
        }

        public void setFinishReason(String finishReason) {
            this.finishReason = finishReason;
        }

        public Integer getIndex() {
            return index;
        }

        public void setIndex(Integer index) {
            this.index = index;
        }
    }
}

