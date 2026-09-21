package org.pashupulse.modules.exotel;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ExotelSessionRepository extends JpaRepository<ExotelCallSession, String> {

    Optional<ExotelCallSession> findByIdempotencyKey(String idempotencyKey);

    Optional<ExotelCallSession> findByCallSid(String callSid);

    Optional<ExotelCallSession> findTopByCallSidOrderByCreatedAtDesc(String callSid);

    boolean existsByIdempotencyKey(String idempotencyKey);
}

