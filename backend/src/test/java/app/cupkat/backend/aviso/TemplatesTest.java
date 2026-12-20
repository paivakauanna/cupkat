package app.cupkat.backend.aviso;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;

class TemplatesTest {

    @Test
    void montaOEmailComOsTextosDoIdioma() {
        String html = Templates.layout("Oi, <Ana>!", "<p>corpo</p>", Templates.of("nl").signature());
        assertTrue(html.contains("Oi, &lt;Ana&gt;!")); // o nome é "escapado"
        assertTrue(html.contains("Liefs, het Cupkat-team"));
        assertTrue(html.contains("width=\"100%\""));
    }

    @Test
    void formataODinheiroDeCadaMoeda() {
        assertTrue(Templates.money(new BigDecimal("24.50"), "BRL").contains("24,50"));
        assertTrue(Templates.money(new BigDecimal("4.20"), "EUR").contains("4,20"));
    }

    @Test
    void escolheARegiaoDaBirdPelaChave() {
        assertEquals("https://eu1.platform.bird.com", BirdSender.baseUrl("bk_eu1_abc"));
        assertEquals("https://us1.platform.bird.com", BirdSender.baseUrl("bk_us1_abc"));
    }
}
