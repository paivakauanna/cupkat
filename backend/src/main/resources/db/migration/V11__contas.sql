-- Contas de cliente. A senha nunca é guardada: só o "hash" (BCrypt), que não dá para desfazer.
CREATE TABLE customer (
    id                BIGSERIAL PRIMARY KEY,
    name              VARCHAR(80)  NOT NULL,
    email             VARCHAR(120) NOT NULL UNIQUE,   -- sempre em minúsculas
    phone             VARCHAR(30)  NOT NULL,
    password_hash     VARCHAR(100) NOT NULL,
    -- endereço salvo (um só, usado para preencher o checkout)
    postcode          VARCHAR(12),
    street            VARCHAR(120),
    complement        VARCHAR(80),
    city              VARCHAR(80),
    -- avisos que a pessoa quer receber
    email_updates     BOOLEAN      NOT NULL DEFAULT TRUE,
    sms_updates       BOOLEAN      NOT NULL DEFAULT FALSE,
    marketing         BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Pedido feito com a conta logada (pedido sem conta continua com customer_id vazio)
ALTER TABLE orders ADD COLUMN customer_id BIGINT REFERENCES customer(id);
CREATE INDEX orders_customer_idx ON orders(customer_id);

-- Códigos das opções, para o botão "Pedir de novo" montar a sacola igualzinha
ALTER TABLE order_item ADD COLUMN option_codes VARCHAR(200) NOT NULL DEFAULT '';
