package app.cupkat.backend.conta;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.Validation;
import jakarta.validation.Validator;

import org.junit.jupiter.api.Test;

class AccountRequestsTest {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    private AccountRequests.Register conta(String senha, Boolean termos) {
        return new AccountRequests.Register("Ana", "ana@example.com", "+55 11 99999-0000", senha, termos, false);
    }

    @Test
    void aceitaSenhaComOitoCaracteresEUmNumero() {
        assertThat(validator.validate(conta("gatinho1", true))).isEmpty();
    }

    @Test
    void recusaSenhaCurtaOuSemNumero() {
        assertThat(validator.validate(conta("gato1", true))).isNotEmpty();
        assertThat(validator.validate(conta("gatinhos", true))).isNotEmpty();
    }

    @Test
    void exigeAceitarOsTermos() {
        assertThat(validator.validate(conta("gatinho1", false))).isNotEmpty();
        assertThat(validator.validate(conta("gatinho1", null))).isNotEmpty();
    }
}
