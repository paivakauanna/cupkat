package app.cupkat.backend.pedido;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

// Uma linha do pedido, com o nome e o preço como estavam na hora da compra
@Entity
@Table(name = "order_item")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id")
    private Order order;

    private int position;
    private String slug;
    private String name;
    private String image;
    private String options;
    @Column(name = "option_codes")
    private String optionCodes;
    @Column(name = "unit_price")
    private BigDecimal unitPrice;
    private int quantity;
    @Column(name = "line_total")
    private BigDecimal lineTotal;

    protected OrderItem() {
    }

    public OrderItem(int position, String slug, String name, String image, String options, String optionCodes,
            BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {
        this.optionCodes = optionCodes;
        this.position = position;
        this.slug = slug;
        this.name = name;
        this.image = image;
        this.options = options;
        this.unitPrice = unitPrice;
        this.quantity = quantity;
        this.lineTotal = lineTotal;
    }

    void setOrder(Order order) { this.order = order; }

    public String getSlug() { return slug; }
    public String getName() { return name; }
    public String getImage() { return image; }
    public String getOptions() { return options; }
    public String getOptionCodes() { return optionCodes; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public int getQuantity() { return quantity; }
    public BigDecimal getLineTotal() { return lineTotal; }
}
