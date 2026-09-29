package org.pashupulse.modules.auth;

import org.pashupulse.common.exception.RateLimitExceededException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory rate limiter tracking failed authentication attempts to defend against
 * brute-force and credential stuffing attacks.
 *
 * NOTE: In-memory tracking is appropriate for the current single-instance deployment.
 * For distributed/multi-instance deployments, this component can be replaced or backed
 * by a distributed key-value store (e.g., Redis).
 */
@Component
public class LoginRateLimiter {

    private static final Logger log = LoggerFactory.getLogger(LoginRateLimiter.class);

    private final Clock clock;
    private final int maxAttempts;
    private final Duration windowDuration;

    private final Map<String, AttemptBucket> identifierAttempts = new ConcurrentHashMap<>();
    private final Map<String, AttemptBucket> ipAttempts = new ConcurrentHashMap<>();

    private static final int MAX_ENTRIES = 10_000;

    @Autowired
    public LoginRateLimiter(
            @Value("${pashupulse.auth.rate-limit.max-attempts:5}") int maxAttempts,
            @Value("${pashupulse.auth.rate-limit.window-seconds:900}") long windowSeconds) {
        this(Clock.systemUTC(), maxAttempts, Duration.ofSeconds(windowSeconds));
    }

    public LoginRateLimiter(Clock clock, int maxAttempts, Duration windowDuration) {
        this.clock = clock != null ? clock : Clock.systemUTC();
        this.maxAttempts = maxAttempts > 0 ? maxAttempts : 5;
        this.windowDuration = windowDuration != null ? windowDuration : Duration.ofMinutes(15);
    }

    /**
     * Checks if the identifier or client IP has exceeded the allowed failed login attempts.
     * Throws RateLimitExceededException if blocked.
     */
    public void checkRateLimit(String identifier, String clientIp) {
        Instant now = clock.instant();

        // 1. Check identifier-based limit
        String normId = normalizeIdentifier(identifier);
        if (normId != null) {
            AttemptBucket bucket = identifierAttempts.get(normId);
            if (bucket != null && bucket.isBlocked(now, maxAttempts, windowDuration)) {
                log.warn("Login rate limit exceeded for identifier: {}", maskIdentifier(normId));
                throw new RateLimitExceededException("Too many failed login attempts. Please try again later.");
            }
        }

        // 2. Check IP-based limit (5x maxAttempts to accommodate legitimate shared NATs)
        if (clientIp != null && !clientIp.isBlank()) {
            AttemptBucket ipBucket = ipAttempts.get(clientIp.trim());
            int ipMaxAttempts = maxAttempts * 5;
            if (ipBucket != null && ipBucket.isBlocked(now, ipMaxAttempts, windowDuration)) {
                log.warn("Login rate limit exceeded for client IP: {}", clientIp);
                throw new RateLimitExceededException("Too many failed login attempts from this network. Please try again later.");
            }
        }
    }

    /**
     * Records a failed authentication attempt.
     */
    public void recordFailedAttempt(String identifier, String clientIp) {
        Instant now = clock.instant();
        cleanupIfNeeded(now);

        String normId = normalizeIdentifier(identifier);
        if (normId != null) {
            identifierAttempts.compute(normId, (k, bucket) -> {
                if (bucket == null || bucket.isExpired(now, windowDuration)) {
                    return new AttemptBucket(1, now);
                }
                return new AttemptBucket(bucket.getCount() + 1, now);
            });
        }

        if (clientIp != null && !clientIp.isBlank()) {
            ipAttempts.compute(clientIp.trim(), (k, bucket) -> {
                if (bucket == null || bucket.isExpired(now, windowDuration)) {
                    return new AttemptBucket(1, now);
                }
                return new AttemptBucket(bucket.getCount() + 1, now);
            });
        }
    }

    /**
     * Resets failed login counters upon a successful authentication.
     */
    public void recordSuccess(String identifier, String clientIp) {
        String normId = normalizeIdentifier(identifier);
        if (normId != null) {
            identifierAttempts.remove(normId);
        }
        if (clientIp != null && !clientIp.isBlank()) {
            ipAttempts.remove(clientIp.trim());
        }
    }

    /**
     * Returns the active count of failed attempts for an identifier.
     */
    public int getFailedAttempts(String identifier) {
        String normId = normalizeIdentifier(identifier);
        if (normId == null) return 0;
        AttemptBucket bucket = identifierAttempts.get(normId);
        if (bucket == null || bucket.isExpired(clock.instant(), windowDuration)) {
            return 0;
        }
        return bucket.getCount();
    }

    /**
     * Purges expired rate limit entries to prevent unbounded memory growth.
     */
    public void cleanupExpiredEntries() {
        Instant now = clock.instant();
        identifierAttempts.entrySet().removeIf(e -> e.getValue().isExpired(now, windowDuration));
        ipAttempts.entrySet().removeIf(e -> e.getValue().isExpired(now, windowDuration));
    }

    public int getActiveEntryCount() {
        return identifierAttempts.size() + ipAttempts.size();
    }

    private void cleanupIfNeeded(Instant now) {
        if (identifierAttempts.size() > MAX_ENTRIES || ipAttempts.size() > MAX_ENTRIES) {
            cleanupExpiredEntries();
        }
    }

    public static String normalizeIdentifier(String identifier) {
        if (identifier == null) return null;
        return identifier.trim().toLowerCase();
    }

    private String maskIdentifier(String identifier) {
        if (identifier == null || identifier.length() <= 4) {
            return "****";
        }
        return identifier.substring(0, 2) + "****" + identifier.substring(identifier.length() - 2);
    }

    public int getMaxAttempts() {
        return maxAttempts;
    }

    public Duration getWindowDuration() {
        return windowDuration;
    }

    static class AttemptBucket {
        private final int count;
        private final Instant lastAttempt;

        AttemptBucket(int count, Instant lastAttempt) {
            this.count = count;
            this.lastAttempt = lastAttempt;
        }

        int getCount() { return count; }
        Instant getLastAttempt() { return lastAttempt; }

        boolean isExpired(Instant now, Duration window) {
            return now.isAfter(lastAttempt.plus(window));
        }

        boolean isBlocked(Instant now, int maxAttempts, Duration window) {
            return count >= maxAttempts && !isExpired(now, window);
        }
    }
}

