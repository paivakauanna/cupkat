package app.cupkat.backend.pedido.pagamento;

import app.cupkat.backend.pedido.Order;

// Pagamento de mentirinha: manda o cliente para uma página do próprio site
// com os botões "pagar" e "recusar". O status fica guardado no próprio pedido.
public class SimulatedPaymentGateway implements PaymentGateway {

    private final String publicUrl;

    public SimulatedPaymentGateway(String publicUrl) {
        this.publicUrl = publicUrl;
    }

    @Override
    public String provider() {
        return "simulated";
    }

    @Override
    public Payment create(Order order) {
        return new Payment("sim_" + order.getCode(), publicUrl + "/pagamento-simulado/" + order.getCode());
    }

    @Override
    public String status(Order order) {
        return order.getStatus();
    }
}
