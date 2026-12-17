package app.cupkat.backend.sacola;

import java.util.List;

// O que o site manda: os itens da sacola (só os códigos), o idioma e o cupom
public record CartRequest(String lang, String coupon, List<Item> items) {

    // Um item: qual produto, quais opções (ex.: ["g", "aveia", "chantilly"]) e quantos
    public record Item(String slug, List<String> options, int quantity) {
    }
}
