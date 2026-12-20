package app.cupkat.backend.conta;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

// "Esqueci minha senha": cria o link (vale 1 hora) e troca a senha quando a pessoa volta com ele
@Service
public class PasswordResetService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final Duration VALID_FOR = Duration.ofHours(1);
    private static final int MAX_PER_HOUR = 3;

    private final CustomerRepository customers;
    private final PasswordResetRepository resets;
    private final PasswordEncoder encoder;
    private final ApplicationEventPublisher events;

    public PasswordResetService(CustomerRepository customers, PasswordResetRepository resets,
            PasswordEncoder encoder, ApplicationEventPublisher events) {
        this.customers = customers;
        this.resets = resets;
        this.encoder = encoder;
        this.events = events;
    }

    // Sempre "dá certo" para quem chamou: assim ninguém descobre quais e-mails têm conta
    @Transactional
    public void request(String email, String language) {
        customers.findByEmail(email.trim().toLowerCase(Locale.ROOT)).ifPresent(customer -> {
            Instant now = Instant.now();
            if (resets.countByCustomerIdAndCreatedAtAfter(customer.getId(), now.minus(Duration.ofHours(1))) >= MAX_PER_HOUR) {
                return; // muitos pedidos seguidos: ignora em silêncio
            }
            byte[] bytes = new byte[32];
            RANDOM.nextBytes(bytes);
            String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
            resets.save(new PasswordReset(customer.getId(), hash(token), now.plus(VALID_FOR)));
            events.publishEvent(new PasswordResetRequested(customer.getEmail(), token, language));
        });
    }

    @Transactional
    public void reset(String token, String newPassword) {
        PasswordReset reset = resets.findByTokenHash(hash(token == null ? "" : token.trim()))
                .filter(r -> r.isUsable(Instant.now()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "invalid or expired token"));
        Customer customer = customers.findById(reset.getCustomerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "invalid or expired token"));
        customer.changePassword(encoder.encode(newPassword));
        // Este link e qualquer outro que ainda estava aberto deixam de valer
        resets.findByCustomerIdAndUsedAtIsNull(customer.getId()).forEach(PasswordReset::markUsed);
    }

    static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
