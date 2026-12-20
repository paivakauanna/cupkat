package app.cupkat.backend.conta;

import java.util.Locale;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

// Ensina o Spring Security a achar um cliente pelo e-mail
@Service
public class CustomerUserDetailsService implements UserDetailsService {

    private final CustomerRepository customers;

    public CustomerUserDetailsService(CustomerRepository customers) {
        this.customers = customers;
    }

    @Override
    public UserDetails loadUserByUsername(String email) {
        return customers.findByEmail(email.trim().toLowerCase(Locale.ROOT))
                .map(c -> User.withUsername(c.getEmail()).password(c.getPasswordHash()).roles(c.isAdmin() ? new String[] {"CUSTOMER", "ADMIN"} : new String[] {"CUSTOMER"}).build())
                .orElseThrow(() -> new UsernameNotFoundException("not found"));
    }
}
