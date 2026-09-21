package org.pashupulse.modules.advisory.rag;

import java.util.List;

public class KnowledgeChunk {
    private String id;
    private String conditionKey; // FMD, LSD, PPR, ORF, HS, BQ, GENERAL_BIOSECURITY
    private String conditionName;
    private List<String> targetSpecies;
    private String targetRole; // FARMER, VET, OFFICER, ALL
    private String language; // en, hi, mr
    private String title;
    private String summary;
    private List<String> immediateActions;
    private List<String> preventionActions;
    private String escalationGuidelines;
    private String clinicalNotes;
    private List<SourceReferenceDto> citations;

    public KnowledgeChunk() {}

    public KnowledgeChunk(String id, String conditionKey, String conditionName, List<String> targetSpecies,
                          String targetRole, String language, String title, String summary,
                          List<String> immediateActions, List<String> preventionActions,
                          String escalationGuidelines, String clinicalNotes,
                          List<SourceReferenceDto> citations) {
        this.id = id;
        this.conditionKey = conditionKey;
        this.conditionName = conditionName;
        this.targetSpecies = targetSpecies;
        this.targetRole = targetRole;
        this.language = language;
        this.title = title;
        this.summary = summary;
        this.immediateActions = immediateActions;
        this.preventionActions = preventionActions;
        this.escalationGuidelines = escalationGuidelines;
        this.clinicalNotes = clinicalNotes;
        this.citations = citations;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getConditionKey() { return conditionKey; }
    public void setConditionKey(String conditionKey) { this.conditionKey = conditionKey; }

    public String getConditionName() { return conditionName; }
    public void setConditionName(String conditionName) { this.conditionName = conditionName; }

    public List<String> getTargetSpecies() { return targetSpecies; }
    public void setTargetSpecies(List<String> targetSpecies) { this.targetSpecies = targetSpecies; }

    public String getTargetRole() { return targetRole; }
    public void setTargetRole(String targetRole) { this.targetRole = targetRole; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public List<String> getImmediateActions() { return immediateActions; }
    public void setImmediateActions(List<String> immediateActions) { this.immediateActions = immediateActions; }

    public List<String> getPreventionActions() { return preventionActions; }
    public void setPreventionActions(List<String> preventionActions) { this.preventionActions = preventionActions; }

    public String getEscalationGuidelines() { return escalationGuidelines; }
    public void setEscalationGuidelines(String escalationGuidelines) { this.escalationGuidelines = escalationGuidelines; }

    public String getClinicalNotes() { return clinicalNotes; }
    public void setClinicalNotes(String clinicalNotes) { this.clinicalNotes = clinicalNotes; }

    public List<SourceReferenceDto> getCitations() { return citations; }
    public void setCitations(List<SourceReferenceDto> citations) { this.citations = citations; }
}

