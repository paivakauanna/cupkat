package app.cupkat.backend.site;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

// Na nuvem, o backend também entrega o site (Angular) que fica em /static.
// Endereços como /cardapio ou /produto/latte não são arquivos: devolvemos o
// index.html e o Angular mostra a página certa. Em casa (ng serve) isto não é usado.
@Controller
public class SiteController {

    private static final String PAGINA = "(?!api$|actuator$)[\\w-]+";

    // Sem ponto no nome (assim /img/fachada.jpg continua sendo o arquivo de verdade)
    // e nunca /api ou /actuator (um endereço errado da API continua dando 404)
    @GetMapping({ "/", "/{a:" + PAGINA + "}", "/{a:" + PAGINA + "}/{b:[\\w-]+}", "/{a:" + PAGINA + "}/{b:[\\w-]+}/{c:[\\w-]+}" })
    public String site() {
        return "forward:/index.html";
    }
}
