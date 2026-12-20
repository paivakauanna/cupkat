package app.cupkat.backend.conta;

import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.RememberMeServices;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

// Criar conta e entrar. Sair é POST /api/auth/logout (o Spring Security cuida).
// A sessão fica num cookie HttpOnly: o JavaScript do site não consegue ler.
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final CustomerRepository customers;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authManager;
    private final SecurityContextRepository contextRepository;
    private final RememberMeServices rememberMe;
    private final AccountService accounts;
    private final PasswordResetService passwordResets;

    public AuthController(CustomerRepository customers, PasswordEncoder encoder, AuthenticationManager authManager,
            SecurityContextRepository contextRepository, RememberMeServices rememberMe, AccountService accounts,
            PasswordResetService passwordResets) {
        this.customers = customers;
        this.encoder = encoder;
        this.authManager = authManager;
        this.contextRepository = contextRepository;
        this.rememberMe = rememberMe;
        this.accounts = accounts;
        this.passwordResets = passwordResets;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AccountView register(@Valid @RequestBody AccountRequests.Register body,
            HttpServletRequest request, HttpServletResponse response) {
        String email = body.email().trim().toLowerCase(Locale.ROOT);
        if (customers.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "email in use");
        }
        customers.save(new Customer(body.name().trim(), email, body.phone().trim(),
                encoder.encode(body.password()), Boolean.TRUE.equals(body.marketing())));
        signIn(email, body.password(), false, request, response);
        return accounts.view(email);
    }

    @PostMapping("/login")
    public AccountView login(@Valid @RequestBody AccountRequests.Login body,
            HttpServletRequest request, HttpServletResponse response) {
        String email = body.email().trim().toLowerCase(Locale.ROOT);
        signIn(email, body.password(), Boolean.TRUE.equals(body.remember()), request, response);
        return accounts.view(email);
    }

    // Sempre responde 204, exista a conta ou não
    @PostMapping("/forgot")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void forgot(@Valid @RequestBody AccountRequests.Forgot body) {
        passwordResets.request(body.email(), body.lang());
    }

    @PostMapping("/reset")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reset(@Valid @RequestBody AccountRequests.Reset body) {
        passwordResets.reset(body.token(), body.password());
    }

    private void signIn(String email, String password, boolean remember,
            HttpServletRequest request, HttpServletResponse response) {
        Authentication auth;
        try {
            auth = authManager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(email, password));
        } catch (AuthenticationException e) {
            // Mesma resposta para "e-mail não existe" e "senha errada": não entrega quem tem conta
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid credentials");
        }
        // Troca o id da sessão ao entrar (protege contra "session fixation")
        request.getSession(true);
        request.changeSessionId();

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, request, response);
        if (remember) {
            rememberMe.loginSuccess(request, response, auth); // cookie de 30 dias
        }
    }
}
