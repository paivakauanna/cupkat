package app.cupkat.backend.pedido;

// "Eventos" do pedido: quem quiser (como os e-mails e SMS) escuta e reage
public final class OrderEvents {

    private OrderEvents() {
    }

    // O pagamento acabou de ser confirmado
    public record Paid(Long orderId) {
    }

    // A loja mudou a etapa do preparo no painel
    public record StageChanged(Long orderId, String stage) {
    }
}
