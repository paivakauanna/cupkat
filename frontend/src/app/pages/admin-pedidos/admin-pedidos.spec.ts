import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DetalhePedido, ListaPedidos, nomeStatus, textoAvancar } from '../../admin/admin';
import { AdminPedidos } from './admin-pedidos';

const LISTA: ListaPedidos = {
  counts: { new: 1, preparing: 0, ready: 0, done: 0, unpaid: 0, all: 1 },
  orders: [{
    code: 'CK-7KQ2MZ', createdAt: '2026-12-17T15:00:00Z', customerName: 'Ana Souza', fulfillment: 'pickup',
    timeSlot: 'asap', total: 24, currency: 'BRL', status: 'paid', stage: 'new', items: 2
  }]
};

const DETALHE: DetalhePedido = {
  ...LISTA.orders[0],
  stageChangedAt: '2026-12-17T15:00:00Z', nextStage: 'preparing', language: 'pt',
  email: 'ana@example.com', phone: '11999990000', smsOptIn: true,
  postcode: null, street: null, complement: null, city: null,
  lines: [{ name: 'Latte Ronron', options: 'Grande', quantity: 2, lineTotal: 24 }],
  subtotal: 24, discount: 0, coupon: null, deliveryFee: 0,
  paymentProvider: 'simulated', paymentId: 'sim_1', paidAt: '2026-12-17T15:00:30Z',
  messages: [{ kind: 'order_paid', channel: 'email', summary: 'Recebemos seu pedido CK-7KQ2MZ', status: 'simulated', createdAt: '2026-12-17T15:00:31Z' }]
};

describe('AdminPedidos', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AdminPedidos],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
  });

  it('lista os pedidos, abre o detalhe e leva para "preparando"', async () => {
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AdminPedidos);
    fixture.detectChanges();
    http.expectOne((r) => r.url === '/api/admin/summary').flush({
      ordersToday: 1, revenueToday: { BRL: 24 }, averageTicket: { BRL: 24 }, queue: 1, unansweredMessages: 0
    });
    http.expectOne((r) => r.url === '/api/admin/orders' && r.params.get('tab') === 'new').flush(LISTA);
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Ana Souza');
    expect(el.querySelector('.dot')?.textContent).toContain('Novo');

    el.querySelector<HTMLButtonElement>('.codigo')!.click();
    fixture.detectChanges();
    http.expectOne('/api/admin/orders/CK-7KQ2MZ').flush(DETALHE);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.textContent).toContain('ana@example.com');
    expect(el.textContent).toContain('Recebemos seu pedido CK-7KQ2MZ');

    const botao = el.querySelector<HTMLButtonElement>('.btn')!;
    expect(botao.textContent).toContain('Começar a preparar');
    botao.click();
    const pedido = http.expectOne('/api/admin/orders/CK-7KQ2MZ/stage');
    expect(pedido.request.body).toEqual({ stage: 'preparing' });
    pedido.flush({ ...DETALHE, stage: 'preparing', nextStage: 'ready' });
    // Depois de salvar, a lista e os números do topo são buscados de novo
    await new Promise((r) => setTimeout(r));
    fixture.detectChanges();
    http.match((r) => r.url === '/api/admin/orders').forEach((r) => r.flush(LISTA));
    http.match((r) => r.url === '/api/admin/summary').forEach((r) => r.flush({
      ordersToday: 1, revenueToday: {}, averageTicket: {}, queue: 1, unansweredMessages: 0
    }));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.btn')?.textContent).toContain('Marcar como pronto');
  });

  it('dá nome ao status pensando em retirada ou entrega', () => {
    expect(nomeStatus({ status: 'paid', stage: 'ready', fulfillment: 'delivery' })).toBe('Saiu para entrega');
    expect(nomeStatus({ status: 'paid', stage: 'done', fulfillment: 'pickup' })).toBe('Retirado');
    expect(nomeStatus({ status: 'failed', stage: null, fulfillment: 'pickup' })).toBe('Pagamento recusado');
    expect(textoAvancar('done', true)).toBe('Marcar como entregue');
  });
});
