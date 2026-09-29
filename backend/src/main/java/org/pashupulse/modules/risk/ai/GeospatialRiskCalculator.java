package org.pashupulse.modules.risk.ai;

import org.pashupulse.modules.cases.SurveillanceCase;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.*;

/**
 * Pure-Java Geospatial Risk Calculator for livestock epidemiological surveillance.
 *
 * Implements geodesic Haversine distance calculations and spatial clustering evaluation
 * without external geospatial library dependencies, preserving zero-configuration testability
 * and seamless operation across PostgreSQL and in-memory H2 environments.
 *
 * NOTE: The spatial clustering radius (default 5.0 km) is an analytical surveillance
 * clustering metric and is strictly separate from the illustrative planning perimeters
 * (3.0 km inner / 10.0 km outer) configured in SurveillanceZoneProperties.
 */
@Component
public class GeospatialRiskCalculator {

    public static final double EARTH_RADIUS_KM = 6371.0;
    public static final double DEFAULT_CLUSTER_RADIUS_KM = 5.0;
    public static final int DEFAULT_LOOKBACK_DAYS = 7;
    public static final int DEFAULT_MINIMUM_CASES = 2;

    public static class SpatialClusterAnalysisResult {
        private final double clusterDensity; // 0.0 to 1.0
        private final int totalRecentCases;
        private final int validCoordinateCases;
        private final int clusteredCasesCount;
        private final int maxClusterSize;
        private final double clusterRadiusKm;
        private final String spatialSummary;
        private final String spatialExplanation;

        public SpatialClusterAnalysisResult(
                double clusterDensity,
                int totalRecentCases,
                int validCoordinateCases,
                int clusteredCasesCount,
                int maxClusterSize,
                double clusterRadiusKm,
                String spatialSummary,
                String spatialExplanation) {
            this.clusterDensity = Math.max(0.0, Math.min(1.0, clusterDensity));
            this.totalRecentCases = totalRecentCases;
            this.validCoordinateCases = validCoordinateCases;
            this.clusteredCasesCount = clusteredCasesCount;
            this.maxClusterSize = maxClusterSize;
            this.clusterRadiusKm = clusterRadiusKm;
            this.spatialSummary = spatialSummary;
            this.spatialExplanation = spatialExplanation;
        }

        public double getClusterDensity() { return clusterDensity; }
        public int getTotalRecentCases() { return totalRecentCases; }
        public int getValidCoordinateCases() { return validCoordinateCases; }
        public int getClusteredCasesCount() { return clusteredCasesCount; }
        public int getMaxClusterSize() { return maxClusterSize; }
        public double getClusterRadiusKm() { return clusterRadiusKm; }
        public String getSpatialSummary() { return spatialSummary; }
        public String getSpatialExplanation() { return spatialExplanation; }
    }

    /**
     * Validates whether given latitude and longitude coordinates are physically plausible WGS-84 coordinates.
     */
    public boolean isValidCoordinate(Double lat, Double lon) {
        if (lat == null || lon == null) {
            return false;
        }
        if (Double.isNaN(lat) || Double.isInfinite(lat) || Double.isNaN(lon) || Double.isInfinite(lon)) {
            return false;
        }
        return lat >= -90.0 && lat <= 90.0 && lon >= -180.0 && lon <= 180.0;
    }

