package org.pashupulse.modules.ai;

import org.pashupulse.modules.advisory.rag.AdvisoryContext;
import org.pashupulse.modules.advisory.rag.GeneratedAdvisoryDto;
import org.pashupulse.modules.advisory.rag.KnowledgeChunk;
import org.pashupulse.modules.ai.dto.StructuredSymptomAssessment;
import org.pashupulse.modules.ai.dto.SymptomAssessmentContext;

import java.util.List;

public interface AiProvider {

    String getProviderName();

    String getModelVersion();

    boolean isAvailable();

    StructuredSymptomAssessment assessSymptoms(SymptomAssessmentContext context);

    GeneratedAdvisoryDto generateGroundedAdvisory(AdvisoryContext context, List<KnowledgeChunk> evidence);
}

