package org.pashupulse.modules.ai.gemini.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.ArrayList;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
@JsonIgnoreProperties(ignoreUnknown = true)
public class GeminiContent {

    private String role; // "user" or "model"
    private List<GeminiPart> parts = new ArrayList<>();

    public GeminiContent() {}

    public GeminiContent(String role, String text) {
        this.role = role;
        this.parts = new ArrayList<>();
        this.parts.add(new GeminiPart(text));
    }

    public GeminiContent(String text) {
        this(null, text);
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public List<GeminiPart> getParts() {
        return parts;
    }

    public void setParts(List<GeminiPart> parts) {
        this.parts = parts != null ? parts : new ArrayList<>();
    }
}

