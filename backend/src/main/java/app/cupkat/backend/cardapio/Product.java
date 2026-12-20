package app.cupkat.backend.cardapio;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

// Um produto do cardápio, do jeito que está guardado no banco (tabela "product")
@Entity
@Table(name = "product")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String slug;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id")
    private Category category;

    private String name;

    @Column(name = "description_pt")
    private String descriptionPt;

    @Column(name = "description_en")
    private String descriptionEn;

    @Column(name = "description_es")
    private String descriptionEs;

    @Column(name = "description_nl")
    private String descriptionNl;

    @Column(name = "price_brl")
    private BigDecimal priceBrl;

    @Column(name = "price_eur")
    private BigDecimal priceEur;

    private String diet;

    private boolean favorite;

    private String image;

    private int position;

    private boolean active;

    // ----- Detalhes (aparecem na página do produto) -----

    @Column(name = "ingredients_pt")
    private String ingredientsPt;

    @Column(name = "ingredients_en")
    private String ingredientsEn;

    @Column(name = "ingredients_es")
    private String ingredientsEs;

    @Column(name = "ingredients_nl")
    private String ingredientsNl;

    // Códigos separados por vírgula, ex.: "gluten,milk,egg"
    private String allergens;

    @Column(name = "caffeine_mg")
    private int caffeineMg;

    // hot, cold ou room (temperatura ambiente)
    private String serving;

    @Column(name = "temperature_c")
    private Integer temperatureC;

    @Column(name = "prep_minutes")
    private int prepMinutes;

    private String portion;

    private Integer kcal;

    @Column(name = "carbs_g")
    private BigDecimal carbsG;

    @Column(name = "sugars_g")
    private BigDecimal sugarsG;

    @Column(name = "protein_g")
    private BigDecimal proteinG;

    @Column(name = "fat_g")
    private BigDecimal fatG;

    @Column(name = "saturated_fat_g")
    private BigDecimal saturatedFatG;

    @Column(name = "sodium_mg")
    private Integer sodiumMg;

    // Fotos extras, separadas por vírgula: "produtos/latte-ronron-2.jpg,produtos/latte-ronron-3.jpg"
    private String gallery;

    // Tamanhos, leites e extras que este produto aceita
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "product_option_link",
            joinColumns = @JoinColumn(name = "product_id"),
            inverseJoinColumns = @JoinColumn(name = "option_id"))
    @OrderBy("position")
    private List<ProductOption> options = new ArrayList<>();

    protected Product() {
        // exigido pelo JPA
    }

    // Devolve a descrição no idioma pedido
    public String descriptionIn(Language language) {
        return switch (language) {
            case PT -> descriptionPt;
            case EN -> descriptionEn;
            case ES -> descriptionEs;
            case NL -> descriptionNl;
        };
    }

    // No site em português o preço é em reais; nos outros idiomas, em euros
    public BigDecimal priceIn(Language language) {
        return language == Language.PT ? priceBrl : priceEur;
    }

    public String ingredientsIn(Language language) {
        return switch (language) {
            case PT -> ingredientsPt;
            case EN -> ingredientsEn;
            case ES -> ingredientsEs;
            case NL -> ingredientsNl;
        };
    }

    public List<String> allergenList() {
        if (allergens == null || allergens.isBlank()) {
            return List.of();
        }
        return List.of(allergens.split(","));
    }

    public List<String> galleryList() {
        if (gallery == null || gallery.isBlank()) {
            return List.of();
        }
        return List.of(gallery.split(","));
    }

    public int getCaffeineMg() {
        return caffeineMg;
    }

    public String getServing() {
        return serving;
    }

    public Integer getTemperatureC() {
        return temperatureC;
    }

    public int getPrepMinutes() {
        return prepMinutes;
    }

    public String getPortion() {
        return portion;
    }

    public Integer getKcal() {
        return kcal;
    }

    public BigDecimal getCarbsG() {
        return carbsG;
    }

    public BigDecimal getSugarsG() {
        return sugarsG;
    }

    public BigDecimal getProteinG() {
        return proteinG;
    }

    public BigDecimal getFatG() {
        return fatG;
    }

    public BigDecimal getSaturatedFatG() {
        return saturatedFatG;
    }

    public Integer getSodiumMg() {
        return sodiumMg;
    }

    public List<ProductOption> getOptions() {
        return options;
    }

    public Long getId() {
        return id;
    }

    public String getSlug() {
        return slug;
    }

    public Category getCategory() {
        return category;
    }

    public String getName() {
        return name;
    }

    public String getDiet() {
        return diet;
    }

    public boolean isFavorite() {
        return favorite;
    }

    public String getImage() {
        return image;
    }

    public int getPosition() {
        return position;
    }

    public boolean isActive() {
        return active;
    }

    public BigDecimal getPriceBrl() {
        return priceBrl;
    }

    public BigDecimal getPriceEur() {
        return priceEur;
    }

    // Mudanças feitas no painel admin (o que vier vazio continua igual)
    public void updateFromAdmin(BigDecimal priceBrl, BigDecimal priceEur, Boolean active, Boolean favorite) {
        if (priceBrl != null) this.priceBrl = priceBrl;
        if (priceEur != null) this.priceEur = priceEur;
        if (active != null) this.active = active;
        if (favorite != null) this.favorite = favorite;
    }
}
