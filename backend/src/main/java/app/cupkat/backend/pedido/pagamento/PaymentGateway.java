package app.cupkat.backend.pedido.pagamento;

import app.cupkat.backend.pedido.Order;

// Quem cobra o pedido. Hoje existem dois: a Mollie (de verdade, em modo teste)
// e um simulado, usado enquanto não há chave da Mollie no .env.
public interface PaymentGateway {

    // "mollie" ou "simulated"
    String provider();

    // Cria o pagamento e devolve o id e a página onde o cliente paga
    Payment create(Order order);

    // Status atual do pagamento, já traduzido para o status do pedido
    String status(Order order);

    record Payment(String id, String checkoutUrl) {
    }
}
