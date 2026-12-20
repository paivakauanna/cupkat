package app.cupkat.backend.aviso;

import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import app.cupkat.backend.conta.PasswordResetRequested;
import app.cupkat.backend.pedido.Order;
import app.cupkat.backend.pedido.OrderEvents;
import app.cupkat.backend.pedido.OrderRepository;
import app.cupkat.backend.pedido.OrderStage;

// Monta e manda os e-mails e SMS. Escuta os "eventos" do sistema (pedido pago, pedido pronto,
// esqueci a senha) e só age depois que o banco salvou (AFTER_COMMIT).
// Se a Bird falhar, o pedido não é afetado: fica registrado como "failed".
@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final MessageSender sender;
    private final NotificationRepository notifications;
    private final OrderRepository orders;
    private final String publicUrl;

    public NotificationService(MessageSender sender, NotificationRepository notifications, OrderRepository orders,
            @Value("${app.public-url}") String publicUrl) {
        this.sender = sender;
        this.notifications = notifications;
        this.orders = orders;
        this.publicUrl = publicUrl.replaceAll("/+$", "");
    }

    // Pedido pago: e-mail de confirmação com os itens
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void onPaid(OrderEvents.Paid event) {
        orders.findById(event.orderId()).ifPresent(order -> {
            Templates.Texts t = Templates.of(order.getLanguage());
            String code = order.getCode();
            String subject = t.paidSubject().replace("{code}", code);
            String link = publicUrl + "/pedido/" + code;
            String when = order.getTimeSlot() == null || "asap".equals(order.getTimeSlot()) ? t.asap() : order.getTimeSlot();
            String how = ("delivery".equals(order.getFulfillment()) ? t.delivery() : t.pickup()) + ": " + when;
            String total = Templates.money(order.getTotal(), order.getCurrency());

            String itemsText = order.getItems().stream()
                    .map(i -> i.getQuantity() + "× " + i.getName() + " — " + Templates.money(i.getLineTotal(), order.getCurrency()))
                    .collect(Collectors.joining("\n"));
            String itemsHtml = order.getItems().stream()
                    .map(i -> "<tr><td style=\"padding:4px 0\">" + i.getQuantity() + "× " + Templates.escape(i.getName())
                            + "</td><td align=\"right\">" + Templates.money(i.getLineTotal(), order.getCurrency()) + "</td></tr>")
                    .collect(Collectors.joining());

            String hello = t.paidHello().replace("{name}", firstName(order));
            String body = t.paidBody().replace("{code}", code);
            String text = hello + "\n\n" + body + "\n\n" + itemsText + "\n" + t.total() + ": " + total + "\n" + how
                    + "\n\n" + t.follow() + ": " + link + "\n\n" + t.signature();
            String html = Templates.layout(hello,
                    "<p style=\"margin:0 0 16px\">" + Templates.escape(body) + "</p>"
                            + "<table role=\"presentation\" width=\"100%\" style=\"font-size:14px;border-top:1px solid #EFE2D3\">"
                            + itemsHtml
                            + "<tr><td style=\"padding-top:8px;border-top:1px dashed #D9C8B8\"><b>" + t.total() + "</b></td>"
                            + "<td align=\"right\" style=\"padding-top:8px;border-top:1px dashed #D9C8B8\"><b>" + total + "</b></td></tr>"
                            + "</table><p style=\"margin:12px 0 0\">" + Templates.escape(how) + "</p>"
                            + Templates.button(link, t.follow()),
                    t.signature());
            sendEmail(order.getId(), "order_paid", order.getEmail(), subject, html, text);
        });
    }

    // Pedido pronto (ou saiu para entrega): SMS se o cliente aceitou, senão e-mail
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void onStageChanged(OrderEvents.StageChanged event) {
        if (!OrderStage.READY.equals(event.stage())) {
            return;
        }
        orders.findById(event.orderId()).ifPresent(order -> {
            Templates.Texts t = Templates.of(order.getLanguage());
            boolean delivery = "delivery".equals(order.getFulfillment());
            String text = (delivery ? t.readyDelivery() : t.readyPickup()).replace("{code}", order.getCode());
            if (order.isSmsOptIn()) {
                sendSms(order.getId(), "order_ready", phone(order), text);
            } else {
                String link = publicUrl + "/pedido/" + order.getCode();
                String html = Templates.layout(text, Templates.button(link, t.follow()), t.signature());
                sendEmail(order.getId(), "order_ready", order.getEmail(),
                        t.readySubject().replace("{code}", order.getCode()), html, text + "\n\n" + link);
            }
        });
    }

    // Esqueci minha senha: e-mail com o link (o código só existe aqui e no e-mail)
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void onPasswordReset(PasswordResetRequested event) {
        Templates.Texts t = Templates.of(event.language());
        String link = publicUrl + "/redefinir-senha?token=" + event.token();
        String text = t.resetBody() + "\n\n" + link + "\n\n" + t.resetIgnore() + "\n\n" + t.signature();
        String html = Templates.layout(t.resetSubject(),
                "<p style=\"margin:0\">" + Templates.escape(t.resetBody()) + "</p>"
                        + Templates.button(link, t.resetButton())
                        + "<p style=\"margin:0;color:#7A5D52;font-size:13px\">" + Templates.escape(t.resetIgnore()) + "</p>",
                t.signature());
        sendEmail(null, "password_reset", event.email(), t.resetSubject(), html, text);
    }

    private void sendEmail(Long orderId, String kind, String to, String subject, String html, String text) {
        String status = send(() -> sender.email(to, subject, html, text), kind, to);
        notifications.save(new Notification(orderId, kind, "email", to, subject, status));
    }

    private void sendSms(Long orderId, String kind, String to, String text) {
        String status = send(() -> sender.sms(to, text), kind, to);
        notifications.save(new Notification(orderId, kind, "sms", to, text, status));
    }

    private String send(Runnable action, String kind, String to) {
        try {
            action.run();
            return "simulated".equals(sender.provider()) ? "simulated" : "sent";
        } catch (RuntimeException e) {
            log.warn("Não deu para mandar {} para {}: {}", kind, to, e.getMessage());
            return "failed";
        }
    }

    private static String firstName(Order order) {
        return order.getCustomerName().trim().split("\\s+")[0];
    }

    // A Bird quer o telefone no formato internacional (+55..., +31...).
    // Sem o "+", deduzimos o país pela moeda: reais = Brasil, euros = Holanda.
    static String phone(Order order) {
        String digits = order.getPhone().replaceAll("[^0-9+]", "");
        if (digits.startsWith("+")) {
            return digits;
        }
        if (digits.startsWith("00")) {
            return "+" + digits.substring(2);
        }
        String country = "BRL".equals(order.getCurrency()) ? "55" : "31";
        return "+" + country + digits.replaceFirst("^0", "");
    }
}
