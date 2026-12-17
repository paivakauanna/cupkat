package app.cupkat.backend.sacola;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// POST /api/cart/quote → recebe os itens da sacola e devolve tudo calculado
@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cart;

    public CartController(CartService cart) {
        this.cart = cart;
    }

    @PostMapping("/quote")
    public CartQuote quote(@RequestBody CartRequest request) {
        return cart.quote(request);
    }
}
