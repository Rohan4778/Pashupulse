package org.pashupulse.modules.risk;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class BiosecurityAssessmentService {

    public static class Recommendation {
        private String id;
        private String category;
        private String title;
        private String description;
        private String priority;

        public Recommendation(String id, String category, String title, String description, String priority) {
            this.id = id;
            this.category = category;
            this.title = title;
            this.description = description;
            this.priority = priority;
        }

        public String getId() { return id; }
        public String getCategory() { return category; }
        public String getTitle() { return title; }
        public String getDescription() { return description; }
        public String getPriority() { return priority; }
    }

    public static class AssessmentResult {
        private int score;
        private String riskLevel;
        private String riskSummary;
        private Map<String, Integer> categoryScores = new HashMap<>();
        private List<Recommendation> recommendations = new ArrayList<>();

        public int getScore() { return score; }
        public void setScore(int score) { this.score = score; }
        public String getRiskLevel() { return riskLevel; }
        public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }
        public String getRiskSummary() { return riskSummary; }
        public void setRiskSummary(String riskSummary) { this.riskSummary = riskSummary; }
        public Map<String, Integer> getCategoryScores() { return categoryScores; }
        public void setCategoryScores(Map<String, Integer> categoryScores) { this.categoryScores = categoryScores; }
        public List<Recommendation> getRecommendations() { return recommendations; }
        public void setRecommendations(List<Recommendation> recommendations) { this.recommendations = recommendations; }
    }

    public AssessmentResult evaluate(Map<String, Integer> answers) {
        int sum = 0;
        for (Integer val : answers.values()) {
            if (val != null) sum += val;
        }
        int score = Math.max(0, Math.min(100, sum));

        String riskLevel;
        String summary;
        if (score >= 80) {
            riskLevel = "LOW";
            summary = "Your farm has strong biosecurity defenses against livestock epidemics.";
        } else if (score >= 50) {
            riskLevel = "MEDIUM";
            summary = "Your farm has moderate biosecurity safeguards with vulnerability gaps.";
        } else {
            riskLevel = "HIGH";
            summary = "Critical biosecurity risks identified. Immediate corrective action required.";
        }

        AssessmentResult result = new AssessmentResult();
        result.setScore(score);
        result.setRiskLevel(riskLevel);
        result.setRiskSummary(summary);

        Map<String, Integer> catScores = new HashMap<>();
        catScores.put("herdHealth", answers.getOrDefault("q1_vaccination", 0) + answers.getOrDefault("q10_reportVeterinarian", 0));
        catScores.put("hygieneDisposal", answers.getOrDefault("q2_cleaningFrequency", 0) + answers.getOrDefault("q7_wasteDisposal", 0));
        catScores.put("isolationQuarantine", answers.getOrDefault("q3_isolateSick", 0) + answers.getOrDefault("q6_quarantineNew", 0));
        catScores.put("movementTrade", answers.getOrDefault("q4_outsideAnimals", 0) + answers.getOrDefault("q5_transportFrequency", 0));
        catScores.put("exposureVectors", answers.getOrDefault("q8_visitorsVehicles", 0) + answers.getOrDefault("q9_sharedFeedWater", 0));
        result.setCategoryScores(catScores);

        List<Recommendation> recs = new ArrayList<>();
        if (answers.getOrDefault("q1_vaccination", 10) < 10) {
            recs.add(new Recommendation("rec_vax", "Immunization", "Complete Scheduled Booster Vaccinations",
                    "Ensure cloven-hoofed stock are immunized against FMD, HS, BQ, and PPR.", "HIGH"));
        }
        if (answers.getOrDefault("q3_isolateSick", 10) < 10) {
            recs.add(new Recommendation("rec_isolate", "Infection Control", "Establish Dedicated Sick Isolation Stall",
                    "Separate animals showing fever, blisters, or reduced milk yield immediately.", "CRITICAL"));
        }
        if (answers.getOrDefault("q6_quarantineNew", 10) < 10) {
            recs.add(new Recommendation("rec_quarantine", "Biosecurity Protocols", "Enforce 14-Day Quarantine for New Livestock",
                    "Keep newly acquired animals isolated for 14 days before introducing to herd.", "HIGH"));
        }
        if (recs.isEmpty()) {
            recs.add(new Recommendation("rec_maintain", "Excellence", "Maintain Current Best Practices",
                    "Continue regular booster schedules and daily disinfection.", "LOW"));
        }
        result.setRecommendations(recs);

        return result;
    }
}

