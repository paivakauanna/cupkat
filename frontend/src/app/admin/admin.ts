import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ContaService } from '../conta/conta';
import { Moeda, ModoEntrega, StatusPedido } from '../pedido/pedido';

// O painel admin é só para a equipe da loja, por isso os textos ficam em português.

export type Etapa = 'new' | 'preparing' | 'ready' | 'done';
export type Aba = 'new' | 'preparing' | 'ready' | 'done' | 'unpaid' | 'all';

// GET /api/admin/summary
export interface Resumo {
  ordersToday: number;
  revenueToday: Partial<Record<Moeda, number>>;
  averageTicket: Partial<Record<Moeda, number>>;
  queue: number;
  unansweredMessages: number;
}

// Uma linha da lista de pedidos
export interface LinhaPedido {
  code: string;
  createdAt: string;
  customerName: string;
  fulfillment: ModoEntrega;
  timeSlot: string;
  total: number;
  currency: Moeda;
  status: StatusPedido;
  stage: Etapa | null;
  items: number;
}

export interface ListaPedidos {
  counts: Record<Aba, number>;
  orders: LinhaPedido[];
}

// O pedido completo (com e-mail e telefone do cliente)
export interface DetalhePedido extends LinhaPedido {
  stageChangedAt: string | null;
  nextStage: Etapa | null;
  language: string;
  email: string;
  phone: string;
  smsOptIn: boolean;
  postcode: string | null;
  street: string | null;
  complement: string | null;
  city: string | null;
  lines: { name: string; options: string; quantity: number; lineTotal: number }[];
  subtotal: number;
  discount: number;
  coupon: string | null;
  deliveryFee: number;
  paymentProvider: string;
  paymentId: string | null;
  paidAt: string | null;
  messages: AvisoEnviado[];
}

// Um e-mail ou SMS que o cliente recebeu sobre o pedido
export interface AvisoEnviado {
  kind: 'order_paid' | 'order_ready' | 'password_reset';
  channel: 'email' | 'sms';
  summary: string;
  status: 'sent' | 'simulated' | 'failed';
  createdAt: string;
}

export interface ProdutoAdmin {
  slug: string;
  name: string;
  category: string;
  image: string;
  priceBrl: number;
  priceEur: number;
  diet: 'vegan' | 'vegetarian' | 'meat';
  favorite: boolean;
  active: boolean;
}

export interface Mensagem {
  id: number;
  name: string;
  email: string;
  subject: 'order' | 'events' | 'jobs' | 'other';
  orderCode: string | null;
  message: string;
  language: string;
  createdAt: string;
  answered: boolean;
}

// Os nomes que aparecem no painel
export const NOME_ABA: Record<Aba, string> = {
  new: 'Novos',
  preparing: 'Preparando',
  ready: 'Prontos',
  done: 'Concluídos',
  unpaid: 'Não pagos',
  all: 'Todos'
};

export const NOME_CATEGORIA: Record<string, string> = {
  cafes: 'Cafés',
  gelados: 'Gelados',
  lanches: 'Lanches',
  sobremesas: 'Sobremesas',
  combos: 'Combos'
};

export const NOME_DIETA: Record<ProdutoAdmin['diet'], string> = {
  vegan: 'Vegano',
  vegetarian: 'Vegetariano',
  meat: 'Não vegano'
};

export const NOME_ASSUNTO: Record<Mensagem['subject'], string> = {
  order: 'Um pedido',
  events: 'Eventos e encomendas',
  jobs: 'Trabalhe conosco',
  other: 'Outro assunto'
};

// O status de um pedido, em palavras (o preparo vale mais que o pagamento)
export function nomeStatus(p: { status: StatusPedido; stage: Etapa | null; fulfillment: ModoEntrega }): string {
  const entrega = p.fulfillment === 'delivery';
  switch (p.stage) {
    case 'new': return 'Novo';
    case 'preparing': return 'Preparando';
    case 'ready': return entrega ? 'Saiu para entrega' : 'Pronto para retirar';
    case 'done': return entrega ? 'Entregue' : 'Retirado';
  }
  const pagamento: Record<StatusPedido, string> = {
    pending: 'Aguardando pagamento',
    paid: 'Pago',
    failed: 'Pagamento recusado',
    canceled: 'Cancelado',
    expired: 'Expirado'
  };
  return pagamento[p.status];
}

// A cor da bolinha de status (vira a classe CSS .dot.<cor>)
export function corStatus(p: { status: StatusPedido; stage: Etapa | null }): string {
  return p.stage ?? (p.status === 'pending' ? 'pending' : 'off');
}

// O texto do botão que leva o pedido para a próxima etapa
export function textoAvancar(proxima: Etapa, entrega: boolean): string {
  switch (proxima) {
    case 'preparing': return 'Começar a preparar';
    case 'ready': return entrega ? 'Saiu para entrega' : 'Marcar como pronto';
    case 'done': return entrega ? 'Marcar como entregue' : 'Marcar como retirado';
    default: return '';
  }
}

// Os números do topo e os contadores do menu, compartilhados pelas páginas do painel
@Injectable({ providedIn: 'root' })
export class AdminService {
  readonly http = inject(HttpClient);
  readonly resumo = httpResource<Resumo>(() => '/api/admin/summary');
}

// Só entra no painel quem é da equipe. Sem login, vai para "Entrar" e volta depois.
export const precisaDeAdmin: CanActivateFn = async (_rota, estado) => {
  const contas = inject(ContaService);
  const router = inject(Router);
  const conta = await contas.carregar();
  if (!conta) {
    return router.createUrlTree(['/entrar'], { queryParams: { voltar: estado.url } });
  }
  return conta.admin ? true : router.createUrlTree(['/home']);
};
