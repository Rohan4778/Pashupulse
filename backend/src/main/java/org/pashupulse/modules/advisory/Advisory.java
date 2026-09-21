package org.pashupulse.modules.advisory;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "advisories")
public class Advisory {

    @Id
    private String id; // e.g. "adv_1"

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String category; // Seasonal Care, Epidemic Warning, Vaccination Drive, Best Practice

    @Column(nullable = false)
    private String severity = "normal"; // urgent, high, normal, info

    @Column(nullable = false)
    private String district = "All Districts";

    @Column(name = "publish_date", nullable = false)
    private LocalDate publishDate = LocalDate.now();

    @Column(nullable = false, length = 1000)
    private String summary = "Livestock Health Advisory";

    @Column(name = "guidance_json", nullable = false, length = 2000)
    private String detailedGuidance = "Standard biosecurity and hygiene practices recommended.";

    @Column(name = "action_tips_json", nullable = false, length = 2000)
    private String actionTips = "Contact local veterinary officer in case of adverse symptoms.";

    @Column(nullable = false)
    private String source = "Directorate of Animal Husbandry";

    @Column(nullable = false)
    private Boolean active = true;

    public Advisory() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public LocalDate getPublishDate() { return publishDate; }
    public void setPublishDate(LocalDate publishDate) { this.publishDate = publishDate; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public String getDetailedGuidance() { return detailedGuidance; }
    public void setDetailedGuidance(String detailedGuidance) { this.detailedGuidance = detailedGuidance; }

    public String getActionTips() { return actionTips; }
    public void setActionTips(String actionTips) { this.actionTips = actionTips; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }

    // Frontend compatibility helpers
    @JsonProperty("content")
    public String getContent() {
        if (detailedGuidance != null && !detailedGuidance.isBlank()) {
            return detailedGuidance;
        }
        return summary;
    }

    @JsonProperty("content")
    public void setContent(String content) {
        if (content != null && !content.isBlank()) {
            this.detailedGuidance = content;
            if (this.summary == null || this.summary.isBlank() || this.summary.equals("Livestock Health Advisory")) {
                this.summary = content.length() > 200 ? content.substring(0, 200) : content;
            }
        }
    }

    @JsonProperty("issuedBy")
    public String getIssuedBy() {
        return source;
    }

    @JsonProperty("issuedBy")
    public void setIssuedBy(String issuedBy) {
        if (issuedBy != null && !issuedBy.isBlank()) {
            this.source = issuedBy;
        }
    }

    @JsonProperty("publishedDate")
    public String getPublishedDate() {
        return publishDate != null ? publishDate.toString() : LocalDate.now().toString();
    }

    @JsonProperty("publishedDate")
    public void setPublishedDate(String publishedDate) {
        if (publishedDate != null && !publishedDate.isBlank()) {
            try {
                this.publishDate = LocalDate.parse(publishedDate.substring(0, 10));
            } catch (Exception ignored) {}
        }
    }
}
