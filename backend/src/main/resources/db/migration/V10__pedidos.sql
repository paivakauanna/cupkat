-- Pedidos: quem comprou, como quer receber, quanto deu e como está o pagamento.
-- Os preços são guardados como estavam na hora da compra (o cardápio pode mudar depois).
CREATE TABLE orders (
    id              BIGSERIAL PRIMARY KEY,
    code            VARCHAR(12)   NOT NULL UNIQUE,     -- ex.: CK-7KQ2MZ, o que o cliente vê
    status          VARCHAR(12)   NOT NULL,            -- pending, paid, failed, canceled, expired
    language        VARCHAR(2)    NOT NULL,
    currency        VARCHAR(3)    NOT NULL,
    customer_name   VARCHAR(80)   NOT NULL,
    email           VARCHAR(120)  NOT NULL,
    phone           VARCHAR(30)   NOT NULL,
    sms_opt_in      BOOLEAN       NOT NULL DEFAULT FALSE,
    fulfillment     VARCHAR(10)   NOT NULL,            -- pickup ou delivery
    postcode        VARCHAR(12),
    street          VARCHAR(120),
    complement      VARCHAR(80),
    city            VARCHAR(80),
    time_slot       VARCHAR(20)   NOT NULL,            -- "asap" ou um horário, ex.: 15:30
    subtotal        NUMERIC(10,2) NOT NULL,
    discount        NUMERIC(10,2) NOT NULL,
    delivery_fee    NUMERIC(10,2) NOT NULL,
    total           NUMERIC(10,2) NOT NULL,
    coupon          VARCHAR(20),
    payment_provider VARCHAR(10)  NOT NULL,            -- mollie ou simulated
    payment_id      VARCHAR(40),
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    paid_at         TIMESTAMPTZ
);

CREATE TABLE order_item (
    id          BIGSERIAL PRIMARY KEY,
    order_id    BIGINT        NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    position    INT           NOT NULL,
    slug        VARCHAR(80)   NOT NULL,
    name        VARCHAR(120)  NOT NULL,
    image       VARCHAR(200),
    options     VARCHAR(300)  NOT NULL DEFAULT '',     -- nomes das opções, separados por vírgula
    unit_price  NUMERIC(10,2) NOT NULL,
    quantity    INT           NOT NULL,
    line_total  NUMERIC(10,2) NOT NULL
);

CREATE INDEX order_item_order_idx ON order_item(order_id);
