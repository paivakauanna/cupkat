package app.cupkat.backend.conta;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Os formulários da conta, com as regras de cada campo
// Os campos sim/não são "Boolean": se o site não mandar, vale como "não"
public final class AccountRequests {

    private AccountRequests() {
    }

    public record Register(
            @NotBlank @Size(max = 80) String name,
            @NotBlank @Email @Size(max = 120) String email,
            @NotBlank @Pattern(regexp = "[+0-9 ()-]{8,30}") String phone,
            // Mínimo de 8 caracteres, com pelo menos um número
            @NotBlank @Size(min = 8, max = 72) @Pattern(regexp = ".*\\d.*") String password,
            @NotNull @AssertTrue Boolean acceptTerms,
            Boolean marketing) {
    }

    public record Login(@NotBlank String email, @NotBlank String password, Boolean remember) {
    }

    public record Profile(
            @NotBlank @Size(max = 80) String name,
            @NotBlank @Pattern(regexp = "[+0-9 ()-]{8,30}") String phone) {
    }

    public record Address(
            @Size(max = 12) String postcode,
            @Size(max = 120) String street,
            @Size(max = 80) String complement,
            @Size(max = 80) String city) {
    }

    public record Notifications(Boolean emailUpdates, Boolean smsUpdates, Boolean marketing) {
    }

    // "Esqueci minha senha"
    public record Forgot(@NotBlank @Email @Size(max = 120) String email, String lang) {
    }

    // Senha nova: mesmas regras do cadastro
    public record Reset(@NotBlank @Size(max = 200) String token,
            @NotBlank @Size(min = 8, max = 72) @Pattern(regexp = ".*\\d.*") String password) {
    }
}
