package app.cupkat.backend.contato;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// Uma mensagem do "Fale conosco"
@Entity
@Table(name = "contact_message")
public class ContactMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    private String subject;
    @Column(name = "order_code")
    private String orderCode;
    private String message;
    private String language;
    @Column(name = "created_at")
    private Instant createdAt;
    private boolean answered;

    protected ContactMessage() {
    }

    public ContactMessage(String name, String email, String subject, String orderCode, String message, String language) {
        this.name = name;
        this.email = email;
        this.subject = subject;
        this.orderCode = orderCode;
        this.message = message;
        this.language = language;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getSubject() { return subject; }
    public String getOrderCode() { return orderCode; }
    public String getMessage() { return message; }
    public String getLanguage() { return language; }
    public Instant getCreatedAt() { return createdAt; }
    public boolean isAnswered() { return answered; }

    public void setAnswered(boolean answered) {
        this.answered = answered;
    }
}
