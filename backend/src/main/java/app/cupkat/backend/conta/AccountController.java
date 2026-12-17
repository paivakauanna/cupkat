package app.cupkat.backend.conta;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import app.cupkat.backend.pedido.OrderService;
import app.cupkat.backend.pedido.OrderSummary;
import app.cupkat.backend.pedido.OrderView;

// Tudo aqui exige estar logado (regra no SecurityConfig). "Principal" é quem está logado.
@RestController
@RequestMapping("/api/me")
public class AccountController {

    private final AccountService accounts;
    private final OrderService orders;

    public AccountController(AccountService accounts, OrderService orders) {
        this.accounts = accounts;
        this.orders = orders;
    }

    @GetMapping
    public AccountView me(Principal me) {
        return accounts.view(me.getName());
    }

    @PutMapping("/profile")
    public AccountView profile(Principal me, @Valid @RequestBody AccountRequests.Profile body) {
        return accounts.updateProfile(me.getName(), body);
    }

    @PutMapping("/address")
    public AccountView address(Principal me, @Valid @RequestBody AccountRequests.Address body) {
        return accounts.updateAddress(me.getName(), body);
    }

    @PutMapping("/notifications")
    public AccountView notifications(Principal me, @RequestBody AccountRequests.Notifications body) {
        return accounts.updateNotifications(me.getName(), body);
    }

    @GetMapping("/orders")
    public List<OrderSummary> myOrders(Principal me) {
        return orders.ofCustomer(accounts.load(me.getName()).getId());
    }

    // Detalhe do pedido, só se for desta conta
    @GetMapping("/orders/{code}")
    public OrderView myOrder(Principal me, @PathVariable String code) {
        return orders.findForCustomer(code, accounts.load(me.getName()).getId());
    }
}
