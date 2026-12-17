package app.cupkat.backend.cardapio;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class LanguageTest {

    @Test
    void entendeOsCodigosDeIdioma() {
        assertThat(Language.from("pt")).isEqualTo(Language.PT);
        assertThat(Language.from("EN")).isEqualTo(Language.EN);
        assertThat(Language.from("es-ES")).isEqualTo(Language.ES);
        assertThat(Language.from("nl")).isEqualTo(Language.NL);
    }

    @Test
    void idiomaDesconhecidoViraPortugues() {
        assertThat(Language.from("fr")).isEqualTo(Language.PT);
        assertThat(Language.from(null)).isEqualTo(Language.PT);
    }

    @Test
    void portuguesUsaReaisEOsOutrosEuros() {
        assertThat(Language.PT.currency()).isEqualTo("BRL");
        assertThat(Language.NL.currency()).isEqualTo("EUR");
    }
}
