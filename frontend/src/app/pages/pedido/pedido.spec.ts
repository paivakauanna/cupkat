import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';
import { Pedido } from '../../pedido/pedido';
import { SacolaService } from '../../sacola/sacola';
import { PedidoPagina } from './pedido';

const PAGO: Pedido = {
  code: 'CK-7KQ2MZ',
  status: 'paid',
  currency: 'BRL',
  customerName: 'Ana',
  fulfillment: 'pickup',
  timeSlot: 'asap',
  lines: [{ slug: 'latte-ronron', name: 'Latte Ronron', image: 'produtos/latte-ronron.jpg', options: [], optionCodes: [], quantity: 1, lineTotal: 19 }],
  subtotal: 19,
  discount: 0,
  deliveryFee: 0,
  total: 19,
  createdAt: '2026-12-17T10:00:00Z',
  paidAt: '2026-12-17T10:01:00Z',
  simulated: true,
  stage: 'new',
  stageChangedAt: '2026-12-17T15:00:00Z',
  paymentId: null
};

describe('PedidoPagina', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [PedidoPagina],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
    TestBed.inject(IdiomaService).trocar('pt');
  });

  it('mostra o pedido pago e esvazia a sacola', async () => {
    const sacola = TestBed.inject(SacolaService);
    sacola.adicionar('latte-ronron', [], 1);
    const fixture = TestBed.createComponent(PedidoPagina);
    fixture.componentRef.setInput('code', 'CK-7KQ2MZ');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/orders/CK-7KQ2MZ').flush(PAGO);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Pedido confirmado!');
    expect(el.textContent).toContain('CK-7KQ2MZ');
    expect(sacola.itens().length).toBe(0);
  });

  it('oferece tentar de novo quando o pagamento falha', async () => {
    const fixture = TestBed.createComponent(PedidoPagina);
    fixture.componentRef.setInput('code', 'CK-7KQ2MZ');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/orders/CK-7KQ2MZ').flush({ ...PAGO, status: 'failed', paidAt: null });
    await fixture.whenStable();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Tentar pagar de novo');
  });
});
