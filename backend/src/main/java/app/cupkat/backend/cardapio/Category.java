package app.cupkat.backend.cardapio;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// Uma categoria do cardápio (cafés, gelados...). O nome que aparece na tela
// fica no frontend, traduzido; aqui guardamos só o "slug" e a ordem.
@Entity
@Table(name = "category")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String slug;

    private int position;

    protected Category() {
        // exigido pelo JPA
    }

    public Long getId() {
        return id;
    }

    public String getSlug() {
        return slug;
    }

    public int getPosition() {
        return position;
    }
}
