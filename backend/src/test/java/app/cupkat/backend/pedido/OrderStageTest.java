package app.cupkat.backend.pedido;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;

class OrderStageTest {

    @Test
    void segueAOrdemDoPreparo() {
        assertEquals(OrderStage.PREPARING, OrderStage.next(OrderStage.NEW));
        assertEquals(OrderStage.READY, OrderStage.next(OrderStage.PREPARING));
        assertEquals(OrderStage.DONE, OrderStage.next(OrderStage.READY));
        assertNull(OrderStage.next(OrderStage.DONE));
        assertNull(OrderStage.next(null)); // ainda não foi pago
    }

    @Test
    void pedidoPagoEntraNaFila() {
        Order order = new Order("CK-TESTE1", "pt", "BRL");
        assertNull(order.getStage());
        order.changeStatus(OrderStatus.PAID);
        assertEquals(OrderStage.NEW, order.getStage());
    }
}
