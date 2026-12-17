package app.cupkat.backend.sacola;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import app.cupkat.backend.cardapio.Language;
import app.cupkat.backend.cardapio.Product;
import app.cupkat.backend.cardapio.ProductOption;
import app.cupkat.backend.cardapio.ProductRepository;

@Service
@Transactional(readOnly = true)
public class CartService {

    static final int MAX_QUANTITY = 20;

    private final ProductRepository products;

    public CartService(ProductRepository products) {
        this.products = products;
    }

    public CartQuote quote(CartRequest request) {
        Language language = Language.from(request.lang());
        List<CartRequest.Item> items = request.items() == null ? List.of() : request.items();

        List<CartQuote.Line> lines = new ArrayList<>();
        for (int i = 0; i < items.size(); i++) {
            CartRequest.Item item = items.get(i);
            final int index = i;
            // Produto que não existe mais (ou opção inválida) simplesmente fica de fora
            products.findActiveBySlug(item.slug())
                    .flatMap(product -> line(index, product, item, language))
                    .ifPresent(lines::add);
        }

        BigDecimal subtotal = lines.stream()
                .map(CartQuote.Line::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        int itemCount = lines.stream().mapToInt(CartQuote.Line::quantity).sum();

        String coupon = request.coupon() == null || request.coupon().isBlank()
                ? null
                : request.coupon().trim().toUpperCase(Locale.ROOT);
        Optional<BigDecimal> percent = Coupons.percentOf(coupon);
        BigDecimal discount = percent
                .map(p -> subtotal.multiply(p).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP))
                .orElse(BigDecimal.ZERO.setScale(2));

        return new CartQuote(
                language.currency(),
                lines,
                itemCount,
                subtotal.setScale(2),
                coupon,
                percent.isPresent(),
                discount,
                subtotal.subtract(discount).setScale(2));
    }

    // Monta uma linha, conferindo se as opções pedidas existem para esse produto
    private Optional<CartQuote.Line> line(int index, Product product, CartRequest.Item item, Language language) {
        List<String> codes = item.options() == null ? List.of() : item.options();
        List<ProductOption> chosen = product.getOptions().stream()
                .filter(option -> codes.contains(option.getCode()))
                .toList();

        // Uma opção que o produto não aceita, ou dois tamanhos / dois leites, invalida o item
        boolean allKnown = chosen.size() == Set.copyOf(codes).size();
        long sizes = chosen.stream().filter(o -> o.getKind().equals("size")).count();
        long milks = chosen.stream().filter(o -> o.getKind().equals("milk")).count();
        if (!allKnown || sizes > 1 || milks > 1) {
            return Optional.empty();
        }

        int quantity = Math.max(1, Math.min(MAX_QUANTITY, item.quantity()));
        BigDecimal unit = chosen.stream()
                .map(option -> option.priceIn(language))
                .reduce(product.priceIn(language), BigDecimal::add)
                .setScale(2);

        return Optional.of(new CartQuote.Line(
                index,
                product.getSlug(),
                product.getName(),
                product.getImage(),
                chosen.stream().map(option -> option.nameIn(language)).toList(),
                unit,
                quantity,
                unit.multiply(BigDecimal.valueOf(quantity)).setScale(2)));
    }
}
