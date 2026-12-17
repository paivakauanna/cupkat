package app.cupkat.backend.contato;

import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import app.cupkat.backend.cardapio.Language;

// POST /api/contact → guarda a mensagem do "Fale conosco"
@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactMessageRepository messages;

    public ContactController(ContactMessageRepository messages) {
        this.messages = messages;
    }

    public record ContactRequest(
            @NotBlank @Size(max = 80) String name,
            @NotBlank @Email @Size(max = 120) String email,
            @NotBlank @Pattern(regexp = "order|events|jobs|other") String subject,
            @Size(max = 12) String orderCode,
            @NotBlank @Size(max = 2000) String message,
            String lang,
            // "Pote de mel" contra robôs: o campo fica escondido, só um robô preenche
            String website) {
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void send(@Valid @RequestBody ContactRequest body) {
        if (body.website() != null && !body.website().isBlank()) {
            return; // finge que deu certo, mas não guarda
        }
        String code = body.orderCode() == null || body.orderCode().isBlank() ? null
                : body.orderCode().trim().replace("#", "").toUpperCase(Locale.ROOT);
        messages.save(new ContactMessage(body.name().trim(), body.email().trim().toLowerCase(Locale.ROOT),
                body.subject(), code, body.message().trim(), Language.from(body.lang()).name().toLowerCase(Locale.ROOT)));
    }
}
