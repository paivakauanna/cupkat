package app.cupkat.backend.pedido;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.stream.Collectors;

// Uma linha da tabela "Meus pedidos". "items" é o resumo: "Latte Ronron ×2, Cookie..."
public record OrderSummary(String code, Instant createdAt, String items, BigDecimal total, String currency, String status) {

    static OrderSummary of(Order order) {
        String items = order.getItems().stream()
                .map(i -> i.getQuantity() > 1 ? i.getName() + " ×" + i.getQuantity() : i.getName())
                .collect(Collectors.joining(", "));
        return new OrderSummary(order.getCode(), order.getCreatedAt(), items, order.getTotal(), order.getCurrency(), order.getStatus());
    }
}
