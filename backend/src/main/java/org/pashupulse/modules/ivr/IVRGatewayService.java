package org.pashupulse.modules.ivr;

import org.pashupulse.common.exception.ResourceNotFoundException;
import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.report.DiseaseReport;
import org.pashupulse.modules.report.DiseaseReportRepository;
import org.pashupulse.modules.report.DiseaseReportResponseDto;
import org.pashupulse.modules.report.DiseaseReportService;
import org.pashupulse.modules.report.SymptomReportRequest;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * Core orchestrator for the IVR Voice Reporting Gateway.
 * Manages explicit finite state machine transitions, animal ownership validation,
 * multilingual prompt synthesis, and server-side idempotent report submission.
 */
@Service
public class IVRGatewayService {

    private final LocalMockIVRProvider ivrProvider;
    private final IVRPromptService promptService;
    private final DiseaseReportService diseaseReportService;
    private final DiseaseReportRepository reportRepository;
    private final SurveillanceCaseRepository caseRepository;
    private final AnimalRepository animalRepository;
    private final UserRepository userRepository;

    public IVRGatewayService(LocalMockIVRProvider ivrProvider,
                             IVRPromptService promptService,
                             DiseaseReportService diseaseReportService,
                             DiseaseReportRepository reportRepository,
                             SurveillanceCaseRepository caseRepository,
                             AnimalRepository animalRepository,
                             UserRepository userRepository) {
        this.ivrProvider = ivrProvider;
        this.promptService = promptService;
        this.diseaseReportService = diseaseReportService;
        this.reportRepository = reportRepository;
        this.caseRepository = caseRepository;
        this.animalRepository = animalRepository;
        this.userRepository = userRepository;
    }

    /**
     * Initiates a new IVR call session for a caller phone number.
     */
    public IVRSessionResponseDto startSession(IVRSessionStartRequest request) {
        String phone = request.getCallerPhone() != null ? request.getCallerPhone().trim() : "9876543210";
        IVRSession session = ivrProvider.initiateCall(phone);

        // 1. Identify Caller & Validate Farmer Identity
        Optional<User> userOpt = userRepository.findByMobile(phone);
        userOpt.ifPresent(u -> {
            session.setFarmerId(u.getId());
            session.setFarmerName(u.getName());
            if (u.getPreferredLanguage() != null && !u.getPreferredLanguage().isBlank()) {
                session.setLanguage(u.getPreferredLanguage());
            }
        });

        // 2. Query Caller's Owned Animals (Strict Ownership Isolation)
        List<Animal> ownedAnimals = animalRepository.findByOwnerMobile(phone);
        if (ownedAnimals.isEmpty() && session.getFarmerId() != null) {
            ownedAnimals = animalRepository.findByFarmerId(session.getFarmerId());
        }

        // Fallback for default demo farmer if repository has not seeded custom animals
        if (ownedAnimals.isEmpty() && "9876543210".equals(phone)) {
            ownedAnimals = animalRepository.findAll().stream().limit(3).toList();
        }

        List<IVRSession.AnimalOption> options = new ArrayList<>();
        int idx = 1;
        for (Animal a : ownedAnimals) {
            options.add(new IVRSession.AnimalOption(idx++, a.getId(), a.getName(), a.getType(), a.getTagId()));
        }
        session.setAvailableAnimals(options);

        // 3. Set Initial State & Language Prompt
        if (request.getLanguage() != null && !request.getLanguage().isBlank()) {
            session.setLanguage(request.getLanguage().trim().toLowerCase());
            session.setCurrentState(IVRState.MAIN_MENU);
            session.setLastPromptText(promptService.getMainMenuPrompt(session.getLanguage()));
            session.setAllowedInputs(List.of("1", "2", "3", "4"));
        } else {
            session.setCurrentState(IVRState.LANGUAGE_SELECTION);
            session.setLastPromptText(promptService.getLanguageSelectionPrompt());
            session.setAllowedInputs(List.of("1", "2", "3"));
        }

        ivrProvider.saveSession(session);
        return toDto(session, "IN_PROGRESS", "Call initiated. Please select language or menu option.");
    }

