package app.cupkat.backend.admin;

import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import app.cupkat.backend.conta.Customer;
import app.cupkat.backend.conta.CustomerRepository;

// Quando o backend liga, garante que existe a conta da equipe (app.admin no application.yaml)
@Component
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final CustomerRepository customers;
    private final PasswordEncoder encoder;
    private final String email;
    private final String password;

    public AdminBootstrap(CustomerRepository customers, PasswordEncoder encoder,
            @Value("${app.admin.email:}") String email, @Value("${app.admin.password:}") String password) {
        this.customers = customers;
        this.encoder = encoder;
        this.email = email.trim().toLowerCase(Locale.ROOT);
        this.password = password;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (email.isBlank() || password.isBlank()) {
            return; // sem admin configurado
        }
        Customer admin = customers.findByEmail(email).orElseGet(() -> {
            log.info("Criando a conta de admin {}", email);
            return customers.save(new Customer("Equipe CupKat", email, "", encoder.encode(password), false));
        });
        // A senha só é usada na criação: depois, quem manda é a que está no banco
        admin.makeAdmin();
    }
}
