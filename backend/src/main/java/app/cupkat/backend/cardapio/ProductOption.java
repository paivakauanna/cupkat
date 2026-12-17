package app.cupkat.backend.cardapio;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// Uma opção que o cliente pode escolher: um tamanho, um leite ou um extra (tabela "product_option")
@Entity
@Table(name = "product_option")
public class ProductOption {

    @Id
    private Long id;

    private String code;

    // size, milk ou extra
    private String kind;

    @Column(name = "name_pt")
    private String namePt;

    @Column(name = "name_en")
    private String nameEn;

    @Column(name = "name_es")
    private String nameEs;

    @Column(name = "name_nl")
    private String nameNl;

    // Quanto essa opção soma ao preço (pode ser negativo, como o tamanho P)
    @Column(name = "price_brl")
    private BigDecimal priceBrl;

    @Column(name = "price_eur")
    private BigDecimal priceEur;

    private int position;

    protected ProductOption() {
        // exigido pelo JPA
    }

    public String nameIn(Language language) {
        return switch (language) {
            case PT -> namePt;
            case EN -> nameEn;
            case ES -> nameEs;
            case NL -> nameNl;
        };
    }

    public BigDecimal priceIn(Language language) {
        return language == Language.PT ? priceBrl : priceEur;
    }

    public String getCode() {
        return code;
    }

    public String getKind() {
        return kind;
    }

    public int getPosition() {
        return position;
    }
}
