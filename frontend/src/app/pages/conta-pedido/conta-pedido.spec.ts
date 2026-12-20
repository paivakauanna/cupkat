import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';
import { Pedido } from '../../pedido/pedido';
import { SacolaService } from '../../sacola/sacola';
import { ContaPedido } from './conta-pedido';

const PEDIDO: Pedido = {
  code: 'CK-7KQ2MZ',
  status: 'paid',
  currency: 'BRL',
  customerName: 'Ana',
  fulfillment: 'pickup',
  timeSlot: 'asap',
  lines: [{ slug: 'latte-ronron', name: 'Latte Ronron', image: 'produtos/latte-ronron.jpg', options: ['G · 400 ml', 'Aveia'], optionCodes: ['aveia', 'g'], quantity: 2, lineTotal: 38 }],
  subtotal: 38,
  discount: 0,
  deliveryFee: 0,
  total: 38,
  createdAt: '2026-12-17T10:00:00Z',
  paidAt: '2026-12-17T10:01:00Z',
  simulated: false,
  stage: 'preparing',
  stageChangedAt: '2026-12-17T15:10:00Z',
  paymentId: 'tr_teste123'
};

describe('ContaPedido', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [ContaPedido],
      providers: [provideRouter([{ path: 'sacola', children: [] }]), provideHttpClient(), provideHttpClientTesting()]
    });
    TestBed.inject(IdiomaService).trocar('pt');
  });

  it('mostra o andamento e o recibo, e "Pedir de novo" enche a sacola', async () => {
    const fixture = TestBed.createComponent(ContaPedido);
    fixture.componentRef.setInput('code', 'CK-7KQ2MZ');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/me/orders/CK-7KQ2MZ').flush(PEDIDO);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    // Pago e já "preparando" (a loja marcou no painel): 3 passos feitos, o próximo é "pronto"
    expect(el.querySelectorAll('li.feito').length).toBe(3);
    expect(el.querySelector('li.atual')?.textContent).toContain('Pronto para retirada');
    expect(el.textContent).toContain('tr_teste123');

    el.querySelector<HTMLButtonElement>('.botao')!.click();
    expect(TestBed.inject(SacolaService).itens()).toEqual([{ slug: 'latte-ronron', opcoes: ['aveia', 'g'], quantidade: 2 }]);
  });
});
