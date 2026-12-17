package app.cupkat.backend.conta;

import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import app.cupkat.backend.pedido.OrderRepository;

@Service
public class AccountService {

    private final CustomerRepository customers;
    private final OrderRepository orders;

    public AccountService(CustomerRepository customers, OrderRepository orders) {
        this.customers = customers;
        this.orders = orders;
    }

    public Customer load(String email) {
        return customers.findByEmail(email.toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    @Transactional(readOnly = true)
    public AccountView view(String email) {
        Customer c = load(email);
        // Cartão Ronron: cada café pago vale um carimbo; a cada 10, o próximo é grátis
        int coffees = orders.countPaidCoffees(c.getId());
        return AccountView.of(c, coffees % 10);
    }

    @Transactional
    public AccountView updateProfile(String email, AccountRequests.Profile body) {
        load(email).updateProfile(body.name().trim(), body.phone().trim());
        return view(email);
    }

    @Transactional
    public AccountView updateAddress(String email, AccountRequests.Address body) {
        boolean empty = body.street() == null || body.street().isBlank();
        load(email).updateAddress(
                empty ? null : trim(body.postcode()),
                empty ? null : body.street().trim(),
                empty ? null : trim(body.complement()),
                empty ? null : trim(body.city()));
        return view(email);
    }

    @Transactional
    public AccountView updateNotifications(String email, AccountRequests.Notifications body) {
        load(email).updateNotifications(Boolean.TRUE.equals(body.emailUpdates()),
                Boolean.TRUE.equals(body.smsUpdates()), Boolean.TRUE.equals(body.marketing()));
        return view(email);
    }

    private static String trim(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
