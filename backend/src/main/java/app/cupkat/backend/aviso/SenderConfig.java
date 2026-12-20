package app.cupkat.backend.aviso;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

// Com BIRD_API_KEY no .env, as mensagens saem pela Bird. Sem a chave, ficam simuladas no log.
@Configuration
public class SenderConfig {

    private static final Logger log = LoggerFactory.getLogger(SenderConfig.class);

    @Bean
    MessageSender messageSender(@Value("${bird.api-key:}") String apiKey,
            @Value("${bird.email-from}") String emailFrom,
            @Value("${bird.sms-from}") String smsFrom) {
        if (apiKey.isBlank()) {
            log.info("Sem BIRD_API_KEY: e-mails e SMS ficam simulados (aparecem no log)");
            return new SimulatedSender();
        }
        return new BirdSender(apiKey.trim(), emailFrom, smsFrom);
    }
}
