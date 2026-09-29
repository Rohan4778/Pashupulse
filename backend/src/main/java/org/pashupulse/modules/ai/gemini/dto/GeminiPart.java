package org.pashupulse.modules.ai.gemini.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
@JsonIgnoreProperties(ignoreUnknown = true)
public class GeminiPart {

    private String text;
    private GeminiBlob inlineData;

    public GeminiPart() {}

    public GeminiPart(String text) {
        this.text = text;
    }

    public GeminiPart(GeminiBlob inlineData) {
        this.inlineData = inlineData;
    }

    public GeminiPart(String mimeType, String base64Data) {
        this.inlineData = new GeminiBlob(mimeType, base64Data);
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public GeminiBlob getInlineData() {
        return inlineData;
    }

    public void setInlineData(GeminiBlob inlineData) {
        this.inlineData = inlineData;
    }
}
