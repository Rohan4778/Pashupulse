package org.pashupulse.modules.advisory.rag;

import java.util.List;
import java.util.Optional;

public interface KnowledgeRetriever {

    /**
     * Retrieves verified knowledge chunks relevant to the provided advisory context.
     */
    List<KnowledgeChunk> retrieveEvidence(AdvisoryContext context);

    /**
     * Retrieves specific guidance for a known disease or syndromic condition.
     */
    Optional<KnowledgeChunk> getDiseaseGuidance(String diseaseKey, String role, String language);

    /**
     * Returns a safe, non-hallucinatory fallback guidance chunk when query evidence is absent.
     */
    KnowledgeChunk getSafeFallback(String role, String language);
}

