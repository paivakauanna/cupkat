package app.cupkat.backend.pedido;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import app.cupkat.backend.cardapio.Language;
import app.cupkat.backend.pedido.pagamento.PaymentGateway;
import app.cupkat.backend.sacola.CartQuote;
import app.cupkat.backend.sacola.CartRequest;
import app.cupkat.backend.sacola.CartService;

@Service
public class OrderService {

    // Sem 0/O e 1/I, para o cliente não confundir ao ler o código
    private static final char[] ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ".toCharArray();
    private static final SecureRandom RANDOM = new SecureRandom();

    private final CartService cart;
    private final OrderRepository orders;
    private final PaymentGateway payments;
    private final ApplicationEventPublisher events;

    public OrderService(CartService cart, OrderRepository orders, PaymentGateway payments,
            ApplicationEventPublisher events) {
        this.cart = cart;
        this.orders = orders;
        this.payments = payments;
        this.events = events;
    }

    // Taxa de entrega em cada moeda
    static BigDecimal deliveryFee(String currency) {
        return "BRL".equals(currency) ? new BigDecimal("6.90") : new BigDecimal("2.50");
    }

    @Transactional
    public CheckoutResponse create(CheckoutRequest request, Long customerId) {
        if (request.isDelivery() && !hasAddress(request.address())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "address required for delivery");
        }

        // O preço é recalculado aqui, com os dados do banco, nunca com o que veio do navegador
        CartQuote quote = cart.quote(new CartRequest(request.lang(), request.coupon(), request.items()));
        if (quote.lines().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "empty cart");
        }

        Language language = Language.from(request.lang());
        Order order = new Order(newCode(), language.name().toLowerCase(), quote.currency());
        order.setCustomerId(customerId);

        CheckoutRequest.Customer c = request.customer();
        order.setCustomer(c.name().trim(), c.email().trim(), c.phone().trim(), Boolean.TRUE.equals(c.smsOptIn()));

        CheckoutRequest.Address a = request.isDelivery() ? request.address() : null;
        order.setDelivery(request.fulfillment(),
                a == null ? null : a.postcode().trim(),
                a == null ? null : a.street().trim(),
                a == null || a.complement() == null ? null : a.complement().trim(),
                a == null ? null : a.city().trim(),
                request.timeSlot());

        BigDecimal fee = request.isDelivery() ? deliveryFee(quote.currency()) : BigDecimal.ZERO.setScale(2);
        order.setAmounts(quote.subtotal(), quote.discount(), fee, quote.total().add(fee),
                quote.couponValid() ? quote.coupon() : null);

        for (CartQuote.Line line : quote.lines()) {
            List<String> codes = request.items().get(line.index()).options();
            order.addItem(new OrderItem(line.index(), line.slug(), line.name(), line.image(),
                    String.join(", ", line.options()),
                    codes == null ? "" : String.join(",", codes.stream().sorted().toList()),
                    line.unitPrice(), line.quantity(), line.lineTotal()));
        }

        order.setPayment(payments.provider(), null);
        orders.save(order);
        return new CheckoutResponse(order.getCode(), startPayment(order));
    }

    // Busca o pedido. Se ainda está esperando o pagamento, pergunta o status para quem cobra.
    @Transactional
    public OrderView find(String code) {
        Order order = load(code);
        if (order.isPending() && order.getPaymentId() != null) {
            updatePayment(order, payments.status(order));
        }
        return OrderView.of(order);
    }

    @Transactional(readOnly = true)
    public List<OrderSummary> ofCustomer(Long customerId) {
        return orders.findByCustomerIdOrderByCreatedAtDesc(customerId).stream().map(OrderSummary::of).toList();
    }

    // Detalhe do pedido na conta: pedido de outra pessoa responde 404, como se não existisse
    @Transactional
    public OrderView findForCustomer(String code, Long customerId) {
        Order order = load(code);
        if (!customerId.equals(order.getCustomerId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        if (order.isPending() && order.getPaymentId() != null) {
            updatePayment(order, payments.status(order));
        }
        return OrderView.of(order, true);
    }

    // Tentar pagar de novo (depois de falhar, cancelar ou expirar)
    @Transactional
    public CheckoutResponse retry(String code) {
        Order order = load(code);
        if (OrderStatus.PAID.equals(order.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "already paid");
        }
        order.changeStatus(OrderStatus.PENDING);
        return new CheckoutResponse(order.getCode(), startPayment(order));
    }

    // Só existe no pagamento simulado: o botão "pagar" ou "recusar" da página de teste
    @Transactional
    public OrderView simulate(String code, boolean approve) {
        Order order = load(code);
        if (!"simulated".equals(order.getPaymentProvider())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        if (order.isPending()) {
            updatePayment(order, approve ? OrderStatus.PAID : OrderStatus.FAILED);
        }
        return OrderView.of(order);
    }

    // Chamado pela Mollie (webhook) quando o pagamento muda
    @Transactional
    public void paymentChanged(String paymentId) {
        orders.findByPaymentId(paymentId)
                .filter(Order::isPending)
                .ifPresent(o -> updatePayment(o, payments.status(o)));
    }

    // Muda o status do pagamento. Se acabou de ser pago, avisa (vira o e-mail de confirmação).
    private void updatePayment(Order order, String newStatus) {
        boolean wasPaid = OrderStatus.PAID.equals(order.getStatus());
        order.changeStatus(newStatus);
        if (!wasPaid && OrderStatus.PAID.equals(newStatus)) {
            events.publishEvent(new OrderEvents.Paid(order.getId()));
        }
    }

    private String startPayment(Order order) {
        PaymentGateway.Payment payment = payments.create(order);
        order.setPayment(payments.provider(), payment.id());
        return payment.checkoutUrl();
    }

    private Order load(String code) {
        return orders.findByCode(code == null ? "" : code.trim().toUpperCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private static boolean hasAddress(CheckoutRequest.Address a) {
        return a != null && notBlank(a.postcode()) && notBlank(a.street()) && notBlank(a.city());
    }

    private static boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }

    private String newCode() {
        String code;
        do {
            StringBuilder sb = new StringBuilder("CK-");
            for (int i = 0; i < 6; i++) {
                sb.append(ALPHABET[RANDOM.nextInt(ALPHABET.length)]);
            }
            code = sb.toString();
        } while (orders.existsByCode(code));
        return code;
    }
}
