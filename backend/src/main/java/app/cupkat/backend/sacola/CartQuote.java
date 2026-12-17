package app.cupkat.backend.sacola;

import java.math.BigDecimal;
import java.util.List;

// A sacola calculada pelo servidor: nomes no idioma pedido, preços e total.
// O preço sempre é calculado aqui, nunca confiamos no preço que vem do navegador.
public record CartQuote(
        String currency,
        List<Line> lines,
        int itemCount,
        BigDecimal subtotal,
        String coupon,
        boolean couponValid,
        BigDecimal discount,
        BigDecimal total) {

    // Uma linha da sacola. "index" é a posição do item no pedido que o site mandou.
    public record Line(
            int index,
            String slug,
            String name,
            String image,
            List<String> options,
            BigDecimal unitPrice,
            int quantity,
            BigDecimal lineTotal) {
    }
}
