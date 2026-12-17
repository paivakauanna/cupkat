package app.cupkat.backend.sacola;

import java.math.BigDecimal;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

// Os cupons da casa e o desconto de cada um (em %)
final class Coupons {

    private static final Map<String, BigDecimal> PERCENT = Map.of(
            "MIAU10", new BigDecimal("10"));

    private Coupons() {
    }

    static Optional<BigDecimal> percentOf(String code) {
        if (code == null || code.isBlank()) {
            return Optional.empty();
        }
        return Optional.ofNullable(PERCENT.get(code.trim().toUpperCase(Locale.ROOT)));
    }
}
