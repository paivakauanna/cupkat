package app.cupkat.backend.conta;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetRepository extends JpaRepository<PasswordReset, Long> {

    Optional<PasswordReset> findByTokenHash(String tokenHash);

    // Quantos pedidos a conta fez desde uma hora (para limitar abusos)
    long countByCustomerIdAndCreatedAtAfter(Long customerId, Instant since);

    List<PasswordReset> findByCustomerIdAndUsedAtIsNull(Long customerId);
}
