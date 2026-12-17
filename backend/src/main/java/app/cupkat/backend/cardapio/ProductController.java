package app.cupkat.backend.cardapio;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

// Os endereços do cardápio:
//   GET /api/products?lang=pt          → todos os produtos
//   GET /api/products/latte-ronron?lang=en → um produto, com todos os detalhes
@RestController
@RequestMapping("/api/products")
@Transactional(readOnly = true)
public class ProductController {

    private final ProductRepository products;

    public ProductController(ProductRepository products) {
        this.products = products;
    }

    @GetMapping
    public List<ProductResponse> list(@RequestParam(defaultValue = "pt") String lang) {
        Language language = Language.from(lang);
        return products.findMenu().stream()
                .map(product -> ProductResponse.of(product, language))
                .toList();
    }

    @GetMapping("/{slug}")
    public ProductDetailResponse get(@PathVariable String slug, @RequestParam(defaultValue = "pt") String lang) {
        return products.findActiveBySlug(slug)
                .map(product -> ProductDetailResponse.of(product, Language.from(lang)))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado"));
    }
}
