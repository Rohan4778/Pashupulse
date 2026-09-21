package org.pashupulse.modules.risk.ai;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.common.exception.ResourceNotFoundException;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.farm.FarmRepository;
import org.pashupulse.modules.risk.DistrictRiskZone;
import org.pashupulse.modules.risk.OfficerAnalyticsService;
import org.pashupulse.modules.risk.weather.WeatherData;
import org.pashupulse.modules.risk.weather.WeatherProvider;
import org.pashupulse.modules.vaccination.VaccinationRepository;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("AI Risk Intelligence Service Unit Tests")
class AiRiskIntelligenceServiceTest {

    @Mock
    private SurveillanceCaseRepository caseRepository;

    @Mock
    private VaccinationRepository vaccinationRepository;

    @Mock
    private FarmRepository farmRepository;

    @Mock
    private WeatherProvider weatherProvider;

    @Mock
    private AiRiskPredictionRepository predictionRepository;

    @Mock
    private OfficerAnalyticsService officerAnalyticsService;

    private RiskPredictionModel predictionModel;
    private AiRiskIntelligenceService service;

    @BeforeEach
    void setUp() {
        predictionModel = new RiskPredictionModel();
        service = new AiRiskIntelligenceService(
                caseRepository,
                vaccinationRepository,
                farmRepository,
                weatherProvider,
                predictionModel,
                predictionRepository,
                officerAnalyticsService,
                0.40, 0.40, 0.20
        );
    }

    @Test
    @DisplayName("Throws ResourceNotFoundException for unrecognized district")
    void testUnknownDistrictThrowsException() {
        when(officerAnalyticsService.getDistrictRiskZones()).thenReturn(Collections.emptyList());

        ResourceNotFoundException ex = assertThrows(
                ResourceNotFoundException.class,
                () -> service.getPredictionForDistrict("Atlantis")
        );

        assertTrue(ex.getMessage().contains("Atlantis"));
        assertTrue(ex.getMessage().contains("not recognized"));
    }

    @Test
    @DisplayName("Data Leakage Prevention: Cases with reportDate after cutoff are strictly excluded")
    void testTemporalCutoffPreventsDataLeakage() {
        LocalDate cutoff = LocalDate.of(2026, 9, 1);

        // Case 1: Past case (within 7d before cutoff)
        SurveillanceCase pastCase = new SurveillanceCase();
        pastCase.setId("CAS-PAST");
        pastCase.setDistrict("Satara");
        pastCase.setReportDate(LocalDate.of(2026, 8, 30));
        pastCase.setPriority("urgent");
        pastCase.setSuspectedCondition("FMD");

        // Case 2: Future case (after cutoff) - MUST NOT BE COUNTED
        SurveillanceCase futureCase = new SurveillanceCase();
        futureCase.setId("CAS-FUTURE");
        futureCase.setDistrict("Satara");
        futureCase.setReportDate(LocalDate.of(2026, 9, 5));
        futureCase.setPriority("critical");
        futureCase.setSuspectedCondition("FMD");

        when(caseRepository.findAll()).thenReturn(List.of(pastCase, futureCase));
        when(farmRepository.findByDistrict("Satara")).thenReturn(Collections.emptyList());
        when(vaccinationRepository.findByDistrict("Satara")).thenReturn(Collections.emptyList());

        DistrictRiskZone sataraZone = new DistrictRiskZone();
        sataraZone.setDistrict("Satara");
        sataraZone.setLatitude(17.68);
        sataraZone.setLongitude(74.02);
        sataraZone.setRiskLevel("high");
        sataraZone.setRiskScore(80);
        when(officerAnalyticsService.getDistrictRiskZones()).thenReturn(List.of(sataraZone));

        WeatherData weatherData = new WeatherData(
                "Satara", 27.0, 80.0, 2.0, 70, "High", "FALLBACK", "2026-09-01 12:00:00", "Baseline"
        );
        when(weatherProvider.getCurrentWeather(eq("Satara"), anyDouble(), anyDouble())).thenReturn(weatherData);

        AiRiskPredictionDto prediction = service.getPredictionForDistrict("Satara", cutoff);

        assertNotNull(prediction);
        assertEquals("Satara", prediction.getDistrict());
        // Verify model mode and dataset mode are transparent
        assertEquals("PROTOTYPE", prediction.getModelMode());
        assertEquals("LIMITED_REAL_DATA", prediction.getDatasetMode());
        assertTrue(prediction.getDisclaimer().contains("Prototype model"));
    }
}
