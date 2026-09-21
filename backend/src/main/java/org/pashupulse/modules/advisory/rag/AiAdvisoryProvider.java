package org.pashupulse.modules.advisory.rag;

import java.util.List;

public interface AiAdvisoryProvider {

    String getProviderName();

    String getModelVersion();

    GeneratedAdvisoryDto generateFarmerAdvisory(AdvisoryContext context, List<KnowledgeChunk> evidence);

    GeneratedAdvisoryDto generateVetSummary(AdvisoryContext context, List<KnowledgeChunk> evidence);

    GeneratedAdvisoryDto generateOfficerAdvisory(AdvisoryContext context, List<KnowledgeChunk> evidence);
}

