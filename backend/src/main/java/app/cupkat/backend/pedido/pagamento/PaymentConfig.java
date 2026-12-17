package app.cupkat.backend.pedido.pagamento;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

// Escolhe quem cobra: com MOLLIE_API_KEY no .env usa a Mollie; sem ela, o simulado
@Configuration
public class PaymentConfig {

    private static final Logger log = LoggerFactory.getLogger(PaymentConfig.class);

    @Bean
    PaymentGateway paymentGateway(
            @Value("${mollie.api-key:}") String apiKey,
            @Value("${mollie.webhook-url:}") String webhookUrl,
            @Value("${app.public-url}") String publicUrl) {
        if (apiKey.isBlank()) {
            log.info("Sem MOLLIE_API_KEY: usando o pagamento simulado");
            return new SimulatedPaymentGateway(publicUrl);
        }
        log.info("Pagamentos pela Mollie ({})", apiKey.startsWith("test_") ? "modo teste" : "modo real");
        return new MolliePaymentGateway(RestClient.builder(), apiKey, publicUrl, webhookUrl);
    }
}
