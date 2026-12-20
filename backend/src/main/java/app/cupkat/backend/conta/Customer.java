package app.cupkat.backend.conta;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// Uma conta de cliente (tabela "customer")
@Entity
@Table(name = "customer")
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    private String phone;
    @Column(name = "password_hash")
    private String passwordHash;

    private String postcode;
    private String street;
    private String complement;
    private String city;

    @Column(name = "email_updates")
    private boolean emailUpdates = true;
    @Column(name = "sms_updates")
    private boolean smsUpdates;
    private boolean marketing;

    // "customer" ou "admin" (equipe da loja, que entra no painel)
    private String role = "customer";

    @Column(name = "created_at")
    private Instant createdAt;

    protected Customer() {
    }

    public Customer(String name, String email, String phone, String passwordHash, boolean marketing) {
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.passwordHash = passwordHash;
        this.marketing = marketing;
        this.createdAt = Instant.now();
    }

    public void updateProfile(String name, String phone) {
        this.name = name;
        this.phone = phone;
    }

    public void updateAddress(String postcode, String street, String complement, String city) {
        this.postcode = postcode;
        this.street = street;
        this.complement = complement;
        this.city = city;
    }

    public void updateNotifications(boolean emailUpdates, boolean smsUpdates, boolean marketing) {
        this.emailUpdates = emailUpdates;
        this.smsUpdates = smsUpdates;
        this.marketing = marketing;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getPasswordHash() { return passwordHash; }
    public String getPostcode() { return postcode; }
    public String getStreet() { return street; }
    public String getComplement() { return complement; }
    public String getCity() { return city; }
    public boolean isEmailUpdates() { return emailUpdates; }
    public boolean isSmsUpdates() { return smsUpdates; }
    public boolean isMarketing() { return marketing; }

    public void changePassword(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public boolean isAdmin() {
        return "admin".equals(role);
    }

    public void makeAdmin() {
        this.role = "admin";
    }
}
