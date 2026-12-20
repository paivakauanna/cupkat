package app.cupkat.backend.conta;

// Alguém pediu "esqueci minha senha" para uma conta que existe.
// O token vai só no e-mail; no banco fica apenas o hash dele.
public record PasswordResetRequested(String email, String token, String language) {
}
