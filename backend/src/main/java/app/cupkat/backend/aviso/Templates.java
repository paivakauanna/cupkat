package app.cupkat.backend.aviso;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Locale;
import java.util.Map;

import org.springframework.web.util.HtmlUtils;

import app.cupkat.backend.cardapio.Language;

// Os textos dos e-mails e SMS, nos 4 idiomas do site
final class Templates {

    private Templates() {
    }

    record Texts(String paidSubject, String paidHello, String paidBody, String total, String pickup, String delivery,
            String asap, String follow, String readyPickup, String readyDelivery, String readySubject,
            String resetSubject, String resetBody, String resetButton, String resetIgnore, String signature) {
    }

    private static final Map<Language, Texts> TEXTS = Map.of(
            Language.PT, new Texts(
                    "Recebemos seu pedido {code} 🐾",
                    "Oi, {name}!",
                    "Seu pagamento foi confirmado e o pedido {code} já está na fila da cozinha.",
                    "Total", "Retirada", "Entrega", "o quanto antes",
                    "Acompanhar o pedido",
                    "Cupkat: seu pedido {code} está pronto para retirar! 🐱",
                    "Cupkat: seu pedido {code} saiu para entrega! 🐱",
                    "Seu pedido {code} está pronto",
                    "Redefinir sua senha da Cupkat",
                    "Recebemos um pedido para criar uma senha nova. O link vale por 1 hora.",
                    "Criar senha nova",
                    "Se não foi você, é só ignorar este e-mail: sua senha continua a mesma.",
                    "Com carinho, equipe Cupkat"),
            Language.EN, new Texts(
                    "We got your order {code} 🐾",
                    "Hi, {name}!",
                    "Your payment is confirmed and order {code} is already in the kitchen queue.",
                    "Total", "Pickup", "Delivery", "as soon as possible",
                    "Track your order",
                    "Cupkat: your order {code} is ready for pickup! 🐱",
                    "Cupkat: your order {code} is out for delivery! 🐱",
                    "Your order {code} is ready",
                    "Reset your Cupkat password",
                    "We received a request to create a new password. The link is valid for 1 hour.",
                    "Create a new password",
                    "If it wasn't you, just ignore this email: your password stays the same.",
                    "With love, the Cupkat team"),
            Language.ES, new Texts(
                    "Recibimos tu pedido {code} 🐾",
                    "¡Hola, {name}!",
                    "Tu pago fue confirmado y el pedido {code} ya está en la cola de la cocina.",
                    "Total", "Recogida", "Entrega", "lo antes posible",
                    "Seguir el pedido",
                    "Cupkat: ¡tu pedido {code} está listo para recoger! 🐱",
                    "Cupkat: ¡tu pedido {code} salió para entrega! 🐱",
                    "Tu pedido {code} está listo",
                    "Restablecer tu contraseña de Cupkat",
                    "Recibimos una solicitud para crear una contraseña nueva. El enlace vale por 1 hora.",
                    "Crear contraseña nueva",
                    "Si no fuiste tú, ignora este correo: tu contraseña sigue igual.",
                    "Con cariño, el equipo Cupkat"),
            Language.NL, new Texts(
                    "We hebben je bestelling {code} ontvangen 🐾",
                    "Hoi {name}!",
                    "Je betaling is bevestigd en bestelling {code} staat al in de keukenrij.",
                    "Totaal", "Afhalen", "Bezorging", "zo snel mogelijk",
                    "Bestelling volgen",
                    "Cupkat: je bestelling {code} ligt klaar om af te halen! 🐱",
                    "Cupkat: je bestelling {code} is onderweg! 🐱",
                    "Je bestelling {code} is klaar",
                    "Je Cupkat-wachtwoord opnieuw instellen",
                    "We kregen een verzoek om een nieuw wachtwoord te maken. De link is 1 uur geldig.",
                    "Nieuw wachtwoord maken",
                    "Was jij dit niet? Negeer deze e-mail dan gewoon: je wachtwoord blijft hetzelfde.",
                    "Liefs, het Cupkat-team"));

    static Texts of(String language) {
        return TEXTS.get(Language.from(language));
    }

    static String money(BigDecimal value, String currency) {
        Locale locale = "BRL".equals(currency) ? Locale.of("pt", "BR") : Locale.of("nl", "NL");
        NumberFormat format = NumberFormat.getCurrencyInstance(locale);
        format.setCurrency(java.util.Currency.getInstance(currency));
        return format.format(value);
    }

    static String escape(String s) {
        return HtmlUtils.htmlEscape(s == null ? "" : s);
    }

    // A "moldura" de todos os e-mails: creme e marrom, como o site
    static String layout(String title, String innerHtml, String signature) {
        return """
                <!doctype html>
                <html><body style="margin:0;background:#FFFDF7;font-family:Arial,Helvetica,sans-serif;color:#593B32">
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="background:#FFFDF7">
                <tr><td align="center" style="padding:32px 16px">
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #EFE2D3;border-radius:12px">
                <tr><td style="padding:28px 32px 8px;font-size:30px;font-family:Georgia,serif">Cupkat</td></tr>
                <tr><td style="padding:8px 32px 28px;font-size:15px;line-height:1.6">
                <h1 style="margin:0 0 12px;font-size:20px">%s</h1>
                %s
                <p style="margin:24px 0 0;color:#7A5D52">%s</p>
                </td></tr></table>
                </td></tr></table>
                </body></html>
                """.formatted(escape(title), innerHtml, escape(signature));
    }

    static String button(String href, String label) {
        return "<p style=\"margin:20px 0\"><a href=\"" + escape(href) + "\" style=\"display:inline-block;padding:12px 22px;"
                + "background:#593B32;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:bold\">"
                + escape(label) + "</a></p>";
    }
}
