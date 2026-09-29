package org.pashupulse.modules.ai.audit;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiAuditLogRepository extends JpaRepository<AiAuditLog, String> {
    List<AiAuditLog> findByReportIdOrderByTimestampDesc(String reportId);
    List<AiAuditLog> findByCaseIdOrderByTimestampDesc(String caseId);
}

