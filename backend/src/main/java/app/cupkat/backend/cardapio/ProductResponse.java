package app.cupkat.backend.cardapio;

import java.math.BigDecimal;

// O que o frontend recebe de cada produto (o JSON), já no idioma pedido
public record ProductResponse(
        String slug,
        String name,
        String description,
        String category,
        BigDecimal price,
        String currency,
        String diet,
        boolean favorite,
        String image) {

    public static ProductResponse of(Product product, Language language) {
        return new ProductResponse(
                product.getSlug(),
                product.getName(),
                product.descriptionIn(language),
                product.getCategory().getSlug(),
                product.priceIn(language),
                language.currency(),
                product.getDiet(),
                product.isFavorite(),
                product.getImage());
    }
}
