package app.cupkat.backend.cardapio;

import java.util.Locale;

// Os idiomas do site. "from" aceita "pt", "EN", "es-ES"... e cai no português se não conhecer.
public enum Language {
    PT, EN, ES, NL;

    public static Language from(String code) {
        if (code == null || code.length() < 2) {
            return PT;
        }
        String prefix = code.substring(0, 2).toUpperCase(Locale.ROOT);
        for (Language language : values()) {
            if (language.name().equals(prefix)) {
                return language;
            }
        }
        return PT;
    }

    // Moeda usada em cada idioma
    public String currency() {
        return this == PT ? "BRL" : "EUR";
    }
}
