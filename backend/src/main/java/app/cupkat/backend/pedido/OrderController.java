package app.cupkat.backend.pedido;

import java.security.Principal;

import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import app.cupkat.backend.conta.Customer;
import app.cupkat.backend.conta.CustomerRepository;

// Pedidos:
//   POST /api/orders                 → cria o pedido e devolve o link do pagamento
//   GET  /api/orders/{code}          → o pedido e o status do pagamento
//   POST /api/orders/{code}/retry    → novo link de pagamento, se o primeiro falhou
//   POST /api/orders/{code}/simulate → só no pagamento simulado (sem chave da Mollie)
//   POST /api/orders/webhook         → a Mollie avisa que o pagamento mudou
@RestController
@RequestMapping("/api/orders")
@Validated
public class OrderController {

    private final OrderService service;
    private final CustomerRepository customers;

    public OrderController(OrderService service, CustomerRepository customers) {
        this.service = service;
        this.customers = customers;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CheckoutResponse create(@Valid @RequestBody CheckoutRequest request, Principal me) {
        // Logado: o pedido fica guardado em "Meus pedidos"
        Long customerId = me == null ? null
                : customers.findByEmail(me.getName()).map(Customer::getId).orElse(null);
        return service.create(request, customerId);
    }

    @GetMapping("/{code}")
    public OrderView find(@PathVariable String code) {
        return service.find(code);
    }

    @PostMapping("/{code}/retry")
    public CheckoutResponse retry(@PathVariable String code) {
        return service.retry(code);
    }

    @PostMapping("/{code}/simulate")
    public OrderView simulate(@PathVariable String code, @RequestParam boolean approve) {
        return service.simulate(code, approve);
    }

    // A Mollie manda só o id ("id=tr_xxx"); o status de verdade a gente busca na API dela
    @PostMapping("/webhook")
    public void webhook(@RequestParam String id) {
        service.paymentChanged(id);
    }
}
