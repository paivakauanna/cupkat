-- Painel admin

-- Quem pode entrar no painel: 'customer' (cliente) ou 'admin' (equipe da loja)
ALTER TABLE customer ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'customer';

-- O preparo do pedido, separado do pagamento (status continua sendo pending, paid...).
-- new = acabou de ser pago, preparing = na bancada, ready = pronto / saiu para entrega, done = entregue ou retirado
ALTER TABLE orders ADD COLUMN stage VARCHAR(12);
ALTER TABLE orders ADD COLUMN stage_changed_at TIMESTAMPTZ;

-- Pedidos que já estavam pagos entram como "novos"
UPDATE orders SET stage = 'new', stage_changed_at = paid_at WHERE status = 'paid';

CREATE INDEX orders_created_at_idx ON orders (created_at DESC);
