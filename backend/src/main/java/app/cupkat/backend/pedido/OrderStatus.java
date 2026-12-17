package app.cupkat.backend.pedido;

// Os status possíveis de um pedido
public final class OrderStatus {
    public static final String PENDING = "pending";   // esperando o pagamento
    public static final String PAID = "paid";
    public static final String FAILED = "failed";
    public static final String CANCELED = "canceled"; // o cliente desistiu na página de pagamento
    public static final String EXPIRED = "expired";   // ficou tempo demais sem pagar

    private OrderStatus() {
    }
}
