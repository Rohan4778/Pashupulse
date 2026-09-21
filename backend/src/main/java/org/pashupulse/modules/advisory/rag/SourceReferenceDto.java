package org.pashupulse.modules.advisory.rag;

public class SourceReferenceDto {
    private String title;
    private String organization;
    private String citation;
    private String url;
    private String confidence;

    public SourceReferenceDto() {}

    public SourceReferenceDto(String title, String organization, String citation, String url, String confidence) {
        this.title = title;
        this.organization = organization;
        this.citation = citation;
        this.url = url;
        this.confidence = confidence;
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getOrganization() { return organization; }
    public void setOrganization(String organization) { this.organization = organization; }

    public String getCitation() { return citation; }
    public void setCitation(String citation) { this.citation = citation; }

    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }

    public String getConfidence() { return confidence; }
    public void setConfidence(String confidence) { this.confidence = confidence; }
}