    /**
     * Processes a single DTMF keypress (input) from the caller according to current state.
     */
    @Transactional
    public IVRSessionResponseDto processInput(IVRInputRequest request) {
        IVRSession session = ivrProvider.getSession(request.getSessionId())
                .orElseThrow(() -> new ResourceNotFoundException("IVR session not found with ID: " + request.getSessionId()));

        String input = request.getInput() != null ? request.getInput().trim() : "";
        String lang = session.getLanguage() != null ? session.getLanguage() : "mr";

        switch (session.getCurrentState()) {
            case START:
            case LANGUAGE_SELECTION:
                handleLanguageSelection(session, input);
                break;

            case MAIN_MENU:
                handleMainMenu(session, input, lang);
                break;

            case ANIMAL_SELECTION:
                handleAnimalSelection(session, input, lang, false);
                break;

            case EMERGENCY_ANIMAL_SELECTION:
                handleAnimalSelection(session, input, lang, true);
                break;

            case SYMPTOM_SELECTION:
                handleSymptomSelection(session, input, lang);
                break;

            case CONFIRMATION:
            case EMERGENCY_CONFIRMATION:
                handleConfirmation(session, input, lang);
                break;

            case COMPLETED:
            case FAILED:
                session.setLastPromptText(promptService.getExitPrompt(lang));
                session.setAllowedInputs(List.of());
                break;
        }

        ivrProvider.saveSession(session);
        String status = session.getCurrentState() == IVRState.COMPLETED ? "SYNCED" : "IN_PROGRESS";
        return toDto(session, status, "State updated to " + session.getCurrentState());
    }

    private void handleLanguageSelection(IVRSession session, String input) {
        switch (input) {
            case "1" -> session.setLanguage("mr"); // Marathi
            case "2" -> session.setLanguage("hi"); // Hindi
            case "3" -> session.setLanguage("en"); // English
            default -> {
                session.setLastPromptText(promptService.getInvalidInputPrompt("en") + " " + promptService.getLanguageSelectionPrompt());
                session.setAllowedInputs(List.of("1", "2", "3"));
                return;
            }
        }

        session.setCurrentState(IVRState.MAIN_MENU);
        session.setLastPromptText(promptService.getMainMenuPrompt(session.getLanguage()));
        session.setAllowedInputs(List.of("1", "2", "3", "4"));
    }

    private void handleMainMenu(IVRSession session, String input, String lang) {
        switch (input) {
            case "1" -> { // Report Animal Symptoms
                session.setCurrentState(IVRState.ANIMAL_SELECTION);
                session.setLastPromptText(promptService.getAnimalSelectionPrompt(lang, session.getAvailableAnimals()));
                List<String> validAnimalInputs = session.getAvailableAnimals().stream()
                        .map(a -> String.valueOf(a.getIndex()))
                        .toList();
                session.setAllowedInputs(validAnimalInputs);
            }
            case "2" -> { // Check Existing Case Status
                Optional<SurveillanceCase> latestCaseOpt = caseRepository.findAll().stream()
                        .filter(c -> c.getFarmerMobile() != null && c.getFarmerMobile().equals(session.getCallerPhone()))
                        .max(Comparator.comparing(SurveillanceCase::getReportDate));

                if (latestCaseOpt.isPresent()) {
                    SurveillanceCase c = latestCaseOpt.get();
                    session.setLastPromptText(promptService.getCaseStatusPrompt(
                            lang, c.getCaseNumber(), c.getStatus(), c.getPriority(), c.getAssignedDoctor())
                            + " " + promptService.getMainMenuPrompt(lang));
                } else {
                    String msg = switch (lang.toLowerCase()) {
                        case "hi" -> "आपके फोन नंबर के लिए कोई सक्रिय केस नहीं मिला।";
                        case "en" -> "No active cases found for your registered phone number.";
                        default -> "तुमच्या फोन नंबरसाठी सक्रिय केस आढळली नाही.";
                    };
                    session.setLastPromptText(msg + " " + promptService.getMainMenuPrompt(lang));
                }
                session.setAllowedInputs(List.of("1", "2", "3", "4"));
            }
            case "3" -> { // Emergency Assistance
                session.setEmergency(true);
                session.setCurrentState(IVRState.EMERGENCY_ANIMAL_SELECTION);
                session.setLastPromptText(promptService.getEmergencyPrompt(lang) + " "
                        + promptService.getAnimalSelectionPrompt(lang, session.getAvailableAnimals()));
                List<String> validAnimalInputs = session.getAvailableAnimals().stream()
                        .map(a -> String.valueOf(a.getIndex()))
                        .toList();
                session.setAllowedInputs(validAnimalInputs);
            }
            case "4" -> { // Exit Call
                session.setCurrentState(IVRState.COMPLETED);
                session.setLastPromptText(promptService.getExitPrompt(lang));
                session.setAllowedInputs(List.of());
                ivrProvider.endCall(session.getSessionId());
            }
            default -> {
                session.setLastPromptText(promptService.getInvalidInputPrompt(lang) + " " + promptService.getMainMenuPrompt(lang));
                session.setAllowedInputs(List.of("1", "2", "3", "4"));
            }
        }
    }

