package app.cupkat.backend.pedido;

// Resposta ao criar o pedido: o código e para onde mandar o cliente pagar
public record CheckoutResponse(String code, String checkoutUrl) {
}
