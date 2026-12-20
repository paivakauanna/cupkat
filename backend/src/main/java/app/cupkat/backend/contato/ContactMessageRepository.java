package app.cupkat.backend.contato;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {

    List<ContactMessage> findTop200ByOrderByCreatedAtDesc();

    long countByAnsweredFalse();
}
