package app.cupkat.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.RememberMeServices;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.authentication.rememberme.TokenBasedRememberMeServices;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, SecurityContextRepository contextRepository,
            RememberMeServices rememberMe) throws Exception {
        http
            // O cookie de sessão é SameSite=Lax (application.yaml): outro site não consegue
            // mandar um POST com ele, que é a proteção que o CSRF daria aqui.
            .csrf(csrf -> csrf.disable())
            .securityContext(sc -> sc.securityContextRepository(contextRepository))
            .rememberMe(r -> r.rememberMeServices(rememberMe))
            .authorizeHttpRequests(auth -> auth
                // A conta do cliente exige login
                .requestMatchers("/api/me/**").authenticated()
                // O painel admin só para a equipe (cliente logado recebe 403)
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                // "/error" liberado para que um 404 da API chegue como 404 (e não 403)
                .requestMatchers("/actuator/health", "/api/**", "/error").permitAll()
                // As páginas do site (quando o backend serve o Angular, na nuvem) são públicas
                .anyRequest().permitAll()
            )
            // Sem login: responde 401 (o site mostra a página "Entrar"), em vez de redirecionar
            .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)));
        return http.build();
    }

    // BCrypt (o "{bcrypt}" fica salvo junto, para dar para trocar de algoritmo no futuro)
    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    AuthenticationManager authenticationManager(UserDetailsService users, PasswordEncoder encoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(users);
        provider.setPasswordEncoder(encoder);
        return new ProviderManager(provider);
    }

    @Bean
    SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    // "Lembrar de mim": um cookie assinado que vale 30 dias
    @Bean
    RememberMeServices rememberMeServices(UserDetailsService users, @Value("${app.remember-me-key}") String key) {
        TokenBasedRememberMeServices services = new TokenBasedRememberMeServices(key, users);
        services.setAlwaysRemember(true); // só é chamado quando a pessoa marca a caixinha
        services.setTokenValiditySeconds(30 * 24 * 60 * 60);
        services.setCookieName("cupkat-lembrar");
        return services;
    }
}
