-- Mensagens do "Fale conosco". A loja lê no painel admin (próxima etapa).
CREATE TABLE contact_message (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(80)   NOT NULL,
    email       VARCHAR(120)  NOT NULL,
    subject     VARCHAR(20)   NOT NULL,   -- order, events, jobs, other
    order_code  VARCHAR(12),
    message     VARCHAR(2000) NOT NULL,
    language    VARCHAR(2)    NOT NULL,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
    answered    BOOLEAN       NOT NULL DEFAULT FALSE
);