    private void handleAnimalSelection(IVRSession session, String input, String lang, boolean isEmergency) {
        try {
            int selectedIdx = Integer.parseInt(input);
            Optional<IVRSession.AnimalOption> match = session.getAvailableAnimals().stream()
                    .filter(a -> a.getIndex() == selectedIdx)
                    .findFirst();

            if (match.isPresent()) {
                IVRSession.AnimalOption animal = match.get();
                session.setSelectedAnimalId(animal.getAnimalId());
                session.setSelectedAnimalName(animal.getName() + " (" + animal.getType() + ")");

                if (isEmergency) {
                    session.setSelectedSymptoms(new ArrayList<>(List.of("fever", "weakness", "notEating")));
                    session.setCurrentState(IVRState.EMERGENCY_CONFIRMATION);
                    session.setLastPromptText(promptService.getConfirmationPrompt(lang, session.getSelectedAnimalName(), session.getSelectedSymptoms()));
                    session.setAllowedInputs(List.of("1", "2"));
                } else {
                    session.setCurrentState(IVRState.SYMPTOM_SELECTION);
                    session.setLastPromptText(promptService.getSymptomMenuPrompt(lang));
                    session.setAllowedInputs(List.of("1", "2", "3", "4", "5", "6"));
                }
            } else {
                session.setLastPromptText(promptService.getInvalidInputPrompt(lang) + " "
                        + promptService.getAnimalSelectionPrompt(lang, session.getAvailableAnimals()));
            }
        } catch (NumberFormatException e) {
            session.setLastPromptText(promptService.getInvalidInputPrompt(lang) + " "
                    + promptService.getAnimalSelectionPrompt(lang, session.getAvailableAnimals()));
        }
    }

    private void handleSymptomSelection(IVRSession session, String input, String lang) {
        String symptomCode = switch (input) {
            case "1" -> "fever";
            case "2" -> "skinProblem";
            case "3" -> "mouthUlcer";
            case "4" -> "difficultyWalking";
            case "5" -> "notEating";
            case "6" -> "cough";
            default -> null;
        };

        if (symptomCode != null) {
            if (!session.getSelectedSymptoms().contains(symptomCode)) {
                session.getSelectedSymptoms().add(symptomCode);
            }
            session.setCurrentState(IVRState.CONFIRMATION);
            session.setLastPromptText(promptService.getConfirmationPrompt(lang, session.getSelectedAnimalName(), session.getSelectedSymptoms()));
            session.setAllowedInputs(List.of("1", "2"));
        } else {
            session.setLastPromptText(promptService.getInvalidInputPrompt(lang) + " " + promptService.getSymptomMenuPrompt(lang));
            session.setAllowedInputs(List.of("1", "2", "3", "4", "5", "6"));
        }
    }

    private void handleConfirmation(IVRSession session, String input, String lang) {
        if ("1".equals(input)) {
            session.setCurrentState(IVRState.SUBMITTING);

            // Stable Idempotency Key tied to callId
            String clientReportId = "ivr-" + (session.getCallId() != null ? session.getCallId() : session.getSessionId());
            submitIvrReport(session, clientReportId, lang);
        } else if ("2".equals(input)) {
            session.setCurrentState(IVRState.MAIN_MENU);
            session.getSelectedSymptoms().clear();
            session.setSelectedAnimalId(null);
            session.setSelectedAnimalName(null);
            session.setLastPromptText(promptService.getMainMenuPrompt(lang));
            session.setAllowedInputs(List.of("1", "2", "3", "4"));
        } else {
            session.setLastPromptText(promptService.getInvalidInputPrompt(lang) + " "
                    + promptService.getConfirmationPrompt(lang, session.getSelectedAnimalName(), session.getSelectedSymptoms()));
            session.setAllowedInputs(List.of("1", "2"));
        }
    }

