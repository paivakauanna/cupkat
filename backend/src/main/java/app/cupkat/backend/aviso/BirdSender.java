package app.cupkat.backend.aviso;

import java.util.List;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;

// Manda e-mail e SMS pela API da Bird (https://bird.com/docs/api).
// A região vem do começo da chave: bk_eu1_... usa eu1.platform.bird.com.
public class BirdSender implements MessageSender {

    private final RestClient http;
    private final String emailFrom;
    private final String smsFrom;

    public BirdSender(String apiKey, String emailFrom, String smsFrom) {
        this.http = RestClient.builder()
                .baseUrl(baseUrl(apiKey))
                .defaultHeader("Authorization", "Bearer " + apiKey)
                .build();
        this.emailFrom = emailFrom;
        this.smsFrom = smsFrom;
    }

    static String baseUrl(String apiKey) {
        String region = apiKey.startsWith("bk_eu1_") ? "eu1" : "us1";
        return "https://" + region + ".platform.bird.com";
    }

    @Override
    public String provider() {
        return "bird";
    }

    @Override
    public void email(String to, String subject, String html, String text) {
        http.post().uri("/v1/email/messages")
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("from", emailFrom, "to", List.of(to), "subject", subject, "html", html, "text", text))
                .retrieve()
                .toBodilessEntity();
    }

    @Override
    public void sms(String to, String text) {
        http.post().uri("/v1/sms/messages")
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("from", smsFrom, "to", to, "text", text, "category", "transactional"))
                .retrieve()
                .toBodilessEntity();
    }
}
