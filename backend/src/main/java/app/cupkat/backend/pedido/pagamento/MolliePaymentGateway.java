package app.cupkat.backend.pedido.pagamento;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.web.client.RestClient;

import app.cupkat.backend.pedido.Order;
import app.cupkat.backend.pedido.OrderStatus;

// Pagamento pela API da Mollie (https://docs.mollie.com/reference/create-payment).
// Com uma chave "test_..." nada é cobrado de verdade.
public class MolliePaymentGateway implements PaymentGateway {

    private final RestClient http;
    private final String publicUrl;
    private final String webhookUrl;

    public MolliePaymentGateway(RestClient.Builder builder, String apiKey, String publicUrl, String webhookUrl) {
        this.http = builder
                .baseUrl("https://api.mollie.com/v2")
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .build();
        this.publicUrl = publicUrl;
        this.webhookUrl = webhookUrl;
    }

    @Override
    public String provider() {
        return "mollie";
    }

    @Override
    public Payment create(Order order) {
        Map<String, Object> body = new LinkedHashMap<>();
        // A Mollie quer o valor como texto, sempre com 2 casas: "47.25"
        body.put("amount", Map.of("currency", order.getCurrency(), "value", order.getTotal().toPlainString()));
        body.put("description", "Cupkat " + order.getCode());
        body.put("redirectUrl", publicUrl + "/pedido/" + order.getCode());
        // O webhook precisa de um endereço público (ex.: ngrok); em localhost a gente consulta o status ao voltar
        if (webhookUrl != null && !webhookUrl.isBlank()) {
            body.put("webhookUrl", webhookUrl);
        }
        body.put("locale", locale(order.getLanguage()));
        body.put("metadata", Map.of("orderCode", order.getCode()));

        MolliePayment payment = http.post().uri("/payments").body(body).retrieve().body(MolliePayment.class);
        return new Payment(payment.id(), payment.checkoutUrl());
    }

    @Override
    public String status(Order order) {
        MolliePayment payment = http.get().uri("/payments/{id}", order.getPaymentId()).retrieve().body(MolliePayment.class);
        return toOrderStatus(payment.status());
    }

    // Status da Mollie → status do pedido
    static String toOrderStatus(String mollie) {
        return switch (mollie) {
            case "paid", "authorized" -> OrderStatus.PAID;
            case "failed" -> OrderStatus.FAILED;
            case "canceled" -> OrderStatus.CANCELED;
            case "expired" -> OrderStatus.EXPIRED;
            default -> OrderStatus.PENDING; // open, pending
        };
    }

    static String locale(String language) {
        return switch (language) {
            case "en" -> "en_US";
            case "es" -> "es_ES";
            case "nl" -> "nl_NL";
            default -> "pt_PT";
        };
    }

    // Só os campos da resposta da Mollie que usamos
    record MolliePayment(String id, String status, Links _links) {
        String checkoutUrl() {
            return _links == null || _links.checkout() == null ? null : _links.checkout().href();
        }
    }

    record Links(Link checkout) {
    }

    record Link(String href) {
    }
}
