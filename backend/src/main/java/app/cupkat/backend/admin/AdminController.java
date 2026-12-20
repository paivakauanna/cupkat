package app.cupkat.backend.admin;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

// A API do painel admin. Quem pode entrar está no SecurityConfig (só ROLE_ADMIN).
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService admin;

    public AdminController(AdminService admin) {
        this.admin = admin;
    }

    @GetMapping("/summary")
    public AdminViews.Summary summary() {
        return admin.summary();
    }

    // /api/admin/orders?tab=new&q=ana
    @GetMapping("/orders")
    public AdminViews.OrderList orders(@RequestParam(defaultValue = "new") String tab,
            @RequestParam(required = false) String q) {
        return admin.orders(tab, q);
    }

    @GetMapping("/orders/{code}")
    public AdminViews.OrderDetail order(@PathVariable String code) {
        return admin.order(code);
    }

    @PostMapping("/orders/{code}/stage")
    public AdminViews.OrderDetail changeStage(@PathVariable String code,
            @Valid @RequestBody AdminRequests.StageChange body) {
        return admin.changeStage(code, body.stage());
    }

    @GetMapping("/products")
    public List<AdminViews.ProductRow> products() {
        return admin.products();
    }

    @PatchMapping("/products/{slug}")
    public AdminViews.ProductRow changeProduct(@PathVariable String slug,
            @Valid @RequestBody AdminRequests.ProductChange body) {
        return admin.changeProduct(slug, body);
    }

    @GetMapping("/messages")
    public List<AdminViews.MessageRow> messages() {
        return admin.messages();
    }

    @PostMapping("/messages/{id}/answered")
    public AdminViews.MessageRow markAnswered(@PathVariable Long id,
            @Valid @RequestBody AdminRequests.Answered body) {
        return admin.markAnswered(id, body.answered());
    }
}
