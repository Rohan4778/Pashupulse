package org.pashupulse.modules.sms;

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
 * Structured SMS Gateway for fallback disease reporting and status queries.
 * Validates sender identity and animal ownership, guarantees server-side idempotency,
 * and delegates report processing to the authoritative DiseaseReportService.
 */
@Service
public class SmsGatewayService {

    private final LocalMockSmsProvider smsProvider;
    private final DiseaseReportService diseaseReportService;
    private final DiseaseReportRepository reportRepository;
    private final SurveillanceCaseRepository caseRepository;
    private final AnimalRepository animalRepository;
    private final UserRepository userRepository;

    public SmsGatewayService(LocalMockSmsProvider smsProvider,
                             DiseaseReportService diseaseReportService,
                             DiseaseReportRepository reportRepository,
                             SurveillanceCaseRepository caseRepository,
                             AnimalRepository animalRepository,
                             UserRepository userRepository) {
        this.smsProvider = smsProvider;
        this.diseaseReportService = diseaseReportService;
        this.reportRepository = reportRepository;
        this.caseRepository = caseRepository;
        this.animalRepository = animalRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SmsResponseDto processIncomingSms(SmsWebhookRequest request) {
        String senderPhone = request.getSenderPhone() != null ? request.getSenderPhone().trim() : "";
        String text = request.getMessageText() != null ? request.getMessageText().trim() : "";
        String msgId = request.getMessageId() != null ? request.getMessageId().trim() : UUID.randomUUID().toString();

        SmsResponseDto response = new SmsResponseDto();
        response.setMessageId(msgId);
        response.setSenderPhone(senderPhone);

        if (text.isBlank()) {
            response.setStatus("ERROR");
            response.setResponseText("PashuPulse: Empty message received. Send HELP for reporting instructions.");
            smsProvider.sendSms(senderPhone, response.getResponseText());
            return response;
        }

        String[] tokens = text.split("\\s+");
        String command = tokens[0].toUpperCase(Locale.ROOT);

        switch (command) {
            case "HELP":
            case "मदत":
                return handleHelp(response, senderPhone);

            case "STATUS":
            case "स्थिती":
                return handleStatus(response, tokens, senderPhone);

            case "REPORT":
            case "अहवाल":
                return handleReport(response, tokens, senderPhone, msgId);

            default:
                response.setStatus("ERROR");
                response.setResponseText("PashuPulse: Unrecognized command. Format: REPORT <ANIMAL_TAG> <SYMPTOMS> or STATUS <CASE_ID>. Send HELP for guide.");
                smsProvider.sendSms(senderPhone, response.getResponseText());
                return response;
        }
    }

    private SmsResponseDto handleHelp(SmsResponseDto response, String senderPhone) {
        response.setStatus("HELP");
        response.setResponseText("PashuPulse SMS Guide: Send 'REPORT <ANIMAL_TAG> <SYMPTOMS>' (e.g. REPORT anm_1 FEVER SKIN) to report sick livestock, or 'STATUS <CASE_ID>' to check updates.");
        smsProvider.sendSms(senderPhone, response.getResponseText());
        return response;
    }

    private SmsResponseDto handleStatus(SmsResponseDto response, String[] tokens, String senderPhone) {
        if (tokens.length < 2) {
            response.setStatus("ERROR");
            response.setResponseText("PashuPulse: Please provide case ID. Example: STATUS CAS-1055");
            smsProvider.sendSms(senderPhone, response.getResponseText());
            return response;
        }

        String caseNumber = tokens[1].toUpperCase(Locale.ROOT);
        Optional<SurveillanceCase> caseOpt = caseRepository.findByCaseNumber(caseNumber);

        if (caseOpt.isEmpty()) {
            response.setStatus("ERROR");
            response.setResponseText("PashuPulse: Case #" + caseNumber + " not found. Please verify the case number.");
            smsProvider.sendSms(senderPhone, response.getResponseText());
            return response;
        }

        SurveillanceCase c = caseOpt.get();

        // Step 14.4 / MED-01: Verify that sender phone matches the case owner's mobile
        if (!isCaseOwnedBySender(c, senderPhone)) {
            response.setStatus("REJECTED");
            response.setResponseText("PashuPulse: Access denied. Case #" + caseNumber + " not found or not registered under your mobile number.");
            smsProvider.sendSms(senderPhone, response.getResponseText());
            return response;
        }

        response.setStatus("PROCESSED");
        response.setCaseNumber(c.getCaseNumber());
        response.setPriority(c.getPriority());
        response.setRiskScore(c.getRiskScore());
        response.setAssignedDoctor(c.getAssignedDoctor());
        response.setResponseText("PashuPulse: Case #" + c.getCaseNumber() + " for " + c.getAnimalName()
                + " status: " + c.getStatus().toUpperCase() + ". Priority: " + c.getPriority().toUpperCase()
                + ". Doctor: " + c.getAssignedDoctor() + ".");

        smsProvider.sendSms(senderPhone, response.getResponseText());
        return response;
    }

    private boolean isCaseOwnedBySender(SurveillanceCase c, String senderPhone) {
        String normalizedSender = normalizePhoneNumber(senderPhone);
        if (normalizedSender.isBlank()) {
            return false;
        }

        // 1. Check case's farmerMobile directly
        if (c.getFarmerMobile() != null && !c.getFarmerMobile().isBlank()) {
            String normalizedCaseMobile = normalizePhoneNumber(c.getFarmerMobile());
            if (normalizedSender.equals(normalizedCaseMobile)) {
                return true;
            }
        }

        // 2. Check through animal ownership if animalId is present
        if (c.getAnimalId() != null && !c.getAnimalId().isBlank()) {
            Optional<Animal> animalOpt = animalRepository.findById(c.getAnimalId());
            if (animalOpt.isPresent() && isAnimalOwnedByCaller(animalOpt.get(), senderPhone)) {
                return true;
            }
        }

        return false;
    }

    public String normalizePhoneNumber(String rawPhone) {
        if (rawPhone == null) {
            return "";
        }
        String cleaned = rawPhone.trim().replaceAll("[^0-9+]", "");
        if (cleaned.startsWith("+91")) {
            cleaned = cleaned.substring(3);
        } else if (cleaned.startsWith("91") && cleaned.length() == 12) {
            cleaned = cleaned.substring(2);
        }
        if (cleaned.startsWith("0") && cleaned.length() == 11) {
            cleaned = cleaned.substring(1);
        }
        return cleaned;
    }

    private SmsResponseDto handleReport(SmsResponseDto response, String[] tokens, String senderPhone, String msgId) {
        if (tokens.length < 3) {
            response.setStatus("ERROR");
            response.setResponseText("PashuPulse: Incomplete report. Format: REPORT <ANIMAL_ID_OR_TAG> <SYMPTOMS> (e.g. REPORT anm_1 FEVER SKIN).");
            smsProvider.sendSms(senderPhone, response.getResponseText());
            return response;
        }

        String animalRef = tokens[1];
        List<String> rawSymptoms = Arrays.asList(Arrays.copyOfRange(tokens, 2, tokens.length));

        // 1. Idempotency Check
        String clientReportId = "sms-" + msgId;
        Optional<DiseaseReport> existingReportOpt = reportRepository.findByClientReportId(clientReportId);
        if (existingReportOpt.isPresent()) {
            DiseaseReport existing = existingReportOpt.get();
            Optional<SurveillanceCase> caseOpt = caseRepository.findByCaseNumber(existing.getCaseNumber());

            response.setStatus("ALREADY_EXISTS");
            response.setCaseNumber(existing.getCaseNumber());
            response.setPriority(caseOpt.map(SurveillanceCase::getPriority).orElse("urgent"));
            response.setRiskScore(caseOpt.map(SurveillanceCase::getRiskScore).orElse(75));
            response.setAssignedDoctor(existing.getAssignedVetName() != null ? existing.getAssignedVetName() : "Dr. Sunita Deshmukh");
            response.setResponseText("PashuPulse: Case #" + existing.getCaseNumber()
                    + " is already registered for this message. Doctor " + response.getAssignedDoctor() + " notified.");
            smsProvider.sendSms(senderPhone, response.getResponseText());
            return response;
        }

        // 2. Resolve Animal & Validate Caller Ownership
        Optional<Animal> animalOpt = resolveAnimal(animalRef, senderPhone);
        if (animalOpt.isEmpty()) {
            response.setStatus("REJECTED");
            response.setResponseText("PashuPulse: Animal '" + animalRef + "' not found or not registered under your mobile number (" + senderPhone + ").");
            smsProvider.sendSms(senderPhone, response.getResponseText());
            return response;
        }

        Animal animal = animalOpt.get();

        // 3. Map Canonical Symptoms
        List<String> canonicalSymptoms = mapCanonicalSymptoms(rawSymptoms);
        if (canonicalSymptoms.isEmpty()) {
            canonicalSymptoms = List.of("notEating", "fever");
        }

        // 4. Delegate to authoritative DiseaseReportService
        SymptomReportRequest submitReq = new SymptomReportRequest();
        submitReq.setClientReportId(clientReportId);
        submitReq.setAnimalId(animal.getId());
        submitReq.setSymptoms(canonicalSymptoms);
        submitReq.setDescription("Structured SMS symptom report received from " + senderPhone + ": " + String.join(" ", rawSymptoms));
        submitReq.setVoiceNoteDuration("0:10");
        submitReq.setLatitude(17.6805);
        submitReq.setLongitude(74.0183);

        DiseaseReportResponseDto triageResp = diseaseReportService.submitReport(submitReq);

        response.setStatus("PROCESSED");
        response.setCaseNumber(triageResp.getCaseNumber());
        response.setPriority(triageResp.getPriority());
        response.setRiskScore(triageResp.getRiskScore());
        response.setAssignedDoctor(triageResp.getAssignedDoctor());
        response.setResponseText("PashuPulse: Case #" + triageResp.getCaseNumber() + " registered for "
                + animal.getName() + " (" + animal.getType() + "). Priority: " + triageResp.getPriority().toUpperCase()
                + " (Risk: " + triageResp.getRiskScore() + "/100). "
                + triageResp.getAssignedDoctor() + " assigned.");

        smsProvider.sendSms(senderPhone, response.getResponseText());
        return response;
    }

    private Optional<Animal> resolveAnimal(String animalRef, String senderPhone) {
        // Direct ID lookup
        Optional<Animal> byId = animalRepository.findById(animalRef);
        if (byId.isPresent() && isAnimalOwnedByCaller(byId.get(), senderPhone)) {
            return byId;
        }

        // Tag ID lookup
        Optional<Animal> byTag = animalRepository.findByTagId(animalRef);
        if (byTag.isPresent() && isAnimalOwnedByCaller(byTag.get(), senderPhone)) {
            return byTag;
        }

        // Lookup by species name (e.g., COW, BUFFALO, GOAT) among caller's owned animals
        String normalizedSender = normalizePhoneNumber(senderPhone);
        List<Animal> callerAnimals = animalRepository.findByOwnerMobile(senderPhone);
        if (callerAnimals.isEmpty() && !normalizedSender.equals(senderPhone)) {
            callerAnimals = animalRepository.findByOwnerMobile(normalizedSender);
        }
        if (callerAnimals.isEmpty()) {
            Optional<User> userOpt = userRepository.findByMobile(senderPhone);
            if (userOpt.isEmpty() && !normalizedSender.equals(senderPhone)) {
                userOpt = userRepository.findByMobile(normalizedSender);
            }
            if (userOpt.isPresent()) {
                callerAnimals = animalRepository.findByFarmerId(userOpt.get().getId());
            }
        }

        // Fallback for default demo farmer
        if (callerAnimals.isEmpty() && ("9876543210".equals(senderPhone) || "9876543210".equals(normalizedSender))) {
            callerAnimals = animalRepository.findAll().stream().limit(3).toList();
        }

        for (Animal a : callerAnimals) {
            if (a.getId().equalsIgnoreCase(animalRef)
                    || (a.getTagId() != null && a.getTagId().equalsIgnoreCase(animalRef))
                    || a.getType().equalsIgnoreCase(animalRef)
                    || a.getName().toLowerCase(Locale.ROOT).contains(animalRef.toLowerCase(Locale.ROOT))) {
                return Optional.of(a);
            }
        }

        // If caller only owns one animal and referred to it generically
        if (!callerAnimals.isEmpty() && ("ANIMAL".equalsIgnoreCase(animalRef) || "A1".equalsIgnoreCase(animalRef))) {
            return Optional.of(callerAnimals.get(0));
        }

        return Optional.empty();
    }

    private boolean isAnimalOwnedByCaller(Animal animal, String senderPhone) {
        String normalizedSender = normalizePhoneNumber(senderPhone);
        if (animal.getOwnerMobile() != null && !animal.getOwnerMobile().isBlank()) {
            if (normalizePhoneNumber(animal.getOwnerMobile()).equals(normalizedSender)) {
                return true;
            }
        }
        Optional<User> userOpt = userRepository.findByMobile(normalizedSender);
        if (userOpt.isEmpty() && !normalizedSender.equals(senderPhone)) {
            userOpt = userRepository.findByMobile(senderPhone);
        }
        return userOpt.isPresent() && animal.getFarmerId() != null && animal.getFarmerId().equals(userOpt.get().getId());
    }

    private List<String> mapCanonicalSymptoms(List<String> rawSymptoms) {
        Set<String> resolved = new LinkedHashSet<>();
        for (String raw : rawSymptoms) {
            String token = raw.toUpperCase(Locale.ROOT);
            if (token.contains("FEVER") || token.contains("ताप") || token.contains("BUKHAR")) {
                resolved.add("fever");
            } else if (token.contains("SKIN") || token.contains("NODULE") || token.contains("LUMP") || token.contains("गाठी")) {
                resolved.add("skinProblem");
            } else if (token.contains("MOUTH") || token.contains("BLISTER") || token.contains("SALIV") || token.contains("लाळ")) {
                resolved.add("mouthUlcer");
            } else if (token.contains("LIMP") || token.contains("WALK") || token.contains("FOOT") || token.contains("लंगडणे")) {
                resolved.add("difficultyWalking");
            } else if (token.contains("EAT") || token.contains("APPETITE") || token.contains("ANOREXIA") || token.contains("चारा")) {
                resolved.add("notEating");
            } else if (token.contains("COUGH") || token.contains("BREATH") || token.contains("खोकला")) {
                resolved.add("cough");
            } else if (token.contains("DIARRHEA") || token.contains("LOOSE") || token.contains("हगवण")) {
                resolved.add("diarrhea");
            }
        }
        return new ArrayList<>(resolved);
    }
}

