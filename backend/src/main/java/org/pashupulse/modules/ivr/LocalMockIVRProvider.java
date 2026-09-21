package org.pashupulse.modules.ivr;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Local deterministic mock implementation of IVRProvider.
 * Operates purely locally in-memory without calling any external telecom API.
 */
@Component
public class LocalMockIVRProvider implements IVRProvider {

    private final Map<String, IVRSession> activeSessions = new ConcurrentHashMap<>();

    @Override
    public String getProviderName() {
        return "LOCAL_MOCK";
    }

    @Override
    public IVRSession initiateCall(String callerPhone) {
        String callId = "call_" + System.currentTimeMillis();
        String sessionId = "ivr_sess_" + UUID.randomUUID().toString().substring(0, 8);

        IVRSession session = new IVRSession();
        session.setSessionId(sessionId);
        session.setCallId(callId);
        session.setCallerPhone(callerPhone != null ? callerPhone.trim() : "9876543210");
        session.setCurrentState(IVRState.LANGUAGE_SELECTION);
        session.setCreatedAt(Instant.now());
        session.setUpdatedAt(Instant.now());

        activeSessions.put(sessionId, session);
        return session;
    }

    @Override
    public IVRSession playPrompt(String sessionId, String promptText, List<String> allowedInputs) {
        IVRSession session = activeSessions.get(sessionId);
        if (session != null) {
            session.setLastPromptText(promptText);
            session.setAllowedInputs(allowedInputs);
            session.setUpdatedAt(Instant.now());
        }
        return session;
    }

    @Override
    public IVRSession processInput(String sessionId, String inputDigit) {
        return activeSessions.get(sessionId);
    }

    @Override
    public void endCall(String sessionId) {
        IVRSession session = activeSessions.get(sessionId);
        if (session != null) {
            session.setCurrentState(IVRState.COMPLETED);
            session.setUpdatedAt(Instant.now());
        }
    }

    public Optional<IVRSession> getSession(String sessionId) {
        return Optional.ofNullable(activeSessions.get(sessionId));
    }

    public void saveSession(IVRSession session) {
        if (session != null && session.getSessionId() != null) {
            session.setUpdatedAt(Instant.now());
            activeSessions.put(session.getSessionId(), session);
        }
    }

    public void clearAll() {
        activeSessions.clear();
    }
}

