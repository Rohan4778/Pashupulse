package org.pashupulse.modules.sms;

import java.time.Instant;
import java.util.List;

/**
 * Telecom-neutral abstraction for SMS messaging.
 */
public interface SmsProvider {

    String getProviderName();

    SmsSendResult sendSms(String recipientPhone, String messageText);

    List<SmsMessageRecord> getOutbox();

    class SmsSendResult {
        private boolean success;
        private String messageId;
        private String recipientPhone;
        private String error;

        public SmsSendResult() {}

        public SmsSendResult(boolean success, String messageId, String recipientPhone, String error) {
            this.success = success;
            this.messageId = messageId;
            this.recipientPhone = recipientPhone;
            this.error = error;
        }

        public boolean isSuccess() { return success; }
        public String getMessageId() { return messageId; }
        public String getRecipientPhone() { return recipientPhone; }
        public String getError() { return error; }
    }

    class SmsMessageRecord {
        private String messageId;
        private String recipientPhone;
        private String messageText;
        private Instant timestamp;

        public SmsMessageRecord() {}

        public SmsMessageRecord(String messageId, String recipientPhone, String messageText, Instant timestamp) {
            this.messageId = messageId;
            this.recipientPhone = recipientPhone;
            this.messageText = messageText;
            this.timestamp = timestamp;
        }

        public String getMessageId() { return messageId; }
        public String getRecipientPhone() { return recipientPhone; }
        public String getMessageText() { return messageText; }
        public Instant getTimestamp() { return timestamp; }
    }
}

