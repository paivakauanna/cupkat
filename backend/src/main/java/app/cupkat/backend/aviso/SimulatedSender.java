package app.cupkat.backend.aviso;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

// Sem a chave da Bird: nada sai de verdade, a mensagem aparece no log do backend
// (docker compose logs backend). Dá para testar tudo, inclusive o link de "esqueci minha senha".
public class SimulatedSender implements MessageSender {

    private static final Logger log = LoggerFactory.getLogger(SimulatedSender.class);

    @Override
    public String provider() {
        return "simulated";
    }

    @Override
    public void email(String to, String subject, String html, String text) {
        log.info("""

                ---------- E-MAIL (simulado) ----------
                Para: {}
                Assunto: {}

                {}
                ---------------------------------------""", to, subject, text);
    }

    @Override
    public void sms(String to, String text) {
        log.info("SMS (simulado) para {}: {}", to, text);
    }
}
