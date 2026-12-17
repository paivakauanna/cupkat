package app.cupkat.backend.pedido;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import app.cupkat.backend.sacola.CartRequest;

// O que a página de checkout manda. As anotações conferem os dados antes de tudo:
// se algo estiver errado, o Spring já devolve 400 (Bad Request) sozinho.
public record CheckoutRequest(
        String lang,
        String coupon,
        @NotEmpty List<CartRequest.Item> items,
        @NotNull @Valid Customer customer,
        @NotBlank @Pattern(regexp = "pickup|delivery") String fulfillment,
        @Valid Address address,
        @NotBlank @Pattern(regexp = "asap|([01]\\d|2[0-3]):[0-5]\\d") String timeSlot) {

    public record Customer(
            @NotBlank @Size(max = 80) String name,
            @NotBlank @Email @Size(max = 120) String email,
            @NotBlank @Pattern(regexp = "[+0-9 ()-]{8,30}") String phone,
            Boolean smsOptIn) {
    }

    // Só obrigatório na entrega (o serviço confere isso)
    public record Address(
            @Size(max = 12) String postcode,
            @Size(max = 120) String street,
            @Size(max = 80) String complement,
            @Size(max = 80) String city) {
    }

    public boolean isDelivery() {
        return "delivery".equals(fulfillment);
    }
}
