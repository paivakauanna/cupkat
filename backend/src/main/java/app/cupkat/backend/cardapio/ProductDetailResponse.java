package app.cupkat.backend.cardapio;

import java.math.BigDecimal;
import java.util.List;

// Tudo o que a página de um produto precisa, já no idioma pedido
public record ProductDetailResponse(
        String slug,
        String name,
        String description,
        String category,
        BigDecimal price,
        String currency,
        String diet,
        boolean favorite,
        String image,
        List<String> gallery,
        String ingredients,
        List<String> allergens,
        boolean glutenFree,
        int caffeineMg,
        String serving,
        Integer temperatureC,
        int prepMinutes,
        String portion,
        Nutrition nutrition,
        List<Option> options) {

    public record Nutrition(Integer kcal, BigDecimal carbsG, BigDecimal sugarsG, BigDecimal proteinG,
            BigDecimal fatG, BigDecimal saturatedFatG, Integer sodiumMg) {
    }

    // price aqui é o quanto a opção soma ao preço do produto
    public record Option(String code, String kind, String name, BigDecimal price) {
    }

    public static ProductDetailResponse of(Product p, Language language) {
        List<String> allergens = p.allergenList();
        return new ProductDetailResponse(
                p.getSlug(),
                p.getName(),
                p.descriptionIn(language),
                p.getCategory().getSlug(),
                p.priceIn(language),
                language.currency(),
                p.getDiet(),
                p.isFavorite(),
                p.getImage(),
                p.galleryList(),
                p.ingredientsIn(language),
                allergens,
                !allergens.contains("gluten"),
                p.getCaffeineMg(),
                p.getServing(),
                p.getTemperatureC(),
                p.getPrepMinutes(),
                p.getPortion(),
                new Nutrition(p.getKcal(), p.getCarbsG(), p.getSugarsG(), p.getProteinG(),
                        p.getFatG(), p.getSaturatedFatG(), p.getSodiumMg()),
                p.getOptions().stream()
                        .map(o -> new Option(o.getCode(), o.getKind(), o.nameIn(language), o.priceIn(language)))
                        .toList());
    }
}
