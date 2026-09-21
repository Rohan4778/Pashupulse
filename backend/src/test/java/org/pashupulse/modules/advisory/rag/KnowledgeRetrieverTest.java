package org.pashupulse.modules.advisory.rag;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class KnowledgeRetrieverTest {

    private DefaultKnowledgeRetriever retriever;

    @BeforeEach
    void setUp() {
        retriever = new DefaultKnowledgeRetriever();
    }

    @Test
    @DisplayName("Should retrieve FMD evidence for cow with mouth vesicles and fever in Marathi")
    void testRetrieveFmdEvidenceMarathi() {
        AdvisoryContext context = new AdvisoryContext();
        context.setSpecies("cow");
        context.setSymptoms(List.of("fever", "mouth blisters", "salivation"));
        context.setSuspectedCondition("Suspected Foot and Mouth Disease (FMD)");
        context.setTargetRole("FARMER");
        context.setLanguage("mr");

        List<KnowledgeChunk> evidence = retriever.retrieveEvidence(context);

        assertFalse(evidence.isEmpty(), "Evidence should be retrieved for FMD in Marathi");
        KnowledgeChunk chunk = evidence.get(0);
        assertEquals("FMD", chunk.getConditionKey());
        assertEquals("mr", chunk.getLanguage());
        assertTrue(chunk.getTitle().contains("लाळ्या खुरकूत"));
        assertNotNull(chunk.getCitations());
        assertFalse(chunk.getCitations().isEmpty());
        assertEquals("Department of Animal Husbandry and Dairying (DAHD), Govt. of India",
                chunk.getCitations().get(0).getOrganization());
    }

    @Test
    @DisplayName("Should retrieve LSD evidence for buffalo with skin nodules in English")
    void testRetrieveLsdEvidenceEnglish() {
        AdvisoryContext context = new AdvisoryContext();
        context.setSpecies("buffalo");
        context.setSymptoms(List.of("skin nodules", "fever"));
        context.setSuspectedCondition("Suspected Lumpy Skin Disease (LSD)");
        context.setTargetRole("FARMER");
        context.setLanguage("en");

        List<KnowledgeChunk> evidence = retriever.retrieveEvidence(context);

        assertFalse(evidence.isEmpty(), "Evidence should be retrieved for LSD in English");
        KnowledgeChunk chunk = evidence.get(0);
        assertEquals("LSD", chunk.getConditionKey());
        assertTrue(chunk.getSummary().contains("Lumpy Skin Disease"));
        assertTrue(chunk.getImmediateActions().stream().anyMatch(a -> a.contains("isolate") || a.contains("Isolate")));
    }

    @Test
    @DisplayName("Should retrieve Orf evidence for goat with scabs and include zoonotic warning")
    void testRetrieveOrfEvidenceZoonoticWarning() {
        AdvisoryContext context = new AdvisoryContext();
        context.setSpecies("goat");
        context.setSymptoms(List.of("scab", "mouth lips"));
        context.setSuspectedCondition("Suspected Contagious Ecthyma (Orf / Scabby Mouth)");
        context.setTargetRole("FARMER");
        context.setLanguage("en");

        List<KnowledgeChunk> evidence = retriever.retrieveEvidence(context);

        assertFalse(evidence.isEmpty(), "Evidence should be retrieved for Orf");
        KnowledgeChunk chunk = evidence.get(0);
        assertEquals("ORF", chunk.getConditionKey());
        assertTrue(chunk.getSummary().contains("Zoonotic") || chunk.getTitle().contains("Zoonotic") ||
                chunk.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("glove")));
    }

    @Test
    @DisplayName("Should return safe fallback when query evidence is completely absent")
    void testSafeFallbackWhenEvidenceAbsent() {
        AdvisoryContext context = new AdvisoryContext();
        context.setSpecies("parrot");
        context.setSymptoms(List.of("loss of feathers"));
        context.setSuspectedCondition("Avian feather dysplasia");
        context.setTargetRole("FARMER");
        context.setLanguage("en");

        List<KnowledgeChunk> evidence = retriever.retrieveEvidence(context);
        assertTrue(evidence.isEmpty(), "No verified evidence should match unknown species and condition");

        KnowledgeChunk fallback = retriever.getSafeFallback("FARMER", "en");
        assertNotNull(fallback);
        assertTrue(fallback.getSummary().contains("Insufficient verified guidance available"));
        assertTrue(fallback.getImmediateActions().stream().anyMatch(a -> a.contains("Do not administer unprescribed medications")));
        assertNotNull(fallback.getCitations());
        assertFalse(fallback.getCitations().isEmpty());
    }

    @Test
    @DisplayName("Should cleanly fall back to English when unknown language code is requested")
    void testLanguageFallbackToEnglish() {
        Optional<KnowledgeChunk> guidance = retriever.getDiseaseGuidance("FMD", "FARMER", "de"); // German
        assertTrue(guidance.isPresent(), "Should fall back to English for unsupported language");
        assertEquals("en", guidance.get().getLanguage());
    }
}

