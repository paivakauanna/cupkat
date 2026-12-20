package app.cupkat.backend.cardapio;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

// O Spring cria sozinho a implementação: a gente só descreve as consultas
public interface ProductRepository extends JpaRepository<Product, Long> {

    // Todos os produtos ativos, na ordem do cardápio (categoria e depois produto).
    // O "join fetch" já traz a categoria junto, numa consulta só.
    @Query("""
            select p from Product p
            join fetch p.category c
            where p.active = true
            order by c.position, p.position
            """)
    List<Product> findMenu();

    @Query("""
            select p from Product p
            join fetch p.category
            where p.slug = :slug and p.active = true
            """)
    Optional<Product> findActiveBySlug(String slug);

    // Para o painel admin: todos, inclusive os pausados
    @Query("""
            select p from Product p
            join fetch p.category c
            order by c.position, p.position
            """)
    List<Product> findAllForAdmin();

    Optional<Product> findBySlug(String slug);
}
