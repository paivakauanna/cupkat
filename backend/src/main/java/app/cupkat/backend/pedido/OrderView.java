package app.cupkat.backend.pedido;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;

// O pedido do jeito que a página de confirmação mostra (sem e-mail e telefone)
public record OrderView(
        String code,
        String status,
        String currency,
        String customerName,
        String fulfillment,
        String timeSlot,
        List<Line> lines,
        BigDecimal subtotal,
        BigDecimal discount,
        BigDecimal deliveryFee,
        BigDecimal total,
        Instant createdAt,
        Instant paidAt,
        boolean simulated,
        String stage, // preparo: new, preparing, ready, done (null antes de pagar)
        Instant stageChangedAt,
        String paymentId) { // só aparece no detalhe do pedido da conta

    // optionCodes serve para o "Pedir de novo" montar a sacola com as mesmas opções
    public record Line(String slug, String name, String image, List<String> options, List<String> optionCodes,
            int quantity, BigDecimal lineTotal) {
    }

    static OrderView of(Order order) {
        return of(order, false);
    }

    static OrderView of(Order order, boolean withPaymentId) {
        List<Line> lines = order.getItems().stream()
                .map(item -> new Line(
                        item.getSlug(),
                        item.getName(),
                        item.getImage(),
                        split(item.getOptions(), ", "),
                        split(item.getOptionCodes(), ","),
                        item.getQuantity(),
                        item.getLineTotal()))
                .toList();
        String firstName = order.getCustomerName().trim().split("\\s+")[0];
        return new OrderView(
                order.getCode(),
                order.getStatus(),
                order.getCurrency(),
                firstName,
                order.getFulfillment(),
                order.getTimeSlot(),
                lines,
                order.getSubtotal(),
                order.getDiscount(),
                order.getDeliveryFee(),
                order.getTotal(),
                order.getCreatedAt(),
                order.getPaidAt(),
                "simulated".equals(order.getPaymentProvider()),
                order.getStage(),
                order.getStageChangedAt(),
                withPaymentId ? order.getPaymentId() : null);
    }

    private static List<String> split(String text, String separator) {
        return text == null || text.isBlank() ? List.of() : Arrays.asList(text.split(separator));
    }
}
