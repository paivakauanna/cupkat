package app.cupkat.backend.pedido;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByCode(String code);

    Optional<Order> findByPaymentId(String paymentId);

    boolean existsByCode(String code);

    // Pedidos de uma conta, do mais novo para o mais antigo
    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    // Quantos cafés (categoria "cafes") a conta já pagou: vira carimbo no Cartão Ronron
    @Query(nativeQuery = true, value = """
            select coalesce(sum(i.quantity), 0)
            from order_item i
            join orders o on o.id = i.order_id
            join product p on p.slug = i.slug
            join category c on c.id = p.category_id
            where o.customer_id = :customerId and o.status = 'paid' and c.slug = 'cafes'
            """)
    int countPaidCoffees(Long customerId);

    // Painel admin: os pedidos mais novos primeiro
    List<Order> findTop300ByOrderByCreatedAtDesc();

    // Pedidos pagos desde uma hora (para os números do dia)
    List<Order> findByPaidAtGreaterThanEqual(java.time.Instant since);
}
