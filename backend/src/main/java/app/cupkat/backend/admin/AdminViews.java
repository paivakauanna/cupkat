package app.cupkat.backend.admin;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

import app.cupkat.backend.aviso.Notification;
import app.cupkat.backend.cardapio.Product;
import app.cupkat.backend.contato.ContactMessage;
import app.cupkat.backend.pedido.Order;
import app.cupkat.backend.pedido.OrderStage;

// O que o painel admin recebe (records = classes só de dados)
public final class AdminViews {

    private AdminViews() {
    }

    // Os números do topo do painel
    public record Summary(
            int ordersToday,
            Map<String, BigDecimal> revenueToday, // por moeda: BRL e EUR
            Map<String, BigDecimal> averageTicket,
            int queue, // pagos que ainda não ficaram prontos
            long unansweredMessages) {
    }

    // Uma linha da lista de pedidos
    public record OrderRow(String code, Instant createdAt, String customerName, String fulfillment,
            String timeSlot, BigDecimal total, String currency, String status, String stage, int items) {

        static OrderRow of(Order o) {
            int items = o.getItems().stream().mapToInt(i -> i.getQuantity()).sum();
            return new OrderRow(o.getCode(), o.getCreatedAt(), o.getCustomerName(), o.getFulfillment(),
                    o.getTimeSlot(), o.getTotal(), o.getCurrency(), o.getStatus(), o.getStage(), items);
        }
    }

    public record OrderList(Map<String, Long> counts, List<OrderRow> orders) {
    }

    // O pedido completo, com os contatos do cliente (só a equipe vê)
    public record OrderDetail(String code, Instant createdAt, String status, String stage, Instant stageChangedAt,
            String nextStage, String language, String currency,
            String customerName, String email, String phone, boolean smsOptIn,
            String fulfillment, String timeSlot, String postcode, String street, String complement, String city,
            List<Line> lines, BigDecimal subtotal, BigDecimal discount, String coupon, BigDecimal deliveryFee,
            BigDecimal total, String paymentProvider, String paymentId, Instant paidAt,
            List<Message> messages) {

        public record Line(String name, String options, int quantity, BigDecimal lineTotal) {
        }

        // E-mails e SMS que o cliente recebeu sobre este pedido
        public record Message(String kind, String channel, String summary, String status, Instant createdAt) {
        }

        static OrderDetail of(Order o, List<Notification> sent) {
            List<Line> lines = o.getItems().stream()
                    .map(i -> new Line(i.getName(), i.getOptions(), i.getQuantity(), i.getLineTotal()))
                    .toList();
            return new OrderDetail(o.getCode(), o.getCreatedAt(), o.getStatus(), o.getStage(), o.getStageChangedAt(),
                    OrderStage.next(o.getStage()), o.getLanguage(), o.getCurrency(),
                    o.getCustomerName(), o.getEmail(), o.getPhone(), o.isSmsOptIn(),
                    o.getFulfillment(), o.getTimeSlot(), o.getPostcode(), o.getStreet(), o.getComplement(), o.getCity(),
                    lines, o.getSubtotal(), o.getDiscount(), o.getCoupon(), o.getDeliveryFee(),
                    o.getTotal(), o.getPaymentProvider(), o.getPaymentId(), o.getPaidAt(),
                    sent.stream().map(n -> new Message(n.getKind(), n.getChannel(), n.getSummary(), n.getStatus(),
                            n.getCreatedAt())).toList());
        }
    }

    public record ProductRow(String slug, String name, String category, String image, BigDecimal priceBrl,
            BigDecimal priceEur, String diet, boolean favorite, boolean active) {

        static ProductRow of(Product p) {
            return new ProductRow(p.getSlug(), p.getName(), p.getCategory().getSlug(), p.getImage(),
                    p.getPriceBrl(), p.getPriceEur(), p.getDiet(), p.isFavorite(), p.isActive());
        }
    }

    public record MessageRow(Long id, String name, String email, String subject, String orderCode, String message,
            String language, Instant createdAt, boolean answered) {

        static MessageRow of(ContactMessage m) {
            return new MessageRow(m.getId(), m.getName(), m.getEmail(), m.getSubject(), m.getOrderCode(),
                    m.getMessage(), m.getLanguage(), m.getCreatedAt(), m.isAnswered());
        }
    }
}
