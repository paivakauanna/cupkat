package app.cupkat.backend.conta;

// A conta do jeito que o site vê (sem a senha, claro)
public record AccountView(
        String name,
        String email,
        String phone,
        Address address,
        boolean emailUpdates,
        boolean smsUpdates,
        boolean marketing,
        int stamps, // carimbos do Cartão Ronron (0 a 9)
        boolean admin) { // mostra o link do painel admin

    public record Address(String postcode, String street, String complement, String city) {
    }

    static AccountView of(Customer c, int stamps) {
        Address address = c.getStreet() == null ? null
                : new Address(c.getPostcode(), c.getStreet(), c.getComplement(), c.getCity());
        return new AccountView(c.getName(), c.getEmail(), c.getPhone(), address,
                c.isEmailUpdates(), c.isSmsUpdates(), c.isMarketing(), stamps, c.isAdmin());
    }
}
