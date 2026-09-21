package org.pashupulse.modules.ivr;

import java.util.List;

/**
 * Telecom-neutral provider abstraction for IVR voice calls.
 * Can be implemented by LocalMockIVRProvider or external telecom integrations in the future.
 */
public interface IVRProvider {

    String getProviderName();

    IVRSession initiateCall(String callerPhone);

    IVRSession playPrompt(String sessionId, String promptText, List<String> allowedInputs);

    IVRSession processInput(String sessionId, String inputDigit);

    void endCall(String sessionId);
}

