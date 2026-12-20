package app.cupkat.backend.admin;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Predicate;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import app.cupkat.backend.aviso.NotificationRepository;
import app.cupkat.backend.cardapio.Product;
import app.cupkat.backend.cardapio.ProductRepository;
import app.cupkat.backend.contato.ContactMessage;
import app.cupkat.backend.contato.ContactMessageRepository;
import app.cupkat.backend.pedido.Order;
import app.cupkat.backend.pedido.OrderEvents;
import app.cupkat.backend.pedido.OrderRepository;
import app.cupkat.backend.pedido.OrderStage;
import app.cupkat.backend.pedido.OrderStatus;

@Service
public class AdminService {

    // As abas da lista de pedidos, na ordem em que aparecem
    static final List<String> TABS = List.of("new", "preparing", "ready", "done", "unpaid", "all");

    private final OrderRepository orders;
    private final ProductRepository products;
    private final ContactMessageRepository messages;
    private final NotificationRepository notifications;
    private final ApplicationEventPublisher events;
    private final ZoneId zone;

    public AdminService(OrderRepository orders, ProductRepository products, ContactMessageRepository messages,
            NotificationRepository notifications, ApplicationEventPublisher events,
            @Value("${app.time-zone:America/Sao_Paulo}") String zone) {
        this.orders = orders;
        this.products = products;
        this.messages = messages;
        this.notifications = notifications;
        this.events = events;
        this.zone = ZoneId.of(zone);
    }

    // ---------- Números do dia

    @Transactional(readOnly = true)
    public AdminViews.Summary summary() {
        var since = LocalDate.now(zone).atStartOfDay(zone).toInstant();
        List<Order> paidToday = orders.findByPaidAtGreaterThanEqual(since);

        Map<String, BigDecimal> revenue = new TreeMap<>();
        Map<String, Integer> count = new TreeMap<>();
        for (Order o : paidToday) {
            revenue.merge(o.getCurrency(), o.getTotal(), BigDecimal::add);
            count.merge(o.getCurrency(), 1, Integer::sum);
        }
        Map<String, BigDecimal> average = new TreeMap<>();
        revenue.forEach((currency, total) ->
                average.put(currency, total.divide(BigDecimal.valueOf(count.get(currency)), 2, RoundingMode.HALF_UP)));

        int queue = (int) orders.findTop300ByOrderByCreatedAtDesc().stream()
                .filter(o -> OrderStage.NEW.equals(o.getStage()) || OrderStage.PREPARING.equals(o.getStage()))
                .count();
        return new AdminViews.Summary(paidToday.size(), revenue, average, queue, messages.countByAnsweredFalse());
    }

    // ---------- Pedidos

    @Transactional(readOnly = true)
    public AdminViews.OrderList orders(String tab, String search) {
        List<Order> recent = orders.findTop300ByOrderByCreatedAtDesc();
        String q = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        Predicate<Order> matches = o -> q.isEmpty()
                || o.getCode().toLowerCase(Locale.ROOT).contains(q)
                || o.getCustomerName().toLowerCase(Locale.ROOT).contains(q);

        Map<String, Long> counts = new LinkedHashMap<>();
        for (String t : TABS) {
            counts.put(t, recent.stream().filter(matches).filter(inTab(t)).count());
        }
        String chosen = TABS.contains(tab) ? tab : "new";
        List<AdminViews.OrderRow> rows = recent.stream()
                .filter(matches)
                .filter(inTab(chosen))
                .map(AdminViews.OrderRow::of)
                .toList();
        return new AdminViews.OrderList(counts, rows);
    }

    private static Predicate<Order> inTab(String tab) {
        return switch (tab) {
            case "all" -> o -> true;
            case "unpaid" -> o -> o.getStage() == null; // aguardando, recusados, cancelados...
            default -> o -> tab.equals(o.getStage());
        };
    }

    @Transactional(readOnly = true)
    public AdminViews.OrderDetail order(String code) {
        return detail(loadOrder(code));
    }

    // Muda a etapa do preparo. Só pedidos pagos entram na cozinha.
    @Transactional
    public AdminViews.OrderDetail changeStage(String code, String stage) {
        Order order = loadOrder(code);
        if (!OrderStage.ALL.contains(stage)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "unknown stage");
        }
        if (!OrderStatus.PAID.equals(order.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "order not paid");
        }
        if (!stage.equals(order.getStage())) {
            order.changeStage(stage);
            events.publishEvent(new OrderEvents.StageChanged(order.getId(), stage)); // "pronto" manda SMS
        }
        return detail(order);
    }

    private AdminViews.OrderDetail detail(Order order) {
        return AdminViews.OrderDetail.of(order, notifications.findByOrderIdOrderByCreatedAt(order.getId()));
    }

    private Order loadOrder(String code) {
        return orders.findByCode(code == null ? "" : code.trim().toUpperCase(Locale.ROOT))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    // ---------- Produtos

    @Transactional(readOnly = true)
    public List<AdminViews.ProductRow> products() {
        return products.findAllForAdmin().stream().map(AdminViews.ProductRow::of).toList();
    }

    @Transactional
    public AdminViews.ProductRow changeProduct(String slug, AdminRequests.ProductChange body) {
        Product p = products.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        p.updateFromAdmin(body.priceBrl(), body.priceEur(), body.active(), body.favorite());
        return AdminViews.ProductRow.of(p);
    }

    // ---------- Mensagens do Fale conosco

    @Transactional(readOnly = true)
    public List<AdminViews.MessageRow> messages() {
        return messages.findTop200ByOrderByCreatedAtDesc().stream().map(AdminViews.MessageRow::of).toList();
    }

    @Transactional
    public AdminViews.MessageRow markAnswered(Long id, boolean answered) {
        ContactMessage m = messages.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        m.setAnswered(answered);
        return AdminViews.MessageRow.of(m);
    }
}
