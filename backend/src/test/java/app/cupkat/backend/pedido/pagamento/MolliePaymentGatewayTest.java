package app.cupkat.backend.pedido.pagamento;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class MolliePaymentGatewayTest {

    @Test
    void traduzOStatusDaMollie() {
        assertThat(MolliePaymentGateway.toOrderStatus("paid")).isEqualTo("paid");
        assertThat(MolliePaymentGateway.toOrderStatus("open")).isEqualTo("pending");
        assertThat(MolliePaymentGateway.toOrderStatus("canceled")).isEqualTo("canceled");
        assertThat(MolliePaymentGateway.toOrderStatus("expired")).isEqualTo("expired");
        assertThat(MolliePaymentGateway.toOrderStatus("failed")).isEqualTo("failed");
    }

    @Test
    void usaOIdiomaDoPedidoNaPaginaDaMollie() {
        assertThat(MolliePaymentGateway.locale("nl")).isEqualTo("nl_NL");
        assertThat(MolliePaymentGateway.locale("pt")).isEqualTo("pt_PT");
    }
}
