package app.cupkat.backend.sacola;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;

class CouponsTest {

    @Test
    void miau10DaDezPorCento() {
        assertThat(Coupons.percentOf("MIAU10")).contains(new BigDecimal("10"));
    }

    @Test
    void aceitaLetrasMinusculasEEspacos() {
        assertThat(Coupons.percentOf("  miau10 ")).contains(new BigDecimal("10"));
    }

    @Test
    void cupomDesconhecidoOuVazioNaoDaDesconto() {
        assertThat(Coupons.percentOf("GATO99")).isEmpty();
        assertThat(Coupons.percentOf("")).isEmpty();
        assertThat(Coupons.percentOf(null)).isEmpty();
    }
}
