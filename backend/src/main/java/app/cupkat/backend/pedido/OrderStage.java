package app.cupkat.backend.pedido;

import java.util.List;

// As etapas do preparo, na ordem. Só a loja muda (pelo painel admin).
public final class OrderStage {
    public static final String NEW = "new";             // pago, esperando a cozinha
    public static final String PREPARING = "preparing"; // na bancada
    public static final String READY = "ready";         // pronto para retirar / saiu para entrega
    public static final String DONE = "done";           // retirado ou entregue

    public static final List<String> ALL = List.of(NEW, PREPARING, READY, DONE);

    private OrderStage() {
    }

    // A próxima etapa (ou null, se já acabou)
    public static String next(String stage) {
        if (stage == null) {
            return null; // ainda não foi pago
        }
        int i = ALL.indexOf(stage);
        return i < 0 || i == ALL.size() - 1 ? null : ALL.get(i + 1);
    }
}
