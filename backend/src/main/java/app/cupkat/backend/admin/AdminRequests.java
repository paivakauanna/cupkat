package app.cupkat.backend.admin;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

// O que o painel admin manda para o backend
public final class AdminRequests {

    private AdminRequests() {
    }

    // Mudar a etapa do preparo
    public record StageChange(@NotBlank String stage) {
    }

    // Editar um produto: o que vier vazio (null) continua igual
    public record ProductChange(
            @DecimalMin("0.50") @DecimalMax("999.99") @Digits(integer = 3, fraction = 2) BigDecimal priceBrl,
            @DecimalMin("0.50") @DecimalMax("999.99") @Digits(integer = 3, fraction = 2) BigDecimal priceEur,
            Boolean active,
            Boolean favorite) {
    }

    public record Answered(@NotNull Boolean answered) {
    }
}
