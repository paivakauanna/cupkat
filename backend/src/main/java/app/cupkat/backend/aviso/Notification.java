package app.cupkat.backend.aviso;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// Um e-mail ou SMS que o sistema mandou. Serve de histórico (aparece no painel admin).
@Entity
@Table(name = "notification")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_id")
    private Long orderId;
    private String kind;
    private String channel;
    private String recipient;
    private String summary;
    private String status;
    @Column(name = "created_at")
    private Instant createdAt;

    protected Notification() {
    }

    public Notification(Long orderId, String kind, String channel, String recipient, String summary, String status) {
        this.orderId = orderId;
        this.kind = kind;
        this.channel = channel;
        this.recipient = recipient;
        this.summary = summary.length() > 200 ? summary.substring(0, 197) + "..." : summary;
        this.status = status;
        this.createdAt = Instant.now();
    }

    public Long getOrderId() { return orderId; }
    public String getKind() { return kind; }
    public String getChannel() { return channel; }
    public String getRecipient() { return recipient; }
    public String getSummary() { return summary; }
    public String getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
}
