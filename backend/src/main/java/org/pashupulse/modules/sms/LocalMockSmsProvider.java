package org.pashupulse.modules.sms;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Local deterministic mock implementation of SmsProvider.
 * Captures outbound SMS in-memory without calling external telecom APIs.
 */
@Component
public class LocalMockSmsProvider implements SmsProvider {

    private final List<SmsMessageRecord> outbox = new CopyOnWriteArrayList<>();

    @Override
    public String getProviderName() {
        return "LOCAL_MOCK";
    }

    @Override
    public SmsSendResult sendSms(String recipientPhone, String messageText) {
        String msgId = "sms_out_" + UUID.randomUUID().toString().substring(0, 8);
        SmsMessageRecord record = new SmsMessageRecord(
                msgId,
                recipientPhone != null ? recipientPhone.trim() : "unknown",
                messageText,
                Instant.now()
        );
        outbox.add(0, record); // Keep newest at front
        return new SmsSendResult(true, msgId, recipientPhone, null);
    }

    @Override
    public List<SmsMessageRecord> getOutbox() {
        return new ArrayList<>(outbox);
    }

    public void clearOutbox() {
        outbox.clear();
    }
}

