package app.cupkat.backend.aviso;

// Quem entrega os e-mails e SMS: a Bird, ou o simulado (sem chave, só escreve no log)
public interface MessageSender {

    // "bird" ou "simulated"
    String provider();

    void email(String to, String subject, String html, String text);

    void sms(String to, String text);
}
