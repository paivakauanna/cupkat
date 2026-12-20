// Tipos do pedido, iguais aos que o backend devolve

export type Moeda = 'BRL' | 'EUR';
export type ModoEntrega = 'pickup' | 'delivery';
export type StatusPedido = 'pending' | 'paid' | 'failed' | 'canceled' | 'expired';

// Resposta de POST /api/orders e de POST /api/orders/{code}/retry
export interface RespostaCheckout {
  code: string;
  checkoutUrl: string; // página onde o cliente paga (Mollie ou a simulada)
}

// GET /api/orders/{code}
export interface Pedido {
  code: string;
  status: StatusPedido;
  currency: Moeda;
  customerName: string;
  fulfillment: ModoEntrega;
  timeSlot: string; // 'asap' ou '15:30'
  lines: { slug: string; name: string; image: string; options: string[]; optionCodes: string[]; quantity: number; lineTotal: number }[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
  paidAt: string | null;
  simulated: boolean;
  stage: 'new' | 'preparing' | 'ready' | 'done' | null; // preparo, marcado pela loja no painel
  stageChangedAt: string | null;
  paymentId: string | null; // só no detalhe do pedido da conta
}

// Taxa de entrega (a mesma que o backend usa; quem decide o valor final é o backend)
export function taxaEntrega(moeda: Moeda): number {
  return moeda === 'BRL' ? 6.9 : 2.5;
}

// Horários para escolher: "o quanto antes" e, depois, de 30 em 30 minutos até as 19h
export function horariosDisponiveis(agora = new Date()): string[] {
  const horarios = ['asap'];
  const inicio = new Date(agora.getTime() + 45 * 60_000);
  inicio.setMinutes(inicio.getMinutes() < 30 ? 30 : 60, 0, 0);
  for (let h = new Date(inicio); h.getHours() < 19 && h.getDate() === agora.getDate(); h.setMinutes(h.getMinutes() + 30)) {
    if (h.getHours() >= 8) {
      horarios.push(`${String(h.getHours()).padStart(2, '0')}:${String(h.getMinutes()).padStart(2, '0')}`);
    }
  }
  return horarios;
}