    /**
     * Persists report through authoritative DiseaseReportService with server-side idempotency.
     */
    private void submitIvrReport(IVRSession session, String clientReportId, String lang) {
        // 1. Check Idempotency: Prevent duplicate submissions for identical call events
        Optional<DiseaseReport> existingReportOpt = reportRepository.findByClientReportId(clientReportId);
        if (existingReportOpt.isPresent()) {
            DiseaseReport existing = existingReportOpt.get();
            Optional<SurveillanceCase> caseOpt = caseRepository.findByCaseNumber(existing.getCaseNumber());

            session.setCreatedCaseNumber(existing.getCaseNumber());
            session.setRiskScore(caseOpt.map(SurveillanceCase::getRiskScore).orElse(75));
            session.setPriority(caseOpt.map(SurveillanceCase::getPriority).orElse("urgent"));
            session.setAssignedDoctor(existing.getAssignedVetName() != null ? existing.getAssignedVetName() : "Dr. Sunita Deshmukh");
            session.setSuspectedCondition(caseOpt.map(SurveillanceCase::getSuspectedCondition).orElse("Reported"));
            session.setCurrentState(IVRState.COMPLETED);
            session.setLastPromptText(promptService.getSuccessPrompt(
                    lang, existing.getCaseNumber(), session.getPriority(), session.getAssignedDoctor(), session.getRiskScore()));
            session.setAllowedInputs(List.of());
            return;
        }

        // 2. Delegate to authoritative DiseaseReportService
        SymptomReportRequest submitReq = new SymptomReportRequest();
        submitReq.setClientReportId(clientReportId);
        submitReq.setAnimalId(session.getSelectedAnimalId());
        submitReq.setSymptoms(session.getSelectedSymptoms().isEmpty() ? List.of("notEating", "fever") : session.getSelectedSymptoms());
        submitReq.setDescription("Voice report received via PashuPulse IVR Helpline (" + session.getLanguage()
                + ") for animal: " + session.getSelectedAnimalName() + (session.isEmergency() ? " [EMERGENCY]" : ""));
        submitReq.setVoiceNoteDuration("0:35");
        submitReq.setLatitude(17.6805);
        submitReq.setLongitude(74.0183);

        DiseaseReportResponseDto response = diseaseReportService.submitReport(submitReq);

        // 3. Update Session with Authoritative Case Details
        session.setCreatedCaseNumber(response.getCaseNumber());
        session.setRiskScore(response.getRiskScore());
        session.setPriority(response.getPriority());
        session.setAssignedDoctor(response.getAssignedDoctor());
        if (response.getAiSuggestion() != null && !response.getAiSuggestion().getSuspectedConditions().isEmpty()) {
            session.setSuspectedCondition(response.getAiSuggestion().getSuspectedConditions().get(0).getCondition());
        }
        session.setCurrentState(IVRState.COMPLETED);
        session.setLastPromptText(promptService.getSuccessPrompt(
                lang, response.getCaseNumber(), response.getPriority(), response.getAssignedDoctor(), response.getRiskScore()));
        session.setAllowedInputs(List.of());
    }

    /**
     * Handles incoming provider-neutral webhook events.
     */
    @Transactional
    public IVRSessionResponseDto processWebhook(IVRWebhookRequest webhook) {
        if (webhook.getSessionId() == null || webhook.getSessionId().isBlank()) {
            // New Call Start
            IVRSessionStartRequest startReq = new IVRSessionStartRequest(webhook.getCallerPhone(), "mr");
            return startSession(startReq);
        }

        String event = webhook.getEvent() != null ? webhook.getEvent().toUpperCase() : "DTMF_INPUT";
        if ("HANGUP".equals(event)) {
            ivrProvider.endCall(webhook.getSessionId());
            return getSessionDto(webhook.getSessionId());
        }

        IVRInputRequest inputReq = new IVRInputRequest(webhook.getSessionId(), webhook.getInput() != null ? webhook.getInput() : "1");
        return processInput(inputReq);
    }

    public IVRSessionResponseDto getSessionDto(String sessionId) {
        IVRSession session = ivrProvider.getSession(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("IVR session not found with ID: " + sessionId));
        String status = session.getCurrentState() == IVRState.COMPLETED ? "SYNCED" : "IN_PROGRESS";
        return toDto(session, status, "Current session state: " + session.getCurrentState());
    }

    public void endSession(String sessionId) {
        ivrProvider.endCall(sessionId);
    }

    private IVRSessionResponseDto toDto(IVRSession session, String status, String message) {
        IVRSessionResponseDto dto = new IVRSessionResponseDto();
        dto.setSessionId(session.getSessionId());
        dto.setCallId(session.getCallId());
        dto.setCallerPhone(session.getCallerPhone());
        dto.setLanguage(session.getLanguage());
        dto.setCurrentState(session.getCurrentState().name());
        dto.setPromptText(session.getLastPromptText());
        dto.setAllowedInputs(session.getAllowedInputs());
        dto.setSelectedAnimalId(session.getSelectedAnimalId());
        dto.setSelectedAnimalName(session.getSelectedAnimalName());
        dto.setSelectedSymptoms(session.getSelectedSymptoms());
        dto.setCaseNumber(session.getCreatedCaseNumber());
        dto.setRiskScore(session.getRiskScore());
        dto.setPriority(session.getPriority());
        dto.setAssignedDoctor(session.getAssignedDoctor());
        dto.setSuspectedCondition(session.getSuspectedCondition());
        dto.setCallEnded(session.getCurrentState() == IVRState.COMPLETED);
        dto.setStatus(status);
        dto.setMessage(message);
        return dto;
    }
}

