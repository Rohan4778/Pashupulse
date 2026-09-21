package org.pashupulse.modules.sms;

import jakarta.validation.constraints.NotBlank;

public class SmsWebhookRequest {

    private String provider = "LOCAL_MOCK";

    @NotBlank(message = "messageId is required")
    private String messageId;

    @NotBlank(message = "senderPhone is required")
    private String senderPhone;

    @NotBlank(message = "messageText is required")
    private String messageText;

    private String timestamp;

    public SmsWebhookRequest() {}

    public SmsWebhookRequest(String messageId, String senderPhone, String messageText) {
        this.messageId = messageId;
        this.senderPhone = senderPhone;
        this.messageText = messageText;
    }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getMessageId() { return messageId; }
    public void setMessageId(String messageId) { this.messageId = messageId; }

    public String getSenderPhone() { return senderPhone; }
    public void setSenderPhone(String senderPhone) { this.senderPhone = senderPhone; }

    public String getMessageText() { return messageText; }
    public void setMessageText(String messageText) { this.messageText = messageText; }

    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
}