    /**
     * Calculates the great-circle geodesic distance between two points in kilometers
     * using the Haversine formula with Earth's radius R = 6371.0 km.
     *
     * Returns null safely if any coordinate is null, NaN, infinite, or out of physical bounds.
     */
    public Double haversineDistanceKm(Double lat1, Double lon1, Double lat2, Double lon2) {
        if (!isValidCoordinate(lat1, lon1) || !isValidCoordinate(lat2, lon2)) {
            return null;
        }
        if (lat1.equals(lat2) && lon1.equals(lon2)) {
            return 0.0;
        }

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double rLat1 = Math.toRadians(lat1);
        double rLat2 = Math.toRadians(lat2);

        double a = Math.sin(dLat / 2.0) * Math.sin(dLat / 2.0)
                + Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLon / 2.0) * Math.sin(dLon / 2.0);
        double c = 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a));

        return EARTH_RADIUS_KM * c;
    }

    /**
     * Deterministically deduplicates surveillance cases by unique event or case identifiers
     * to prevent multiple workflow entries from inflating risk metrics.
     */
    public List<SurveillanceCase> deduplicateCases(List<SurveillanceCase> cases) {
        if (cases == null || cases.isEmpty()) {
            return Collections.emptyList();
        }

        Map<String, SurveillanceCase> uniqueCases = new LinkedHashMap<>();
        for (SurveillanceCase c : cases) {
            if (c == null) continue;

            String key;
            if (c.getCaseNumber() != null && !c.getCaseNumber().isBlank()) {
                key = "NUM:" + c.getCaseNumber().trim();
            } else if (c.getId() != null && !c.getId().isBlank()) {
                key = "ID:" + c.getId().trim();
            } else if (c.getAnimalId() != null && !c.getAnimalId().isBlank() && c.getReportDate() != null) {
                key = "ANM:" + c.getAnimalId().trim() + ":" + c.getReportDate();
            } else {
                key = "LOC:" + c.getLatitude() + ":" + c.getLongitude() + ":" + c.getReportDate() + ":" + c.getSuspectedCondition();
            }

            SurveillanceCase existing = uniqueCases.get(key);
            if (existing == null) {
                uniqueCases.put(key, c);
            } else if ((existing.getLatitude() == null || existing.getLongitude() == null)
                    && (c.getLatitude() != null && c.getLongitude() != null)) {
                uniqueCases.put(key, c);
            }
        }

        return new ArrayList<>(uniqueCases.values());
    }

    /**
     * Filters cases to those occurring strictly within [cutoffDate - lookbackDays, cutoffDate]
     * to eliminate temporal data leakage and prevent historical cases from inflating current risk.
     */
    public List<SurveillanceCase> filterRecentCases(List<SurveillanceCase> cases, LocalDate cutoffDate, int lookbackDays) {
        if (cases == null || cases.isEmpty()) {
            return Collections.emptyList();
        }
        final LocalDate effectiveCutoff = cutoffDate != null ? cutoffDate : LocalDate.now();
        final LocalDate windowStart = effectiveCutoff.minusDays(Math.max(1, lookbackDays));

        return cases.stream()
                .filter(Objects::nonNull)
                .filter(c -> c.getReportDate() != null)
                .filter(c -> !c.getReportDate().isBefore(windowStart) && !c.getReportDate().isAfter(effectiveCutoff))
                .toList();
    }

    /**
     * Performs spatial clustering analysis over recent cases within a configured cluster radius.
     *
     * Invariants:
     * - Returns neutral 0.0 density if valid coordinate cases < minimumCases
     * - Returns 0.0 density if cases are geographically dispersed (no cases within cluster radius)
     * - Returns scaled density in [0.40, 1.0] when genuine co-location clusters exist
     * - Never throws on null/invalid coordinates
     */
    public SpatialClusterAnalysisResult analyzeSpatialClustering(
            List<SurveillanceCase> recentCases,
            double clusterRadiusKm,
            int minimumCases) {

        int totalCases = recentCases != null ? recentCases.size() : 0;
        if (recentCases == null || recentCases.isEmpty()) {
            return new SpatialClusterAnalysisResult(
                    0.0, 0, 0, 0, 0, clusterRadiusKm,
                    "No recent cases reported",
                    "No active cases reported within the surveillance window."
            );
        }

        List<SurveillanceCase> validCases = recentCases.stream()
                .filter(c -> c != null && isValidCoordinate(c.getLatitude(), c.getLongitude()))
                .toList();

        int validCount = validCases.size();
        if (validCount < Math.max(2, minimumCases)) {
            return new SpatialClusterAnalysisResult(
                    0.0, totalCases, validCount, 0, validCount > 0 ? 1 : 0, clusterRadiusKm,
                    "Insufficient coordinate data (" + validCount + "/" + totalCases + " geocoded)",
                    "Insufficient geographic coordinate data available for spatial clustering evaluation."
            );
        }

        // Evaluate pairwise distance matrix
        int maxClusterSize = 1;
        Set<Integer> clusteredIndices = new HashSet<>();

        for (int i = 0; i < validCount; i++) {
            SurveillanceCase c1 = validCases.get(i);
            int neighbors = 0;

            for (int j = 0; j < validCount; j++) {
                if (i == j) continue;
                SurveillanceCase c2 = validCases.get(j);
                Double dist = haversineDistanceKm(c1.getLatitude(), c1.getLongitude(), c2.getLatitude(), c2.getLongitude());
                if (dist != null && dist <= clusterRadiusKm) {
                    neighbors++;
                    clusteredIndices.add(i);
                    clusteredIndices.add(j);
                }
            }

            int clusterSizeForCase = 1 + neighbors;
            if (clusterSizeForCase > maxClusterSize) {
                maxClusterSize = clusterSizeForCase;
            }
        }

        int clusteredCount = clusteredIndices.size();

        if (maxClusterSize < 2) {
            return new SpatialClusterAnalysisResult(
                    0.0, totalCases, validCount, 0, 1, clusterRadiusKm,
                    "Dispersed (" + validCount + " cases, no co-location within " + clusterRadiusKm + " km)",
                    "Recent cases are geographically dispersed; no co-located cluster detected within " + clusterRadiusKm + " km radius."
            );
        }

        // Monotonic normalized density in [0.40, 1.00]
        double normalizedDensity = Math.min(1.0, 0.40 + 0.15 * (maxClusterSize - 2));

        String summary = maxClusterSize + " cases co-located within " + clusterRadiusKm + " km radius";
        String explanation = "Micro-spatial clustering detected: " + maxClusterSize + " cases co-located within " + clusterRadiusKm + " km radius.";

        return new SpatialClusterAnalysisResult(
                normalizedDensity,
                totalCases,
                validCount,
                clusteredCount,
                maxClusterSize,
                clusterRadiusKm,
                summary,
                explanation
        );
    }
}

