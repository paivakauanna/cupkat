package app.cupkat.backend.pedido;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

// Um pedido (tabela "orders": "order" é palavra reservada do SQL)
@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String code;
    private String status;
    private String language;
    private String currency;

    @Column(name = "customer_name")
    private String customerName;
    private String email;
    private String phone;
    @Column(name = "sms_opt_in")
    private boolean smsOptIn;

    private String fulfillment;
    private String postcode;
    private String street;
    private String complement;
    private String city;
    @Column(name = "time_slot")
    private String timeSlot;

    private BigDecimal subtotal;
    private BigDecimal discount;
    @Column(name = "delivery_fee")
    private BigDecimal deliveryFee;
    private BigDecimal total;
    private String coupon;

    @Column(name = "payment_provider")
    private String paymentProvider;
    @Column(name = "payment_id")
    private String paymentId;

    // Conta que fez o pedido (vazio quando o pedido foi feito sem conta)
    @Column(name = "customer_id")
    private Long customerId;

    @Column(name = "created_at")
    private Instant createdAt;
    @Column(name = "paid_at")
    private Instant paidAt;

    // Preparo (só depois de pago): new, preparing, ready, done
    private String stage;
    @Column(name = "stage_changed_at")
    private Instant stageChangedAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    private List<OrderItem> items = new ArrayList<>();

    protected Order() {
    }

    public Order(String code, String language, String currency) {
        this.code = code;
        this.language = language;
        this.currency = currency;
        this.status = OrderStatus.PENDING;
        this.createdAt = Instant.now();
    }

    public void addItem(OrderItem item) {
        item.setOrder(this);
        items.add(item);
    }

    // Muda o status; quando vira "pago", guarda a hora
    public void changeStatus(String newStatus) {
        if (OrderStatus.PAID.equals(newStatus) && paidAt == null) {
            paidAt = Instant.now();
            changeStage(OrderStage.NEW); // entra na fila da cozinha
        }
        this.status = newStatus;
    }

    public void changeStage(String newStage) {
        this.stage = newStage;
        this.stageChangedAt = Instant.now();
    }

    public boolean isPending() {
        return OrderStatus.PENDING.equals(status);
    }

    public void setCustomer(String name, String email, String phone, boolean smsOptIn) {
        this.customerName = name;
        this.email = email;
        this.phone = phone;
        this.smsOptIn = smsOptIn;
    }

    public void setDelivery(String fulfillment, String postcode, String street, String complement, String city, String timeSlot) {
        this.fulfillment = fulfillment;
        this.postcode = postcode;
        this.street = street;
        this.complement = complement;
        this.city = city;
        this.timeSlot = timeSlot;
    }

    public void setAmounts(BigDecimal subtotal, BigDecimal discount, BigDecimal deliveryFee, BigDecimal total, String coupon) {
        this.subtotal = subtotal;
        this.discount = discount;
        this.deliveryFee = deliveryFee;
        this.total = total;
        this.coupon = coupon;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public void setPayment(String provider, String paymentId) {
        this.paymentProvider = provider;
        this.paymentId = paymentId;
    }

    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getStatus() { return status; }
    public String getLanguage() { return language; }
    public String getCurrency() { return currency; }
    public String getCustomerName() { return customerName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public boolean isSmsOptIn() { return smsOptIn; }
    public String getFulfillment() { return fulfillment; }
    public String getPostcode() { return postcode; }
    public String getStreet() { return street; }
    public String getComplement() { return complement; }
    public String getCity() { return city; }
    public String getTimeSlot() { return timeSlot; }
    public BigDecimal getSubtotal() { return subtotal; }
    public BigDecimal getDiscount() { return discount; }
    public BigDecimal getDeliveryFee() { return deliveryFee; }
    public BigDecimal getTotal() { return total; }
    public String getCoupon() { return coupon; }
    public String getPaymentProvider() { return paymentProvider; }
    public String getPaymentId() { return paymentId; }
    public Long getCustomerId() { return customerId; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getPaidAt() { return paidAt; }
    public String getStage() { return stage; }
    public Instant getStageChangedAt() { return stageChangedAt; }
    public List<OrderItem> getItems() { return items; }
}
